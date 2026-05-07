import Client from 'client/client';
import GMEConcepts from 'js/Utils/GMEConcepts';

/**
 * Parity with upstream webgme `test-karma/`:
 * - test-karma/api/api.spec.js
 * - test-karma/js/Utils/GMEConcepts.spec.js
 *
 * Runs against the Vite dev URL; `global-setup.mjs` must bring up Mongo + seed + engine
 * so `/gmeConfig.json` and `/api` proxy correctly.
 *
 * NOTE: Vitest+B browser may reorder dependency optimization and reload mid-run; HTTP checks
 * that hit the proxied `/api` are placed after the Client integration block for stability.
 */

describe('GMEConcepts', () => {
  interface BrowserClient {
    CONSTANTS: { STORAGE: { PROJECT_ID_SEP: string } };
    connectToDatabase(cb: (err: unknown) => void): void;
    selectProject(projectId: string, branch: null, cb: (err: unknown) => void): void;
    disconnectFromDatabase(cb: (err: unknown) => void): void;
    getActiveProjectId(): string;
    getActiveBranchName(): string;
  }

  const projectName = 'GMEConcepts';
  let client: BrowserClient | undefined;
  let projectId: string;

  beforeAll(
    async () => {
      const res = await fetch('/gmeConfig.json');
      expect(res.ok).toBe(true);
      const gmeConfig = (await res.json()) as Record<string, unknown> & {
        authentication: { guestAccount: string };
      };

      const Ctor = Client as unknown as new (cfg: Record<string, unknown>) => BrowserClient;
      client = new Ctor(gmeConfig);

      projectId =
        gmeConfig.authentication.guestAccount + client.CONSTANTS.STORAGE.PROJECT_ID_SEP + projectName;

      GMEConcepts.initialize(client);

      await new Promise<void>((resolve, reject) => {
        client!.connectToDatabase((err: unknown) => {
          if (err) {
            reject(err);
            return;
          }
          client!.selectProject(projectId, null, (err2: unknown) =>
            err2 ? reject(err2) : resolve()
          );
        });
      });
    },
    120_000
  );

  afterAll(
    async () => {
      if (!client) {
        return;
      }
      await new Promise<void>((resolve, reject) => {
        client!.disconnectFromDatabase((err: unknown) => (err ? reject(err) : resolve()));
      });
    },
    45_000
  );

  it('client should return requested state', () => {
    expect(client!.getActiveProjectId()).toBe(projectId);
    expect(client!.getActiveBranchName()).toBe('master');
  });

  it('isConnection should return false for root node', () => {
    expect(GMEConcepts.isConnection('')).toBe(false);
  });

  it('isValidReplaceableTarget should return false for root node and fco', () => {
    expect(GMEConcepts.isValidReplaceableTarget('', '/1')).toBe(false);
  });
});

describe('API access from webbrowser', () => {
  beforeAll(async () => {
    const res = await fetch('/gmeConfig.json');
    expect(res.ok).toBe(true);
    expect(res.status).toBe(200);
  });

  it('should get source code documentation link', async () => {
    const api = await fetch('/api');
    expect(api.ok).toBe(true);
    expect(api.status).toBe(200);

    const body = (await api.json()) as Record<string, unknown>;
    expect(body).toHaveProperty('source_code_documentation_url');

    const docUrl = body.source_code_documentation_url as string;
    expect(typeof docUrl).toBe('string');

    const doc = await fetch(docUrl);
    expect(doc.ok).toBe(true);
    expect(doc.status).toBe(200);
  });
});
