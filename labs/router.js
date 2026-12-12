const express = require('express');
const path = require('node:path');
const fs = require('node:fs');
const { engine } = require('express-handlebars');
const lessons = require('./lessons');
const students = require('./lab04/students.json');
const check = require('./lab07');

function example(file) {
  const source = fs.readFileSync(path.resolve(__dirname, '..', file), 'utf8');
  if (file === 'package.json') return JSON.stringify(JSON.parse(source).scripts, null, 2);
  if (file === 'test/app.test.js') return source.split('\n').slice(238, 251).join('\n');
  if (file === 'test/labs.test.js') return source.split('// JWT checks')[1].split('// End checks')[0];
  return source;
}

module.exports = function labRouter(app) {
  const router = express.Router();
  const directory = path.resolve(__dirname, '../views/labs');
  app.engine('handlebars', engine({
    partialsDir: directory, layoutsDir: directory, defaultLayout: 'layout',
    helpers: { grade: value => value.toFixed(2) }
  }));
  router.get('/', (req, res) => res.render('labs/index', { title: 'Зертханалық жұмыстар', lessons }));
  router.get('/5/go', (req, res) => res.redirect('/students'));
  router.get('/5/item/:id', (req, res) => res.json({ id: req.params.id, name: req.query.name }));
  router.post('/5/form', (req, res) => res.json({ message: 'Сәлем, ' + req.body.name + '!' }));
  for (const type of ['ejs', 'handlebars', 'pug']) {
    router.get('/6/' + type, (req, res) => res.render('labs/list.' + type, { title: 'Студенттер · ' + type, students }));
  }
  router.get('/6/api', (req, res) => res.json(students));
  router.get('/7/status', async (req, res) => res.json(await check()));
  router.post('/7/crud', async (req, res) => res.json(await check(true)));
  router.get('/:id', async (req, res, next) => {
    const selected = lessons.filter(row => req.params.id === String(row.id) || (req.params.id === '9-10' && row.id >= 9));
    if (!selected.length) return next();
    const id = selected[0].id;
    let output;
    if (id === 1) {
      try { output = require('./lab01/app')(req.query.score ?? 90); }
      catch (error) { output = error.message; }
    }
    if (id === 2) output = await require('./lab02')(String(req.query.name || 'Али'));
    if (id === 7) output = await check();
    const files = [...new Set(selected.flatMap(row => row.files))];
    res.render('labs/detail', { title: 'Зертхана №' + req.params.id, selected, id, output, files, example, students });
  });
  return router;
};
