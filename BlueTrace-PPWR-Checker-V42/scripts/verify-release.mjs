import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { listFiles } from './serve.mjs';

const baseline = JSON.parse(await readFile(new URL('../verification/v42-web.json', import.meta.url), 'utf8'));
for (const directory of ['site', 'dist']) {
  const root = new URL('../' + directory + '/', import.meta.url);
  const actual = await listFiles(fileURLToPath(root));
  if (JSON.stringify(actual) !== JSON.stringify(Object.keys(baseline).sort())) throw new Error(directory + ' file list differs from V42');
  for (const file of actual) {
    const hash = createHash('sha256').update(await readFile(new URL(file, root))).digest('hex');
    if (hash !== baseline[file]) throw new Error(directory + '/' + file + ' differs from V42');
  }
  console.log(directory + ': ' + actual.length + ' files match the V42 release.');
}
