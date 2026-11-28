import { mkdir, cp, copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
const output = path.join(root, 'dist');
await mkdir(output, {recursive: true});
for (const name of ['index.html', 'styles.css', 'app.js', 'favicon.svg', '.nojekyll']) {
  await copyFile(path.join(root, name), path.join(output, name));
}
for (const name of ['data', 'videos', 'posters']) {
  await cp(path.join(root, name), path.join(output, name), {recursive: true});
}
console.log('Static website built in dist/ (no dependencies).');
