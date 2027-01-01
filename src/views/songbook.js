import { el, button, externalLink } from '../lib/dom.js';
import { loadLists, saveLists, songsFromLessons } from '../lib/songbook.js';
import { watchUrl } from '../lib/video.js';

export function renderSongbook(course) {
  const songs = songsFromLessons(course.flatMap((module) => module.lessons));
  const message = el('p', { role: 'status' });
  const listArea = el('div');
  let lists;
  try { lists = loadLists(); }
  catch (error) {
    return el('main', {}, el('a', { class: 'btn', href: '#' }, '‹ Carte'),
      el('h1', {}, 'Songbook'), el('p', { role: 'alert' }, `Impossible de lire les listes : ${error.message}`));
  }
  function save(next) {
    try { saveLists(next); lists = next; message.textContent = 'Listes enregistrées.'; drawLists(); }
    catch (error) { message.textContent = `Impossible d’enregistrer : ${error.message}`; }
  }
  function drawLists() {
    listArea.replaceChildren(...lists.map((list, index) =>
      el('section', { class: 'analysis-card' },
        el('h3', {}, list.name),
        list.songs.length
          ? el('ul', {}, list.songs.map((id) => el('li', {}, songs.find((song) => song.id === id)?.title || `Morceau indisponible (${id})`,
            button('Retirer', () => save(lists.map((entry, i) => i === index ? { ...entry, songs: entry.songs.filter((song) => song !== id) } : entry))))))
          : el('p', {}, 'Liste vide.'),
        button('Supprimer la liste', () => save(lists.filter((_, i) => i !== index))))));
  }
  drawLists();
  const name = el('input', { type: 'text', maxlength: 60, 'aria-label': 'Nom de la liste' });
  const addList = el('form', { onsubmit: (event) => {
    event.preventDefault();
    const value = name.value.trim();
    if (!value) { message.textContent = 'Indique un nom de liste.'; return; }
    if (lists.some((entry) => entry.name.toLocaleLowerCase() === value.toLocaleLowerCase())) {
      message.textContent = 'Cette liste existe déjà.'; return;
    }
    save([...lists, { name: value, songs: [] }]);
    name.value = '';
  } }, name, el('button', { type: 'submit' }, 'Créer une liste'));
  const cards = songs.map((song) => {
    const backing = song.videos.find((video) => video.role === 'backing' && video.url);
    const choices = el('select', { 'aria-label': `Liste pour ${song.title}` });
    const updateChoices = () => {
      choices.replaceChildren(el('option', { value: '' }, 'Choisir une liste'),
        ...lists.map((list, i) => el('option', { value: String(i) }, list.name)));
    };
    choices.addEventListener('focus', updateChoices);
    updateChoices();
    return el('article', { class: 'analysis-card' }, el('h2', {}, song.title),
      el('p', {}, `Niveau : ${song.level || 'à ajouter'} · Tonalité : ${song.key || 'à ajouter'}`),
      el('p', {}, 'Grille complète : à ajouter'),
      el('p', {}, 'Écoute : lien à ajouter'),
      el('p', {}, el('a', { href: `#/lecon/${song.id}/0` }, `Leçon ${song.id}`)),
      backing ? externalLink(watchUrl(backing), `Accompagnement${backing.channel ? ` · ${backing.channel}` : ''} ↗`) : el('p', {}, 'Accompagnement : lien à ajouter'),
      el('p', {}, 'Analyse indisponible : grille complète absente des données.'),
      el('button', { type: 'button', disabled: true }, 'Analyser cette grille'),
      choices,
      button('Ajouter à la liste', () => {
        if (choices.value === '' || !lists[Number(choices.value)]) { message.textContent = 'Choisis une liste.'; return; }
        const index = Number(choices.value);
        save(lists.map((entry, i) => i === index && !entry.songs.includes(song.id) ? { ...entry, songs: [...entry.songs, song.id] } : entry));
      }));
  });
  return el('main', {}, el('a', { class: 'btn', href: '#' }, '‹ Carte'),
    el('h1', {}, 'Songbook'),
    el('p', { class: 'notice' }, 'Seuls les titres présents dans les données sont affichés. Les grilles complètes et les titres de Sanseverino, Biréli Lagrène, Rodolphe Raffalli et Thomas Dutronc ne sont pas fournis.'),
    el('h2', {}, 'Mes listes'), addList, message, listArea,
    el('h2', {}, 'Standards du parcours'), cards);
}
