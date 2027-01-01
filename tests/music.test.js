import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CATALOG, NOTES, TUNING, chordGrip, degreeAt, minorSixDiagonal, mod, positions } from '../src/lib/music.js';

test('all catalog entries transpose correctly through twelve keys', () => {
  for (const item of CATALOG) {
    for (let root = 0; root < 12; root++) {
      for (const [degree, interval] of item.degrees) {
        assert.equal(degreeAt(item, root, root + interval), degree, `${item.id} ${NOTES[root]}`);
      }
      const points = positions(item, root, 0, 12);
      assert.ok(points.length);
      for (const point of points) {
        assert.equal(point.midi, TUNING[point.string] + point.fret);
        assert.ok(item.degrees.some(([degree, interval]) =>
          degree === point.degree && mod(point.midi - root) === mod(interval)));
      }
    }
  }
});

test('movable chord grips have the correct bass and chord tones in all keys', () => {
  for (const item of CATALOG.filter((entry) => entry.grips)) {
    for (const shape of item.grips) {
      for (let root = 0; root < 12; root++) {
        const points = chordGrip(item, root, shape.bass);
        assert.equal(points[0].string, 6 - shape.bass, item.id);
        assert.equal(mod(points[0].midi), root, item.id);
        assert.ok(points.every((point) => point.degree && point.fret >= 0 && point.fret <= 24), item.id);
        assert.ok(points.some((point) => point.degree === '3' || point.degree === '♭3'), item.id);
      }
    }
  }
});

test('minor-six diagonal has two ascending chord tones per string in every key', () => {
  for (let root = 0; root < 12; root++) {
    const notes = minorSixDiagonal(root);
    assert.equal(notes.length, 12);
    assert.ok(notes.every((point) => point.degree && point.fret <= 24));
    for (let string = 0; string < 6; string++) {
      const pair = notes.filter((point) => point.string === string);
      assert.equal(pair.length, 2);
      assert.ok(pair[0].midi < pair[1].midi);
    }
    const m6 = CATALOG.find((item) => item.id === 'arpm6');
    const halfDim = CATALOG.find((item) => item.id === 'arpm7b5');
    assert.deepEqual(
      m6.degrees.map(([, interval]) => mod(root + interval)).sort((a, b) => a - b),
      halfDim.degrees.map(([, interval]) => mod(root + 9 + interval)).sort((a, b) => a - b),
    );
  }
});
