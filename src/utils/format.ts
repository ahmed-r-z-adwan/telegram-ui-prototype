/**
 * Date and number formatting in the style Telegram for Android uses.
 * Pure functions: no React imports.
 */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);

export function isSameDay(a: number, b: number): boolean {
  const x = new Date(a);
  const y = new Date(b);
  return x.getFullYear() === y.getFullYear() && x.getMonth() === y.getMonth() && x.getDate() === y.getDate();
}

/** "14:05" */
export function formatTime(ts: number): string {
  const d = new Date(ts);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Chat-list timestamp: time today, weekday this week, otherwise "Nov 28". */
export function formatListDate(ts: number, now: number = Date.now()): string {
  if (isSameDay(ts, now)) return formatTime(ts);
  const diffDays = (now - ts) / 86400000;
  const d = new Date(ts);
  if (diffDays < 7) return WEEKDAYS[d.getDay()];
  return `${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

/** Date separator inside a chat: "Today", "Yesterday", "December 1". */
export function formatDayLabel(ts: number, now: number = Date.now()): string {
  if (isSameDay(ts, now)) return 'Today';
  if (isSameDay(ts, now - 86400000)) return 'Yesterday';
  const d = new Date(ts);
  const sameYear = d.getFullYear() === new Date(now).getFullYear();
  return `${MONTHS_LONG[d.getMonth()]} ${d.getDate()}${sameYear ? '' : `, ${d.getFullYear()}`}`;
}

/** Media viewer / file list date: "Dec 3 at 14:05". */
export function formatFullDate(ts: number): string {
  const d = new Date(ts);
  return `${MONTHS[d.getMonth()]} ${d.getDate()} at ${formatTime(ts)}`;
}

/**
 * 12480 -> "12.4K", 2930 -> "2.9K", 1020 -> "1K". Cut, not rounded, like
 * LocaleController.formatShortNumber in Telegram for Android 12.2.0.
 */
export function formatCount(n: number): string {
  const short = (unit: number) => `${Math.floor(n / (unit / 10)) / 10}`;
  if (n >= 1000000) return `${short(1000000)}M`;
  if (n >= 1000) return `${short(1000)}K`;
  return `${n}`;
}

/** 12480 -> "12,480" */
export function formatThousands(n: number): string {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function plural(n: number, one: string, many: string): string {
  return `${formatThousands(n)} ${n === 1 ? one : many}`;
}

/** True when a line of the text is written from right to left (Arabic, Hebrew). */
export function hasRtlLine(text: string): boolean {
  // The first letter decides the direction of a line, as in Android's text layout.
  return text.split('\n').some((line) => /^[^\p{L}]*[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFC]/u.test(line));
}

/** Initials for avatars without a photo: "Ava Thompson" -> "AT". */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  const first = Array.from(parts[0])[0] ?? '';
  const second = parts.length > 1 ? Array.from(parts[parts.length - 1])[0] ?? '' : '';
  // The invisible mark keeps two Arabic letters from joining into one shape.
  return (hasRtlLine(first) && second ? `${first}\u200C${second}` : first + second).toUpperCase();
}
