const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const out = path.join(root, 'www');
const excluded = new Set(['.git', '.github', 'android', 'node_modules', 'www', 'scripts']);

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const name of fs.readdirSync(root)) {
  if (excluded.has(name) || name === 'package-lock.json') continue;
  fs.cpSync(path.join(root, name), path.join(out, name), { recursive: true });
}
console.log(`Prepared offline web bundle at ${out}`);
