import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { buildCourse } from '../src/lib/course.js';
import { markDone } from '../src/lib/progress.js';
import { planSession } from '../src/lib/session.js';
import { loadLists, saveLists, songsFromLessons } from '../src/lib/songbook.js';

const data = JSON.parse(readFileSync(new URL('../data/lessons.json', import.meta.url), 'utf8'));
const course = buildCourse(data);

test('séances : durées exactes et révision due la plus ancienne en priorité', () => {
  let progress = markDone({}, 'L1', '2027-01-01');
  progress = markDone(progress, 'L2', '2027-01-02');
  for (const minutes of [10, 20, 45]) {
    const plan = planSession(course, progress, minutes, '2027-01-05');
    assert.equal(plan.blocks.reduce((sum, block) => sum + block.minutes, 0), minutes);
    assert.equal(plan.blocks[1].lesson.id, 'L1');
    assert.equal(plan.dueCount, 2);
    assert.deepEqual(plan.remaining.map((item) => item.id), ['L2']);
  }
  assert.equal(planSession(course, progress, 10, '2027-01-01').blocks[1].lesson.id, 'L3');
  assert.throws(() => planSession(course, progress, 15), /Durée/);
});

test('songbook : uniquement les titres fournis, sans grilles inventées', () => {
  const songs = songsFromLessons(data.lessons);
  assert.equal(songs.length, 10);
  assert.equal(songs[0].title, 'Minor Swing');
  assert.equal(songs.at(-1).title, 'Les Yeux Noirs');
  assert.equal(songs.find((song) => song.id === 'L36').key, 'Sol');
  assert.equal(songs.find((song) => song.id === 'L38').key, 'Ré');
  assert.equal(songs.find((song) => song.id === 'L40').key, 'Sol mineur');
  assert.equal(songs.find((song) => song.id === 'L43').key, 'Dm');
  assert.ok(songs.every((song) => song.grid === null));
  assert.ok(songs.every((song) => song.videos.every((video) =>
    data.lessons.find((lesson) => lesson.id === song.id).videos.includes(video))));
});

test('listes personnelles : persistance et erreur de stockage explicite', () => {
  let value = null;
  const storage = { getItem: () => value, setItem: (_, text) => { value = text; } };
  assert.deepEqual(loadLists(storage), []);
  const lists = [{ name: 'Jam', songs: ['L34'] }];
  saveLists(lists, storage);
  assert.deepEqual(loadLists(storage), lists);
  value = '{';
  assert.throws(() => loadLists(storage));
  assert.throws(() => saveLists(lists, { setItem: () => { throw new Error('plein'); } }), /plein/);
});
