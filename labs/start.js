const { createApp } = require('../src/app');
const { loadConfig } = require('../src/config');
if (process.env.NODE_ENV === 'production') throw Error('Зертхана тек жергілікті режимде ашылады.');
const config = { ...loadConfig({}), labs: true, databasePath: 'data/labs.sqlite' };
const app = createApp({ config });
function localSite(req, res) {
  if (!['localhost:3000', '127.0.0.1:3000'].includes(req.headers.host)) {
    res.writeHead(403);
    return res.end();
  }
  app(req, res);
}
const servers = [
  [3000, require('node:http').createServer(localSite)],
  [3003, require('./lab03/server').createServer()],
  [3004, require('./lab04/server').createServer()]
];
let stopping = false;
function stop() {
  if (stopping) return;
  stopping = true;
  for (const [port, server] of servers) {
    server.close(() => { if (port === 3000) app.locals.db.close(); });
    server.closeAllConnections();
  }
}
for (const [port, server] of servers) {
  server.on('error', error => {
    console.error(port, error.code === 'EADDRINUSE' ? 'порты бос емес' : error.code);
    process.exitCode = 1;
    stop();
  });
  server.listen(port, '127.0.0.1', () => console.log('http://localhost:' + port + (port === 3000 ? '/labs' : '')));
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
