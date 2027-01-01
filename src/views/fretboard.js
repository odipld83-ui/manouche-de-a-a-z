import { button, el } from '../lib/dom.js';
import { playNotes } from '../lib/audio.js';
import { CATALOG, NOTES, TUNING, chordGrip, minorSixDiagonal, mod, noteName, positions, spellDegree } from '../lib/music.js';

const COLORS = {
  '1': '#9b1c1c', '2': '#24518b', '♭2': '#24518b', '9': '#24518b',
  '3': '#754000', '♭3': '#754000', '4': '#375d27', '♯4': '#375d27',
  '5': '#493d86', '♭5': '#493d86', '6': '#12605c', '♭6': '#12605c',
  '7': '#7a235b', '♭7': '#7a235b', '𝄫7': '#7a235b',
};
const NS = 'http://www.w3.org/2000/svg';

function svgNode(tag, attrs, text) {
  const node = document.createElementNS(NS, tag);
  Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
  if (text !== undefined) node.textContent = text;
  return node;
}

function diagram(item, root, start, grip, diagonal) {
  const width = 450;
  const left = 43;
  const step = 65;
  const top = 40;
  const spacing = 32;
  const svg = svgNode('svg', {
    viewBox: `0 0 ${width} 245`, role: 'img',
    'aria-label': `${NOTES[root]}${item.suffix}, cases ${start} à ${start + 5}. Notes et degrés indiqués dans la légende.`,
  });
  // Four main frets and two translucent neighboring frets.
  svg.append(svgNode('rect', { x: left, y: top - 15, width: step, height: 190, fill: '#e8e2d6' }));
  svg.append(svgNode('rect', { x: left + 5 * step, y: top - 15, width: step, height: 190, fill: '#e8e2d6' }));
  for (let fret = start; fret <= start + 5; fret++) {
    const x = left + (fret - start) * step + step / 2;
    svg.append(svgNode('text', { x, y: 17, 'text-anchor': 'middle', 'font-size': 14 }, String(fret)));
    svg.append(svgNode('line', { x1: left + (fret - start) * step, x2: left + (fret - start) * step, y1: top, y2: top + spacing * 5, stroke: '#665c54', 'stroke-width': 1 }));
  }
  svg.append(svgNode('line', { x1: left + 6 * step, x2: left + 6 * step, y1: top, y2: top + spacing * 5, stroke: '#665c54' }));
  TUNING.forEach((midi, string) => {
    const y = top + (5 - string) * spacing;
    svg.append(svgNode('text', { x: 27, y: y + 5, 'text-anchor': 'middle', 'font-size': 14 }, noteName(midi)));
    svg.append(svgNode('line', { x1: left, x2: left + 6 * step, y1: y, y2: y, stroke: '#665c54' }));
  });
  const notes = grip || diagonal || positions(item, root, start, start + 5);
  if (diagonal) {
    const visible = diagonal.filter((point) => point.fret >= start && point.fret <= start + 5);
    if (visible.length > 1) svg.append(svgNode('polyline', {
      points: visible.map((point) => `${left + (point.fret - start) * step + step / 2},${top + (5 - point.string) * spacing}`).join(' '),
      fill: 'none', stroke: '#665c54', 'stroke-width': 2, 'stroke-dasharray': '4 3',
    }));
  }
  notes.filter((point) => point.fret >= start && point.fret <= start + 5).forEach((point) => {
    const x = left + (point.fret - start) * step + step / 2;
    const y = top + (5 - point.string) * spacing;
    const opacity = point.fret === start || point.fret === start + 5 ? 0.38 : 1;
    svg.append(svgNode('circle', { cx: x, cy: y, r: 14, fill: COLORS[point.degree] || '#333', opacity }));
    svg.append(svgNode('text', { x, y: y + 4, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 'bold', fill: opacity < 1 ? '#17120f' : 'white' }, point.degree));
  });
  svg.append(svgNode('text', { x: width / 2, y: 235, 'text-anchor': 'middle', 'font-size': 13 }, 'Cases grisées : positions voisines'));
  return svg;
}

export function chordDiagram(chord) {
  const catalogId = chord.suffix === '6/9' ? '69' : chord.suffix;
  const entry = CATALOG.find((item) => item.category === 'Accords' && item.id === catalogId);
  const grip = entry?.grips ? chordGrip(entry, chord.root, entry.grips[0].bass) : null;
  const item = { name: chord.symbol, suffix: chord.suffix, degrees: chord.degrees };
  const start = grip?.length ? Math.max(0, Math.min(...grip.map((point) => point.fret)) - 1) : 0;
  return el('figure', { class: 'chord-diagram' },
    el('figcaption', {}, grip ? `${chord.symbol} : forme déplaçable (cordes indiquées).` : `${chord.symbol} : notes de l’accord, sans doigté imposé.`),
    diagram(item, chord.root, start, grip, null),
    el('ul', { class: 'degree-legend' }, chord.degrees.map(([degree, interval]) =>
      el('li', {}, el('span', { class: 'degree-dot', style: `background:${COLORS[degree] || '#333'}` }, degree),
        ` ${spellDegree(chord.root, NOTES[chord.root][0], degree, interval)}`))));
}

export function fretboard({ initial = 'm6', root: initialRoot = 9 } = {}) {
  let item = CATALOG.find((entry) => entry.id === initial) || CATALOG[1];
  let root = initialRoot;
  let start = 0;
  let bass = 6;
  let gripMode = false;
  let diagonalMode = false;
  const box = el('div', { class: 'fretboard-tool' });
  const announce = el('p', { role: 'status' });
  const safePlay = async (notes, simultaneous = false) => {
    try {
      await playNotes(notes, simultaneous);
      announce.textContent = '';
    } catch (error) {
      announce.textContent = `Lecture audio impossible : ${error.message}`;
    }
  };
  function draw() {
    const grip = gripMode ? chordGrip(item, root, bass) : null;
    const diagonal = diagonalMode ? minorSixDiagonal(root) : null;
    if (grip?.length) {
      const min = Math.min(...grip.map((p) => p.fret));
      start = Math.max(0, Math.min(20, min - 1));
    }
    const roots = el('div', { class: 'keys', role: 'group', 'aria-label': 'Tonalité' },
      NOTES.map((note, i) => button(note, () => {
        root = i;
        if (diagonalMode) start = Math.max(0, mod(root - TUNING[0]) - 1);
        draw();
        box.querySelector('.keys button.selected')?.focus();
      }, {
        class: i === root ? 'selected' : '', 'aria-pressed': i === root ? 'true' : 'false',
      })));
    const selector = el('select', { 'aria-label': 'Forme musicale', onchange: (event) => {
      item = CATALOG.find((entry) => entry.id === event.target.value);
      gripMode = false;
      diagonalMode = false;
      draw();
    } }, CATALOG.map((entry) => el('option', { value: entry.id }, `${entry.category} · ${entry.name}`)));
    selector.value = item.id;
    const legend = el('ul', { class: 'degree-legend' }, item.degrees.map(([degree, interval]) =>
      el('li', {}, el('span', { class: 'degree-dot', style: `background:${COLORS[degree] || '#333'}` }, degree),
        ` ${spellDegree(root, NOTES[root][0], degree, interval)}`)));
    const controls = el('div', { class: 'row' },
      button('‹ Position', () => { start = Math.max(0, start - 4); draw(); }, { disabled: start === 0 || gripMode }),
      button('Position ›', () => { start = Math.min(19, start + 4); draw(); }, { disabled: start === 19 || gripMode }));
    const shapeControls = item.grips?.length && el('div', { class: 'shape-controls' },
      button('Notes sur le manche', () => { gripMode = false; draw(); }, { 'aria-pressed': String(!gripMode) }),
      item.grips.map((shape) => button(`Accord : basse corde ${shape.bass}`, () => {
        bass = shape.bass; gripMode = true; draw();
      }, { 'aria-pressed': String(gripMode && bass === shape.bass) })));
    const diagonalControl = item.id === 'arpm6' && button(
      diagonalMode ? 'Toutes les notes' : 'Diagonale : 2 notes par corde',
      () => {
        diagonalMode = !diagonalMode;
        if (diagonalMode) start = Math.max(0, mod(root - TUNING[0]) - 1);
        draw();
      }, { 'aria-pressed': String(diagonalMode) });
    const noteButtons = item.degrees.map(([degree, interval]) =>
      button(`${degree} · ${spellDegree(root, NOTES[root][0], degree, interval)}`, () => safePlay([60 + root + interval])));
    box.replaceChildren(
      el('label', {}, 'Forme', selector),
      el('p', {}, 'Tonalité : ', el('strong', {}, NOTES[root])),
      roots,
      el('h3', {}, `${NOTES[root]}${item.suffix} · ${item.name}`),
      shapeControls,
      diagonalControl,
      item.id === 'arpm6' && el('p', {}, `Même ensemble de notes que ${noteName(root + 9)}m7♭5 : seule la fondamentale change.`),
      (item.id === 'dim7' || item.id === 'arpdim7') && el('p', {}, 'Le diminué se répète tous les 3 demi-tons.'),
      gripMode && el('p', {}, 'Accord : seules les cordes marquées sont jouées.'),
      diagram(item, root, start, grip, diagonal),
      controls,
      legend,
      el('p', {}, 'Écouter une note :'),
      el('div', { class: 'keys' }, noteButtons),
      button('▶ Écouter les notes', () => safePlay(item.degrees.map(([, interval]) => 60 + root + interval))),
      button('▶ Écouter ensemble', () => safePlay(
        grip?.length ? grip.map((point) => point.midi) : item.degrees.map(([, interval]) => 60 + root + interval),
        true,
      )),
      announce,
    );
  }
  draw();
  return box;
}
