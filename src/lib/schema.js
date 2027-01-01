// Seuls champs obligatoires : id, module, order, title et l'URL de chaque vidéo présente.
// Tout le reste est optionnel (absent, null ou chaîne vide).
const isBlank = (value) =>
  value === undefined || value === null || (typeof value === 'string' && value.trim() === '');

export function validateData(data) {
  if (!Array.isArray(data?.modules) || !Array.isArray(data?.lessons)) {
    return ['Le fichier doit contenir les tableaux « modules » et « lessons ».'];
  }
  const errors = [];
  data.lessons.forEach((lesson, index) => {
    const name = lesson?.id || `leçon n°${index + 1}`;
    for (const field of ['id', 'module', 'order', 'title']) {
      if (isBlank(lesson?.[field])) errors.push(`${name} : champ « ${field} » manquant`);
    }
    (lesson?.videos ?? []).forEach((video, i) => {
      if (video && isBlank(video.url)) errors.push(`${name} : vidéo n°${i + 1} sans URL`);
    });
  });
  return errors;
}
