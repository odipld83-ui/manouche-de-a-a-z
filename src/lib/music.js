export const NOTES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
export const TUNING = [40, 45, 50, 55, 59, 64];
export const CATEGORIES = ['Accords', 'Gammes', 'Triades', 'Arpèges'];

// Each pair is a scale degree and its interval in semitones.
export const CATALOG = [
  { id: '6', category: 'Accords', name: 'Sixte', suffix: '6', degrees: [['1', 0], ['3', 4], ['5', 7], ['6', 9]], grips: [
    { bass: 6, offsets: [0, null, -1, 1, 0, null] },
    { bass: 5, offsets: [null, 0, -1, -1, -2, null] },
  ] },
  { id: 'm6', category: 'Accords', name: 'Mineur sixte', suffix: 'm6', degrees: [['1', 0], ['♭3', 3], ['5', 7], ['6', 9]], grips: [
    { bass: 6, offsets: [0, null, -1, 0, 0, null] },
    { bass: 5, offsets: [null, 0, -2, -1, -2, null] },
  ] },
  { id: 'm7', category: 'Accords', name: 'Mineur septième', suffix: 'm7', degrees: [['1', 0], ['♭3', 3], ['5', 7], ['♭7', 10]] },
  { id: 'maj7', category: 'Accords', name: 'Majeur septième', suffix: 'maj7', degrees: [['1', 0], ['3', 4], ['5', 7], ['7', 11]] },
  { id: 'm7b5', category: 'Accords', name: 'Demi-diminué', suffix: 'm7♭5', degrees: [['1', 0], ['♭3', 3], ['♭5', 6], ['♭7', 10]] },
  { id: '69', category: 'Accords', name: 'Sixte neuvième', suffix: '6/9', degrees: [['1', 0], ['3', 4], ['5', 7], ['6', 9], ['9', 14]] },
  { id: '7', category: 'Accords', name: 'Dominante septième', suffix: '7', degrees: [['1', 0], ['3', 4], ['5', 7], ['♭7', 10]], grips: [
    { bass: 6, offsets: [0, null, 0, 1, 0, null] },
    { bass: 5, offsets: [null, 0, -1, 0, -2, null] },
  ] },
  { id: '9', category: 'Accords', name: 'Dominante neuvième', suffix: '9', degrees: [['1', 0], ['3', 4], ['♭7', 10], ['9', 14]], grips: [
    { bass: 5, offsets: [null, 0, -1, 0, 0, null] },
  ] },
  { id: 'dim7', category: 'Accords', name: 'Diminué septième', suffix: 'dim7', degrees: [['1', 0], ['♭3', 3], ['♭5', 6], ['𝄫7', 9]], grips: [
    { bass: 6, offsets: [0, null, -1, 0, -1, null] },
    { bass: 5, offsets: [null, 0, 1, -1, 1, null] },
  ] },
  { id: 'major-scale', category: 'Gammes', name: 'Majeure', suffix: ' majeure', degrees: [['1', 0], ['2', 2], ['3', 4], ['4', 5], ['5', 7], ['6', 9], ['7', 11]] },
  { id: 'dorian', category: 'Gammes', name: 'Dorienne', suffix: ' dorienne', degrees: [['1', 0], ['2', 2], ['♭3', 3], ['4', 5], ['5', 7], ['6', 9], ['♭7', 10]] },
  { id: 'mixolydian', category: 'Gammes', name: 'Mixolydienne', suffix: ' mixolydienne', degrees: [['1', 0], ['2', 2], ['3', 4], ['4', 5], ['5', 7], ['6', 9], ['♭7', 10]] },
  { id: 'phrygian-dominant', category: 'Gammes', name: 'Phrygienne dominante', suffix: ' phrygienne dominante', degrees: [['1', 0], ['♭2', 1], ['3', 4], ['4', 5], ['5', 7], ['♭6', 8], ['♭7', 10]] },
  { id: 'locrian', category: 'Gammes', name: 'Locrienne', suffix: ' locrienne', degrees: [['1', 0], ['♭2', 1], ['♭3', 3], ['4', 5], ['♭5', 6], ['♭6', 8], ['♭7', 10]] },
  { id: 'whole-half-dim', category: 'Gammes', name: 'Diminuée ton demi-ton', suffix: ' diminuée ton demi-ton', degrees: [['1', 0], ['2', 2], ['♭3', 3], ['4', 5], ['♭5', 6], ['♭6', 8], ['6', 9], ['7', 11]] },
  { id: 'harmonic-minor', category: 'Gammes', name: 'Mineure harmonique', suffix: ' mineure harmonique', degrees: [['1', 0], ['2', 2], ['♭3', 3], ['4', 5], ['5', 7], ['♭6', 8], ['7', 11]] },
  { id: 'melodic-minor', category: 'Gammes', name: 'Mineure mélodique ascendante', suffix: ' mineure mélodique', degrees: [['1', 0], ['2', 2], ['♭3', 3], ['4', 5], ['5', 7], ['6', 9], ['7', 11]] },
  { id: 'diminished', category: 'Gammes', name: 'Demi-ton ton diminuée', suffix: ' diminuée', degrees: [['1', 0], ['♭2', 1], ['♭3', 3], ['3', 4], ['♯4', 6], ['5', 7], ['6', 9], ['♭7', 10]] },
  { id: 'major-triad', category: 'Triades', name: 'Triade majeure', suffix: ' majeure', degrees: [['1', 0], ['3', 4], ['5', 7]] },
  { id: 'minor-triad', category: 'Triades', name: 'Triade mineure', suffix: ' mineure', degrees: [['1', 0], ['♭3', 3], ['5', 7]] },
  { id: 'dim-triad', category: 'Triades', name: 'Triade diminuée', suffix: ' diminuée', degrees: [['1', 0], ['♭3', 3], ['♭5', 6]] },
  { id: 'arp6', category: 'Arpèges', name: 'Arpège sixte', suffix: '6', degrees: [['1', 0], ['3', 4], ['5', 7], ['6', 9]] },
  { id: 'arp69', category: 'Arpèges', name: 'Arpège sixte neuvième', suffix: '6/9', degrees: [['1', 0], ['3', 4], ['5', 7], ['6', 9], ['9', 14]] },
  { id: 'arpm6', category: 'Arpèges', name: 'Arpège mineur sixte', suffix: 'm6', degrees: [['1', 0], ['♭3', 3], ['5', 7], ['6', 9]] },
  { id: 'arpm7', category: 'Arpèges', name: 'Arpège mineur septième', suffix: 'm7', degrees: [['1', 0], ['♭3', 3], ['5', 7], ['♭7', 10]] },
  { id: 'arpmaj7', category: 'Arpèges', name: 'Arpège majeur septième', suffix: 'maj7', degrees: [['1', 0], ['3', 4], ['5', 7], ['7', 11]] },
  { id: 'arp7', category: 'Arpèges', name: 'Arpège dominante', suffix: '7', degrees: [['1', 0], ['3', 4], ['5', 7], ['♭7', 10]] },
  { id: 'arpm7b5', category: 'Arpèges', name: 'Arpège demi-diminué', suffix: 'm7♭5', degrees: [['1', 0], ['♭3', 3], ['♭5', 6], ['♭7', 10]] },
  { id: 'arpdim7', category: 'Arpèges', name: 'Arpège diminué', suffix: 'dim7', degrees: [['1', 0], ['♭3', 3], ['♭5', 6], ['𝄫7', 9]] },
];

export const mod = (value, n = 12) => ((value % n) + n) % n;
export const noteName = (midi) => NOTES[mod(midi)];
const NATURAL_PITCHES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const LETTERS = Object.keys(NATURAL_PITCHES);

export function spellDegree(root, rootLetter, degree, interval) {
  const number = Number(degree.match(/\d+/)?.[0] || 1);
  const letter = LETTERS[(LETTERS.indexOf(rootLetter) + number - 1) % 7];
  const difference = mod(root + interval - NATURAL_PITCHES[letter] + 6) - 6;
  return letter + (difference > 0 ? '♯'.repeat(difference) : '♭'.repeat(-difference));
}

export const degreeAt = (item, root, midi) =>
  item.degrees.find(([, interval]) => mod(midi - root) === mod(interval))?.[0];

export function positions(item, root, first, last) {
  return TUNING.flatMap((open, string) => {
    const result = [];
    for (let fret = first; fret <= last; fret++) {
      const midi = open + fret;
      const degree = degreeAt(item, root, midi);
      if (degree) result.push({ string, fret, midi, degree });
    }
    return result;
  });
}

export function chordGrip(item, root, bass) {
  const grip = item.grips?.find((g) => g.bass === bass);
  if (!grip) return [];
  const index = 6 - bass;
  let base = mod(root - TUNING[index]);
  // Avoid negative frets in movable shapes.
  while (grip.offsets.some((offset) => offset !== null && base + offset < 0)) base += 12;
  return grip.offsets.flatMap((offset, string) => {
    if (offset === null) return [];
    const fret = base + offset;
    const midi = TUNING[string] + fret;
    return [{ string, fret, midi, degree: degreeAt(item, root, midi) }];
  });
}

// Two notes per string, ascending diagonally from the sixth string.
export function minorSixDiagonal(root) {
  const base = mod(root - TUNING[0]);
  const offsets = [[0, 3], [2, 4], [2, 5], [4, 6], [5, 8], [7, 9]];
  const item = CATALOG.find((entry) => entry.id === 'arpm6');
  return offsets.flatMap((pair, string) => pair.map((offset) => {
    const fret = base + offset;
    const midi = TUNING[string] + fret;
    return { string, fret, midi, degree: degreeAt(item, root, midi) };
  }));
}
