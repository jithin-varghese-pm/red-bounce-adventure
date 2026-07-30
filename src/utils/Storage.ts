/** Thin wrapper over localStorage so the rest of the code never touches
 *  the raw API (and never throws in private-mode / disabled-storage). */
const KEY_NAME = 'rba.playerName';
const KEY_BEST = 'rba.bestTimeMs';

export function savePlayerName(name: string): void {
  try {
    localStorage.setItem(KEY_NAME, name);
  } catch {
    /* storage unavailable - ignore */
  }
}

export function loadPlayerName(): string {
  try {
    return localStorage.getItem(KEY_NAME) ?? '';
  } catch {
    return '';
  }
}

export function saveBestTime(ms: number): void {
  try {
    const prev = loadBestTime();
    if (prev === null || ms < prev) localStorage.setItem(KEY_BEST, String(ms));
  } catch {
    /* ignore */
  }
}

export function loadBestTime(): number | null {
  try {
    const raw = localStorage.getItem(KEY_BEST);
    return raw === null ? null : Number(raw);
  } catch {
    return null;
  }
}
