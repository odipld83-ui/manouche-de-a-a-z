import { el } from '../lib/dom.js';
import { loadProgress } from '../lib/progress.js';
import { planSession } from '../lib/session.js';

export function renderSession(course) {
  const duration = el('select', { 'aria-label': 'Durée de séance' },
    [10, 20, 45].map((n) => el('option', { value: n }, `${n} minutes`)));
  const content = el('div', { 'aria-live': 'polite' });
  function update() {
    const plan = planSession(course, loadProgress(), Number(duration.value));
    content.replaceChildren(
      el('p', {}, plan.dueCount ? `${plan.dueCount} révision(s) due(s), la plus ancienne en priorité.` : 'Aucune révision due : poursuis le parcours.'),
      el('ol', { class: 'session-blocks' }, plan.blocks.map((block) =>
        el('li', { class: 'analysis-card' },
          el('strong', {}, `${block.minutes} min · ${block.title}`),
          el('p', {}, `${block.lesson.id} · ${block.lesson.title}`),
          el('a', { class: 'btn', href: `#/lecon/${block.lesson.id}/${block.step}` }, 'Ouvrir')))),
      plan.remaining.length && el('p', {}, `Autres révisions dues : ${plan.remaining.map((item) => item.id).join(', ')}.`));
  }
  duration.addEventListener('change', update);
  update();
  return el('main', {}, el('a', { class: 'btn', href: '#' }, '‹ Carte'),
    el('h1', {}, 'Séance du jour'), el('label', {}, 'Temps disponible', duration), content);
}
