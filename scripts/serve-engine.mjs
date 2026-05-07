/**
 * Starts webgme-engine standalone server against Docker MongoDB.
 *
 * Env:
 *   WEBGME_ENGINE_PATH or MONOLITH_WEBGME_ENGINE_PATH — locate engine repo (avoid exporting WEBGME_ENGINE_PATH while running seeded engine; use MONOLITH_WEBGME_ENGINE_PATH instead)
 *   MONOLITH_SKIP_DOCKER - if "1", do not run docker compose
 *   MONOLITH_SKIP_SEED  - if "1", skip DB seed before start
 *
 * Flags: --seed  (force seed, overrides MONOLITH_SKIP_SEED)
 */
import net from 'node:net';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MONO_ROOT = path.join(__dirname, '..');
/** Resolved on the host (may read WEBGME_ENGINE_PATH); never pass WEBGME_ENGINE_PATH into webgme-engine children — see overridefromenv.js */
const ENGINE_PATH =
  process.env.MONOLITH_WEBGME_ENGINE_PATH ??
  process.env.WEBGME_ENGINE_PATH ??
  path.join(MONO_ROOT, '..', 'webgme-engine');

function envWithoutWebgmePoison(base) {
  const e = { ...base };
  delete e.WEBGME_ENGINE_PATH;
  return e;
}

async function sleep(ms) {
  await new Promise((r) => setTimeout(r, ms));
}

async function waitForMongo(host = '127.0.0.1', port = 27017, maxMs = 60000) {
  const deadline = Date.now() + maxMs;
  while (Date.now() < deadline) {
    const ok = await new Promise((resolve) => {
      const s = net.createConnection({ host, port }, () => {
        s.end();
        resolve(true);
      });
      s.on('error', () => resolve(false));
    });
    if (ok) {
      return;
    }
    await sleep(250);
  }
  throw new Error(`Mongo not reachable at ${host}:${port} within ${maxMs}ms`);
}

async function runDockerCompose() {
  await new Promise((resolve, reject) => {
    const p = spawn('docker', ['compose', '-f', 'docker-compose.yml', 'up', '-d', 'mongo'], {
      cwd: MONO_ROOT,
      stdio: 'inherit'
    });
    p.on('exit', (c) => (c === 0 ? resolve() : reject(new Error('docker compose failed'))));
  });
}

async function maybeSeed(forceSeed) {
  const skip = process.env.MONOLITH_SKIP_SEED === '1' && !forceSeed;
  if (skip) {
    return;
  }
  await new Promise((resolve, reject) => {
    const seedCjs = path.join(__dirname, 'seed-projects.cjs');
    const p = spawn(process.execPath, [seedCjs], {
      env: {
        ...envWithoutWebgmePoison(process.env),
        NODE_ENV: 'test',
        MONOLITH_WEBGME_ENGINE_PATH: ENGINE_PATH
      },
      stdio: 'inherit',
      cwd: MONO_ROOT
    });
    p.on('exit', (c) => (c === 0 ? resolve() : reject(new Error('seed exited ' + c))));
  });
}

const forceSeed = process.argv.includes('--seed');

async function main() {
  if (process.env.MONOLITH_SKIP_DOCKER !== '1') {
    await runDockerCompose();
  }
  await waitForMongo();
  await maybeSeed(forceSeed || process.argv.includes('--with-seed'));

  const srv = spawn(process.execPath, ['src/bin/start_server.js'], {
    cwd: ENGINE_PATH,
    stdio: 'inherit',
    env: {
      ...envWithoutWebgmePoison(process.env),
      NODE_ENV: process.env.NODE_ENV ?? 'development'
    }
  });
  srv.on('exit', (code, signal) => {
    process.exit(signal ? 1 : code ?? 0);
  });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
