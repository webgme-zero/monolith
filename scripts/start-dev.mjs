/**
 * Starts webgme-engine (`serve-engine`, does not wipe DB unless you pass MONOLITH_SEED=1).
 * Waits until port 8888 is open, then runs the Vite dev server.
 */
import { spawn } from 'node:child_process';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MONO_ROOT = path.join(__dirname, '..');

async function sleep(ms) {
  await new Promise((r) => setTimeout(r, ms));
}

async function waitForPort(port, host = '127.0.0.1', maxMs = 120000) {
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
  throw new Error(`Nothing listening on ${host}:${port} within ${maxMs}ms`);
}

const seed = process.argv.includes('--seed');

const env = {
  ...process.env,
  MONOLITH_SKIP_SEED: seed ? '0' : process.env.MONOLITH_SKIP_SEED ?? '1'
};

const engine = spawn(process.execPath, [path.join(__dirname, 'serve-engine.mjs')], {
  cwd: MONO_ROOT,
  stdio: 'inherit',
  env
});

engine.on('error', (err) => {
  console.error(err);
  process.exit(1);
});

void waitForPort(8888)
  .then(() => {
    const vite = spawn('npm', ['run', 'dev', '-w', '@monolith/client'], {
      cwd: MONO_ROOT,
      stdio: 'inherit',
      shell: process.platform === 'win32'
    });
    vite.on('exit', (code) => {
      engine.kill();
      process.exit(code ?? 0);
    });
    process.on('SIGINT', () => {
      vite.kill('SIGINT');
      engine.kill('SIGINT');
    });
  })
  .catch((e) => {
    console.error(e);
    engine.kill();
    process.exit(1);
  });
