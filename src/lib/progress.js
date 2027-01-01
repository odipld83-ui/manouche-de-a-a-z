const KEY = 'manouche-progress-v1';
export const REVIEW_DAYS = [2, 7, 30];

// Dates locales au format AAAA-MM-JJ.
export function dayString(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addDays(day, count) {
  const [y, m, d] = day.split('-').map(Number);
  return dayString(new Date(y, m - 1, d + count));
}

export function markDone(progress, id, today = dayString()) {
  const entry = progress[id] ?? {};
  if (entry.doneAt) return progress;
  const reviews = REVIEW_DAYS.map((days) => ({ due: addDays(today, days), done: null }));
  return { ...progress, [id]: { ...entry, doneAt: today, reviews } };
}

export function setBestTempo(progress, id, tempo) {
  const value = Math.round(Number(tempo));
  if (!(value > 0)) return progress;
  const entry = progress[id] ?? {};
  return { ...progress, [id]: { ...entry, bestTempo: Math.max(value, entry.bestTempo ?? 0) } };
}

export const dueReview = (entry, today = dayString()) =>
  entry?.reviews?.find((review) => !review.done && review.due <= today) ?? null;

export const nextReview = (entry) => entry?.reviews?.find((review) => !review.done) ?? null;

// Une séance solde toutes les échéances arrivées à terme.
export function completeReview(progress, id, today = dayString()) {
  const entry = progress[id];
  if (!dueReview(entry, today)) return progress;
  const reviews = entry.reviews.map((review) =>
    !review.done && review.due <= today ? { ...review, done: today } : review,
  );
  return { ...progress, [id]: { ...entry, reviews } };
}

export function loadProgress(storage = globalThis.localStorage) {
  try {
    const value = JSON.parse(storage.getItem(KEY));
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
}

export function saveProgress(progress, storage = globalThis.localStorage) {
  try {
    storage.setItem(KEY, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}
