/**
 * Seeds MongoDB using webgme-engine test helpers (import EmptyProject.webgmex as "GMEConcepts").
 * Run from repo root after `docker compose up -d mongo`.
 */
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MONO_ROOT = path.join(__dirname, '..');
const ENGINE =
  process.env.MONOLITH_WEBGME_ENGINE_PATH ??
  process.env.WEBGME_ENGINE_PATH ??
  path.join(MONO_ROOT, '..', 'webgme-engine');

function envWithoutWebgmePoison(base) {
  const e = { ...base };
  delete e.WEBGME_ENGINE_PATH;
  return e;
}

const seedCjs = path.join(__dirname, 'seed-projects.cjs');

export function seedProjects(options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(
      process.execPath,
      [seedCjs, ...(options.projectName ? [`--project=${options.projectName}`] : [])],
      {
        stdio: 'inherit',
        env: {
          ...envWithoutWebgmePoison(process.env),
          NODE_ENV: 'test',
          MONOLITH_WEBGME_ENGINE_PATH: ENGINE
        },
        cwd: MONO_ROOT
      }
    );
    child.on('exit', (code) =>
      code === 0 ? resolve() : reject(new Error(`seed-projects exited ${code}`))
    );
  });
}

seedProjects().catch((err) => {
  console.error(err);
  process.exit(1);
});
