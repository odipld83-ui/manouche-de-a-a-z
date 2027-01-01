import { CATALOG, mod, noteName, spellDegree } from './music.js';

const NATURAL = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const QUALITIES = {
  '': { kind: 'major', degrees: [['1', 0], ['3', 4], ['5', 7]] },
  m: { kind: 'minor', degrees: [['1', 0], ['♭3', 3], ['5', 7]] },
  '6': { kind: 'major', degrees: [['1', 0], ['3', 4], ['5', 7], ['6', 9]] },
  '6/9': { kind: 'major', degrees: [['1', 0], ['3', 4], ['5', 7], ['6', 9], ['9', 14]] },
  m6: { kind: 'minor', degrees: [['1', 0], ['♭3', 3], ['5', 7], ['6', 9]] },
  m7: { kind: 'minor', degrees: [['1', 0], ['♭3', 3], ['5', 7], ['♭7', 10]] },
  maj7: { kind: 'major', degrees: [['1', 0], ['3', 4], ['5', 7], ['7', 11]] },
  '7': { kind: 'dominant', degrees: [['1', 0], ['3', 4], ['5', 7], ['♭7', 10]] },
  '9': { kind: 'dominant', degrees: [['1', 0], ['3', 4], ['5', 7], ['♭7', 10], ['9', 14]] },
  m7b5: { kind: 'halfdim', degrees: [['1', 0], ['♭3', 3], ['♭5', 6], ['♭7', 10]] },
  dim: { kind: 'dim', degrees: [['1', 0], ['♭3', 3], ['♭5', 6]] },
  dim7: { kind: 'dim', degrees: [['1', 0], ['♭3', 3], ['♭5', 6], ['𝄫7', 9]] },
};

export function parseChord(symbol) {
  const normalized = symbol.replaceAll('♯', '#').replaceAll('♭', 'b').replace(/ø7?$/, 'm7b5');
  const match = /^([A-Ga-g])([#b]?)(.*)$/.exec(normalized);
  if (!match || !Object.hasOwn(QUALITIES, match[3])) {
    throw new Error(`Accord « ${symbol} » non reconnu. Exemples : Am6, Dm7, G7, Cmaj7, Bm7b5, C6/9.`);
  }
  const letter = match[1].toUpperCase();
  const accidental = match[2] === '#' ? 1 : match[2] === 'b' ? -1 : 0;
  return {
    symbol, letter, root: mod(NATURAL[letter] + accidental),
    suffix: match[3], ...QUALITIES[match[3]],
  };
}

export function parseGrid(input) {
  if (typeof input !== 'string' || !input.trim()) throw new Error('Saisis une grille, par exemple Am6 | Dm6 | E7 | Am6.');
  if (input.length > 2048) throw new Error('La grille est trop longue : limite de 2048 caractères.');
  const text = input.trim().replace(/^\|/, '').replace(/\|$/, '').trim();
  const bars = text.split('|');
  if (bars.some((bar) => !bar.trim())) throw new Error('Une mesure est vide : ajoute un accord entre les barres.');
  const tokens = bars.flatMap((bar) => bar.trim().split(/\s+/));
  if (tokens.length > 64) throw new Error('Limite : 64 accords par analyse.');
  return tokens.map(parseChord);
}

// Spell chord tones by their letter name, rather than relabeling G♯ as A♭.
export function spelledNote(chord, degree, interval) {
  return spellDegree(chord.root, chord.letter, degree, interval);
}

const MAJOR = [
  [0, 'I', 'tonique', ['major']], [2, 'II', 'sous-dominante', ['minor']],
  [4, 'III', 'tonique', ['minor']], [5, 'IV', 'sous-dominante', ['major']],
  [7, 'V', 'dominante', ['dominant', 'major']], [9, 'VI', 'tonique', ['minor']],
  [11, 'VII', 'dominante', ['halfdim', 'dim']],
];
const MINOR = [
  [0, 'I', 'tonique', ['minor']], [2, 'II', 'sous-dominante', ['halfdim', 'dim']],
  [3, 'III', 'tonique', ['major']], [5, 'IV', 'sous-dominante', ['minor']],
  [7, 'V', 'dominante', ['dominant', 'major']], [8, 'VI', 'sous-dominante', ['major']],
  [10, 'VII', 'dominante', ['major']],
];

export function inferKeys(chords) {
  const candidates = [];
  for (const mode of ['majeur', 'mineur']) {
    const table = mode === 'majeur' ? MAJOR : MINOR;
    for (let root = 0; root < 12; root++) {
      let score = 0;
      chords.forEach((chord, index) => {
        const row = table.find(([offset]) => offset === mod(chord.root - root));
        score += row && row[3].includes(chord.kind) ? 2 : -2;
        if (row?.[0] === 0 && row[3].includes(chord.kind)) score += index === chords.length - 1 ? 5 : index === 0 ? 2 : 1;
        if (row?.[0] === 7 && chord.kind === 'dominant') score += 3;
        if (row?.[0] === 2 && chord.kind === 'halfdim' && mode === 'mineur') score += 2;
      });
      candidates.push({ root, mode, score });
    }
  }
  return candidates.sort((a, b) => b.score - a.score);
}

function functionOf(chord, key) {
  const table = key.mode === 'majeur' ? MAJOR : MINOR;
  const row = table.find(([offset]) => offset === mod(chord.root - key.root));
  if (!row) return { degree: 'chromatique', role: 'hors tonalité estimée' };
  if (!row[3].includes(chord.kind)) return { degree: `${row[1]} altéré`, role: 'accord emprunté ou dominante secondaire possible' };
  return { degree: row[1], role: row[2] };
}

function suggestions(chord, key, fn) {
  const isMinorV = key.mode === 'mineur' && fn.degree === 'V' && chord.kind === 'dominant';
  if (chord.kind === 'dominant') return {
    scale: isMinorV ? 'phrygian-dominant' : 'mixolydian', triad: 'major-triad', arpeggio: 'arp7',
    color: isMinorV
      ? 'Sur V en mineur, la gamme harmonique de la tonique donne la couleur phrygienne dominante, avec une neuvième mineure tendue. Essaie aussi le diminué un demi-ton au-dessus de la fondamentale, puis résous.'
      : 'Sur une dominante, essaie un diminué un demi-ton au-dessus de la fondamentale ; résous ensuite sur l’accord suivant. La quarte est une tension à résoudre vers la tierce.',
    substitution: `${noteName(chord.root + 6)}7 est une substitution tritonique possible : tierce et septième sont échangées. À essayer avec l’accompagnement, sans modifier la grille à son insu.`,
  };
  if (chord.kind === 'halfdim') return { scale: 'locrian', triad: 'dim-triad', arpeggio: 'arpm7b5', color: 'La quinte diminuée donne la tension ; vise la tierce de la dominante suivante.' };
  if (chord.kind === 'dim') return { scale: 'whole-half-dim', triad: 'dim-triad', arpeggio: 'arpdim7', color: 'Le diminué se répète tous les trois demi-tons. Utilise-le comme passage et résous sur un accord voisin.' };
  if (chord.kind === 'minor') return {
    scale: chord.suffix === 'm6' ? 'melodic-minor' : 'dorian', triad: 'minor-triad',
    arpeggio: chord.suffix === 'm7' ? 'arpm7' : 'arpm6',
    color: chord.suffix === 'm6' ? 'La sixte majeure est la couleur m6 ; le même ensemble de notes forme un m7♭5 depuis cette sixte.' : 'La sixte du mode dorien est une couleur possible : vérifie-la à l’oreille selon la tonalité.',
  };
  return {
    scale: 'major-scale', triad: 'major-triad',
    arpeggio: chord.suffix === 'maj7' ? 'arpmaj7' : chord.suffix === '6/9' ? 'arp69' : 'arp6',
    color: chord.suffix === 'maj7' ? 'La septième majeure est une note de l’accord.' : 'La sixte et la neuvième apportent une couleur manouche ; vérifie-les avec l’accompagnement.',
  };
}

function sharedScales(chords, key) {
  const scales = CATALOG.filter((item) => item.category === 'Gammes');
  const candidates = [];
  for (const scale of scales) {
    for (let root = 0; root < 12; root++) {
      const pitchClasses = scale.degrees.map(([, interval]) => mod(root + interval));
      if (chords.every((chord) => chord.degrees.every(([, interval]) => pitchClasses.includes(mod(chord.root + interval))))) {
        candidates.push({ id: scale.id, root, name: scale.name });
      }
    }
  }
  return candidates.sort((a, b) =>
    Number(b.root === key.root) - Number(a.root === key.root) ||
    Number(b.id === 'major-scale') - Number(a.id === 'major-scale')).slice(0, 3);
}

function guideTones(chord) {
  const third = chord.degrees.find(([degree]) => degree === '3' || degree === '♭3');
  const other = chord.degrees.find(([degree]) => degree === '7' || degree === '♭7' || degree === '𝄫7') ||
    chord.degrees.find(([degree]) => degree === '6') || chord.degrees[0];
  return [third, other].filter(Boolean).map(([degree, interval]) => ({
    degree, pitch: mod(chord.root + interval), name: spelledNote(chord, degree, interval),
  }));
}

export function analyzeGrid(input) {
  const chords = parseGrid(input);
  const candidates = inferKeys(chords);
  const key = candidates[0];
  const analyses = chords.map((chord) => {
    const fn = functionOf(chord, key);
    return {
      chord, ...fn, ...suggestions(chord, key, fn),
      notes: chord.degrees.map(([degree, interval]) => ({ degree, name: spelledNote(chord, degree, interval) })),
    };
  });
  const transitions = analyses.slice(0, -1).map((current, index) => {
    const next = analyses[index + 1];
    const sources = guideTones(current.chord);
    const targets = guideTones(next.chord);
    const makeVoices = (orderedSources) => targets.map((target, i) => ({
      source: orderedSources[i], target,
      movement: mod(target.pitch - orderedSources[i].pitch + 6) - 6,
    }));
    const possibilities = [makeVoices(sources), makeVoices([...sources].reverse())];
    possibilities.sort((a, b) =>
      a.reduce((sum, voice) => sum + Math.abs(voice.movement), 0) -
      b.reduce((sum, voice) => sum + Math.abs(voice.movement), 0));
    const voices = possibilities[0];
    const rootTarget = { degree: '1', pitch: next.chord.root, name: spelledNote(next.chord, '1', 0) };
    const rootApproaches = sources.map((source) => ({
      source, target: rootTarget, movement: mod(rootTarget.pitch - source.pitch + 6) - 6,
    })).sort((a, b) => Math.abs(a.movement) - Math.abs(b.movement));
    return {
      from: current.chord.symbol, to: next.chord.symbol, voices,
      targets: next.notes.filter((note) => ['1', '3', '♭3', '6', '7', '♭7', '𝄫7'].includes(note.degree)),
      shapes: [
        { chord: current.chord.symbol, root: current.chord.root, triad: current.triad, arpeggio: current.arpeggio },
        { chord: next.chord.symbol, root: next.chord.root, triad: next.triad, arpeggio: next.arpeggio },
      ],
      rootApproach: rootApproaches[0], scales: sharedScales([current.chord, next.chord], key),
    };
  });
  return {
    key, alternate: candidates[1], keyName: noteName(key.root),
    ambiguous: candidates[1].score >= key.score - 2,
    chords: analyses, transitions, shared: sharedScales(chords, key),
  };
}
