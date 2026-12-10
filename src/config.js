const { randomBytes } = require('node:crypto');

function loadConfig(env = process.env) {
  const production = env.NODE_ENV === 'production';
  const adminEmail = env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = env.ADMIN_PASSWORD;
  const demo = !production && env.DEMO_ACCOUNTS !== 'false';
  if (production && (!env.JWT_SECRET || Buffer.byteLength(env.JWT_SECRET) < 32)) {
    throw new Error('JWT_SECRET кемінде 32 байт болуы керек.');
  }
  if (Boolean(adminEmail) !== Boolean(adminPassword) || (production && !adminEmail)) {
    throw new Error('ADMIN_EMAIL және ADMIN_PASSWORD бірге берілуі керек.');
  }
  if (production && ['admin@example.test', 'user@example.test'].includes(adminEmail)) {
    throw new Error('Жария әкімшіге жергілікті демо мекенжайын қолданбаңыз.');
  }
  if (adminPassword && (adminPassword.length < 14 || Buffer.byteLength(adminPassword) > 72 || /^ExampleOnly|^DemoAdmin!2026$|^DemoUser!2026$/i.test(adminPassword))) {
    throw new Error('ADMIN_PASSWORD үшін 14–72 байттық бірегей құпиясөз енгізіңіз.');
  }
  return {
    production, demo, adminEmail, adminPassword,
    secret: env.JWT_SECRET || randomBytes(32),
    databasePath: env.DATABASE_PATH || 'data/student-management.sqlite',
    trustProxy: production && env.TRUST_PROXY === '1',
    tokenTtl: 3600
  };
}

module.exports = { loadConfig };
