'use strict';
// Local profile for the optional WebP check. Keep game rules and files here.
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');

const REVISION = '523e0e49f1f8b31658f267d4bbf9733318e4a02c';
const CAPABILITY = 'webp-asset-manifest-qa';
const ASSETS = path.resolve(__dirname, '../app/src/main/assets');

function loadChecker(toolkit) {
  function blob(file) {
    return execFileSync('git', ['--no-replace-objects', '-C', toolkit, 'cat-file',
      'blob', REVISION + ':' + file], {
      encoding: 'utf8',
      env: {...process.env, GIT_ALLOW_PROTOCOL: '', GIT_NO_LAZY_FETCH: '1'},
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  }
  const catalog = JSON.parse(blob('catalog/capabilities.json'));
  const entry = catalog.capabilities.find(item => item.id === CAPABILITY);
  if (entry?.status !== 'available' || entry.entrypoints.length !== 1) {
    throw new Error('Contrôle WebP indisponible dans le catalogue épinglé.');
  }
  const [file] = entry.entrypoints;
  const local = path.resolve(toolkit, file);
  if (fs.readFileSync(local, 'utf8').replace(/\r\n/g, '\n') !== blob(file)) {
    throw new Error('Le contrôle WebP local diffère de la révision ' + REVISION);
  }
  return require(local);
}

function profile(checker) {
  const assetDir = path.join(ASSETS, 'card-art');
  const read = file => JSON.parse(fs.readFileSync(path.join(assetDir, file), 'utf8'));
  const manifest = read('manifest.json');
  const renderer = fs.readFileSync(path.join(ASSETS, 'trash-art.js'), 'utf8');
  const queues = fs.readdirSync(assetDir)
    .filter(file => /^queue-\d{3,4}-\d{3,4}\.json$/.test(file)).sort().map(read);
  const catalog = require('../app/src/main/assets/v201.js').collectionCards()
    .map(card => ({id: Number(card.id), name: card.name}));
  return {
    assetDir, catalog, manifest, queues,
    renderedIds: checker.rendererIds(renderer, 'GENERATED_IDS'),
    expectedCount: 504, width: 256, height: 256, transparent: true,
    idWidth: 3, orphanMaxDigits: 4, minReferenceLength: 20,
    queueStatus: 'generation-pending',
    queueStart: manifest.length < 500 ? manifest.length + 1 : 1001,
  };
}

module.exports = {loadChecker, profile};
if (require.main === module) {
  try {
    if (process.argv.length !== 3) {
      throw new Error('Usage: node tools/check-card-art.cjs CHEMIN_DU_TOOLKIT');
    }
    const checker = loadChecker(process.argv[2]);
    console.log(JSON.stringify(checker.validateManifest(profile(checker))));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
