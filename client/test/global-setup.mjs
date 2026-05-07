/**
 * Starts Docker MongoDB (optional), seeds the GMEConcepts project, launches webgme-engine
 * standalone (port 8888 by default). Expected for `npm run test:browser`.
 */
import net from 'node:net';
import http from 'node:http';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
/** monolith/repo root */
const MONO_ROOT = path.join(__dirname, '..', '..');
const ENGINE_PATH =
  process.env.MONOLITH_WEBGME_ENGINE_PATH ??
  process.env.WEBGME_ENGINE_PATH ??
  path.join(MONO_ROOT, '..', 'webgme-engine');

function envWithoutWebgmePoison(base) {
  const e = { ...base };
  delete e.WEBGME_ENGINE_PATH;
  return e;
}

const ENGINE_PORT = Number(process.env.MONOLITH_ENGINE_PORT ?? '8888');
const MONGO_PORT = Number(process.env.MONOLITH_MONGO_PORT ?? '27017');

let engineChild;

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitTcp(host, port, maxMs = 90_000) {
  const t0 = Date.now();
  while (Date.now() - t0 < maxMs) {
    const ok = await new Promise((resolve) => {
      const s = net.createConnection({ host, port }, () => {
        s.end();
        resolve(true);
      });
      s.on('error', () => resolve(false));
    });
    if (ok) return;
    await sleep(300);
  }
  throw new Error(`TCP ${host}:${port} not reachable within ${maxMs}ms`);
}

async function waitHttpOk(urlStr, maxMs = 120_000) {
  const t0 = Date.now();
  while (Date.now() - t0 < maxMs) {
    const ok = await new Promise((resolve) => {
      const req = http.get(urlStr, { timeout: 3000 }, (res) => {
        res.resume();
        resolve(res.statusCode !== undefined && res.statusCode > 0 && res.statusCode < 500);
      });
      req.on('error', () => resolve(false));
      req.on('timeout', () => {
        req.destroy();
        resolve(false);
      });
    });
    if (ok) return;
    await sleep(400);
  }
  throw new Error(`HTTP GET ${urlStr} failed within ${maxMs}ms`);
}

async function runDockerMongo() {
  await new Promise((resolve, reject) => {
    const p = spawn('docker', ['compose', '-f', 'docker-compose.yml', 'up', '-d', 'mongo'], {
      cwd: MONO_ROOT,
      stdio: 'inherit'
    });
    p.on('exit', (c) => (c === 0 ? resolve() : reject(new Error('docker compose failed'))));
  });
}

async function ensureEngineDocsBuilt() {
  const docsHtml = path.join(ENGINE_PATH, 'docs', 'source', 'index.html');
  if (fs.existsSync(docsHtml)) {
    return;
  }
  await new Promise((resolve, reject) => {
    const p = spawn('npm', ['run', 'docs'], {
      cwd: ENGINE_PATH,
      stdio: 'inherit',
      env: envWithoutWebgmePoison(process.env),
      shell: true
    });
    p.on('exit', (c) => (c === 0 ? resolve() : reject(new Error(`webgme-engine "npm run docs" exited ${c}`))));
  });
}

async function runSeed() {
  const seedCjs = path.join(MONO_ROOT, 'scripts', 'seed-projects.cjs');
  await new Promise((resolve, reject) => {
    const p = spawn(process.execPath, [seedCjs], {
      cwd: MONO_ROOT,
      stdio: 'inherit',
      env: {
        ...envWithoutWebgmePoison(process.env),
        NODE_ENV: 'test',
        MONOLITH_WEBGME_ENGINE_PATH: ENGINE_PATH
      }
    });
    p.on('exit', (c) => (c === 0 ? resolve() : reject(new Error(`seed-projects exited ${c}`))));
  });
}

function startEngine() {
  const startServer = path.join(ENGINE_PATH, 'src', 'bin', 'start_server.js');
  engineChild = spawn(process.execPath, [startServer], {
    cwd: ENGINE_PATH,
    detached: true,
    stdio: 'ignore',
    env: {
      ...envWithoutWebgmePoison(process.env),
      NODE_ENV: 'test',
      WEBGME_server_port: String(ENGINE_PORT)
    }
  });
  engineChild.unref();
}

async function stopEngine() {
  if (!engineChild?.pid) return;
  try {
    process.kill(-engineChild.pid, 'SIGTERM');
  } catch {
    try {
      process.kill(engineChild.pid, 'SIGTERM');
    } catch {
      /* ignore */
    }
  }
  engineChild = undefined;
}

export default async function setup() {
  if (process.env.MONOLITH_SKIP_DOCKER !== '1') {
    await runDockerMongo();
  }
  await waitTcp('127.0.0.1', MONGO_PORT);

  if (process.env.MONOLITH_SKIP_SEED !== '1') {
    await runSeed();
  }

  await ensureEngineDocsBuilt();
  startEngine();
  await waitHttpOk(`http://127.0.0.1:${ENGINE_PORT}/api`);

  return async () => {
    await stopEngine();
  };
}
