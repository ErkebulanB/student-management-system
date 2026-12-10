const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const { createApp } = require('../src/app');
const { loadConfig } = require('../src/config');
const { openDatabase } = require('../src/models/database');

const admin = { email: 'admin@example.test', password: 'DemoAdmin!2026' };
const user = { email: 'user@example.test', password: 'DemoUser!2026' };
const newUser = { name: 'Арман', email: 'arman@example.test', password: 'StrongPassword1' };
const studentInput = {
  firstName: 'Аян', lastName: 'Омаров', email: 'ayan@example.test', studentNumber: 'TEST-1',
  birthDate: '2005-05-15', enrollmentYear: 2024, status: 'active', groupId: 1
};
const noteInput = { title: 'REST', content: 'API бойынша жазба.' };

async function start(options = {}) {
  const db = openDatabase(':memory:');
  const config = { ...loadConfig({}), ...options.config };
  const app = createApp({ ...options, config, db });
  const server = await new Promise(resolve => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
  });
  const base = 'http://127.0.0.1:' + server.address().port;
  return {
    db, config,
    async send(path, { method = 'GET', body, token, headers = {} } = {}) {
      if (token) headers.authorization = 'Bearer ' + token;
      if (body && typeof body === 'object') {
        headers['content-type'] = 'application/json';
        body = JSON.stringify(body);
      }
      return fetch(base + path, { method, headers, body, redirect: 'manual' });
    },
    async close() {
      await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
      if (db.isOpen) db.close();
    }
  };
}

let fixture;
let adminToken;
let userToken;

async function login(app, credentials) {
  const response = await app.send('/auth/login', { method: 'POST', body: credentials });
  assert.equal(response.status, 200);
  return response.json();
}

before(async () => {
  fixture = await start({
    fetchWeather: async (url, { signal }) => {
      assert.equal(url.hostname, 'api.open-meteo.com');
      assert.equal(url.searchParams.get('timezone'), 'Asia/Almaty');
      assert.ok(signal instanceof AbortSignal);
      return Response.json({ current: { temperature_2m: 5.1, wind_speed_10m: 9.2, time: '2026-12-10T11:30', weather_code: 2 } });
    }
  });
  [adminToken, userToken] = (await Promise.all([login(fixture, admin), login(fixture, user)])).map(result => result.token);
});
after(() => fixture?.close());

test('01 тіркелу және role өрісі арқылы құқық көтеруге тыйым салу', async () => {
  const response = await fixture.send('/auth/register', { method: 'POST', body: { ...newUser, role: 'admin' } });
  assert.equal(response.status, 201);
  const result = await response.json();
  assert.equal(result.role, 'user');
  assert.equal(result.email, newUser.email);
  assert.ok(!Object.hasOwn(result, 'passwordHash'));
  const saved = fixture.db.prepare('SELECT passwordHash FROM users WHERE id = ?').get(result.id);
  assert.match(saved.passwordHash, /^\$2[ab]\$/);
});

test('02 жарамсыз пошта 422', async () => {
  const response = await fixture.send('/auth/register', { method: 'POST', body: { ...newUser, email: 'invalid' } });
  assert.equal(response.status, 422);
  assert.equal((await response.json()).error.status, 422);
});

test('03 қайталанған тіркелу 409', async () => {
  const response = await fixture.send('/auth/register', { method: 'POST', body: { ...newUser, email: 'ARMAN@example.test' } });
  assert.equal(response.status, 409);
});

test('04 жүйеге кіру және бір сағаттық JWT', async () => {
  const result = await login(fixture, admin);
  const claims = jwt.decode(result.token);
  assert.equal(result.user.role, 'admin');
  assert.equal(result.expiresIn, 3600);
  assert.equal(claims.exp - claims.iat, 3600);
});

test('05 қате құпиясөз 401', async () => {
  assert.equal((await fixture.send('/auth/login', { method: 'POST', body: { ...user, password: 'Incorrect!' } })).status, 401);
});

test('06 токенсіз сұрау 401', async () => {
  const response = await fixture.send('/api/profile');
  assert.equal(response.status, 401);
  assert.equal(response.headers.get('www-authenticate'), 'Bearer');
});

test('07 жарамсыз және мерзімі өткен токен 401', async () => {
  const expired = jwt.sign({}, fixture.config.secret, {
    subject: '1', issuer: 'student-management-system', audience: 'student-management-system', expiresIn: -1
  });
  for (const token of ['invalid.jwt.token', expired]) {
    assert.equal((await fixture.send('/api/profile', { token })).status, 401);
  }
});

test('08 профиль деректері', async () => {
  const response = await fixture.send('/api/profile', { token: userToken });
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.email, user.email);
  assert.equal(result.role, 'user');
});

test('09 студент қосуға пайдаланушыға тыйым салынған', async () => {
  assert.equal((await fixture.send('/api/students', { method: 'POST', token: userToken, body: studentInput })).status, 403);
});

let studentId;
test('10 әкімші студент қосады', async () => {
  const response = await fixture.send('/api/students', { method: 'POST', token: adminToken, body: studentInput });
  assert.equal(response.status, 201);
  const result = await response.json();
  studentId = result.id;
  assert.equal(result.email, studentInput.email);
  assert.equal(response.headers.get('location'), '/api/students/' + studentId);
});

test('11 әкімші студентті өңдейді', async () => {
  const response = await fixture.send('/api/students/' + studentId, { method: 'PUT', token: adminToken, body: { ...studentInput, firstName: 'Айдар' } });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).firstName, 'Айдар');
});

test('12 әкімші студентті жояды', async () => {
  assert.equal((await fixture.send('/api/students/' + studentId, { method: 'DELETE', token: adminToken })).status, 204);
  assert.equal((await fixture.send('/api/students/' + studentId)).status, 404);
});

test('13 ресурс табылмады 404', async () => {
  assert.equal((await fixture.send('/api/students/999999')).status, 404);
});

test('14 өзінің оқу жазбасының CRUD операциялары', async () => {
  const created = await fixture.send('/api/notes', { method: 'POST', token: userToken, body: { ...noteInput, userId: 1 } });
  assert.equal(created.status, 201);
  const note = await created.json();
  const profile = await (await fixture.send('/api/profile', { token: userToken })).json();
  assert.equal(note.userId, profile.id);
  const apiPath = '/api/notes/' + note.id;
  assert.equal((await fixture.send(apiPath, { token: userToken })).status, 200);
  const list = await (await fixture.send('/api/notes', { token: userToken })).json();
  assert.ok(list.some(item => item.id === note.id));
  const update = await fixture.send(apiPath, { method: 'PUT', token: userToken, body: { ...noteInput, title: 'REST API' } });
  assert.equal(update.status, 200);
  assert.equal((await update.json()).title, 'REST API');
  assert.equal((await fixture.send(apiPath, { method: 'DELETE', token: userToken })).status, 204);
  assert.equal((await fixture.send(apiPath, { token: userToken })).status, 404);
});

test('15 бөгде жазбаны көруге, өңдеуге және жоюға тыйым салынған', async () => {
  const response = await fixture.send('/api/notes', { method: 'POST', token: adminToken, body: noteInput });
  assert.equal(response.status, 201);
  const note = await response.json();
  const apiPath = '/api/notes/' + note.id;
  for (const method of ['GET', 'PUT', 'DELETE']) {
    assert.equal((await fixture.send(apiPath, { method, token: userToken, body: method === 'PUT' ? noteInput : undefined })).status, 403);
  }
  const list = await (await fixture.send('/api/notes', { token: userToken })).json();
  assert.ok(!list.some(item => item.id === note.id));
  assert.equal((await fixture.send(apiPath, { token: adminToken })).status, 200);
});

test('16 Open-Meteo жауабын өңдеу (басқарылатын жауап)', async () => {
  const response = await fixture.send('/api/weather');
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.condition, 'Ала бұлтты');
  assert.equal(result.temperature, 5.1);
  assert.equal(result.windSpeed, 9.2);
  assert.equal(result.observedAt, '2026-12-10T11:30');
  assert.ok(Number.isFinite(Date.parse(result.fetchedAt)));
});

test('17 сыртқы қызметтің таймауты мен HTTP қатесі 503', async () => {
  const failure = await start({ fetchWeather: async () => new Response(null, { status: 502 }) });
  const timeout = await start({
    weatherTimeout: 25,
    fetchWeather: (url, { signal }) => new Promise((resolve, reject) => {
      signal.addEventListener('abort', () => reject(signal.reason), { once: true });
    })
  });
  try {
    for (const app of [failure, timeout]) {
      const response = await app.send('/api/weather');
      assert.equal(response.status, 503);
      assert.equal((await response.json()).error.status, 503);
    }
  } finally {
    await Promise.all([failure.close(), timeout.close()]);
  }
});

test('18 XML маршруты, мазмұны және таңбаларды алмастыру', async () => {
  const created = await fixture.send('/api/students', { method: 'POST', token: adminToken, body: { ...studentInput, firstName: '<A&B>' } });
  assert.equal(created.status, 201);
  const added = await created.json();
  try {
    const response = await fixture.send('/api/students/xml');
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /application\/xml/);
    const xml = await response.text();
    assert.match(xml, /<students><student>/);
    assert.match(xml, /&lt;A&amp;B&gt;/);
  } finally {
    await fixture.send('/api/students/' + added.id, { method: 'DELETE', token: adminToken });
  }
});

test('19 Swagger беті, жергілікті скрипті және OpenAPI JSON', async () => {
  const page = await fixture.send('/api-docs');
  assert.equal(page.status, 200);
  assert.match(await page.text(), /id="swagger-ui"/);
  assert.equal((await fixture.send('/api-docs/assets/swagger-ui-bundle.js')).status, 200);
  const response = await fixture.send('/api/openapi.json');
  assert.equal(response.status, 200);
  const spec = await response.json();
  assert.equal(spec.components.securitySchemes.bearerAuth.scheme, 'bearer');
  assert.ok(spec.paths['/api/students/{id}'].delete);
});

test('20 оқшауланған қолданбадағы SQLite қатесі 500', async () => {
  const errors = [];
  const app = await start({ logger: { error: error => errors.push(error) } });
  try {
    app.db.close();
    const response = await app.send('/api/students');
    assert.equal(response.status, 500);
    assert.deepEqual(await response.json(), { error: { status: 500, message: 'Серверде ішкі қате пайда болды.' } });
    assert.equal(errors.length, 1);
  } finally {
    await app.close();
  }
});

test('21 ақаулы JSON және жарамсыз ID 400', async () => {
  const badJson = await fixture.send('/auth/login', { method: 'POST', body: '{', headers: { 'content-type': 'application/json' } });
  assert.equal(badJson.status, 400);
  assert.equal((await badJson.json()).error.status, 400);
  assert.equal((await fixture.send('/api/students/abc')).status, 400);
});

test('22 аутентификация сұраулары шектен асқанда 429', async () => {
  const app = await start({ config: { authLimit: 1 } });
  try {
    await login(app, user);
    const response = await app.send('/auth/login', { method: 'POST', body: user });
    assert.equal(response.status, 429);
    assert.ok(response.headers.get('retry-after'));
  } finally {
    await app.close();
  }
});

test('23 браузер арқылы тіркелу, кіру, профиль және шығу', async () => {
  assert.match(await (await fixture.send('/')).text(), /id="weather"/);
  assert.match(await (await fixture.send('/students')).text(), /Аружан/);
  assert.equal((await fixture.send('/students/1')).status, 200);
  const headers = { 'content-type': 'application/x-www-form-urlencoded' };
  const form = new URLSearchParams({ ...newUser, email: 'browser@example.test' });
  const registration = await fixture.send('/auth/register', { method: 'POST', body: form.toString(), headers });
  assert.equal(registration.status, 303);
  assert.equal(registration.headers.get('location'), '/login?registered=1');
  const signIn = await fixture.send('/auth/login', { method: 'POST', body: form.toString(), headers });
  assert.equal(signIn.status, 303);
  const cookie = signIn.headers.get('set-cookie');
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Strict/);
  const session = { cookie: cookie.split(';')[0] };
  const profile = await fixture.send('/profile', { headers: session });
  assert.equal(profile.status, 200);
  assert.match(await profile.text(), /browser@example.test/);
  assert.equal((await fixture.send('/notes', { headers: session })).status, 200);
  assert.equal((await fixture.send('/students/new', { headers: session })).status, 403);
  const logout = await fixture.send('/logout', { method: 'POST', headers: session });
  assert.equal(logout.status, 303);
  assert.match(logout.headers.get('set-cookie'), /sms_session=;/);
});

test('24 анықтамалықтарды өзгерту құқығы және SQLite шектеулері', async () => {
  const grade = { studentId: 99999, subjectId: 1, score: 70 };
  const body = { name: 'EX-2401', program: 'Тестілеу' };
  assert.equal((await fixture.send('/api/groups', { method: 'POST', token: userToken, body })).status, 403);
  const response = await fixture.send('/api/groups', { method: 'POST', token: adminToken, body });
  assert.equal(response.status, 201);
  const group = await response.json();
  assert.equal((await fixture.send('/api/groups/' + group.id, { method: 'DELETE', token: adminToken })).status, 204);
  assert.equal((await fixture.send('/api/grades', { method: 'POST', token: adminToken, body: grade })).status, 409);
  assert.equal((await fixture.send('/api/groups/1', { method: 'DELETE', token: adminToken })).status, 409);
});

test('25 өндірісте демо тіркелгі жоқ және cookie Secure атрибутын қолданады', async () => {
  const config = loadConfig({ NODE_ENV: 'production', JWT_SECRET: 'a'.repeat(40), ADMIN_EMAIL: 'prod@example.test', ADMIN_PASSWORD: 'UniqueProdExample!27', DEMO_ACCOUNTS: 'true' });
  const app = await start({ config });
  try {
    assert.equal((await app.send('/auth/login', { method: 'POST', body: admin })).status, 401);
    const response = await app.send('/auth/login', {
      method: 'POST', body: 'email=prod%40example.test&password=UniqueProdExample%2127',
      headers: { 'content-type': 'application/x-www-form-urlencoded' }
    });
    assert.equal(response.status, 303);
    assert.match(response.headers.get('set-cookie'), /Secure/);
  } finally {
    await app.close();
  }
});

test('26 бөгде сайттан браузер формасын жіберуге тыйым салынған', async () => {
  const response = await fixture.send('/auth/login', {
    method: 'POST', body: 'email=user%40example.test&password=DemoUser%212026',
    headers: { 'content-type': 'application/x-www-form-urlencoded', origin: 'https://other.example.test' }
  });
  assert.equal(response.status, 403);
});

test('27 әкімші студентті браузер формасымен қосады, өңдейді және жояды', async () => {
  const headers = { 'content-type': 'application/x-www-form-urlencoded' };
  const login = await fixture.send('/auth/login', { method: 'POST', body: new URLSearchParams(admin).toString(), headers });
  assert.equal(login.status, 303);
  headers.cookie = login.headers.get('set-cookie').split(';')[0];
  assert.equal((await fixture.send('/students/new', { headers })).status, 200);
  const input = new URLSearchParams({ ...studentInput, studentNumber: 'BROWSER-1' });
  const created = await fixture.send('/students', { method: 'POST', headers, body: input.toString() });
  assert.equal(created.status, 303);
  const student = created.headers.get('location');
  const form = await fixture.send(student + '/edit', { headers });
  assert.match(await form.text(), /BROWSER-1/);
  input.set('firstName', 'Әсел');
  assert.equal((await fixture.send(student + '/edit', { method: 'POST', headers, body: input.toString() })).status, 303);
  assert.match(await (await fixture.send(student, { headers })).text(), /Әсел/);
  assert.equal((await fixture.send(student + '/delete', { method: 'POST', headers })).status, 303);
  assert.equal((await fixture.send(student, { headers })).status, 404);
});

test('28 өшірілген тіркелгінің JWT токені қайта қолданылған ID-мен жарамсыз', async () => {
  const credentials = { ...newUser, email: 'deleted@example.test' };
  const account = await (await fixture.send('/auth/register', { method: 'POST', body: credentials })).json();
  const session = await login(fixture, credentials);
  assert.equal((await fixture.send('/api/users/' + account.id, { method: 'DELETE', token: adminToken })).status, 204);
  const replacement = await (await fixture.send('/auth/register', {
    method: 'POST', body: { ...credentials, email: 'replacement@example.test' }
  })).json();
  assert.equal(replacement.id, account.id);
  assert.equal((await fixture.send('/api/profile', { token: session.token })).status, 401);
});
