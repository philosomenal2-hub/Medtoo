// All dates are handled as local calendar days in "YYYY-MM-DD" form.
// Because that format is zero-padded, plain string comparison matches
// chronological order, which we rely on for streak/range logic.

export function toISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function todayISO(): string {
  return toISO(new Date());
}

export function addDays(iso: string, n: number): string {
  const d = parseISO(iso);
  d.setDate(d.getDate() + n);
  return toISO(d);
}

/** Inclusive list of every day from startISO to endISO, ascending. */
export function listDays(startISO: string, endISO: string): string[] {
  const days: string[] = [];
  let cur = startISO;
  // Guard against a startDate in the future (shouldn't happen, but be safe).
  if (cur > endISO) return [endISO];
  while (cur <= endISO) {
    days.push(cur);
    cur = addDays(cur, 1);
  }
  return days;
}

/** Number of days from startISO to endISO, inclusive. */
export function dayCount(startISO: string, endISO: string): number {
  const ms = parseISO(endISO).getTime() - parseISO(startISO).getTime();
  return Math.max(1, Math.round(ms / 86400000) + 1);
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** e.g. "Mon, Jun 26" */
export function formatDay(iso: string): string {
  const d = parseISO(iso);
  return `${WEEKDAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;
}
