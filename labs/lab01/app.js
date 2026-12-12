function add(a, b) { return a + b; }
function max(a, b) { return a > b ? a : b; }

function run(input) {
  const score = Number(input);
  if (!String(input).trim() || !Number.isInteger(score) || score < 0 || score > 100)
    throw new Error('0–100 аралығындағы бүтін сан енгізіңіз.');
  const lines = ['Hello, Web Services!'];
  const profile = { name: 'Али', age: 20, specialty: 'IT', gpa: 3.7, active: true };
  for (const [key, value] of Object.entries(profile)) lines.push(key, value, typeof value);
  lines.push(score, score >= 90 ? 'Excellent' : score >= 75 ? 'Good' : score >= 50 ? 'Satisfactory' : 'Fail');
  const resources = ['users', 'products', 'orders', 'payments'];
  let index = 0;
  while (index < resources.length) lines.push(resources[index++]);
  lines.push(resources.length, resources[0], resources.at(-1));
  resources.push('customers');
  lines.push([...resources], resources.includes('orders'));
  const user = { id: 1, name: 'Али', email: 'ali@example.test', age: 20 };
  lines.push({...user});
  user.role = 'user';
  lines.push(user, add(3, 5), max(3, 5));
  const product = { name: 'Кітап', price: 2500 };
  const json = JSON.stringify(product);
  lines.push(json, JSON.parse(json));
  const students = [{ id: 1, name: 'Али', gpa: 3.7 }, { id: 2, name: 'Ая', gpa: 3.2 }];
  lines.push([...students], students.length, students.filter(s => s.gpa >= 3.5), students.find(s => s.id === 2));
  students.push({ id: 3, name: 'Дана', gpa: 3.5 });
  lines.push(JSON.stringify(students));
  return lines;
}
module.exports = run;
if (require.main === module) {
  function print(value) {
    try { for (const line of run(value)) console.log(line); }
    catch (error) { console.error(error.message); process.exitCode = 1; }
  }
  if (process.argv[2] !== undefined) print(process.argv[2]);
  else {
    const reader = require('node:readline').createInterface({ input: process.stdin, output: process.stdout });
    reader.question('Баға: ', value => { reader.close(); print(value); });
  }
}
