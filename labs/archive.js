// Бұрынғы мысалдарды оқшауланған сынақта тексеру.
const express = require('express');
module.exports = function archive() {
  const app = express();
  app.set('view engine', 'ejs');
  app.locals.viewer = undefined;
  app.use((req, res, next) => { res.locals.currentPath = req.path; next(); });
  app.use('/assets', express.static('public'));
  app.use(express.urlencoded({ extended: false }));
  app.use('/labs', require('./router')(app));
  return app;
};
