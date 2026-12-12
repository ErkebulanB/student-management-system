const { createApp } = require('./app');
const port = Number(process.argv[2] || process.env.PORT || 3000);
const host = process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1';
const app = createApp();
const server = app.listen(port, host, () => console.log('Сервер іске қосылды. Порт ' + port));
server.on('error', error => {
  console.error(port, error.code === 'EADDRINUSE' ? 'порты бос емес' : error.code);
  app.locals.db.close();
  process.exitCode = 1;
});
