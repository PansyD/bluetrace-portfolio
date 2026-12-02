import { cp, rm } from 'node:fs/promises';

const source = new URL('../site/', import.meta.url);
const output = new URL('../dist/', import.meta.url);

// A clean copy preserves all relative URLs and removes stale files from earlier builds.
await rm(output, { recursive: true, force: true });
await cp(source, output, { recursive: true });
console.log('Built site/ into dist/.');
