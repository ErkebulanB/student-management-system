const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { once } = require('node:events');
const { createApp } = require('../src/app');
const { loadConfig } = require('../src/config');

async function listen(server) {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return async (url, status = 200, method = 'GET', body, token) => {
    const headers = {};
    if (token) headers.authorization = 'Bearer ' + token;
    if (body && typeof body === 'object') {
      headers['content-type'] = 'application/json';
      body = JSON.stringify(body);
    } else if (body) headers['content-type'] = 'application/x-www-form-urlencoded';
    const response = await fetch('http://127.0.0.1:' + server.address().port + url, {
      method, body, headers, redirect: 'manual'
    });
    assert.equal(response.status, status, method + ' ' + url);
    return response.headers.get('content-type')?.includes('application/json') ? response.json() : response.text();
  };
}
function close(server) {
  return new Promise(resolve => server.close(resolve));
}
async function site(t, labs = false) {
  const app = labs ? require('../labs/archive')() : createApp({ config: { ...loadConfig({}), databasePath: ':memory:' } });
  const server = require('node:http').createServer(app);
  t.after(async () => { await close(server); app.locals.db?.close(); });
  return listen(server);
}

test('JS және Node.js', async () => {
  const run = require('../labs/lab01/app');
  for (const [index, grade] of ['Fail','Satisfactory','Good','Excellent'].entries()) {
    for (const score of [[0,49],[50,74],[75,89],[90,100]][index]) assert.ok(run(score).includes(grade));
  }
  assert.throws(() => run(101));
  const output = await require('../labs/lab02')('Dana');
  assert.ok(output.includes('Сәлем, Dana!'));
  assert.equal(output.at(-2), output.at(-1));
});

test('HTTP сервері', async t => {
  const server = require('../labs/lab03/server').createServer();
  const request = await listen(server);
  t.after(() => close(server));
  assert.match(await request('/'), /svg/);
  assert.equal(await request('/text'), 'Мәтін');
  assert.match(await request('/html'), /h1/);
  assert.equal((await request('/json')).status, 'ok');
  assert.equal((await request('/api/student')).course, 2);
  assert.ok(Array.isArray(await request('/api/subjects')));
  assert.equal(await request('/hello?name=Ali'), 'Hello, Ali!');
  assert.equal((await request('/', 200, 'POST', 'a=b')).bytes, 3);
  await request('/missing', 404);
});

test('JSON CRUD және қайта іске қосу', async t => {
  const { createServer } = require('../labs/lab04/server');
  const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'lab04-'));
  const file = path.join(dir, 'students.json');
  let server = createServer(file);
  let request = await listen(server);
  t.after(async () => { await close(server); fs.rmSync(dir, { recursive: true }); });
  const student = (await request('/students'))[0];
  await request('/students', 400, 'POST', student);
  student.email = 'new@example.test';
  await request('/students', 400, 'POST', {...student, gpa: 5});
  const created = await request('/students', 201, 'POST', student);
  assert.notEqual(created.id, student.id);
  const url = '/students/' + created.id;
  await request(url, 200, 'PUT', {...student, gpa: 4});
  await close(server);
  server = createServer(file);
  request = await listen(server);
  assert.equal((await request(url)).gpa, 4);
  await request(url, 200, 'DELETE');
  await request(url, 404);
});

test('Зертхана әдеттегі режимде жабық', async t => {
  const request = await site(t, false);
  await request('/labs', 404);
  await request('/labs/7/crud', 404, 'POST');
});

test('Мұрағаттағы беттер, Express, шаблондар', async t => {
  const request = await site(t, true);
  assert.match(await request('/labs'), /Зертханалық жұмыстар/);
  for (const id of [1,2,3,4,5,6,7,8,9,10,'9-10']) {
    const html = await request('/labs/' + id);
    assert.match(html, /Бастапқы код/);
    assert.doesNotMatch(html, /DemoAdmin!|StrongPassword1|DemoUser!/);
  }
  await request('/labs/unknown', 404);
  assert.match(await request('/labs/1?score=70'), /Satisfactory/);
  assert.equal((await request('/labs/5/item/1?name=Ali')).name, 'Ali');
  await request('/labs/5/go', 302);
  assert.equal((await request('/labs/5/form', 200, 'POST', 'name=Ali')).message, 'Сәлем, Ali!');
  await request('/assets/app.css');
  const rows = await request('/labs/6/api');
  assert.equal(rows.length, 2);
  for (const type of ['ejs','handlebars','pug']) {
    const html = await request('/labs/6/' + type);
    for (const row of rows) assert.ok(html.includes(row.name + ' · GPA ' + row.gpa.toFixed(2)));
  }
  assert.equal((await request('/labs/7/status')).length, 4);
});

test('JWT және рөлдер: он сценарий', async t => {
  const request = await site(t);
  const user = { name: 'Dana', email: 'dana@example.test', password: 'StrongPassword1' };
  const admin = { email: 'admin@example.test', password: 'DemoAdmin!2026' };
  const student = { firstName:'Али', lastName:'Тест', email:'ali@example.test', studentNumber:'LAB-1',
    birthDate:'2005-05-15', enrollmentYear:2024, status:'active', groupId:1 };
  // JWT checks
  await request('/api/register', 201, 'POST', user);
  await request('/api/register', 400, 'POST', {...user, email:'invalid'});
  const { token } = await request('/api/login', 200, 'POST', user);
  assert.equal(token.split('.').length, 3);
  await request('/api/login', 401, 'POST', {...user, password:'Incorrect!'});
  await request('/api/profile', 401);
  assert.equal((await request('/api/profile', 200, 'GET', null, token)).role, 'user');
  await request('/api/students', 403, 'POST', student, token);
  const session = await request('/api/login', 200, 'POST', admin);
  const row = await request('/api/students', 201, 'POST', student, session.token);
  await request('/api/students/' + row.id, 200, 'PUT', student, session.token);
  await request('/api/students/' + row.id, 204, 'DELETE', undefined, session.token);
  await request('/api/profile', 401, 'GET', undefined, 'invalid');
  // End checks
});
