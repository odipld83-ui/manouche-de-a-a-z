import assert from 'node:assert/strict';
import { test } from 'node:test';
import { analyzeGrid, parseChord, parseGrid } from '../src/lib/harmony.js';
import { CATALOG, mod, spellDegree } from '../src/lib/music.js';

test('Minor Swing : tonalité, fonctions, notes cibles et couleurs', () => {
  const analysis = analyzeGrid('Am6 | Dm6 | E7 | Am6');
  assert.equal(analysis.keyName, 'A');
  assert.equal(analysis.key.mode, 'mineur');
  assert.deepEqual(analysis.chords.map((item) => item.degree), ['I', 'IV', 'V', 'I']);
  assert.deepEqual(analysis.chords.map((item) => item.role), ['tonique', 'sous-dominante', 'dominante', 'tonique']);
  assert.deepEqual(analysis.chords[0].notes.map((item) => item.name), ['A', 'C', 'E', 'F♯']);
  assert.deepEqual(analysis.chords[2].notes.map((item) => item.name), ['E', 'G♯', 'B', 'D']);
  assert.equal(analysis.chords[2].scale, 'phrygian-dominant');
  assert.equal(analysis.chords[2].arpeggio, 'arp7');
  assert.match(analysis.chords[2].color, /diminué/);
  const resolution = analysis.transitions[2].voices;
  assert.deepEqual(
    [analysis.transitions[2].rootApproach.source.name, analysis.transitions[2].rootApproach.target.name, analysis.transitions[2].rootApproach.movement],
    ['G♯', 'A', 1],
  );
  assert.notEqual(resolution[0].source.degree, resolution[1].source.degree);
});

test('II-V-I majeur : C majeur, accords et gamme commune', () => {
  const result = analyzeGrid('Dm7 | G7 | Cmaj7');
  assert.equal(result.keyName, 'C');
  assert.equal(result.key.mode, 'majeur');
  assert.deepEqual(result.chords.map((chord) => chord.degree), ['II', 'V', 'I']);
  assert.deepEqual(result.chords.map((chord) => chord.scale), ['dorian', 'mixolydian', 'major-scale']);
  assert.deepEqual(result.chords.map((chord) => chord.arpeggio), ['arpm7', 'arp7', 'arpmaj7']);
  assert.ok(result.shared.some((scale) => scale.root === 0 && scale.id === 'major-scale'));
  assert.ok(result.transitions[1].voices.some((voice) => voice.source.name === 'F' && voice.target.name === 'E' && voice.movement === -1));
});

test('II-V-I mineur : A mineur et demi-diminué', () => {
  const result = analyzeGrid('Bm7b5 | E7 | Am6');
  assert.equal(result.keyName, 'A');
  assert.equal(result.key.mode, 'mineur');
  assert.deepEqual(result.chords.map((chord) => chord.degree), ['II', 'V', 'I']);
  assert.deepEqual(result.chords.map((chord) => chord.arpeggio), ['arpm7b5', 'arp7', 'arpm6']);
  assert.equal(result.chords[0].triad, 'dim-triad');
});

test('gammes et triades proposées contiennent les notes nécessaires dans les douze tonalités', () => {
  const names = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
  const byId = (id) => CATALOG.find((item) => item.id === id);
  for (const root of names) {
    for (const suffix of ['', 'm', '6', 'm6', '7', '9', 'm7', 'maj7', 'm7b5', 'dim7', '6/9']) {
      const { chords: [item] } = analyzeGrid(`${root}${suffix}`);
      const scale = byId(item.scale);
      const triad = byId(item.triad);
      for (const [, interval] of item.chord.degrees) {
        assert.ok(scale.degrees.some(([, n]) => mod(n) === mod(interval)), `${root}${suffix} / ${scale.id}`);
      }
      for (const [, interval] of triad.degrees) {
        assert.ok(item.chord.degrees.some(([, n]) => mod(n) === mod(interval)), `${root}${suffix} / ${triad.id}`);
      }
    }
  }
});

test('saisie incorrecte expliquée, sans accepter d’accord incompris', () => {
  for (const grid of ['', 'Am6 || E7', 'H7', 'Cmaj13', 'C/G', 'C | | D', Array(65).fill('C').join(' ')]) {
    assert.throws(() => parseGrid(grid), Error, grid);
  }
  assert.equal(parseGrid('| Am6 | Dm6 |').length, 2);
  assert.equal(parseChord('Bø7').suffix, 'm7b5');
  assert.equal(parseChord('E♭maj7').root, 3);
  assert.deepEqual(analyzeGrid('C#7').chords[0].notes.map((note) => note.name), ['C♯', 'E♯', 'G♯', 'B']);
  assert.equal(spellDegree(4, 'E', '3', 4), 'G♯');
  assert.equal(spellDegree(10, 'B', '♭3', 3), 'D♭');
});
