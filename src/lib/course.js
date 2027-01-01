// Valeurs d'affichage pour les champs optionnels des leçons.
export const lessonObjective = (lesson) => lesson.objective || lesson.title;

// Sans timecode, la vidéo démarre au début.
export const videoStart = (video) => Number(video.startSec) || 0;

// Chaîne absente : null, donc rien à afficher.
export const videoChannel = (video) => video.channel || null;

export const isRevision = (lesson) => String(lesson.id).startsWith('R');

export function buildCourse({ modules, lessons }) {
  return [...modules]
    .sort((a, b) => a.id - b.id)
    .map((module) => ({
      ...module,
      lessons: lessons
        .filter((lesson) => lesson.module === module.id)
        .sort((a, b) => a.order - b.order),
    }));
}
