import type { Song } from '@/types/Song';

/**
 * Formats "N song(s)" plus the total playing time, e.g. "12 songs · 48 min"
 * or "3 songs · 1 hr 5 min". Song durations are in milliseconds.
 * Rounding: total is rounded to the nearest whole minute, but a non-zero total
 * is never shown as less than 1 min. Exactly whole hours read "1 hr".
 * No time is shown for an empty list or when all durations are 0.
 */
export function formatListSummary(songs: Song[]): string {
  const count = `${songs.length} ${songs.length === 1 ? 'song' : 'songs'}`;
  const totalMs = songs.reduce((sum, s) => sum + (s.duration || 0), 0);
  if (songs.length === 0 || totalMs <= 0) return count;

  const totalMin = Math.max(1, Math.round(totalMs / 60000));
  const hours = Math.floor(totalMin / 60);
  const minutes = totalMin % 60;
  let time: string;
  if (hours === 0) time = `${minutes} min`;
  else if (minutes === 0) time = `${hours} hr`;
  else time = `${hours} hr ${minutes} min`;
  return `${count} · ${time}`;
}
