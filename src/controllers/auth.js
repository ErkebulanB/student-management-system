const jwt = require('jsonwebtoken');
const { rateLimit } = require('express-rate-limit');
const { HttpError } = require('../errors');

const cookieName = 'sms_session';
const jwtOptions = { issuer: 'student-management-system', audience: 'student-management-system' };

function authController(users, config) {
  const cookieOptions = { httpOnly: true, secure: config.production, sameSite: 'strict', path: '/' };
  function issue(user) {
    return jwt.sign({ version: users.credentialVersion(user.id) }, config.secret, {
      ...jwtOptions, algorithm: 'HS256', subject: String(user.id), expiresIn: config.tokenTtl
    });
  }

  function identify(token) {
    if (!token) throw new HttpError(401, 'Аутентификация токені қажет.');
    let payload;
    try {
      payload = jwt.verify(token, config.secret, { ...jwtOptions, algorithms: ['HS256'] });
    } catch {
      throw new HttpError(401, 'Токен жарамсыз немесе мерзімі аяқталған.');
    }
    const user = users.get(Number(payload.sub));
    if (!user || payload.version !== users.credentialVersion(user.id)) {
      throw new HttpError(401, 'Тіркелгінің аутентификациясы жарамсыз.');
    }
    return user;
  }

  function apiAuth(req, res, next) {
    req.user = identify(/^Bearer (\S+)$/i.exec(req.get('authorization') || '')?.[1]);
    next();
  }

  function browserSession(req, res, next) {
    const token = (req.get('cookie') || '').split(/;\s*/).find(cookie => cookie.startsWith(cookieName + '='))?.slice(cookieName.length + 1);
    if (token) {
      try {
        req.user = identify(token);
      } catch (error) {
        if (error.status !== 401) throw error;
        res.clearCookie(cookieName, cookieOptions);
      }
    }
    res.locals.viewer = req.user;
    next();
  }

  function dashboardAuth(req, res, next) {
    if (req.get('authorization') || req.get('X-SMS-Client') !== 'dashboard') return apiAuth(req, res, next);
    browserOrigin(req, res, error => {
      if (error) return next(error);
      browserSession(req, res, () => {
        if (!req.user) return next(new HttpError(401, 'Жүйеге қайта кіріңіз.'));
        next();
      });
    });
  }

  function roleAdmin(req, res, next) {
    if (req.user?.role !== 'admin') throw new HttpError(403, 'Әкімші құқығы қажет.');
    next();
  }

  function browserAuth(req, res, next) {
    if (!req.user && req.method === 'GET') return res.redirect('/login');
    if (!req.user) throw new HttpError(401, 'Жүйеге кіріңіз.');
    next();
  }

  function browserOrigin(req, res, next) {
    const origin = req.get('origin');
    const expected = (config.production ? 'https' : req.protocol) + '://' + req.get('host');
    if (req.get('sec-fetch-site') === 'cross-site' || (origin && origin !== expected)) {
      throw new HttpError(403, 'Басқа сайттан жіберілген сұрауға тыйым салынған.');
    }
    next();
  }

  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, limit: config.authLimit ?? 40, standardHeaders: 'draft-7', legacyHeaders: false,
    handler: (req, res, next) => next(new HttpError(429, 'Сұрау тым көп. Кейін қайталап көріңіз.'))
  });

  function respondLogin(req, res, user) {
    const token = issue(user);
    res.set('Cache-Control', 'no-store');
    if (req.is('application/x-www-form-urlencoded')) {
      res.cookie(cookieName, token, { ...cookieOptions, maxAge: config.tokenTtl * 1000 });
      return res.redirect(303, '/');
    }
    res.json({ token, expiresIn: config.tokenTtl, user });
  }

  return {
    apiAuth, dashboardAuth, browserSession, browserAuth, browserOrigin, roleAdmin, limiter,
    register: async (req, res) => {
      const user = await users.register(req.body);
      if (req.is('application/x-www-form-urlencoded')) return res.redirect(303, '/login?registered=1');
      res.status(201).json(user);
    },
    login: async (req, res) => respondLogin(req, res, await users.login(req.body)),
    logout: (req, res) => res.clearCookie(cookieName, cookieOptions).redirect(303, '/')
  };
}

module.exports = { authController };
