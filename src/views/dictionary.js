import { CATALOG, CATEGORIES } from '../lib/music.js';
import { button, el } from '../lib/dom.js';
import { fretboard } from './fretboard.js';

const normalize = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function renderDictionary() {
  const results = el('div', { class: 'dictionary-results' });
  const display = el('div');
  const query = el('input', { type: 'search', placeholder: 'Ex. mineur, dominante…', 'aria-label': 'Rechercher une forme' });
  const category = el('select', { 'aria-label': 'Filtrer par catégorie' },
    el('option', { value: '' }, 'Toutes les catégories'),
    CATEGORIES.map((name) => el('option', { value: name }, name)));

  function show(entry) {
    display.replaceChildren(fretboard({ initial: entry.id }));
    display.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  function update() {
    const text = normalize(query.value.trim());
    const matches = CATALOG.filter((entry) =>
      (!category.value || entry.category === category.value) &&
      normalize(`${entry.name} ${entry.suffix} ${entry.category}`).includes(text));
    results.replaceChildren(...(matches.length
      ? matches.map((entry) => button(`${entry.category} · ${entry.name}`, () => show(entry)))
      : [el('p', { role: 'status' }, 'Aucune forme trouvée.')]));
  }
  query.addEventListener('input', update);
  category.addEventListener('change', update);
  update();
  display.append(fretboard());
  return el('main', {},
    el('a', { class: 'btn', href: '#' }, '‹ Carte'),
    el('h1', {}, 'Dictionnaire et manche'),
    el('p', {}, 'Choisis une forme puis une tonalité. Les zones grisées montrent les positions voisines.'),
    el('label', {}, 'Rechercher', query),
    el('label', {}, 'Catégorie', category),
    results,
    display);
}
