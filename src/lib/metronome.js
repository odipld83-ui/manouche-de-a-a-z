// Métronome pompe : accents sur les temps 2 et 4.
export function createMetronome() {
  let context = null;
  let timer = null;
  let next = 0;
  let beat = 0;
  let bpm = 90;

  function click(time, accent) {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = accent ? 1500 : 900;
    gain.gain.setValueAtTime(accent ? 0.6 : 0.25, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.06);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(time);
    oscillator.stop(time + 0.07);
  }

  function schedule() {
    // Après une mise en veille, on ne rattrape pas les temps manqués.
    if (next < context.currentTime) next = context.currentTime + 0.05;
    while (next < context.currentTime + 0.15) {
      click(next, beat % 2 === 1);
      next += 60 / bpm;
      beat = (beat + 1) % 4;
    }
  }

  return {
    get running() {
      return timer !== null;
    },
    setTempo(value) {
      bpm = value;
    },
    start() {
      if (timer !== null) return;
      context ??= new AudioContext();
      context.resume();
      beat = 0;
      next = context.currentTime + 0.05;
      timer = setInterval(schedule, 25);
    },
    stop() {
      clearInterval(timer);
      timer = null;
    },
  };
}
