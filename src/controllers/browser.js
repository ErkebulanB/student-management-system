const express = require('express');

const { dashboard, course, selection, gpa } = require('../services/academic');
const { academicRoutes } = require('./academic');

function browserRoutes({ db, students, notes, auth, users }) {
  const router = express.Router();
  const groups = () => db.prepare('SELECT * FROM groups ORDER BY name').all();
  const statusNames = { active: 'Оқиды', graduated: 'Бітірген', leave: 'Академиялық демалыс' };
  const renderStudentForm = (res, student = {}) => res.render('student-form', {
    title: student.id ? 'Студентті өңдеу' : 'Студент қосу', student, groups: groups(), statusNames
  });
  router.use(auth.browserSession);
  router.post('/auth/login', auth.browserOrigin, auth.limiter, auth.login);
  router.post('/auth/register', auth.browserOrigin, auth.limiter, auth.register);
  router.post('/logout', auth.browserOrigin, auth.logout);
  router.use(academicRoutes({ db, auth, users }));
  router.get('/', (req, res) => res.render('home', {
    title: 'Басқару панелі', ...dashboard(db), statusNames
  }));
  router.get('/login', (req, res) => res.render('auth', { title: 'Кіру', registering: false, registered: req.query.registered === '1' }));
  router.get('/register', (req, res) => res.render('auth', { title: 'Тіркелу', registering: true, registered: false }));
  router.get('/profile', auth.browserAuth, (req, res) => res.render('profile', { title: 'Жеке профиль' }));
  router.get('/students', (req, res) => {
    const rows = students.list();
    const levels = [...new Set(rows.map(row => course(row.enrollmentYear)))].sort((a,b) => a-b);
    res.render('students', {
      title: 'Студенттер', students: selection(rows, req.query), statusNames, groups: groups(),
      course, levels, filters: req.query, search: new URLSearchParams(req.query).toString()
    });
  });
  router.get('/students/new', auth.browserAuth, auth.roleAdmin, (req, res) => renderStudentForm(res));
  router.get('/students/:id/edit', auth.browserAuth, auth.roleAdmin, (req, res) => renderStudentForm(res, students.get(req.params.id)));
  router.get('/students/:id', (req, res) => res.render('student', { title: 'Студент туралы', student: students.get(req.params.id), statusNames, gpa, course }));
  const adminWrite = [auth.browserOrigin, auth.browserAuth, auth.roleAdmin];
  router.post('/students', adminWrite, (req, res) => res.redirect(303, '/students/' + students.create(req.body).id));
  router.post('/students/:id/edit', adminWrite, (req, res) => res.redirect(303, '/students/' + students.update(req.params.id, req.body).id));
  router.post('/students/:id/delete', adminWrite, (req, res) => {
    students.remove(req.params.id);
    res.redirect(303, '/students');
  });
  router.get('/notes', auth.browserAuth, (req, res) => res.render('notes', { title: 'Оқу жазбалары', notes: notes.list(req.user) }));
  router.get('/notes/:id/edit', auth.browserAuth, (req, res) => res.render('note-form', { title: 'Жазбаны өңдеу', note: notes.get(req.user, req.params.id) }));
  const noteWrite = [auth.browserOrigin, auth.browserAuth];
  router.post('/notes', noteWrite, (req, res) => {
    notes.create(req.user, req.body);
    res.redirect(303, '/notes');
  });
  router.post('/notes/:id/edit', noteWrite, (req, res) => {
    notes.update(req.user, req.params.id, req.body);
    res.redirect(303, '/notes');
  });
  router.post('/notes/:id/delete', noteWrite, (req, res) => {
    notes.remove(req.user, req.params.id);
    res.redirect(303, '/notes');
  });
  return router;
}

module.exports = { browserRoutes };
