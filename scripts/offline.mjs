import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const files = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && f.name !== 'sw.js')
  .map((f) => (f.parentPath + '/' + f.name).replaceAll('\\', '/').slice(5));
const hash = createHash('sha256');
for (const f of files) hash.update(f).update(readFileSync('dist/' + f));
writeFileSync(
  'dist/sw.js',
  'const files=' +
    JSON.stringify(files) +
    ',version="' +
    hash.digest('hex') +
    '";\n' +
    readFileSync('scripts/sw.js', 'utf8'),
);
