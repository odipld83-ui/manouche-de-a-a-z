import { button, el } from '../lib/dom.js';
import { NOTES, mod } from '../lib/music.js';
import { createPumpEngine, parseMeasures, transposeMeasures } from '../lib/pump.js';
import { chordDiagram } from './fretboard.js';
import { metronome } from './widgets.js';

export function renderPump(onCleanup) {
  let original;
  let measures;
  let settings;
  let playing = false;
  let currentBar = null;
  let currentChord = '';
  const status = el('p', { role: 'status' });
  const now = el('p', { class: 'pump-now' }, 'À l’arrêt');
  const diagram = el('div');
  const grid = el('div', { class: 'pump-grid', 'aria-label': 'Grille de la pompe' });
  const input = el('textarea', { rows: '3', 'aria-label': 'Grille de la pompe', maxlength: '2048' });
  input.value = 'Am6 | Dm6 | E7 | Am6';
  const start = el('select', { 'aria-label': 'Début de boucle' });
  const end = el('select', { 'aria-label': 'Fin de boucle' });
  const key = el('select', { 'aria-label': 'Tonalité de départ' },
    NOTES.map((note, i) => el('option', { value: i }, note)));
  const breakEvery = el('select', { 'aria-label': 'Fréquence des breaks' },
    el('option', { value: '0' }, 'Sans break'),
    [1, 2, 4, 8].map((n) => el('option', { value: n }, `1 mesure silencieuse après ${n} mesure${n > 1 ? 's' : ''}`)));
  const tempo = el('input', { type: 'number', min: '30', max: '260', value: '100', inputmode: 'numeric', 'aria-label': 'Tempo en bpm' });
  const slow = el('input', { type: 'checkbox' });
  const effective = el('p');

  const engine = createPumpEngine((step) => {
    currentBar = step.bar;
    now.textContent = `${step.silent ? 'Break — à toi !' : step.chord.symbol} · mesure ${step.bar + 1} · temps ${step.beat + 1}`;
    [...grid.children].forEach((node, i) => node.classList.toggle('active', i === step.bar));
    const active = grid.children[step.bar];
    if (active) grid.scrollLeft = active.offsetLeft - grid.offsetLeft - (grid.clientWidth - active.clientWidth) / 2;
    const signature = `${step.chord.symbol}:${step.chord.root}`;
    if (currentChord !== signature) {
      currentChord = signature;
      diagram.replaceChildren(chordDiagram(step.chord));
    }
  });

  function stop() {
    engine.stop();
    playing = false;
    currentBar = null;
    currentChord = '';
    toggle.textContent = '▶ Jouer la pompe';
    now.textContent = 'À l’arrêt';
    [...grid.children].forEach((node) => node.classList.remove('active'));
  }
  function renderGrid() {
    grid.replaceChildren(...measures.map((bar, i) =>
      el('div', { class: `pump-bar${i === currentBar ? ' active' : ''}` },
        el('strong', {}, `${i + 1}`), el('span', {}, bar.map((chord) => chord.symbol).join(' · ')))));
  }
  function load() {
    stop();
    try {
      original = parseMeasures(input.value);
      measures = transposeMeasures(original, 0);
      key.value = String(original[0][0].root);
      const options = () => original.map((_, i) => el('option', { value: i }, `Mesure ${i + 1}`));
      start.replaceChildren(...options());
      end.replaceChildren(...options());
      end.value = String(original.length - 1);
      renderGrid();
      diagram.replaceChildren(chordDiagram(measures[0][0]));
      status.textContent = `${original.length} mesure${original.length > 1 ? 's' : ''} chargée${original.length > 1 ? 's' : ''}.`;
      return true;
    } catch (issue) {
      original = null;
      measures = null;
      grid.replaceChildren();
      diagram.replaceChildren();
      status.textContent = issue.message;
      return false;
    }
  }
  const actualTempo = () => {
    const value = Number(tempo.value);
    if (!Number.isInteger(value) || value < 30 || value > 260) return null;
    return slow.checked ? Math.max(30, Math.round(value / 2)) : value;
  };
  function changeTempo() {
    const bpm = actualTempo();
    effective.textContent = bpm ? `Tempo joué : ${bpm} bpm${slow.checked ? ' (lent)' : ''}` : 'Choisis un tempo entier entre 30 et 260 bpm.';
    if (bpm) engine.setTempo(bpm);
    else if (playing) {
      stop();
      status.textContent = 'Tempo incorrect : la pompe est arrêtée.';
    }
  }
  const toggle = button('▶ Jouer la pompe', async () => {
    if (playing) { stop(); return; }
    if (!measures && !load()) return;
    const bpm = actualTempo();
    if (!bpm) { status.textContent = 'Choisis un tempo entier entre 30 et 260 bpm.'; return; }
    const first = Number(start.value);
    const last = Number(end.value);
    if (first > last) { status.textContent = 'La fin de boucle doit suivre son début.'; return; }
    settings = { measures, start: first, end: last, bpm, breakEvery: Number(breakEvery.value) };
    try {
      const started = await engine.start(settings);
      if (!started) return;
      playing = true;
      toggle.textContent = '■ Arrêter la pompe';
      status.textContent = 'Pompe synthétique en cours.';
    } catch (issue) { status.textContent = `Pompe : ${issue.message}`; }
  }, { class: 'primary' });

  input.addEventListener('input', () => {
    stop();
    original = null;
    measures = null;
    grid.replaceChildren();
    diagram.replaceChildren();
    status.textContent = 'Grille modifiée : recharge-la avant de jouer.';
  });
  key.addEventListener('change', () => {
    if (!original) return;
    measures = transposeMeasures(original, mod(Number(key.value) - original[0][0].root));
    if (settings) settings.measures = measures;
    currentChord = '';
    renderGrid();
    if (!playing) diagram.replaceChildren(chordDiagram(measures[0][0]));
  });
  [start, end, breakEvery].forEach((field) => field.addEventListener('change', () => {
    if (playing) { stop(); status.textContent = 'Réglage modifié : relance la pompe.'; }
  }));
  tempo.addEventListener('input', changeTempo);
  slow.addEventListener('change', changeTempo);
  onCleanup(() => { engine.close().catch((issue) => console.error('Pompe :', issue)); });
  load();
  changeTempo();

  return el('main', {},
    el('a', { class: 'btn', href: '#' }, '‹ Carte'),
    el('h1', {}, 'Métronome et pompe'),
    el('h2', {}, 'Métronome pompe'),
    metronome(90, onCleanup),
    el('p', {}, 'Augmente de 5 bpm seulement quand c’est propre.'),
    el('h2', {}, 'Accompagnement'),
    el('p', {}, 'Sons synthétiques : une barre sépare les mesures ; indique 1, 2 ou 4 accords par mesure.'),
    input,
    button('Charger la grille', load),
    el('div', { class: 'pump-controls' },
      el('label', {}, 'Première fondamentale / transposition', key),
      el('label', {}, 'Tempo (bpm)', tempo),
      el('label', { class: 'check' }, slow, el('span', {}, 'Lecture lente (moitié du tempo)')),
      el('label', {}, 'Début de boucle', start),
      el('label', {}, 'Fin de boucle', end),
      el('label', {}, 'Breaks', breakEvery)),
    effective,
    toggle,
    status,
    now,
    grid,
    diagram);
}
