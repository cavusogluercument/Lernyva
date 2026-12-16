import { cp, mkdir, rm, stat } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const mobileRoot = resolve(here, '..');
const source = resolve(mobileRoot, '..', 'web');
const destination = resolve(mobileRoot, 'public');

const sourceInfo = await stat(source).catch(() => null);
if (!sourceInfo?.isDirectory()) {
  throw new Error(`BILVION web source directory was not found: ${source}`);
}

await rm(destination, { recursive: true, force: true });
await mkdir(destination, { recursive: true });
await cp(source, destination, { recursive: true, force: true });

const indexInfo = await stat(resolve(destination, 'index.html')).catch(() => null);
if (!indexInfo?.isFile()) {
  throw new Error('Prepared Android web bundle is missing public/index.html');
}

console.log(`Prepared Android web assets from ${source}`);
