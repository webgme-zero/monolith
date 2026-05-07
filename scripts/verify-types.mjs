/**
 * Phase-3 guard: required ambient / contract declaration files must exist.
 * Content is filled in incrementally; this script only enforces layout.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TYPES = path.join(__dirname, '..', 'client', 'src', 'types');

const required = ['webgme.d.ts', 'client.d.ts', 'core.d.ts', 'storage.d.ts', 'state.d.ts'];

let ok = true;
for (const f of required) {
  const p = path.join(TYPES, f);
  if (!fs.existsSync(p)) {
    console.error(`verify-types: missing ${p}`);
    ok = false;
  }
}
if (!ok) process.exit(1);
console.log('verify-types: required declaration files present');
