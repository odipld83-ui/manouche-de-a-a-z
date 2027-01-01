let context;

export async function playNotes(midis, simultaneous = false) {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) throw new Error('Audio non disponible sur ce navigateur.');
  context ??= new AudioContext();
  await context.resume();
  const start = context.currentTime + 0.05;
  midis.forEach((midi, index) => {
    const time = start + (simultaneous ? 0 : index * 0.35);
    const gain = context.createGain();
    const oscillator = context.createOscillator();
    oscillator.type = 'triangle';
    oscillator.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.exponentialRampToValueAtTime(simultaneous ? 0.12 : 0.25, time + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.65);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(time);
    oscillator.stop(time + 0.7);
  });
}
