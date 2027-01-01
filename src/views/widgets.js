import { videoChannel } from '../lib/course.js';
import { button, el, externalLink } from '../lib/dom.js';
import { createMetronome } from '../lib/metronome.js';
import { embedUrl, watchUrl } from '../lib/video.js';

const ROLE_LABELS = { principale: 'Vidéo principale', secours: 'Vidéo de secours', backing: 'Accompagnement' };

// Un seul lecteur à la fois ; les autres vidéos sont proposées en boutons.
export function videoPlayer(videos) {
  const box = el('div', { class: 'video' });
  function show(index) {
    const video = videos[index];
    const src = embedUrl(video);
    const channel = videoChannel(video);
    const label = (v, i) => `${ROLE_LABELS[v.role] ?? 'Vidéo'} ${videos.length > 1 ? i + 1 : ''}`.trim();
    const player = !navigator.onLine
      ? el('p', { class: 'notice' }, 'Hors ligne : la vidéo demande le réseau. Le reste de la leçon fonctionne.')
      : src &&
        el('iframe', {
          src,
          title: video.title || label(video, index),
          allow: 'encrypted-media; picture-in-picture; fullscreen',
          allowfullscreen: true,
          referrerpolicy: 'strict-origin-when-cross-origin',
        });
    box.replaceChildren(
      ...[
        el('p', {}, el('strong', {}, video.title || label(video, index))),
        channel && el('p', {}, `Chaîne : ${channel}`),
        player,
        externalLink(watchUrl(video), 'Ouvrir la vidéo ↗'),
        videos.length > 1 && el('p', {}, 'Vidéo indisponible ? Choisis-en une autre :'),
        ...videos.map((v, i) => i !== index && button(label(v, i), () => show(i))),
      ].filter(Boolean),
    );
  }
  if (videos.length) show(0);
  else box.append(el('p', { class: 'notice' }, 'Pas de vidéo pour cette leçon.'));
  return box;
}

export function metronome(startTempo, onCleanup) {
  const engine = createMetronome();
  let tempo = Math.min(260, Math.max(30, startTempo));
  const value = el('output', {}, `${tempo} bpm`);
  const error = el('p', { role: 'status' });
  const toggle = button('▶ Métronome', async () => {
    if (engine.running) engine.stop();
    else {
      try { await engine.start(); error.textContent = ''; }
      catch (issue) { error.textContent = `Métronome : ${issue.message}`; }
    }
    toggle.textContent = engine.running ? '■ Stop' : '▶ Métronome';
  }, { class: 'primary' });
  const change = (delta) => {
    tempo = Math.min(260, Math.max(30, tempo + delta));
    engine.setTempo(tempo);
    value.textContent = `${tempo} bpm`;
  };
  engine.setTempo(tempo);
  onCleanup(() => { engine.close().catch((issue) => console.error('Métronome :', issue)); });
  return el(
    'div',
    { class: 'metronome' },
    el('div', { class: 'row' },
      button('−5', () => change(-5), { 'aria-label': 'Ralentir de 5 bpm' }),
      value,
      button('+5', () => change(5), { 'aria-label': 'Accélérer de 5 bpm' })),
    toggle,
    button('C’est propre : +5 bpm', () => change(5)),
    el('p', {}, 'Accents sur les temps 2 et 4.'),
    error,
  );
}
