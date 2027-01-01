import { button, el } from '../lib/dom.js';

const EXERCISES = {
  accord: [
    { name: 'Majeur', chords: [[60, 64, 67]] },
    { name: 'Mineur', chords: [[60, 63, 67]] },
  ],
  cadence: [
    { name: 'II–V–I majeur', chords: [[62, 65, 69, 72], [55, 59, 62, 65], [60, 64, 67, 71]] },
    { name: 'I–IV–V', chords: [[60, 64, 67], [65, 69, 72], [55, 59, 62]] },
  ],
  changement: [
    { name: 'Même accord', chords: [[60, 64, 67], [60, 64, 67]] },
    { name: 'Accord différent', chords: [[60, 64, 67], [60, 63, 67]] },
  ],
  phrase: [
    { name: 'Do – Ré – Mi', notes: [60, 62, 64] },
    { name: 'Do – Mi – Ré', notes: [60, 64, 62] },
  ],
  releve: [
    { name: 'Trois notes : Do – Ré – Mi', notes: [60, 62, 64] },
    { name: 'Phrase : Do – Mi – Ré – Sol', notes: [60, 64, 62, 67] },
    { name: 'Thème original : Do – Ré – Mi – Sol – Mi – Ré – Do', notes: [60, 62, 64, 67, 64, 62, 60] },
  ],
};

export function renderEar(onCleanup) {
  let context;
  let timers = [];
  let generation = 0;
  let mode = 'accord';
  let index = 0;
  let played = false;
  let tried = false;
  const content = el('div');
  const modeSelect = el('select', { 'aria-label': 'Exercice d’oreille' },
    [['accord', 'Reconnaître un accord'], ['cadence', 'Reconnaître une cadence'],
      ['changement', 'Entendre un changement'], ['phrase', 'Question-réponse'],
      ['releve', 'Relevés progressifs']].map(([value, name]) => el('option', { value }, name)));

  function stop() {
    generation++;
    timers.forEach(clearTimeout);
    timers = [];
    if (context && context.state !== 'closed') context.close().catch((error) => console.error('Oreille :', error));
    context = null;
  }
  onCleanup(stop);
  const status = el('p', { role: 'status' });
  async function listen(example) {
    stop();
    const token = generation;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) throw new Error('Audio indisponible sur ce navigateur.');
      context = new AudioContext();
      await context.resume();
      if (token !== generation) return;
      const groups = example.chords || example.notes.map((note) => [note]);
      groups.forEach((group, i) => group.forEach((midi) => {
        const time = context.currentTime + 0.05 + i * (example.chords ? 0.8 : 0.42);
        const osc = context.createOscillator();
        const gain = context.createGain();
        osc.type = 'triangle';
        osc.frequency.value = 440 * 2 ** ((midi - 69) / 12);
        gain.gain.setValueAtTime(0.001, time);
        gain.gain.exponentialRampToValueAtTime(0.12, time + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, time + (example.chords ? 0.7 : 0.35));
        osc.connect(gain).connect(context.destination);
        osc.start(time);
        osc.stop(time + (example.chords ? 0.72 : 0.37));
      }));
      played = true;
      status.textContent = 'Écoute, chante et essaie avant de révéler.';
      content.querySelector('[data-tried]').disabled = false;
    } catch (error) {
      if (token !== generation) return;
      stop();
      status.textContent = `Lecture impossible : ${error.message}`;
    }
  }
  function draw() {
    const example = EXERCISES[mode][index];
    const reveal = button('Révéler la solution', () => {
      result.textContent = `Solution : ${example.name}.`;
      reveal.disabled = true;
    }, { disabled: true });
    const result = el('p', { role: 'status' });
    const attempt = button('J’ai essayé', () => {
      tried = true;
      attempt.disabled = true;
      reveal.disabled = false;
    }, { disabled: !played, 'data-tried': '' });
    content.replaceChildren(
      el('p', {}, mode === 'releve'
        ? `Niveau ${index + 1} : écoute, chante puis retrouve les notes sur ta guitare.`
        : mode === 'phrase' ? 'Écoute la question, chante-la et réponds en la rejouant.' : 'Écoute, chante puis identifie ce que tu entends.'),
      button('▶ Écouter', () => listen(example), { class: 'primary' }),
      mode === 'releve' && el('div', { class: 'home-tools' },
        EXERCISES.releve.map((_, i) => button(`Niveau ${i + 1}`, () => {
          stop(); index = i; played = false; tried = false; draw();
        }, { 'aria-pressed': String(index === i) }))),
      attempt, reveal, result,
      button('Nouvel exemple', () => {
        stop();
        if (mode !== 'releve') index = (index + 1) % EXERCISES[mode].length;
        played = false; tried = false; draw();
      }),
      status);
    if (tried) reveal.disabled = false;
  }
  modeSelect.addEventListener('change', () => {
    stop(); mode = modeSelect.value; index = 0; played = false; tried = false; status.textContent = ''; draw();
  });
  draw();
  return el('main', {}, el('a', { class: 'btn', href: '#' }, '‹ Carte'),
    el('h1', {}, 'Entraînement de l’oreille'),
    el('p', {}, 'Exemples originaux synthétisés : écoute d’abord, puis chante et essaie.'),
    el('label', {}, 'Exercice', modeSelect), content);
}
