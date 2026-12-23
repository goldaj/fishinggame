'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {execFileSync, spawnSync} = require('node:child_process');
const {loadChecker, profile} = require('../tools/check-card-art.cjs');

const toolkit = process.env.AGENT_TOOLKIT_DIR;
const local = {skip: toolkit ? false : 'Définir AGENT_TOOLKIT_DIR pour le contrôle local'};
const command = path.resolve(__dirname, '../tools/check-card-art.cjs');

test('aucun succès implicite sans accès au contrôle', () => {
  const result = spawnSync(process.execPath, [command, __filename], {encoding: 'utf8'});
  assert.equal(result.status, 1);
  assert.equal(result.stdout, '');
  assert.ok(result.stderr);
});

test('mêmes compteurs que le test historique', local, () => {
  const original = execFileSync(process.execPath,
    [path.join(__dirname, 'card-art-manifest.test.js')], {encoding: 'utf8'});
  const counts = original.match(/(\d+)\/(\d+) assets intégrés(?:, (\d+) en file de génération)?, prochain ID/);
  assert.ok(counts, 'Compteurs absents du rapport historique');
  const current = execFileSync(process.execPath, [command, toolkit], {encoding: 'utf8'});
  assert.deepEqual(JSON.parse(current), {
    integrated: Number(counts[1]), expected: Number(counts[2]), queued: Number(counts[3] || 0),
  });
});

test('rejet des incohérences sans modifier les ressources', local, () => {
  const checker = loadChecker(toolkit);
  const input = profile(checker);
  const [first, ...others] = input.manifest;
  const check = changes => checker.validateManifest({...input, ...changes});
  check({});
  assert.throws(() => check({manifest: [{...first, width: 0}, ...others]}), /Largeur/);
  assert.throws(() => check({renderedIds: input.renderedIds.slice(1)}), /renderer/);
  assert.throws(() => check({queues: [[first]]}), /déjà intégré/);
});
