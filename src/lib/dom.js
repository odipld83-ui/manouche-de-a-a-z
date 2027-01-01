import { openExternal } from './external.js';

export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key === 'class') node.className = value;
    else node.setAttribute(key, value === true ? '' : value);
  }
  node.append(...children.flat().filter((child) => child || child === 0));
  return node;
}

export const button = (label, onclick, props = {}) =>
  el('button', { type: 'button', ...props, onclick }, label);

export const externalLink = (url, label) =>
  el(
    'a',
    {
      class: 'btn',
      href: url,
      target: '_blank',
      rel: 'noopener',
      onclick: (event) => {
        event.preventDefault();
        openExternal(url);
      },
    },
    label,
  );
