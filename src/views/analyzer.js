import { analyzeGrid } from '../lib/harmony.js';
import { CATALOG, NOTES } from '../lib/music.js';
import { el } from '../lib/dom.js';
import { fretboard } from './fretboard.js';

const itemById = (id) => CATALOG.find((item) => item.id === id);

function diagramDetails(title, id, root) {
  const item = itemById(id);
  const details = el('details', { class: 'analysis-details' },
    el('summary', {}, `${title} : ${NOTES[root]}${item.suffix}`),
    el('p', {}, `${item.name} — les degrés et les notes de cette proposition sont dans la légende.`));
  details.addEventListener('toggle', () => {
    if (details.open && !details.querySelector('.fretboard-tool')) {
      details.append(fretboard({ initial: id, root }));
    }
  });
  return details;
}

function scaleDetails(scale) {
  return diagramDetails('Gamme commune possible', scale.id, scale.root);
}

function chordCard(analysis) {
  const { chord, notes } = analysis;
  const degrees = notes.map((note) => `${note.degree} : ${note.name}`).join(' · ');
  const additions = chord.suffix === '' || chord.suffix === 'm' || chord.suffix === 'dim'
    ? ' L’arpège proposé ajoute une couleur à la triade écrite : vérifie-la à l’oreille.'
    : '';
  return el('article', { class: 'analysis-card' },
    el('h3', {}, chord.symbol),
    el('p', {}, el('strong', {}, `${analysis.degree} · ${analysis.role}`)),
    el('p', {}, `Notes de l’accord — ${degrees}.`),
    el('p', {}, `Pourquoi : la tonique (1), la tierce et la quinte dessinent l’accord ; les autres degrés indiqués sont ses couleurs.${additions}`),
    el('p', { class: 'notice' }, analysis.color),
    analysis.substitution && el('p', {}, analysis.substitution),
    diagramDetails('Gamme possible', analysis.scale, chord.root),
    diagramDetails('Triade', analysis.triad, chord.root),
    diagramDetails('Arpège possible', analysis.arpeggio, chord.root));
}

function transitionCard(transition) {
  const approach = transition.rootApproach;
  return el('article', { class: 'analysis-card' },
    el('h3', {}, `${transition.from} → ${transition.to}`),
    el('p', {}, `Notes cibles sur ${transition.to} : ${transition.targets.map((note) => `${note.name} (${note.degree})`).join(', ')}.`),
    el('p', {}, `Autre arrivée possible sur la tonique : ${approach.source.name} → ${approach.target.name}.`),
    el('p', {}, 'Conduite possible entre les tierces et les septièmes ou sixtes :'),
    el('ul', {}, transition.voices.map(({ source, target, movement }) =>
      el('li', {}, `${source.name} (${source.degree}) → ${target.name} (${target.degree}) : ${
        movement === 0 ? 'note commune' : `${movement > 0 ? '+' : '−'}${Math.abs(movement)} demi-ton${Math.abs(movement) > 1 ? 's' : ''}`
      }`))),
    transition.scales.length
      ? el('p', {}, 'Gammes contenant toutes les notes écrites des deux accords (à adapter au contexte) :')
      : el('p', {}, 'Aucune gamme commune dans le catalogue : change de forme à l’accord suivant.'),
    transition.scales.map(scaleDetails),
    transition.shapes.flatMap((shape) => [
      diagramDetails(`Triade sur ${shape.chord}`, shape.triad, shape.root),
      diagramDetails(`Arpège sur ${shape.chord}`, shape.arpeggio, shape.root),
    ]));
}

function renderResult(result) {
  const { key, alternate } = result;
  return el('div', {},
    el('h2', {}, `Tonalité probable : ${result.keyName} ${key.mode}`),
    el('p', {}, result.ambiguous
      ? `Ambiguë : ${NOTES[alternate.root]} ${alternate.mode} est aussi possible. L’ordre, la mélodie et l’oreille peuvent changer l’analyse.`
      : 'Hypothèse fondée sur les accords, leur ordre et la résolution ; la mélodie peut suggérer une autre tonalité.'),
    el('p', {}, 'Le manche peut utiliser un nom enharmonique différent : par exemple C♯ et D♭ désignent la même touche.'),
    el('h2', {}, 'Accord par accord'),
    result.chords.map(chordCard),
    el('h2', {}, 'Aux changements'),
    result.transitions.length ? result.transitions.map(transitionCard) : el('p', {}, 'Ajoute un autre accord pour comparer les voix.'),
    el('h2', {}, 'Sur toute la grille'),
    result.shared.length
      ? el('p', {}, 'Gammes contenant les notes écrites de tous les accords ; elles ne garantissent pas que chaque tension sonne bien partout.')
      : el('p', {}, 'Aucune gamme commune dans le catalogue : suis les accords et change de forme au besoin.'),
    result.shared.map(scaleDetails));
}

export function renderAnalyzer() {
  const input = el('textarea', {
    id: 'grid-input', rows: '3', maxlength: '2048',
    placeholder: 'Am6 | Dm6 | E7 | Am6',
  });
  const error = el('p', { role: 'alert', class: 'analysis-error' });
  const result = el('div', { 'aria-live': 'polite' });
  const form = el('form', { onsubmit: (event) => {
    event.preventDefault();
    try {
      const analysis = analyzeGrid(input.value);
      error.textContent = '';
      result.replaceChildren(renderResult(analysis));
    } catch (issue) {
      result.replaceChildren();
      error.textContent = issue.message;
    }
  } },
  el('label', { for: 'grid-input' }, 'Ta grille : accords séparés par des espaces ou |'),
  input,
  el('p', {}, 'Exemples : Am6 | Dm6 | E7 | Am6 ; Dm7 | G7 | Cmaj7. Accords acceptés : majeurs, mineurs, 6, 6/9, m6, 7, 9, m7, maj7, m7b5 et dim7.'),
  el('button', { type: 'submit', class: 'primary' }, 'Analyser'),
  error);
  return el('main', {},
    el('a', { class: 'btn', href: '#' }, '‹ Carte'),
    el('h1', {}, 'Analyseur de grille'),
    el('a', { class: 'btn', href: '#/harmonie' }, 'Comprendre l’harmonie'),
    form, result);
}
