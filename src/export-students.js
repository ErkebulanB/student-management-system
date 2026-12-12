const { DatabaseSync } = require('node:sqlite');
const { createWriteStream, mkdirSync } = require('node:fs');
const { pipeline } = require('node:stream/promises');
const { studentsModel } = require('./models/students');
const { serialize } = require('./services/export');

async function exportStudents(format = 'csv') {
  if (!['csv','json'].includes(format)) throw Error('csv немесе json таңдаңыз.');
  const db = new DatabaseSync(process.env.DATABASE_PATH || 'data/student-management.sqlite', { readOnly: true });
  try {
    const rows = studentsModel(db).list();
    mkdirSync('data/exports', { recursive: true, mode: 0o700 });
    const file = 'data/exports/students-' + Date.now() + '.' + format;
    await pipeline(serialize(rows, format), createWriteStream(file, { flags: 'wx', mode: 0o600 }));
    console.log(file, rows.length);
  } finally { db.close(); }
}
exportStudents(process.argv[2]).catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
