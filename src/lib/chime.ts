// A short three-note alarm chime made with the Web Audio API (no sound file).
//
// Browsers only let a page play sound after the user has interacted with it.
// unlockAudio() is called from a click (e.g. setting an alarm) so the chime
// can play later; if audio is still blocked, the chime is silently skipped
// and the on-screen alert is still shown.

let ctx: AudioContext | null = null;

function context(): AudioContext | null {
  if (typeof window === "undefined" || !("AudioContext" in window)) return null;
  ctx ??= new AudioContext();
  return ctx;
}

export function unlockAudio(): void {
  void context()?.resume().catch(() => {});
}

export function playChime(): void {
  const audio = context();
  if (!audio) return;
  void audio.resume().catch(() => {});
  const start = audio.currentTime;

  [880, 1100, 1320].forEach((frequency, i) => {
    const t = start + i * 0.22;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = "sine";
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + 0.22);
  });
}
