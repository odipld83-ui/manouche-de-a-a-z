import { el } from '../lib/dom.js';
import { fretboard } from './fretboard.js';

const DEGREES = [
  ['1', 'Tonique', 'La maison : point de repos.', 'C'],
  ['3', 'Tierce', 'Elle dit majeur ou mineur : E ou E♭.', 'E / E♭'],
  ['4', 'Quarte', 'Une note de passage ou de tension ; écoute sa résolution.', 'F'],
  ['5', 'Quinte', 'Un repère stable qui soutient la tonique.', 'G'],
  ['6', 'Sixte', 'La couleur manouche des accords 6 et m6.', 'A'],
  ['7', 'Septième', 'Majeure ou mineure : elle colore l’accord et peut appeler une résolution.', 'B / B♭'],
  ['9', 'Neuvième', 'Une couleur ajoutée au-dessus de l’accord.', 'D'],
];
const FUNCTIONS = [
  ['I', 'Tonique', 'repos'], ['II', 'Sous-dominante', 'prépare'],
  ['III', 'Tonique', 'prolonge le repos'], ['IV', 'Sous-dominante', 's’éloigne'],
  ['V', 'Dominante', 'crée l’attente'], ['VI', 'Tonique', 'prolonge le repos'],
  ['VII', 'Dominante', 'attire vers I'],
];

export function renderHarmony() {
  return el('main', {},
    el('a', { class: 'btn', href: '#' }, '‹ Carte'),
    el('h1', {}, 'Comprendre l’harmonie'),
    el('p', {}, 'Un degré mesure la distance depuis la tonique. Exemple en Do :'),
    el('div', { class: 'harmony-grid' }, DEGREES.map(([number, name, text, note]) =>
      el('article', { class: 'harmony-card' },
        el('strong', { class: 'harmony-degree' }, number),
        el('h2', {}, name), el('p', { class: 'harmony-note' }, note), el('p', {}, text)))),
    el('h2', {}, 'Les fonctions : partir, tendre, revenir'),
    el('p', {}, 'Dans une tonalité majeure, les degrés sont numérotés de I à VII. Ce sont des repères : le contexte peut changer leur fonction.'),
    el('ol', { class: 'functions' }, FUNCTIONS.map(([degree, role, text]) =>
      el('li', {}, el('strong', {}, degree), ` ${role} — ${text}`))),
    el('p', { class: 'notice' }, 'II → V → I : on prépare, on crée une attente, on rentre à la maison.'),
    el('a', { class: 'btn primary', href: '#/analyseur' }, 'Analyser une grille'),
    el('h2', {}, 'Voir les degrés sur le manche'),
    fretboard({ initial: 'major-scale', root: 0 }));
}
