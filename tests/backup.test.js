import assert from 'node:assert/strict';
import { test } from 'node:test';
import { exportBackup, importBackup, LISTS_KEY, PROGRESS_KEY } from '../src/lib/backup.js';
import { markDone, setBestTempo } from '../src/lib/progress.js';

function memory(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key),
  };
}
const ids = ['L1', 'L34', 'R0'];

test('export et import préservent les tempos, révisions et listes', () => {
  const progress = setBestTempo(markDone({}, 'L1', '2027-01-01'), 'L1', 120);
  const source = memory({ [PROGRESS_KEY]: JSON.stringify(progress), [LISTS_KEY]: '[{"name":"Jam","songs":["L34"]}]' });
  const target = memory();
  importBackup(exportBackup(source, ids), target, ids);
  assert.deepEqual(JSON.parse(target.getItem(PROGRESS_KEY)), progress);
  assert.deepEqual(JSON.parse(target.getItem(LISTS_KEY)), [{ name: 'Jam', songs: ['L34'] }]);
});

test('import invalide ne modifie rien', () => {
  const storage = memory({ [PROGRESS_KEY]: '{"L1":{"bestTempo":80}}', [LISTS_KEY]: '[]' });
  for (const value of [
    'pas du JSON',
    JSON.stringify({ format: 'manouche-de-a-a-z', version: 1, progress: { L1: { reviews: {} } }, lists: [] }),
    JSON.stringify({ format: 'manouche-de-a-a-z', version: 1, progress: { L1: { doneAt: '2027-02-31' } }, lists: [] }),
    JSON.stringify({ format: 'manouche-de-a-a-z', version: 1, progress: { L999: {} }, lists: [] }),
    JSON.stringify({ format: 'manouche-de-a-a-z', version: 1, progress: {}, lists: [{ name: 'Jam', songs: ['L999'] }] }),
    'x'.repeat(1024 * 1024 + 1),
  ]) {
    assert.throws(() => importBackup(value, storage, ids));
    assert.equal(storage.getItem(PROGRESS_KEY), '{"L1":{"bestTempo":80}}');
    assert.equal(storage.getItem(LISTS_KEY), '[]');
  }
});

test('échec de stockage pendant import : anciennes données restaurées', () => {
  const storage = memory({ [PROGRESS_KEY]: '{"L1":{"bestTempo":80}}', [LISTS_KEY]: '[]' });
  const originalSet = storage.setItem;
  let failed = false;
  storage.setItem = (key, value) => {
    if (key === LISTS_KEY && !failed) { failed = true; throw new Error('stockage plein'); }
    originalSet(key, value);
  };
  const json = JSON.stringify({ format: 'manouche-de-a-a-z', version: 1, progress: {}, lists: [] });
  assert.throws(() => importBackup(json, storage, ids), /restaurées/);
  assert.equal(storage.getItem(PROGRESS_KEY), '{"L1":{"bestTempo":80}}');
  assert.equal(storage.getItem(LISTS_KEY), '[]');
});
