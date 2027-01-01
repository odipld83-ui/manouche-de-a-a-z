import { el } from '../lib/dom.js';

export function renderMethods() {
  const resources = ['Rosenberg Academy', 'GuitarSession', 'La Pompe Live', 'iReal Pro', 'DC Music School', 'Van Hemert System'];
  return el('main', {}, el('a', { class: 'btn', href: '#' }, '‹ Carte'),
    el('h1', {}, 'Ce que les méthodes apportent en plus'),
    el('p', {}, 'Les méthodes de Romane, Horowitz, Robin Nolan, Denis Chang, van Hemert et Yaakov Hoter peuvent offrir une progression éditée, des tablatures vérifiées, des play-alongs calibrés, des tests corrigés, une communauté ou une correction du geste. Leur contenu et leurs services diffèrent.'),
    el('p', {}, 'Cette application propose un ordre de travail, des validations personnelles, un journal de tempos, des révisions espacées et des schémas générés. Elle ne remplace ni les tablatures vérifiées ni les retours d’un professeur ; les enregistrements datés ne sont pas encore intégrés.'),
    el('p', { class: 'notice' }, 'Irremplaçables : l’oreille d’un autre musicien et une vraie jam.'),
    el('h2', {}, 'Ressources de référence'),
    el('p', {}, 'Aucune page publique de ces ressources n’est fournie dans les données :'),
    el('ul', {}, resources.map((name) => el('li', {}, `${name} — lien à ajouter`))));
}
