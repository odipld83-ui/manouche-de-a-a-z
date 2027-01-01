export const PROGRESS_KEY = 'manouche-progress-v1';
export const LISTS_KEY = 'manouche-song-lists-v1';
export const MAX_BACKUP_BYTES = 1024 * 1024;
const object = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const validDate = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
};

export function validateBackup(value, lessonIds) {
  if (!object(value) || value.format !== 'manouche-de-a-a-z' || value.version !== 1 ||
      !object(value.progress) || !Array.isArray(value.lists)) {
    throw new Error('Format de sauvegarde invalide ou version non prise en charge.');
  }
  const ids = new Set(lessonIds);
  for (const [id, entry] of Object.entries(value.progress)) {
    if (!ids.has(id) || !object(entry) ||
        (entry.doneAt !== undefined && !validDate(entry.doneAt)) ||
        (entry.bestTempo !== undefined && (!Number.isSafeInteger(entry.bestTempo) || entry.bestTempo <= 0)) ||
        (entry.reviews !== undefined && (!Array.isArray(entry.reviews) || entry.reviews.length !== 3 ||
          entry.reviews.some((review) => !object(review) || !validDate(review.due) ||
            !(review.done === null || validDate(review.done))))) ||
        (entry.doneAt !== undefined && !Array.isArray(entry.reviews))) {
      throw new Error(`Progression invalide pour ${id}.`);
    }
  }
  if (value.lists.length > 200 || value.lists.some((list) =>
    !object(list) || typeof list.name !== 'string' || !list.name.trim() || list.name.length > 60 ||
    !Array.isArray(list.songs) || list.songs.length > 200 ||
    list.songs.some((id) => !/^L(3[4-9]|4[0-3])$/.test(id) || !ids.has(id)))) {
    throw new Error('Listes de morceaux invalides.');
  }
  return value;
}

export function exportBackup(storage, lessonIds) {
  const progress = JSON.parse(storage.getItem(PROGRESS_KEY) ?? '{}');
  const lists = JSON.parse(storage.getItem(LISTS_KEY) ?? '[]');
  return JSON.stringify(validateBackup({ format: 'manouche-de-a-a-z', version: 1, progress, lists }, lessonIds), null, 2);
}

export function importBackup(text, storage, lessonIds) {
  if (typeof text !== 'string' || new TextEncoder().encode(text).length > MAX_BACKUP_BYTES) {
    throw new Error('Le fichier dépasse 1 Mo.');
  }
  let data;
  try { data = JSON.parse(text); }
  catch { throw new Error('Le fichier n’est pas un JSON valide.'); }
  validateBackup(data, lessonIds);
  const before = [storage.getItem(PROGRESS_KEY), storage.getItem(LISTS_KEY)];
  try {
    storage.setItem(PROGRESS_KEY, JSON.stringify(data.progress));
    storage.setItem(LISTS_KEY, JSON.stringify(data.lists));
  } catch (error) {
    try {
      [PROGRESS_KEY, LISTS_KEY].forEach((key, index) => {
        if (before[index] === null) storage.removeItem(key);
        else storage.setItem(key, before[index]);
      });
    } catch {
      throw new Error('Import interrompu : la restauration précédente a échoué. Vérifie tes données locales.');
    }
    throw new Error(`Import impossible ; anciennes données restaurées : ${error.message}`);
  }
}
