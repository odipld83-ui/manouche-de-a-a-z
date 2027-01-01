import { button, el } from '../lib/dom.js';
import { detectPitch, identifyPitch } from '../lib/tuner.js';

export function renderTuner(onCleanup) {
  let generation = 0;
  let stream;
  let context;
  let source;
  let frame;
  let pending = false;
  let running = false;
  let lastRead = 0;
  const status = el('p', { role: 'status' }, 'Le micro est arrêté.');
  const reading = el('p', { class: 'tuner-reading' }, '—');
  const direction = el('p', {}, 'Joue une note.');
  const needle = el('div', { class: 'tuner-needle', 'aria-hidden': 'true' });
  const meter = el('div', { class: 'tuner-meter', 'aria-label': 'Indicateur d’accordage' }, needle);
  const mode = el('select', { 'aria-label': 'Mode de l’accordeur' },
    el('option', { value: 'strings' }, 'Cordes à vide'),
    el('option', { value: 'chromatic' }, 'Chromatique'));

  function stop(message = 'Le micro est arrêté.') {
    generation++;
    pending = false;
    running = false;
    cancelAnimationFrame(frame);
    source?.disconnect();
    source = null;
    stream?.getTracks().forEach((track) => track.stop());
    stream = null;
    if (context && context.state !== 'closed') {
      context.close().catch((issue) => console.error('Accordeur :', issue));
    }
    context = null;
    reading.textContent = '—';
    direction.textContent = 'Joue une note.';
    needle.style.transform = 'rotate(0deg)';
    status.textContent = message;
    toggle.textContent = 'Activer le micro';
  }

  const toggle = button('Activer le micro', async () => {
    if (pending || running) { stop(); return; }
    if (!navigator.mediaDevices?.getUserMedia) {
      status.textContent = 'Micro indisponible : utilise HTTPS ou localhost et autorise l’accès au micro.';
      return;
    }
    const token = ++generation;
    pending = true;
    toggle.textContent = 'Annuler la demande';
    status.textContent = 'Autorise le micro pour accorder ta guitare.';
    try {
      const acquired = await navigator.mediaDevices.getUserMedia({ audio: {
        echoCancellation: false, noiseSuppression: false, autoGainControl: false,
      } });
      if (token !== generation) { acquired.getTracks().forEach((track) => track.stop()); return; }
      stream = acquired;
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) throw new Error('Audio indisponible sur ce navigateur.');
      context = new AudioContext();
      await context.resume();
      if (token !== generation) return;
      if (context.state !== 'running') throw new Error('Impossible de démarrer l’audio.');
      source = context.createMediaStreamSource(stream);
      const analyser = context.createAnalyser();
      analyser.fftSize = context.sampleRate > 48000 ? 4096 : 2048;
      source.connect(analyser);
      const samples = new Float32Array(analyser.fftSize);
      stream.getAudioTracks().forEach((track) => track.addEventListener('ended', () => {
        if (token === generation) stop('Le micro a été déconnecté.');
      }));
      pending = false;
      running = true;
      toggle.textContent = 'Arrêter le micro';
      status.textContent = 'Micro actif. Joue une corde seule.';
      function update(now) {
        if (token !== generation) return;
        if (now - lastRead >= 120) {
          lastRead = now;
          analyser.getFloatTimeDomainData(samples);
          const frequency = detectPitch(samples, context.sampleRate);
          if (frequency) {
            const pitch = identifyPitch(frequency, mode.value);
            reading.textContent = `${pitch.name}${pitch.octave}${mode.value === 'strings' ? ` · ${pitch.string}` : ''}`;
            direction.textContent = Math.abs(pitch.cents) <= 5
              ? `Juste (${pitch.cents > 0 ? '+' : ''}${pitch.cents} cents)`
              : `${pitch.cents < 0 ? 'Trop grave' : 'Trop aigu'} (${pitch.cents > 0 ? '+' : ''}${pitch.cents} cents)`;
            needle.style.transform = `rotate(${Math.max(-50, Math.min(50, pitch.cents)) * 0.8}deg)`;
          } else {
            reading.textContent = '—';
            direction.textContent = 'Joue une note seule, plus près du micro.';
            needle.style.transform = 'rotate(0deg)';
          }
        }
        frame = requestAnimationFrame(update);
      }
      frame = requestAnimationFrame(update);
    } catch (issue) {
      if (token !== generation) return;
      const message = issue.name === 'NotAllowedError' || issue.name === 'PermissionDeniedError'
        ? 'Accès au micro refusé. Autorise-le dans les réglages du navigateur pour réessayer.'
        : `Micro indisponible : ${issue.message}`;
      stop(message);
    }
  }, { class: 'primary' });
  onCleanup(() => stop());
  return el('main', {},
    el('a', { class: 'btn', href: '#' }, '‹ Carte'),
    el('h1', {}, 'Accordeur'),
    el('p', {}, 'Joue une corde seule. En mode cordes à vide, la corde standard la plus proche est choisie.'),
    el('label', {}, 'Mode', mode),
    meter,
    reading,
    direction,
    toggle,
    status);
}
