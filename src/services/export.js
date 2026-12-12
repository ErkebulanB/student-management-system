const { Readable } = require('node:stream');
const { EventEmitter } = require('node:events');
const { fields } = require('../models/students');
const events = new EventEmitter();
events.on('exported', (format, count) => console.info('Экспорт', format, count));

function csvCell(value) {
  const text = String(value).replace(/^([\s]*[=+@-])/, "'$1");
  return '"' + text.replaceAll('"', '""') + '"';
}
function* serialize(rows, format) {
  if (format === 'csv') {
    const columns = ['id', ...fields, 'groupName'];
    yield '\uFEFF' + columns.join(',') + '\r\n';
    for (const row of rows) yield columns.map(key => csvCell(row[key])).join(',') + '\r\n';
  } else {
    yield '[';
    for (const [index, row] of rows.entries()) yield (index ? ',' : '') + JSON.stringify(row);
    yield ']';
  }
}

function download(res, rows, format) {
  res.attachment('students.' + format);
  res.once('finish', () => events.emit('exported', format, rows.length));
  const stream = Readable.from(serialize(rows, format));
  res.once('close', () => stream.destroy());
  stream.on('error', error => res.destroy(error)).pipe(res);
}
module.exports = { download, serialize };
