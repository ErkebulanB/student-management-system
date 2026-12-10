class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  let status = error.status || 500;
  let message = error.message;
  if (error.type === 'entity.parse.failed' || error.type === 'entity.too.large') {
    status = 400;
    message = 'Сұрау денесі жарамсыз немесе тым үлкен.';
  } else if ([1555, 2067].includes(error.errcode)) {
    status = 409;
    message = 'Мұндай жазба бар.';
  } else if (error.errcode === 787 || error.errcode === 1811) {
    status = 409;
    message = 'Байланысты жазбаға қатысты қайшылық бар.';
  } else if (status === 500) {
    req.app.locals.logger.error(error);
    message = 'Серверде ішкі қате пайда болды.';
  }
  if (res.locals.jsonResponse || req.path.startsWith('/api/') || req.path === '/health' || req.is('application/json')) {
    if (status === 401 && req.path.startsWith('/api/')) res.set('WWW-Authenticate', 'Bearer');
    return res.status(status).json({ error: { status, message } });
  }
  res.status(status).render('error', { title: 'Қате', status, message });
}

module.exports = { HttpError, errorHandler };
