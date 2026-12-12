const express = require('express');
const path = require('node:path');
const swagger = require('swagger-ui-dist');
const { loadConfig } = require('./config');
const { openDatabase } = require('./models/database');
const { studentsModel, emailOf } = require('./models/students');
const { usersModel } = require('./models/users');
const { notesModel } = require('./models/notes');
const { studentApi } = require('./controllers/students');
const { noteApi } = require('./controllers/notes');
const { catalogApi } = require('./controllers/catalog');
const { browserRoutes } = require('./controllers/browser');
const { authController } = require('./controllers/auth');
const { weatherService } = require('./weather');
const { HttpError, errorHandler } = require('./errors');

function createApp({ config = loadConfig(), db = openDatabase(config.databasePath), logger = console, fetchWeather, weatherTimeout } = {}) {
  const app = express();
  const students = studentsModel(db);
  const users = usersModel(db, config);
  const notes = notesModel(db);
  const auth = authController(users, config);
  const weather = weatherService(fetchWeather, weatherTimeout);
  app.locals.db = db;
  app.locals.logger = logger;
  app.locals.viewer = undefined;
  app.disable('x-powered-by');
  if (config.trustProxy) app.set('trust proxy', 1);
  app.set('view engine', 'ejs');
  app.set('views', path.resolve(__dirname, '../views'));
  app.use((req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    res.locals.currentPath = req.path;
    next();
  });
  app.use('/assets', express.static(path.resolve(__dirname, '../public')));
  app.use(express.json({ limit: '32kb' }));
  app.use(express.urlencoded({ extended: false, limit: '64kb' }));

  app.get('/health', (req, res) => {
    db.prepare('SELECT 1').get();
    res.json({ status: 'ok' });
  });
  app.get('/api-docs', (req, res) => res.render('swagger', { title: 'API құжаттамасы' }));
  app.get('/api/openapi.json', (req, res) => res.sendFile(path.resolve(__dirname, '../docs/openapi.json')));
  app.use('/api-docs/assets', express.static(swagger.getAbsoluteFSPath(), { index: false }));

  function jsonAuth(req, res, next) {
    if (req.is('application/x-www-form-urlencoded')) return next('route');
    res.locals.jsonResponse = true;
    next();
  }
  app.post('/auth/register', jsonAuth, auth.limiter, auth.register);
  app.post('/auth/login', jsonAuth, auth.limiter, auth.login);
  app.post('/api/register', jsonAuth, auth.limiter, (req, res, next) => {
    try { emailOf(req.body?.email); }
    catch (error) { return next(new HttpError(400, error.message)); }
    next();
  }, auth.register);
  app.post('/api/login', jsonAuth, auth.limiter, auth.login);

  const admin = [auth.apiAuth, auth.roleAdmin];
  app.get('/api/profile', auth.apiAuth, (req, res) => res.set('Cache-Control', 'no-store').json(req.user));
  app.use('/api/students', studentApi(students, admin));
  for (const [route, table] of [['groups', 'groups'], ['subjects', 'subjects'], ['grades', 'grades'], ['student-profiles', 'student_profiles']]) {
    app.use('/api/' + route, catalogApi(db, table, admin));
  }
  app.get('/api/users', admin, (req, res) => res.json(users.list()));
  app.get('/api/users/:id', admin, (req, res) => res.json(users.requireUser(req.params.id)));
  app.put('/api/users/:id', admin, (req, res) => res.json(users.update(req.user, req.params.id, req.body)));
  app.delete('/api/users/:id', admin, (req, res) => {
    users.remove(req.user, req.params.id);
    res.status(204).end();
  });
  app.use('/api/notes', auth.apiAuth, noteApi(notes));
  app.get('/api/weather', async (req, res) => res.json(await weather()));
  app.locals.labsEnabled = Boolean(config.labs && !config.production);
  if (app.locals.labsEnabled) app.use('/labs', auth.browserSession, auth.browserOrigin, require('../labs/router')(app));
  app.use(browserRoutes({ db, students, notes, auth }));
  app.use((req, res, next) => next(new HttpError(404, 'Бет табылмады.')));
  app.use(errorHandler);
  return app;
}
module.exports = { createApp };
