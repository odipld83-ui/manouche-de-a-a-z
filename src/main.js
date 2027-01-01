import data from '../data/lessons.json';
import { buildCourse } from './lib/course.js';
import { renderHome } from './views/home.js';
import { renderLesson } from './views/lesson.js';
import { renderDictionary } from './views/dictionary.js';
import { renderHarmony } from './views/harmony.js';
import { renderAnalyzer } from './views/analyzer.js';
import { renderPump } from './views/pump.js';
import { renderTuner } from './views/tuner.js';
import { renderSession } from './views/session.js';
import { renderSongbook } from './views/songbook.js';
import { renderEar } from './views/ear.js';
import { renderMethods } from './views/methods.js';
import { renderBackup } from './views/backup.js';
import './styles.css';

const app = document.querySelector('#app');
const course = buildCourse(data);
let cleanups = [];

// #/lecon/<id>/<étape> ouvre une leçon ; tout autre fragment reste sur l'accueil.
function render({ keepScroll = false } = {}) {
  cleanups.forEach((cleanup) => cleanup());
  cleanups = [];
  const y = window.scrollY;
  const [, route, id, step] = location.hash.split('/');
  const lesson = route === 'lecon'
    ? renderLesson(course, id, Number(step), (fn) => cleanups.push(fn), () => render({ keepScroll: true }))
    : null;
  const pages = {
    dictionnaire: renderDictionary, harmonie: renderHarmony, analyseur: renderAnalyzer,
    pompe: renderPump, accordeur: renderTuner, oreille: renderEar, methodes: renderMethods,
    songbook: () => renderSongbook(course), seance: () => renderSession(course),
    sauvegarde: () => renderBackup(course),
  };
  app.replaceChildren(lesson ?? (pages[route] ? pages[route]((fn) => cleanups.push(fn)) : renderHome(course)));
  const anchor = !lesson && location.hash.length > 1 && document.getElementById(location.hash.slice(1));
  if (keepScroll) window.scrollTo(0, y);
  else if (anchor) anchor.scrollIntoView();
  else window.scrollTo(0, 0);
}

window.addEventListener('hashchange', () => render());
render();
