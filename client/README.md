# Monolith WebGME client (Vite)

## Prerequisites (integration)

From the monolith workspace root:

```bash
npm install
cd ../webgme-engine && npm install && cd -
```

The Vitest **`global-setup`** and **`seed`** scripts invoke **`webgme-engine`** through CommonJS loaders. This checkout pins **`mime@^3`** and **`chai@^4`** in **`webgme-engine`** (instead of ESM-only newer majors) so **`test/_globals.js`** and the server **`require()`** graph run under Node 20.

**`MONOLITH_WEBGME_ENGINE_PATH`** is the safest way to point at the engine clone if your environment exports **`WEBGME_*`** keys: passing **`WEBGME_ENGINE_PATH`** into **`webgme-engine/config`** is interpreted by **`overridefromenv.js`** as **`config.ENGINE.PATH`** and fails validation — monolith scripts therefore resolve the path locally but **`delete WEBGME_ENGINE_PATH`** before spawning **`webgme-engine`** children.

Vitest **`test/global-setup.mjs`** calls **`npm run docs`** under **`webgme-engine`** when **`docs/source/index.html`** is missing so the **`/api`** metadata field **`source_code_documentation_url`** resolves to **`HTTP 200`**. Prefer keeping a built **`webgme-engine/docs`** checkout (or **`npm run docs`** once) locally so CI does not regenerate JSDoc on every run.

The **`@monolith/client`** workspace package runs **`postinstall`: `playwright install chromium`**. Use **`PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1`** in CI shells that should not fetch browsers automatically.

## Development

From this directory (`client/`):

```bash
npm install
npm run dev
```

The dev server listens on port **5173** and proxies API traffic to the WebGME engine on **127.0.0.1:8888** (see `vite.config.ts`). Run a WebGME engine instance separately, or use the browser-test flow below which starts one.

## Browser tests (Vitest + Playwright)

Browser tests reproduce the upstream **webgme** Karma specs under `test-karma/` (see comments in `test/integration.browser.spec.ts`).

Requirements for **`npm run test:browser`**:

- **Docker** for Mongo (`docker compose` from the monolith repo root unless **`MONOLITH_SKIP_DOCKER=1`**)
- **`webgme-engine`** beside the monolith root (`../webgme-engine`) or **`MONOLITH_WEBGME_ENGINE_PATH`** (**`WEBGME_ENGINE_PATH`** is read only for locating the checkout on the monolith side; never forwarded into spawned engine processes).

`vitest.config.ts` runs **`test/global-setup.mjs`** before Chromium:

- start Mongo (**`MONOLITH_SKIP_DOCKER=1`** skips compose if Mongo is already running)
- run **`scripts/seed-projects.cjs`** (**`MONOLITH_SKIP_SEED=1`** skips import)
- ensure **`docs/source/index.html`** exists (runs **`npm run docs`** in the engine checkout if absent)
- start **`webgme-engine`** with **`NODE_ENV=test`**, **`WEBGME_server_port`** matching **`MONOLITH_ENGINE_PORT`**

Then run tests:

```bash
npm run test:browser
```

Optional environment variables:

- **`MONOLITH_ENGINE_PORT`** (default **`8888`**) — must match **`WEBGME_server_port`** passed to **`start_server.js`**
- **`MONOLITH_MONGO_PORT`** (default **`27017`**) — used only while waiting for Mongo TCP

## Typecheck and lint

`tsconfig.json` intentionally keeps permissive **`"strict": false`** while the AMD→ESM port still lands; bulky vendor blobs are **`exclude`**d from **`tsc`**. **`npm run typecheck`** also fails if **`grep`** finds a line-start **`define(`** in sources other than **`bower_components`** and **`.ejs`** templates (those still legitimately emit AMD), or **`@ts-nocheck` / `@ts-ignore`** anywhere under **`src/`**.

```bash
npm run typecheck
npm run lint
```
