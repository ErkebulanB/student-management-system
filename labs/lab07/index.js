const { MongoClient } = require('mongodb');
const mongoose = require('mongoose');
const mysql = require('mysql2/promise');
const { Sequelize, DataTypes } = require('sequelize');
const assert = require('node:assert/strict');
const socketPath = require('node:path').resolve('data/lab-sql/mysql.sock');
const database = 'sms_labs';
const uri = 'mongodb://127.0.0.1:27027/' + database;
const options = { serverSelectionTimeoutMS: 1500 };
const password = process.env.LAB_SQL_PASSWORD;
const user = password ? 'lab' : require('node:os').userInfo().username;
const connectionOptions = password ? { host: '127.0.0.1', port: 33064 } : { socketPath };

async function mongodb(write) {
  const client = new MongoClient(uri, options);
  try {
    await client.connect();
    await client.db().command({ ping: 1 });
    if (!write) return;
    const rows = client.db().collection('students');
    const { insertedId } = await rows.insertOne({ name: 'Али' });
    const filter = { _id: insertedId };
    try {
      assert.equal((await rows.findOne(filter)).name, 'Али');
      await rows.updateOne(filter, { $set: { name: 'Дана' } });
      assert.equal((await rows.findOne(filter)).name, 'Дана');
    } finally { await rows.deleteOne(filter); }
    assert.equal(await rows.findOne(filter), null);
  } finally { await client.close(); }
}

async function odm(write) {
  const connection = mongoose.createConnection(uri, options);
  try {
    await connection.asPromise();
    await connection.db.command({ ping: 1 });
    if (!write) return;
    const Student = connection.model('Learner', new mongoose.Schema({ name: { type: String, required: true } }));
    const student = await Student.create({ name: 'Али' });
    try {
      assert.equal((await Student.findById(student.id)).name, 'Али');
      await Student.updateOne({ _id: student.id }, { name: 'Дана' });
      assert.equal((await Student.findById(student.id)).name, 'Дана');
    } finally { await Student.findByIdAndDelete(student.id); }
    assert.equal(await Student.findById(student.id), null);
  } finally { await connection.close(); }
}

async function sql(write) {
  const pool = mysql.createPool({ database, ...connectionOptions, user, password, connectionLimit: 2 });
  try {
    await pool.query('SELECT 1');
    if (!write) return;
    await pool.query('CREATE TABLE IF NOT EXISTS learners (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(80)) CHARACTER SET utf8mb4');
    const [result] = await pool.execute('INSERT INTO learners(name) VALUES (?)', ['Али']);
    const id = result.insertId;
    const read = async () => (await pool.execute('SELECT name FROM learners WHERE id=?', [id]))[0];
    try {
      assert.equal((await read())[0].name, 'Али');
      await pool.execute('UPDATE learners SET name=? WHERE id=?', ['Дана', id]);
      assert.equal((await read())[0].name, 'Дана');
    } finally { await pool.execute('DELETE FROM learners WHERE id=?', [id]); }
    assert.equal((await read()).length, 0);
  } finally { await pool.end(); }
}

async function orm(write) {
  const db = new Sequelize(database, user, password, { dialect: 'mysql', define: { charset: 'utf8mb4' }, ...connectionOptions, dialectOptions: connectionOptions, logging: false });
  try {
    await db.authenticate();
    if (!write) return;
    const Student = db.define('Student', { name: DataTypes.STRING });
    const Profile = db.define('Profile', { StudentId: { type: DataTypes.INTEGER, unique: true } });
    const Grade = db.define('Grade', { score: DataTypes.INTEGER });
    const Subject = db.define('Subject', { title: DataTypes.STRING });
    Student.hasOne(Profile);
    Student.hasMany(Grade);
    Student.belongsToMany(Subject, { through: 'Enrollment' });
    Subject.belongsToMany(Student, { through: 'Enrollment' });
    await db.sync();
    await db.transaction(async transaction => {
      const opts = { transaction };
      const student = await Student.create({ name: 'Али' }, opts);
      await student.createProfile({}, opts);
      for (const score of [85, 90]) await student.createGrade({ score }, opts);
      const subject = await Subject.create({ title: 'HTTP' }, opts);
      await student.addSubject(subject, opts);
      const row = await Student.findByPk(student.id, { ...opts, include: [Profile, Grade, Subject] });
      assert.ok(row.Profile);
      assert.equal(row.Grades.length, 2);
      assert.equal(row.Subjects[0].title, 'HTTP');
      await student.update({ name: 'Дана' }, opts);
      assert.equal((await student.reload(opts)).name, 'Дана');
      await student.removeSubject(subject, opts);
      await subject.destroy(opts);
      await row.Profile.destroy(opts);
      for (const grade of row.Grades) await grade.destroy(opts);
      await student.destroy(opts);
      assert.equal(await Student.findByPk(student.id, opts), null);
    });
  } finally { await db.close(); }
}

const adapters = { MongoDB: mongodb, Mongoose: odm, MySQL: sql, Sequelize: orm };
async function check(write = false) {
  return Promise.all(Object.entries(adapters).map(async ([name, run]) => {
    try {
      await run(write);
      return { name, ok: true, result: write ? 'Али → оқу → Дана → жойылды' : 'Қосылды' };
    } catch (error) {
      if (require.main === module) console.error(error.message);
      return { name, ok: false, result: write ? 'CRUD орындалмады' : 'Қосылу мүмкін болмады' };
    }
  }));
}
module.exports = check;
if (require.main === module) check(true).then(rows => {
  console.table(rows);
  if (rows.some(row => !row.ok)) process.exitCode = 1;
});
