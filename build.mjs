import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const output = resolve(root, 'public');

rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });

for (const entry of ['index.html', 'style.css', 'tokens.css', 'base.css', 'script.js', 'assets']) {
  const source = resolve(root, entry);
  const destination = resolve(output, entry);
  cpSync(source, destination, { recursive: true });
}
