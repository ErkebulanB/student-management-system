const { createHash } = require('node:crypto');
const bcrypt = require('bcryptjs');
const { HttpError } = require('../errors');
const { emailOf, requiredText, idOf } = require('./students');

const rounds = 10;
const demoUsers = [
  { name: 'Жүйе әкімшісі', email: 'admin@example.test', password: 'DemoAdmin!2026', role: 'admin' },
  { name: 'Демо пайдаланушы', email: 'user@example.test', password: 'DemoUser!2026', role: 'user' }
];

function validPassword(password) {
  return typeof password === 'string' && password.length >= 8 && Buffer.byteLength(password) <= 72;
}

function usersModel(db, config) {
  const selectPublic = 'SELECT id, name, email, role FROM users';
  const credentialById = db.prepare('SELECT passwordHash FROM users WHERE id = ?');
  const byEmail = db.prepare('SELECT * FROM users WHERE email = ?');
  const insert = db.prepare('INSERT INTO users (name, email, passwordHash, role) VALUES (?, ?, ?, ?)');
  const get = id => db.prepare(selectPublic + ' WHERE id = ?').get(id);

  if (config.production) {
    db.prepare("DELETE FROM users WHERE email IN ('admin@example.test', 'user@example.test') AND email <> ?").run(config.adminEmail);
  }
  const seeds = config.demo ? [...demoUsers] : [];
  if (config.adminEmail) {
    seeds.push({ name: 'Жүйе әкімшісі', email: emailOf(config.adminEmail), password: config.adminPassword, role: 'admin' });
  }
  for (const account of seeds) {
    const current = byEmail.get(account.email);
    if (!current) {
      insert.run(account.name, account.email, bcrypt.hashSync(account.password, rounds), account.role);
    } else if (account.password === config.adminPassword &&
               (current.role !== 'admin' || !bcrypt.compareSync(account.password, current.passwordHash))) {
      db.prepare("UPDATE users SET passwordHash = ?, role = 'admin' WHERE id = ?").run(bcrypt.hashSync(account.password, rounds), current.id);
    }
  }
  function requireUser(id) {
    const user = get(idOf(id));
    if (!user) throw new HttpError(404, 'Пайдаланушы табылмады.');
    return user;
  }

  const dummyHash = bcrypt.hashSync('constant-time-password-check', rounds);
  return {
    get,
    credentialVersion(id) {
      const credentials = credentialById.get(id);
      return credentials && createHash('sha256').update(credentials.passwordHash).digest('base64url');
    },
    requireUser,
    update(actor, id, input = {}) {
      const user = requireUser(id);
      const name = requiredText(input.name, 'Аты', 100);
      const email = emailOf(input.email);
      if (!['admin', 'user'].includes(input.role)) throw new HttpError(422, 'Рөл жарамсыз.');
      if (user.id === actor.id && input.role !== actor.role) throw new HttpError(409, 'Өз әкімші рөліңізді өзгерте алмайсыз.');
      db.prepare('UPDATE users SET name = ?, email = ?, role = ? WHERE id = ?').run(name, email, input.role, user.id);
      return get(user.id);
    },
    remove(actor, id) {
      const user = requireUser(id);
      if (user.id === actor.id) throw new HttpError(409, 'Өз тіркелгіңізді жоя алмайсыз.');
      db.prepare('DELETE FROM users WHERE id = ?').run(user.id);
    },
    list: () => db.prepare(selectPublic + ' ORDER BY id').all(),
    async register(input = {}) {
      const name = requiredText(input.name, 'Аты', 100);
      const email = emailOf(input.email);
      if (!validPassword(input.password)) throw new HttpError(422, 'Құпиясөз кемінде 8 таңба және ең көбі 72 байт болуы керек.');
      const hash = await bcrypt.hash(input.password, rounds);
      return get(insert.run(name, email, hash, 'user').lastInsertRowid);
    },
    async login(input = {}) {
      const email = emailOf(input.email);
      const user = byEmail.get(email);
      const password = typeof input.password === 'string' && Buffer.byteLength(input.password) <= 72 ? input.password : '';
      const valid = await bcrypt.compare(password, user?.passwordHash || dummyHash);
      if (!user || !password || !valid) throw new HttpError(401, 'Электрондық пошта немесе құпиясөз қате.');
      return get(user.id);
    }
  };
}

module.exports = { usersModel };
