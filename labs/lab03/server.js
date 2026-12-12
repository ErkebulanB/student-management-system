const http = require('node:http');
const student = { name: 'Али (үлгі)', course: 2, specialty: 'IT' };
const subjects = ['Веб-сервистер', 'Алгоритмдер'];
const links = ['/text', '/json', '/html', '/api/student', '/api/subjects', '/hello?name=Ali'];
function createServer() {
  return http.createServer((req, res) => {
    console.log(req.method, req.url);
    const url = new URL('http://localhost' + req.url);
    function send(type, body, status = 200) {
      res.writeHead(status, { 'Content-Type': type + '; charset=utf-8', 'X-Content-Type-Options': 'nosniff' });
      res.end(type === 'application/json' ? JSON.stringify(body) : body);
    }
    if (req.method === 'POST' && url.pathname === '/') {
      let size = 0;
      req.on('data', chunk => size += chunk.length);
      req.on('end', () => send('application/json', { method: req.method, bytes: size }));
      return;
    }
    if (req.method === 'GET') {
      switch (url.pathname) {
        case '/': return send('text/html', `<!doctype html><html lang="kk"><meta charset="utf-8"><title>Студент</title>
          <svg width="100" height="80" aria-label="Студент"><circle cx="50" cy="25" r="20" fill="teal"/><path d="M15 80 Q50 15 85 80" fill="teal"/></svg>
          <h1>${student.name}</h1><p>IT, 2-курс. JavaScript тілін меңгеріп жүрмін. Веб-сервис құрастырамын.</p>
          ${links.map(link => '<p><a href="'+link+'">'+link+'</a></p>').join('')}
          <form method="post"><input name="message" value="Сәлем"><button>Жіберу</button></form></html>`);
        case '/text': return send('text/plain', 'Мәтін');
        case '/json': return send('application/json', { status: 'ok' });
        case '/html': return send('text/html', '<h1>Сәлем!</h1>');
        case '/api/student': return send('application/json', student);
        case '/api/subjects': return send('application/json', subjects);
        case '/hello': return send('text/plain', 'Hello, ' + url.searchParams.get('name') + '!');
      }
    }
    send('text/plain', 'Табылмады', 404);
  });
}
module.exports = { createServer, links };
if (require.main === module) createServer().listen(3003, '127.0.0.1');
