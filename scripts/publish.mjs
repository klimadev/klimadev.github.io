import { cp, readdir, rm } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const dist = new URL('../dist/', import.meta.url);

for (const entry of await readdir(dist)) {
  const destination = new URL(entry, root);
  await rm(destination, { recursive: true, force: true });
  await cp(new URL(entry, dist), destination, { recursive: true });
}
