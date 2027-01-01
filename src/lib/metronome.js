// Métronome pompe : accents sur les temps 2 et 4.
export function createMetronome() {
  let context;
  let timer = null;
  let master;
  let generation = 0;
  let next = 0;
  let beat = 0;
  let bpm = 90;

  function click(time, accent) {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = accent ? 1500 : 900;
    gain.gain.setValueAtTime(accent ? 0.6 : 0.25, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.06);
    oscillator.connect(gain).connect(master);
    oscillator.start(time);
    oscillator.stop(time + 0.07);
  }

  function schedule() {
    if (context.state !== 'running') return;
    if (next < context.currentTime) next = context.currentTime + 0.05;
    while (next < context.currentTime + 0.15) {
      click(next, beat % 2 === 1);
      next += 60 / bpm;
      beat = (beat + 1) % 4;
    }
  }

  return {
    get running() { return timer !== null; },
    setTempo(value) { bpm = value; },
    async start() {
      if (timer !== null) return true;
      const token = ++generation;
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) throw new Error('Audio indisponible sur ce navigateur.');
      context ??= new AudioContext();
      await context.resume();
      if (token !== generation) return false;
      if (context.state !== 'running') throw new Error('Impossible de démarrer l’audio.');
      master = context.createGain();
      master.connect(context.destination);
      beat = 0;
      next = context.currentTime + 0.05;
      schedule();
      timer = setInterval(schedule, 25);
      return true;
    },
    stop() {
      generation++;
      clearInterval(timer);
      timer = null;
      if (master && context) master.gain.setValueAtTime(0, context.currentTime);
    },
    async close() {
      this.stop();
      if (context && context.state !== 'closed') await context.close();
    },
  };
}
