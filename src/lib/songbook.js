const KEY = 'manouche-song-lists-v1';

export function songsFromLessons(lessons) {
  return lessons.filter((lesson) => /^L(3[4-9]|4[0-3])$/.test(lesson.id))
    .map((lesson) => {
      const schema = lesson.visualSchema?.title || '';
      const keyFromSchema = schema.match(/(?:grille en |anatole en |anatole )(Sol|Ré|Do)(?=$|[\s,(])/i)?.[1];
      const keyFromExercise = lesson.id === 'L43' && /\bgrille Dm\b/.test(lesson.exercise?.description || '') ? 'Dm' : null;
      const keyFromGame = lesson.id === 'L40' && /Sol mineur/.test(lesson.funMoment?.grille || '') ? 'Sol mineur' : null;
      return {
        id: lesson.id, title: lesson.title, level: lesson.level,
        key: lesson.visualSchema?.rootNote || keyFromSchema || keyFromExercise || keyFromGame || null,
        grid: null,
        videos: lesson.videos || [],
      };
    });
}

export function loadLists(storage = globalThis.localStorage) {
  const raw = storage.getItem(KEY);
  if (!raw) return [];
  const lists = JSON.parse(raw);
  if (!Array.isArray(lists) || lists.some((list) =>
    typeof list.name !== 'string' || !Array.isArray(list.songs) || list.songs.some((id) => typeof id !== 'string'))) {
    throw new Error('Listes enregistrées invalides.');
  }
  return lists;
}

export function saveLists(lists, storage = globalThis.localStorage) {
  storage.setItem(KEY, JSON.stringify(lists));
}
