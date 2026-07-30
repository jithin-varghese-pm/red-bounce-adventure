/** Format a millisecond duration as M:SS.d (e.g. 3:07.4). */
export function formatTime(ms: number): string {
  const totalSeconds = ms / 1000;
  const m = Math.floor(totalSeconds / 60);
  const s = Math.floor(totalSeconds % 60);
  const tenths = Math.floor((totalSeconds * 10) % 10);
  return `${m}:${s.toString().padStart(2, '0')}.${tenths}`;
}
