const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const seed = require('./students.json');

function validate(item) {
  const text = value => typeof value === 'string' && value.trim();
  return item && text(item.name) && text(item.specialty) && text(item.email) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(item.email) &&
    Number.isInteger(item.age) && item.age >= 16 && item.age <= 100 &&
    Number.isInteger(item.course) && item.course >= 1 && item.course <= 6 &&
    Number.isFinite(item.gpa) && item.gpa >= 0 && item.gpa <= 4 &&
    ['subjects', 'skills', 'achievements'].every(key => Array.isArray(item[key]) && item[key].every(text));
}

function createServer(file = path.resolve('data/lab04/students.json')) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (!fs.existsSync(file)) fs.writeFileSync(file, JSON.stringify(seed));
  return http.createServer(async (req, res) => {
    function send(status, body) {
      res.writeHead(status, {'Content-Type':'application/json; charset=utf-8'});
      res.end(JSON.stringify(body));
    }
    const match = /^\/students(?:\/(\d+))?$/.exec(req.url);
    if (req.url === '/' && req.method === 'GET') {
      res.writeHead(200, {'Content-Type':'text/html; charset=utf-8'});
      return res.end(fs.readFileSync(path.join(__dirname, 'playground.html')));
    }
    if (!match) return send(404, 'Табылмады');
    const id = match[1] && Number(match[1]);
    const method = req.method;
    try {
      let item;
      if (method !== 'GET') {
        if (!/^(localhost|127\.0\.0\.1):\d+$/.test(req.headers.host) ||
            (req.headers.origin && req.headers.origin !== 'http://' + req.headers.host)) return send(403, 'Рұқсат жоқ');
        if (method === 'POST' || method === 'PUT') {
          let raw = '';
          req.setEncoding('utf8');
          for await (const chunk of req) {
            raw += chunk;
            if (raw.length > 32768) return send(400, 'Көлемі үлкен');
          }
          try { item = JSON.parse(raw); } catch { return send(400, 'JSON жарамсыз'); }
          if (!validate(item)) return send(400, 'Өрістерді тексеріңіз');
        }
      }
      const rows = JSON.parse(fs.readFileSync(file, 'utf8'));
      const index = rows.findIndex(row => row.id === id);
      if (id !== undefined && index < 0) return send(404, 'Студент табылмады');
      if (method === 'GET') return send(200, index < 0 ? rows : rows[index]);
      if (item && rows.some(row => row.id !== id && row.email.toLowerCase() === item.email.toLowerCase()))
        return send(400, 'Пошта қайталанды');
      if (method === 'POST' && id === undefined) {
        item.id = rows.reduce((max, row) => Math.max(max, row.id), 0) + 1;
        rows.push(item);
      } else if (method === 'PUT' && index >= 0) rows[index] = { ...item, id };
      else if (method === 'DELETE' && index >= 0) item = rows.splice(index, 1)[0];
      else return send(400, 'Әдіс жарамсыз');
      fs.writeFileSync(file + '.tmp', JSON.stringify(rows, null, 2));
      fs.renameSync(file + '.tmp', file);
      send(method === 'POST' ? 201 : 200, method === 'PUT' ? rows[index] : item);
    } catch { send(500, 'Файл қатесі'); }
  });
}
module.exports = { createServer };
if (require.main === module) createServer().listen(3004, '127.0.0.1');
