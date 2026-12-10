const express = require('express');
const path = require('node:path');
const { openDatabase } = require('./models/database');
const { studentsModel } = require('./models/students');
const { studentApi } = require('./controllers/students');
const { HttpError, errorHandler } = require('./errors');

function createApp({ db = openDatabase(process.env.DATABASE_PATH || 'data/student-management.sqlite'), logger = console } = {}) {
  const app = express();
  const students = studentsModel(db);
  app.locals.db = db;
  app.locals.logger = logger;
  app.set('view engine', 'ejs');
  app.set('views', path.resolve(__dirname, '../views'));
  app.use(express.json());
  app.use(express.urlencoded({ extended: false }));
  app.get('/health', (req, res) => {
    db.prepare('SELECT 1').get();
    res.json({ status: 'ok' });
  });
  app.use('/api/students', studentApi(students));
  for (const table of ['groups', 'subjects', 'grades']) {
    app.get('/api/' + table, (req, res) => res.json(db.prepare('SELECT * FROM ' + table + ' ORDER BY id').all()));
  }
  app.get('/', (req, res) => res.render('home', { title: 'Басты бет' }));
  app.get('/students', (req, res) => res.render('students', { title: 'Студенттер', students: students.list() }));
  app.use((req, res, next) => next(new HttpError(404, 'Бет табылмады.')));
  app.use(errorHandler);
  return app;
}
module.exports = { createApp };
