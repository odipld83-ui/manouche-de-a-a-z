import { button, el } from '../lib/dom.js';
import { exportBackup, importBackup, MAX_BACKUP_BYTES } from '../lib/backup.js';

export function renderBackup(course) {
  const ids = course.flatMap((module) => module.lessons.map((lesson) => lesson.id));
  const status = el('p', { role: 'status' });
  const file = el('input', { type: 'file', accept: '.json,application/json', 'aria-label': 'Fichier de sauvegarde JSON' });
  const download = button('Exporter en JSON', () => {
    try {
      const json = exportBackup(localStorage, ids);
      const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
      const link = el('a', { href: url, download: 'manouche-progression.json' });
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      status.textContent = 'Sauvegarde téléchargée.';
    } catch (error) { status.textContent = `Export impossible : ${error.message}`; }
  }, { class: 'primary' });
  const upload = button('Importer et remplacer', async () => {
    const selected = file.files?.[0];
    if (!selected) { status.textContent = 'Choisis d’abord un fichier JSON.'; return; }
    if (selected.size > MAX_BACKUP_BYTES) { status.textContent = 'Le fichier dépasse 1 Mo.'; return; }
    if (!window.confirm('Remplacer toute la progression et les listes de cet appareil ?')) return;
    upload.disabled = true;
    try {
      importBackup(await selected.text(), localStorage, ids);
      status.textContent = 'Progression et listes importées.';
      file.value = '';
    } catch (error) { status.textContent = `Import impossible : ${error.message}`; }
    finally { upload.disabled = false; }
  });
  return el('main', {}, el('a', { class: 'btn', href: '#' }, '‹ Carte'),
    el('h1', {}, 'Sauvegarder ma progression'),
    el('p', {}, 'Exporte ta progression et tes listes de morceaux dans un fichier personnel. L’import remplace les données de cet appareil.'),
    download, el('p', {}, 'Choisir une sauvegarde :'), file, upload, status);
}
