const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const grade = path.join(root, 'grade/lop8');
const unitsFile = path.join(grade, 'assets/js/units-data.js');
const manifest = path.join(root, 'artifacts/grade8-pencil/prepared.json');
const records = JSON.parse(fs.readFileSync(manifest, 'utf8'));
const context = {window: {}};
vm.runInNewContext(fs.readFileSync(unitsFile, 'utf8'), context);
const units = context.window.DanhGrade8Units;

for (const record of records) {
  const word = units.find(unit => unit.id === record.unit)?.words.find(item => item.id === record.id);
  assert.equal(word?.term, record.term, 'The drawing must match the current vocabulary item');
  const file = fs.readFileSync(path.resolve(grade, record.image));
  assert.equal(createHash('sha256').update(file).digest('hex'), record.sha256);
  word.image = record.image;
}
fs.writeFileSync(unitsFile, `/* Từ và ví dụ tự biên soạn. */\nwindow.DanhGrade8Units = ${JSON.stringify(units, null, 2)};\n`);

for (const name of fs.readdirSync(grade).filter(file => file.endsWith('.html'))) {
  const file = path.join(grade, name);
  const html = fs.readFileSync(file, 'utf8');
  const updated = html.replace(/(\.\/assets\/js\/units-data\.js)(?:\?[^"]*)?"/g, '$1?v=pencil-grade8-20261226"');
  if (html !== updated) fs.writeFileSync(file, updated);
}
console.log(`Applied ${records.length} colored-pencil drawings to Grade 8`);
