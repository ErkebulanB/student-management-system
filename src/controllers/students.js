const { selection } = require('../services/academic');
const { download } = require('../services/export');
const express = require('express');
const { fields } = require('../models/students');

function escapeXml(value) {
  return String(value).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/[<>&"']/g, char => ({
    '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;'
  })[char]);
}

function studentApi(students, admin = (req, res, next) => next()) {
  const router = express.Router();
  router.get('/', (req, res) => res.json(selection(students.list(), req.query)));
  for (const format of ['csv','json']) {
    router.get('/export.' + format, (req, res) => download(res, selection(students.list(), req.query), format));
  }
  router.get('/xml', (req, res) => {
    const records = students.list().map(student => '<student>' +
      ['id', ...fields, 'groupName'].map(field => '<' + field + '>' + escapeXml(student[field]) + '</' + field + '>').join('') +
      '</student>');
    res.type('application/xml').send('<?xml version="1.0" encoding="UTF-8"?><students>' + records.join('') + '</students>');
  });
  router.get('/:id', (req, res) => res.json(students.get(req.params.id)));
  router.post('/', admin, (req, res) => {
    const student = students.create(req.body);
    res.location('/api/students/' + student.id).status(201).json(student);
  });
  router.put('/:id', admin, (req, res) => res.json(students.update(req.params.id, req.body)));
  router.delete('/:id', admin, (req, res) => {
    students.remove(req.params.id);
    res.status(204).end();
  });
  return router;
}

module.exports = { studentApi };
