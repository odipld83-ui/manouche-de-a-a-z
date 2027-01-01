import { isRevision } from '../lib/course.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function renderHome(course) {
  const page = el('main');
  page.append(el('h1', null, 'Manouche de A à Z'));

  const map = el('nav', 'map');
  map.setAttribute('aria-label', 'Carte des modules');
  for (const module of course) {
    const link = el('a', 'map-tile');
    link.href = `#module-${module.id}`;
    link.append(el('strong', null, `Module ${module.id}`), el('span', null, module.title ?? ''));
    map.append(link);
  }
  page.append(map);

  for (const module of course) {
    const section = el('section');
    section.id = `module-${module.id}`;
    section.append(el('h2', null, `Module ${module.id} — ${module.title ?? ''}`));
    const list = el('ol', 'lessons');
    for (const lesson of module.lessons) {
      const item = el('li', isRevision(lesson) ? 'lesson revision' : 'lesson');
      item.append(el('span', 'badge', lesson.id), el('span', null, lesson.title));
      list.append(item);
    }
    section.append(list);
    page.append(section);
  }
  return page;
}
