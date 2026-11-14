/* Keep the runtime copy in sync with the editable voice-library catalog. */
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const file = path.join(root, 'shared/learner-profile.js');
const library = JSON.parse(fs.readFileSync(path.join(root, 'shared/vocabulary-voice-library.json'), 'utf8'));
const source = fs.readFileSync(file, 'utf8');
const pattern = /(?<=  const vocabularyVoiceLibrary = )\{[^\n]*\}(?=;)/;
if (!pattern.test(source)) throw new Error('Voice library runtime anchor not found');
for (const [word, target] of Object.entries(library.entries)) {
  if (word !== word.toLowerCase() || !fs.existsSync(path.join(root, target))) throw new Error(`Invalid voice entry: ${word}`);
}
fs.writeFileSync(file, source.replace(pattern, () => JSON.stringify(library.entries)));
console.log(`Synchronized ${Object.keys(library.entries).length} voice entries.`);
