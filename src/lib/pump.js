import { parseChord } from './harmony.js';
import { mod, noteName } from './music.js';

export function parseMeasures(text) {
  if (!text.trim()) throw new Error('Saisis une grille, par exemple Am6 | Dm6 | E7 | Am6.');
  if (text.length > 2048) throw new Error('Grille trop longue (2048 caractères maximum).');
  const bars = text.trim().replace(/^\|/, '').replace(/\|$/, '').split('|');
  if (bars.length > 64) throw new Error('Limite : 64 mesures.');
  return bars.map((bar, index) => {
    const symbols = bar.trim().split(/\s+/).filter(Boolean);
    if (![1, 2, 4].includes(symbols.length)) {
      throw new Error(`Mesure ${index + 1} : indique 1, 2 ou 4 accords.`);
    }
    return symbols.map(parseChord);
  });
}

export function transposeMeasures(measures, semitones) {
  return measures.map((bar) => bar.map((chord) => {
    const root = mod(chord.root + semitones);
    return { ...chord, root, symbol: `${noteName(root)}${chord.suffix}` };
  }));
}

export function chordAtBeat(bar, beat) {
  return bar[Math.floor(beat * bar.length / 4)];
}

// The break counter runs independently of the selected loop length.
export function nextPumpStep(state, config) {
  const silent = config.breakEvery > 0 && state.cycleBar === config.breakEvery;
  const step = {
    bar: state.bar, beat: state.beat, silent,
    chord: chordAtBeat(config.measures[state.bar], state.beat),
  };
  let { bar, beat, cycleBar } = state;
  beat++;
  if (beat === 4) {
    beat = 0;
    bar = bar === config.end ? config.start : bar + 1;
    cycleBar = config.breakEvery > 0 ? (cycleBar + 1) % (config.breakEvery + 1) : 0;
  }
  return { step, next: { bar, beat, cycleBar } };
}

export function createPumpEngine(onBeat) {
  let context;
  let timer = null;
  let generation = 0;
  let gain;
  let nextTime;
  let state;
  let config;
  const uiTimers = new Set();

  function tone(midi, time, duration, volume) {
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = 'triangle';
    oscillator.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    envelope.gain.setValueAtTime(0.001, time);
    envelope.gain.exponentialRampToValueAtTime(volume, time + 0.008);
    envelope.gain.exponentialRampToValueAtTime(0.001, time + duration);
    oscillator.connect(envelope).connect(gain);
    oscillator.start(time);
    oscillator.stop(time + duration + 0.01);
  }

  function schedule() {
    if (context.state !== 'running') return;
    if (nextTime < context.currentTime) nextTime = context.currentTime + 0.05;
    while (nextTime < context.currentTime + 0.12) {
      const { step, next } = nextPumpStep(state, config);
      state = next;
      const time = nextTime;
      const delay = Math.max(0, (time - context.currentTime) * 1000);
      const uiTimer = setTimeout(() => { uiTimers.delete(uiTimer); onBeat(step); }, delay);
      uiTimers.add(uiTimer);
      if (!step.silent) {
        const bass = 36 + step.chord.root;
        const volume = step.beat % 2 ? 0.085 : 0.045;
        const duration = Math.min(step.beat % 2 ? 0.13 : 0.2, 42 / config.bpm);
        tone(bass, time, duration, volume * 1.5);
        step.chord.degrees.forEach(([, interval], i) => {
          tone(48 + step.chord.root + interval, time + i * 0.008, duration, volume);
        });
      }
      nextTime += 60 / config.bpm;
    }
  }

  return {
    async start(settings) {
      const token = ++generation;
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) throw new Error('Audio indisponible sur ce navigateur.');
      context ??= new AudioContext();
      await context.resume();
      if (token !== generation) return false;
      if (context.state !== 'running') throw new Error('Impossible de démarrer l’audio.');
      config = settings;
      state = { bar: config.start, beat: 0, cycleBar: 0 };
      gain = context.createGain();
      gain.connect(context.destination);
      nextTime = context.currentTime + 0.05;
      schedule();
      timer = setInterval(schedule, 25);
      return true;
    },
    setTempo(bpm) { if (config) config.bpm = bpm; },
    stop() {
      generation++;
      clearInterval(timer);
      timer = null;
      uiTimers.forEach(clearTimeout);
      uiTimers.clear();
      if (gain && context) {
        gain.gain.cancelScheduledValues(context.currentTime);
        gain.gain.setValueAtTime(0, context.currentTime);
      }
    },
    async close() {
      this.stop();
      if (context && context.state !== 'closed') await context.close();
    },
  };
}
