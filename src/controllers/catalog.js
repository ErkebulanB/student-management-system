const express = require('express');
const { HttpError } = require('../errors');
const { idOf, requiredText, emailOf } = require('../models/students');

function integer(value, min, max, name) {
  if (!/^\d+$/.test(String(value)) || !Number.isSafeInteger(Number(value)) ||
      Number(value) < min || Number(value) > max) {
    throw new HttpError(422, name + ' мәні жарамсыз.');
  }
  return Number(value);
}

const catalog = {
  groups: { key: 'id', fields: {
    name: value => requiredText(value, 'Топ атауы'),
    program: value => requiredText(value, 'Бағдарлама')
  } },
  teachers: { key: 'id', fields: {
    name: value => requiredText(value, 'Оқытушы'),
    email: emailOf
  } },
  subjects: { key: 'id', fields: {
    name: value => requiredText(value, 'Пән атауы'),
    credits: value => integer(value, 1, 30, 'Кредит саны'),
    teacherId: value => value == null || value === '' ? null : idOf(value)
  } },
  grades: { key: 'id', fields: {
    studentId: value => integer(value, 1, Number.MAX_SAFE_INTEGER, 'Студент ID'),
    subjectId: value => integer(value, 1, Number.MAX_SAFE_INTEGER, 'Пән ID'),
    score: value => integer(value, 0, 100, 'Баға')
  } },
  student_profiles: { key: 'studentId', fields: {
    studentId: value => integer(value, 1, Number.MAX_SAFE_INTEGER, 'Студент ID'),
    city: value => requiredText(value, 'Қала'),
    biography: value => requiredText(value, 'Өмірбаян', 2000)
  } }
};

function catalogApi(db, table, admin) {
  const router = express.Router();
  const { key, fields } = catalog[table];
  const keys = Object.keys(fields);
  const editKeys = keys.filter(field => field !== key);
  const values = (names, input = {}) => names.map(name => fields[name](input[name]));
  const get = id => {
    const record = db.prepare('SELECT * FROM ' + table + ' WHERE ' + key + ' = ?').get(idOf(id));
    if (!record) throw new HttpError(404, 'Жазба табылмады.');
    return record;
  };

  router.get('/', (req, res) => res.json(db.prepare('SELECT * FROM ' + table + ' ORDER BY ' + key).all()));
  router.get('/:id', (req, res) => res.json(get(req.params.id)));
  router.post('/', admin, (req, res) => {
    const data = values(keys, req.body);
    const result = db.prepare('INSERT INTO ' + table + ' (' + keys.join(', ') + ') VALUES (' + keys.map(() => '?').join(', ') + ')').run(...data);
    const id = key === 'id' ? result.lastInsertRowid : data[keys.indexOf(key)];
    res.location(req.baseUrl + '/' + id).status(201).json(get(id));
  });
  router.put('/:id', admin, (req, res) => {
    const record = get(req.params.id);
    const assignments = editKeys.map(field => field + ' = ?').join(', ');
    db.prepare('UPDATE ' + table + ' SET ' + assignments + ' WHERE ' + key + ' = ?').run(...values(editKeys, { teacherId: record.teacherId, ...req.body }), record[key]);
    res.json(get(record[key]));
  });
  router.delete('/:id', admin, (req, res) => {
    if (!db.prepare('DELETE FROM ' + table + ' WHERE ' + key + ' = ?').run(idOf(req.params.id)).changes) {
      throw new HttpError(404, 'Жазба табылмады.');
    }
    res.status(204).end();
  });
  return router;
}

module.exports = { catalogApi };
