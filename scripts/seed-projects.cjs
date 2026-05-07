'use strict';

/**
 *   MONOLITH_WEBGME_ENGINE_PATH — engine repo root (default: sibling ../webgme-engine)
 */
const path = require('path');

const enginePath =
  process.env.MONOLITH_WEBGME_ENGINE_PATH ||
  path.resolve(__dirname, '..', '..', 'webgme-engine');

process.chdir(enginePath);

const fixture = require(path.join(enginePath, 'test', '_globals.js'));
const logger = fixture.logger.fork('monolith:seed');
const gmeConfig = fixture.getGmeConfig();
const PROJECT_NAME = 'GMEConcepts';
const SEED_PATH = path.join(enginePath, 'seeds', 'EmptyProject.webgmex');

fixture
  .clearDBAndGetGMEAuth(gmeConfig, [PROJECT_NAME])
  .then(function onAuth(gmeAuth) {
    const storage = fixture.getMongoStorage(logger, gmeConfig, gmeAuth);
    return storage.openDatabase().then(function () {
      return fixture.importProject(storage, {
        projectSeed: SEED_PATH,
        projectName: PROJECT_NAME,
        branchName: 'master',
        gmeConfig: gmeConfig,
        logger: logger
      }).then(function () {
        return storage.closeDatabase();
      });
    });
  })
  .then(function () {
    /* eslint-disable no-console */
    console.log('[seed-projects]', PROJECT_NAME, 'ready');
    process.exit(0);
  })
  .catch(function (err) {
    /* eslint-disable no-console */
    console.error('[seed-projects]', err);
    process.exit(1);
  });
