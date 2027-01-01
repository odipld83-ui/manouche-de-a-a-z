import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chordAtBeat, nextPumpStep, parseMeasures, transposeMeasures } from '../src/lib/pump.js';
import { detectPitch, frequencyForMidi, identifyPitch, OPEN_STRINGS } from '../src/lib/tuner.js';

test('grille par mesures, transposition et durée des accords', () => {
  const bars = parseMeasures('Am6 Dm6 | E7 | Am6');
  assert.equal(bars.length, 3);
  assert.deepEqual([0, 1, 2, 3].map((beat) => chordAtBeat(bars[0], beat).symbol), ['Am6', 'Am6', 'Dm6', 'Dm6']);
  const transposed = transposeMeasures(bars, 2);
  assert.deepEqual(transposed.map((bar) => bar.map((chord) => chord.symbol)), [['Bm6', 'Em6'], ['F♯7'], ['Bm6']]);
  assert.equal(bars[0][0].symbol, 'Am6');
  for (const invalid of ['', 'Am6 || E7', 'H7', 'C D E', Array(65).fill('C').join('|')]) {
    assert.throws(() => parseMeasures(invalid), Error);
  }
});

test('boucle sur un passage et breaks indépendants de sa longueur', () => {
  const config = { measures: parseMeasures('C | Dm6 | E7 | Am6'), start: 1, end: 2, breakEvery: 2 };
  let state = { bar: 1, beat: 0, cycleBar: 0 };
  const bars = [];
  for (let i = 0; i < 24; i++) {
    const result = nextPumpStep(state, config);
    if (result.step.beat === 0) bars.push([result.step.bar, result.step.silent]);
    state = result.next;
  }
  assert.deepEqual(bars, [[1, false], [2, false], [1, true], [2, false], [1, false], [2, true]]);
  config.start = 2;
  config.end = 2;
  config.breakEvery = 1;
  state = { bar: 2, beat: 0, cycleBar: 0 };
  for (let i = 0; i < 4; i++) state = nextPumpStep(state, config).next;
  assert.deepEqual([state.bar, nextPumpStep(state, config).step.silent], [2, true]);
});

test('accordeur : six cordes, écarts, silence et mode chromatique', () => {
  const sampleRate = 44100;
  const samplesFor = (frequency) => Float32Array.from({ length: 2048 }, (_, i) =>
    0.3 * Math.sin(2 * Math.PI * frequency * i / sampleRate) +
    0.1 * Math.sin(4 * Math.PI * frequency * i / sampleRate));
  assert.equal(detectPitch(new Float32Array(2048), sampleRate), null);
  for (const string of OPEN_STRINGS) {
    const frequency = frequencyForMidi(string.midi);
    const detected = detectPitch(samplesFor(frequency), sampleRate);
    assert.ok(detected, string.label);
    assert.equal(identifyPitch(detected, 'strings').midi, string.midi, string.label);
    assert.ok(Math.abs(identifyPitch(detected).cents) <= 3, string.label);
    for (const offset of [-20, 20]) {
      const shifted = frequency * 2 ** (offset / 1200);
      const pitch = identifyPitch(detectPitch(samplesFor(shifted), sampleRate), 'strings');
      assert.equal(pitch.midi, string.midi);
      assert.ok(Math.abs(pitch.cents - offset) <= 4, `${string.label}: ${pitch.cents}`);
    }
  }
  const chromatic = identifyPitch(detectPitch(samplesFor(frequencyForMidi(66)), sampleRate));
  assert.equal(chromatic.name, 'F♯');
  assert.equal(chromatic.octave, 4);
  const highRate = 96000;
  const lowE = frequencyForMidi(40);
  const highRateSamples = Float32Array.from({ length: 4096 }, (_, i) =>
    0.3 * Math.sin(2 * Math.PI * lowE * i / highRate));
  assert.equal(identifyPitch(detectPitch(highRateSamples, highRate), 'strings').midi, 40);
});
