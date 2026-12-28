/**
 * Helpers for simulated voice messages. Nothing is recorded: the waveform is
 * generated from a seed, so the same message always looks the same.
 */

/** Bars for a voice message: longer messages get more bars (20 to 44). */
export function makeWaveform(seconds: number, seed: number): number[] {
  const bars = Math.round(Math.min(44, Math.max(20, 18 + seconds * 2)));
  let state = (seed * 9301 + 49297) % 233280;
  return Array.from({ length: bars }, (_, i) => {
    state = (state * 9301 + 49297) % 233280;
    const noise = state / 233280;
    // Slow swell + noise looks like speech: louder words, quieter pauses.
    const swell = 0.5 + 0.5 * Math.sin(i / 2.6 + seed);
    return Math.round(Math.min(1, 0.15 + swell * 0.45 + noise * 0.4) * 100) / 100;
  });
}

/** "0:07", "1:05" */
export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${`${s % 60}`.padStart(2, '0')}`;
}
