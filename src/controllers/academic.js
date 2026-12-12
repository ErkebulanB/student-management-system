const express = require('express');
const { idOf } = require('../models/students');
const { HttpError } = require('../errors');

const sections = {
  groups: ['Оқу топтары', 'Топ', 'Бағдарлама', 'Студенттер'],
  teachers: ['Оқытушылар', 'Аты-жөні', 'Электрондық пошта', 'Пәндер'],
  subjects: ['Пәндер', 'Пән атауы', 'Кредит саны', 'Оқытушы'],
  grades: ['Үлгерім', 'Студент', 'Пән', 'Балл'],
  users: ['Пайдаланушылар', 'Аты-жөні', 'Электрондық пошта', 'Рөл']
};

function academicRoutes({ db, auth, users }) {
  const router = express.Router();
  const queries = {
    groups: 'SELECT g.*, count(s.id) AS size FROM groups g LEFT JOIN students s ON g.id=s.groupId GROUP BY g.id',
    teachers: `SELECT t.*, group_concat(s.name, ', ') AS subjects FROM teachers t
      LEFT JOIN subjects s ON t.id=s.teacherId GROUP BY t.id`,
    subjects: 'SELECT s.*, t.name AS teacher FROM subjects s LEFT JOIN teachers t ON t.id=s.teacherId',
    grades: `SELECT g.*, s.firstName, s.lastName, s.studentNumber, p.name AS subject FROM grades g
      JOIN students s ON s.id=g.studentId JOIN subjects p ON p.id=g.subjectId ORDER BY g.id DESC`
  };
  for (const [section, [title, ...columns]] of Object.entries(sections)) {
    const guard = section === 'users' ? [auth.browserAuth, auth.roleAdmin] : [];
    router.get('/' + section, ...guard, (req, res) => {
      const rows = section === 'users' ? users.list() : db.prepare(queries[section]).all();
      const options = {};
      let edit;
      if (req.query.edit) {
        if (req.user?.role !== 'admin') throw new HttpError(403, 'Әкімші құқығы қажет.');
        const id = idOf(req.query.edit);
        edit = rows.find(row => row.id === id);
        if (!edit) throw new HttpError(404, 'Жазба табылмады.');
      }
      if (req.user?.role === 'admin') {
        if (section === 'subjects') options.teachers = db.prepare('SELECT id,name FROM teachers ORDER BY name').all();
        if (section === 'grades') {
          options.students = db.prepare("SELECT id, lastName || ' ' || firstName || ' · ' || studentNumber AS name FROM students ORDER BY lastName").all();
          options.subjects = db.prepare('SELECT id,name FROM subjects ORDER BY name').all();
        }
      }
      res.render('catalog', { title, section, columns, rows, options, edit });
    });
  }
  router.get('/status', auth.browserAuth, auth.roleAdmin, async (req, res) => {
    const sqlite = db.prepare('SELECT 1 AS ok').get().ok === 1;
    const optional = await require('../../labs/lab07')();
    res.render('status', { title: 'Жүйе күйі', sqlite, optional });
  });
  return router;
}
module.exports = { academicRoutes };
