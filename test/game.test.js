const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');

test('playable shell and plugin surface exist', () => {
  assert.match(fs.readFileSync(path.join(root, 'index.html'), 'utf8'), /id="spin"/);
  assert.match(fs.readFileSync(path.join(root, 'app.js'), 'utf8'), /window\.Slotpocalypse/);
  assert.match(fs.readFileSync(path.join(root, 'app.js'), 'utf8'), /register\(plugin\)/);
});
