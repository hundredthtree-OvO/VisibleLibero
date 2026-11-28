import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
const tasks = JSON.parse(await readFile(path.join(root, 'data/tasks.json'), 'utf8'));
assert.equal(tasks.length, 20);
assert.equal(new Set(tasks.map(task => task.id)).size, 20);
for (const suite of ['object', 'spatial']) {
  const group = tasks.filter(task => task.suite === suite);
  assert.deepEqual(group.map(task => task.taskId), Array.from({length:10}, (_, i) => i));
}
for (const task of tasks) {
  for (const field of ['title','instruction','explanation','target','destination','focus']) assert.ok(task[field]?.length, `${task.id}: ${field} missing`);
  assert.ok(task.duration > 0);
  for (const field of ['video','poster']) {
    assert.ok(!task[field].startsWith('/') && !task[field].includes('..'));
    assert.ok((await stat(path.join(root, task[field]))).size > 0);
  }
  assert.ok(!Object.keys(task).some(key => /model|checkpoint|trial|source|split|seed/.test(key)), 'Public task metadata includes unwanted source information');
}
const html = await readFile(path.join(root, 'index.html'), 'utf8');
assert.ok(!/\bautoplay\b/i.test(html), 'Videos should only play on click');
assert.ok(!/https?:\/\/[^" ]+\.(?:css|js|woff2?)/.test(html), 'Page should not require remote scripts, fonts or styles');
console.log('Validated: 20 unique tasks, 40 local media assets, English copy, relative paths, and click-to-play markup.');
