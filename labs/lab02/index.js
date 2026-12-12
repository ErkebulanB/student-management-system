const fs = require('node:fs');
const { EventEmitter } = require('node:events');
const { PassThrough } = require('node:stream');
const { execFileSync } = require('node:child_process');
const greet = require('./greet');

async function demo(name = 'Али') {
  global.labGreeting = 'Hello, Node.js!';
  const output = [global.labGreeting, process.version, process.env.npm_config_user_agent?.split(' ')[0] || 'npm ' + execFileSync('npm', ['-v'], {encoding:'utf8'}).trim()];
  const events = new EventEmitter();
  events.on('welcome', value => output.push(greet(value)));
  events.emit('welcome', name);
  const file = require.resolve('./greet');
  output.push(fs.readFileSync(file, 'utf8'));
  const stream = fs.createReadStream(file).pipe(new PassThrough());
  for await (const chunk of stream) output.push(chunk.toString());
  return output;
}
module.exports = demo;
if (require.main === module) demo(process.argv[2]).then(console.log);
