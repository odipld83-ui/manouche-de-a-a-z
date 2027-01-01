import { isRevision } from '../lib/course.js';
import { el } from '../lib/dom.js';
import { dueReview, loadProgress } from '../lib/progress.js';

export function renderHome(course) {
  const progress = loadProgress();
  const lessonLink = (lesson, extra = '') =>
    el('a', { class: `lesson${isRevision(lesson) ? ' revision' : ''}`, href: `#/lecon/${lesson.id}/0` },
      el('span', { class: 'badge' }, lesson.id),
      el('span', {}, `${lesson.title}${extra}`));

  const lessons = course.flatMap((module) => module.lessons);
  const due = lessons.filter((lesson) => dueReview(progress[lesson.id]));

  return el('main', {},
    el('h1', {}, 'Manouche de A à Z'),
    el('a', { class: 'btn primary', href: '#/dictionnaire' }, 'Manche et dictionnaire'),
    el('nav', { class: 'home-tools', 'aria-label': 'Outils d’harmonie' },
      el('a', { class: 'btn', href: '#/harmonie' }, 'Comprendre l’harmonie'),
      el('a', { class: 'btn', href: '#/analyseur' }, 'Analyseur de grille')),
    el('nav', { class: 'home-tools', 'aria-label': 'Outils de pratique' },
      el('a', { class: 'btn', href: '#/pompe' }, 'Métronome et pompe'),
      el('a', { class: 'btn', href: '#/accordeur' }, 'Accordeur')),
    el('nav', { class: 'home-tools', 'aria-label': 'Parcours et répertoire' },
      el('a', { class: 'btn', href: '#/seance' }, 'Séance du jour'),
      el('a', { class: 'btn', href: '#/songbook' }, 'Songbook'),
      el('a', { class: 'btn', href: '#/oreille' }, 'Entraîner son oreille'),
      el('a', { class: 'btn', href: '#/methodes' }, 'Les méthodes'),
      el('a', { class: 'btn', href: '#/sauvegarde' }, 'Sauvegarder ma progression')),
    due.length > 0 && el('section', {},
      el('h2', {}, `À réviser aujourd’hui (${due.length})`),
      due.map((lesson) => lessonLink(lesson))),
    el('nav', { class: 'map', 'aria-label': 'Carte des modules' },
      course.map((module) =>
        el('a', { class: 'map-tile', href: `#module-${module.id}` },
          el('strong', {}, `Module ${module.id}`), el('span', {}, module.title ?? '')))),
    course.map((module) =>
      el('section', { id: `module-${module.id}` },
        el('h2', {}, `Module ${module.id} — ${module.title ?? ''}`),
        el('ol', { class: 'lessons' },
          module.lessons.map((lesson) =>
            el('li', {}, lessonLink(lesson, progress[lesson.id]?.doneAt ? ' ✓' : '')))))));
}
