# monolith

npm workspaces app (client + stub server).

## Prerequisites

- Node 20+ (**20.19+** recommended — matches `webgme-engine` `engines` and several dev dependencies)
- Docker (for MongoDB)
- **`webgme-engine`** clone beside this repo (`../webgme-engine`); run **`npm install`** there once before **`npm run seed`** or **`npm run test`**

## Scripts (root)

- `npm run docker:mongo` — start Mongo 7 (`127.0.0.1:27017`).
- `npm run seed` — clear DB via test helpers & import seed project `GMEConcepts`.
- `npm run engine:start` — docker up (optional), optionally `--seed`, then start webgme-engine on port 8888.
- `npm run dev` — start engine then Vite for `@monolith/client`.

See [`client/README.md`](client/README.md).
