import { dayString, dueReview } from './progress.js';
import { isRevision } from './course.js';

export function planSession(course, progress, minutes, today = dayString()) {
  const durations = { 10: [2, 3, 2, 3], 20: [4, 6, 5, 5], 45: [8, 15, 10, 12] };
  if (!Object.hasOwn(durations, minutes)) throw new Error('Durée de séance inconnue.');
  const lessons = course.flatMap((module) => module.lessons);
  const due = lessons.filter((lesson) => dueReview(progress[lesson.id], today))
    .sort((a, b) => dueReview(progress[a.id], today).due.localeCompare(dueReview(progress[b.id], today).due));
  const current = lessons.find((lesson) => !progress[lesson.id]?.doneAt) || lessons.at(-1);
  const focus = due[0] || current;
  const warmup = lessons.find((lesson) => lesson.id === 'L5') || focus;
  const [a, b, c, d] = durations[minutes];
  return {
    dueCount: due.length,
    blocks: [
      { minutes: a, title: 'Échauffement pompe', lesson: warmup, step: 4 },
      { minutes: b, title: due.length ? 'Révision due : forme ou arpège' : 'Forme ou exercice du moment', lesson: focus, step: 4 },
      { minutes: c, title: 'Phrase ou thème : écoute et réponse', lesson: focus, step: 1 },
      { minutes: d, title: 'Moment jeu en situation', lesson: focus, step: 7 },
    ],
    remaining: due.slice(1).map((lesson) => ({ id: lesson.id, title: lesson.title })),
    isRevision: isRevision(focus),
  };
}
