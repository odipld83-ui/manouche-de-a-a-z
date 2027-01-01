import { existsSync, readFileSync } from 'node:fs';
import { validateData } from '../src/lib/schema.js';

const file = new URL('../data/lessons.json', import.meta.url);

if (!existsSync(file)) {
  console.error('data/lessons.json est absent : fournissez le fichier. Aucune donnée ne sera inventée.');
  process.exit(1);
}

const data = JSON.parse(readFileSync(file, 'utf8'));
const errors = validateData(data);
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`Données valides : ${data.modules.length} modules, ${data.lessons.length} leçons.`);
