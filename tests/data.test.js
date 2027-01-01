import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { buildCourse, isRevision, lessonObjective, videoChannel, videoStart } from '../src/lib/course.js';
import { validateData } from '../src/lib/schema.js';

const data = JSON.parse(readFileSync(new URL('../data/lessons.json', import.meta.url), 'utf8'));
const wrap = (lesson) => ({ modules: [], lessons: [lesson] });
const minimal = { id: 'L1', module: 0, order: 1, title: 'Titre' };

test('les données fournies sont valides, absences comprises', () => {
  assert.deepEqual(validateData(data), []);
});

test('la carte contient 9 modules, 48 leçons et 9 révisions, dans l’ordre', () => {
  const course = buildCourse(data);
  const lessons = course.flatMap((module) => module.lessons);
  assert.deepEqual(course.map((module) => module.id), [0, 1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual(
    lessons.filter((l) => !isRevision(l)).map((l) => l.id),
    Array.from({ length: 48 }, (_, i) => `L${i + 1}`),
  );
  course.forEach((module) => assert.equal(module.lessons.at(-1).id, `R${module.id}`));
  assert.equal(lessons.length, 57);
});

test('les champs optionnels acceptent l’absence, null et la chaîne vide', () => {
  for (const empty of [undefined, null, '']) {
    const video = { url: 'url-test', channel: empty, startSec: empty };
    const lesson = { ...minimal, objective: empty, videos: [video] };
    assert.deepEqual(validateData(wrap(lesson)), []);
    assert.equal(lessonObjective(lesson), 'Titre');
    assert.equal(videoStart(video), 0);
    assert.equal(videoChannel(video), null);
  }
});

test('les champs obligatoires manquants sont signalés', () => {
  for (const field of ['id', 'module', 'order', 'title']) {
    assert.equal(validateData(wrap({ ...minimal, [field]: '' })).length, 1, field);
  }
  assert.equal(validateData(wrap({ ...minimal, videos: [{ url: null }] })).length, 1);
  assert.equal(validateData({}).length, 1);
});
