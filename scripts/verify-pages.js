import { readFileSync, readdirSync } from 'node:fs';

const base = '/manouche-de-a-a-z/';
const read = (path) => readFileSync(new URL(`../dist/${path}`, import.meta.url), 'utf8');
const html = read('index.html');
const manifest = JSON.parse(read('manifest.webmanifest'));
const register = read('registerSW.js');
const serviceWorker = read('sw.js');
const assets = readdirSync(new URL('../dist/assets/', import.meta.url));

const errors = [];
if (!html.includes(`${base}assets/`) || !html.includes(`${base}manifest.webmanifest`)) {
  errors.push('index.html doit référencer les assets et le manifest sous la base Pages.');
}
if (manifest.start_url !== base || manifest.scope !== base ||
    manifest.icons.some((icon) => !icon.src.startsWith(base))) {
  errors.push('start_url, scope et icônes du manifest doivent utiliser la base Pages.');
}
if (!register.includes(`${base}sw.js`) || !register.includes(`scope: '${base}'`)) {
  errors.push('Le service worker doit être enregistré sous la base Pages.');
}
if (!serviceWorker.includes('registerSW.js') || !serviceWorker.includes('index.html') ||
    !assets.every((asset) => serviceWorker.includes(asset))) {
  errors.push('Le cache du service worker doit inclure la page et les assets compilés.');
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log('Configuration Pages vérifiée : base, manifest, service worker et assets en cache.');
