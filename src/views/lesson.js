import { isRevision, lessonObjective } from '../lib/course.js';
import { button, el } from '../lib/dom.js';
import { NOTICES } from '../lib/notices.js';
import {
  completeReview, dueReview, loadProgress, markDone, nextReview, saveProgress, setBestTempo,
} from '../lib/progress.js';
import { splitVideos } from '../lib/video.js';
import { metronome, videoPlayer } from './widgets.js';
import { fretboard } from './fretboard.js';

export const STEPS = ['Objectif', 'Oreille', 'Schéma', 'Vidéo', 'Exercice', 'Astuces', 'Mini-test', 'Jeu', 'Bilan'];
const LOCKED = new Set(['Schéma', 'Vidéo']);

// Essais et validations de la séance en cours.
const heard = new Set();
const checks = new Map();

const list = (items = []) => el('ul', {}, items.map((item) => el('li', {}, item)));
const lessonHref = (id, step = 0) => `#/lecon/${id}/${step}`;

// Examples are explicitly labeled as exploration: lesson data contains no fret positions.
const lessonExamples = {
  L6: '6', L20: 'arpm6', L22: 'arp6', L25: 'major-scale',
  L26: 'harmonic-minor', L27: 'diminished', L34: 'm6',
};

function tempoLine({ tempoStart, tempoTarget, minutes }) {
  return [
    tempoStart && `Départ : ${tempoStart} bpm`,
    tempoTarget && `Cible : ${tempoTarget} bpm`,
    minutes && `Durée : ${minutes} min`,
  ].filter(Boolean).join(' · ');
}

function checkbox(key, label) {
  const input = el('input', {
    type: 'checkbox',
    onchange: () => checks.set(key, input.checked),
  });
  input.checked = checks.get(key) ?? false;
  return el('label', { class: 'check' }, input, el('span', {}, label));
}

const CONTENT = {
  Objectif: ({ lesson }) => [
    el('p', { class: 'big' }, lessonObjective(lesson)),
    lesson.prerequisites?.length && el('p', {}, `Avant : ${lesson.prerequisites.join(', ')}`),
    NOTICES[lesson.id] && el('p', { class: 'notice' }, NOTICES[lesson.id]),
  ],

  Oreille: ({ lesson, open, reveal, go }) => {
    const videos = splitVideos(lesson.videos).lesson;
    const listen = el('div');
    const revealButton = button('Révéler la solution', () => {
      reveal();
      go(STEPS.indexOf('Schéma'));
    }, { class: 'primary', disabled: !open });
    const tried = button('J’ai essayé', () => {
      revealButton.disabled = false;
      tried.disabled = true;
    }, { disabled: open });
    return [
      el('p', {}, lesson.earFirst),
      el('ol', {}, ['Écoute', 'Chante', 'Réponds par une phrase', 'Relève à l’oreille'].map((t) => el('li', {}, t))),
      videos.length > 0 && button('Écouter l’exemple (sans regarder l’écran)', (event) => {
        event.target.remove();
        listen.append(videoPlayer(videos));
      }),
      listen,
      tried,
      revealButton,
    ];
  },

  Schéma: ({ lesson, moduleLessons }) => [
    el('figure', { class: 'schema' }, el('figcaption', {}, 'À retenir'), el('p', { class: 'big' }, lesson.visualSchema?.title ?? lesson.title)),
    el('p', { class: 'notice' }, 'Le fichier de la leçon ne fournit pas de positions sur le manche. Explore cette forme : elle ne remplace pas la solution de la leçon.'),
    fretboard({ initial: lessonExamples[lesson.id] || 'm6' }),
    isRevision(lesson) && el('h3', {}, 'Les schémas du chapitre'),
    isRevision(lesson) && moduleLessons.map((item) =>
      el('a', { class: 'card', href: lessonHref(item.id, STEPS.indexOf('Schéma')) },
        el('strong', {}, `${item.id} ${item.title}`), el('span', {}, item.visualSchema?.title ?? ''))),
  ],

  Vidéo: ({ lesson }) => [videoPlayer(splitVideos(lesson.videos).lesson)],

  Exercice: ({ lesson, moduleLessons, onCleanup }) => {
    const exercise = lesson.exercise ?? {};
    return [
      isRevision(lesson)
        ? el('ol', {}, moduleLessons.map((item) =>
            el('li', {}, el('a', { href: lessonHref(item.id, STEPS.indexOf('Exercice')) }, `${item.id} ${item.title}`),
              el('p', {}, [item.exercise?.description, tempoLine(item.exercise ?? {})].filter(Boolean).join(' — ')))))
        : el('p', { class: 'big' }, exercise.description),
      el('p', {}, tempoLine(exercise)),
      metronome(exercise.tempoStart || lesson.funMoment?.tempo || 90, onCleanup),
    ];
  },

  Astuces: ({ lesson }) => [
    list(lesson.tips),
    lesson.mnemonic && el('p', { class: 'notice' }, `💡 ${lesson.mnemonic}`),
    lesson.commonErrors?.length && el('h3', {}, 'Erreurs typiques à éviter'),
    list(lesson.commonErrors),
  ],

  'Mini-test': ({ lesson, moduleLessons, rerender }) => {
    const base = [el('p', { class: 'big' }, lesson.miniTest)];
    if (!isRevision(lesson)) {
      return [...base, lesson.validation && checkbox(lesson.id, `Validé : ${lesson.validation}`)];
    }
    const boxes = moduleLessons.map((item) =>
      checkbox(item.id, `${item.id} : ${item.validation || item.title}`));
    const todo = moduleLessons.filter((item) => !checks.get(item.id));
    return [
      ...base,
      el('p', {}, lesson.validation),
      el('div', { onchange: rerender }, boxes),
      todo.length
        ? el('p', { class: 'notice' }, 'À retravailler : ',
            todo.map((item) => el('a', { class: 'chip', href: lessonHref(item.id) }, item.id)))
        : el('p', { class: 'notice' }, 'Tout est validé : tu peux passer au module suivant.'),
    ];
  },

  Jeu: ({ lesson, onCleanup }) => {
    const fun = lesson.funMoment ?? {};
    const { backing } = splitVideos(lesson.videos);
    return [
      fun.grille && el('p', { class: 'big' }, fun.grille),
      el('p', {}, [fun.tempo && `${fun.tempo} bpm`, fun.dureeMin && `${fun.dureeMin} min`].filter(Boolean).join(' · ')),
      list(fun.consignes),
      fun.notionsRevisees?.length && el('p', {}, `Tu révises : ${fun.notionsRevisees.join(', ')}`),
      fun.defiPlaisir && el('p', { class: 'notice' }, `Défi plaisir : ${fun.defiPlaisir}`),
      metronome(fun.tempo || lesson.exercise?.tempoStart || 90, onCleanup),
      backing.length > 0 && videoPlayer(backing),
    ];
  },

  Bilan: ({ lesson, rerender }) => {
    const progress = loadProgress();
    const entry = progress[lesson.id];
    const update = (change) => {
      if (!saveProgress(change(loadProgress()))) alert('Impossible d’enregistrer : stockage du téléphone indisponible.');
      rerender();
    };
    const tempo = el('input', { type: 'number', inputmode: 'numeric', min: 30, max: 300, id: 'tempo' });
    const next = nextReview(entry);
    return [
      el('label', { for: 'tempo' }, `Meilleur tempo propre${entry?.bestTempo ? ` : ${entry.bestTempo} bpm` : ''}`),
      el('div', { class: 'row' }, tempo, button('Noter', () => update((p) => setBestTempo(p, lesson.id, tempo.value)))),
      entry?.doneAt
        ? el('p', { class: 'notice' }, `✓ Leçon faite le ${entry.doneAt}. ${next ? `Prochaine révision : ${next.due}` : 'Révisions terminées.'}`)
        : button('Marquer la leçon faite', () => update((p) => markDone(p, lesson.id)), { class: 'primary' }),
      dueReview(entry) && button('Révision du jour faite', () => update((p) => completeReview(p, lesson.id)), { class: 'primary' }),
    ];
  },
};

export function renderLesson(course, id, stepIndex, onCleanup, rerender) {
  const lessons = course.flatMap((module) => module.lessons);
  const position = lessons.findIndex((lesson) => lesson.id === id);
  if (position < 0) return null;
  const lesson = lessons[position];
  const step = Math.min(Math.max(stepIndex || 0, 0), STEPS.length - 1);
  const name = STEPS[step];
  const previous = lessons[position - 1];
  const next = lessons[position + 1];
  const go = (target) => { location.hash = lessonHref(lesson.id, target); };
  const open = heard.has(lesson.id) || Boolean(loadProgress()[lesson.id]?.doneAt);

  const context = {
    lesson,
    moduleLessons: course.find((module) => module.id === lesson.module).lessons.filter((item) => !isRevision(item)),
    open,
    go,
    reveal: () => heard.add(lesson.id),
    onCleanup,
    rerender,
  };
  const content = LOCKED.has(name) && !open
    ? [
        el('p', { class: 'big' }, '👂 L’oreille d’abord : essaie avant de voir la solution.'),
        button('Aller à l’écoute', () => go(STEPS.indexOf('Oreille')), { class: 'primary' }),
      ]
    : CONTENT[name](context);

  const link = (target, label, cls = 'btn') =>
    target ? el('a', { class: cls, href: target }, label) : el('span');
  const back = step > 0
    ? link(lessonHref(lesson.id, step - 1), '‹ Précédent')
    : link(previous && lessonHref(previous.id), previous && `‹ ${previous.id}`);
  const forward = step < STEPS.length - 1
    ? link(lessonHref(lesson.id, step + 1), 'Suivant ›', 'btn primary')
    : link(next && lessonHref(next.id), next && `${next.id} ›`, 'btn primary');

  const printSheet = !open ? el('article', { class: 'print-sheet' },
    el('h1', {}, `${lesson.id} · ${lesson.title}`),
    el('p', {}, 'Essaie d’abord à l’oreille pour accéder à la fiche complète.'))
    : el('article', { class: 'print-sheet' },
    el('h1', {}, `${lesson.id} · ${lesson.title}`),
    el('h2', {}, 'Objectif'), el('p', {}, lessonObjective(lesson)),
    el('h2', {}, 'Oreille d’abord'), el('p', {}, lesson.earFirst),
    el('h2', {}, 'À retenir'),
    el('p', {}, open ? lesson.visualSchema?.title || 'Schéma non fourni.' : 'Essaie d’abord à l’oreille pour révéler le schéma.'),
    el('h2', {}, 'Exercice'), el('p', {}, lesson.exercise?.description),
    el('p', {}, tempoLine(lesson.exercise ?? {})),
    el('h2', {}, 'Astuces'), list(lesson.tips),
    lesson.mnemonic && el('p', {}, lesson.mnemonic),
    el('h2', {}, 'Mini-test'), el('p', {}, lesson.miniTest),
    el('p', {}, lesson.validation),
    el('h2', {}, 'Moment jeu'), el('p', {}, lesson.funMoment?.grille),
    list(lesson.funMoment?.consignes),
    lesson.funMoment?.defiPlaisir && el('p', {}, `Défi : ${lesson.funMoment.defiPlaisir}`));

  return el('main', { class: 'screen' },
    el('header', {},
      el('nav', { class: 'row', 'aria-label': 'Leçons' },
        link(previous && lessonHref(previous.id), previous && `« ${previous.id}`),
        link(`#module-${lesson.module}`, 'Carte'),
        link(next && lessonHref(next.id), next && `${next.id} »`)),
      el('h1', {}, `${lesson.id} · ${lesson.title}`),
      el('p', { class: 'step' }, `${step + 1}/${STEPS.length} · ${name}`),
      button('Imprimer la fiche', () => window.print(), { disabled: !open }),
      !open && el('p', {}, 'Essaie d’abord à l’oreille pour imprimer la fiche complète.')),
    el('div', { class: 'content' }, content.flat().filter(Boolean)),
    el('nav', { class: 'bottom', 'aria-label': 'Étapes' }, back, forward),
    printSheet);
}
