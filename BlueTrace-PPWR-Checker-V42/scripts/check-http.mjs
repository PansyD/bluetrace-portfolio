import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { listFiles, serve, types } from './serve.mjs';

const output = new URL('../dist/', import.meta.url);
const root = fileURLToPath(output);
const server = await serve(root, 0);
try {
  const origin = 'http://127.0.0.1:' + server.address().port;
  const files = await listFiles(root);
  const routes = [];
  for (const file of files) {
    const path = '/' + file.replace(/(^|\/)index\.html$/, '$1');
    const response = await fetch(origin + path);
    assert.equal(response.status, 200, path);
    assert.equal(response.headers.get('content-type'), types[extname(file)], path);
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), await readFile(new URL(file, output)), path);
    if (path.endsWith('/')) routes.push(path);
  }
  for (const path of ['/checker', '/contact', '/timeline']) {
    const response = await fetch(origin + path, { redirect: 'manual' });
    assert.equal(response.headers.get('location'), path + '/');
    assert.equal(response.status, 308);
  }
  assert.equal((await fetch(origin + '/no-such-page')).status, 404);
  console.log(files.length + ' static responses matched their files. Directory routes: ' + routes.join(', '));
} finally {
  await new Promise(resolve => server.close(resolve));
}
