import { noteName } from './music.js';

export const OPEN_STRINGS = [
  { midi: 40, label: 'Mi grave · corde 6' }, { midi: 45, label: 'La · corde 5' },
  { midi: 50, label: 'Ré · corde 4' }, { midi: 55, label: 'Sol · corde 3' },
  { midi: 59, label: 'Si · corde 2' }, { midi: 64, label: 'Mi aigu · corde 1' },
];

export const frequencyForMidi = (midi) => 440 * 2 ** ((midi - 69) / 12);

// YIN cumulative mean normalized difference, with parabolic interpolation.
export function detectPitch(samples, sampleRate) {
  let energy = 0;
  for (const sample of samples) energy += sample * sample;
  if (Math.sqrt(energy / samples.length) < 0.01) return null;
  const minLag = Math.max(2, Math.floor(sampleRate / 1100));
  const maxLag = Math.min(Math.floor(sampleRate / 65), Math.floor(samples.length / 2) - 1);
  if (maxLag <= minLag) return null;
  const difference = new Float64Array(maxLag + 1);
  const windowSize = samples.length - maxLag;
  for (let lag = 1; lag <= maxLag; lag++) {
    let sum = 0;
    for (let i = 0; i < windowSize; i++) {
      const delta = samples[i] - samples[i + lag];
      sum += delta * delta;
    }
    difference[lag] = sum;
  }
  let cumulative = 0;
  let candidate = -1;
  for (let lag = 1; lag <= maxLag; lag++) {
    cumulative += difference[lag];
    difference[lag] = cumulative ? difference[lag] * lag / cumulative : 1;
  }
  for (let lag = minLag; lag <= maxLag; lag++) {
    if (difference[lag] < 0.12) {
      candidate = lag;
      while (candidate < maxLag && difference[candidate + 1] < difference[candidate]) candidate++;
      break;
    }
  }
  if (candidate < 0) return null;
  const left = difference[candidate - 1];
  const center = difference[candidate];
  const right = difference[Math.min(candidate + 1, maxLag)];
  const denominator = 2 * (2 * center - right - left);
  const refined = denominator ? candidate + (right - left) / denominator : candidate;
  return sampleRate / refined;
}

export function identifyPitch(frequency, mode = 'chromatic') {
  const exact = 69 + 12 * Math.log2(frequency / 440);
  const midi = mode === 'strings'
    ? OPEN_STRINGS.reduce((best, string) => Math.abs(string.midi - exact) < Math.abs(best - exact) ? string.midi : best, OPEN_STRINGS[0].midi)
    : Math.round(exact);
  return {
    midi, cents: Math.round(1200 * Math.log2(frequency / frequencyForMidi(midi))),
    name: noteName(midi), octave: Math.floor(midi / 12) - 1,
    string: OPEN_STRINGS.find((entry) => entry.midi === midi)?.label,
  };
}
