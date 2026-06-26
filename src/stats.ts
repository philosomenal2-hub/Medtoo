import { addDays, dayCount, todayISO } from './dates';
import { doseKey, LogMap, Medicine } from './types';

export function isTaken(logs: LogMap, medId: string, dateISO: string): boolean {
  return logs[doseKey(medId, dateISO)] === true;
}

/**
 * Adherence % = taken days / total days from startDate to today (inclusive).
 */
export function adherence(med: Medicine, logs: LogMap, today = todayISO()): number {
  const total = dayCount(med.startDate, today);
  let taken = 0;
  let cur = med.startDate;
  while (cur <= today) {
    if (isTaken(logs, med.id, cur)) taken++;
    cur = addDays(cur, 1);
  }
  return Math.round((taken / total) * 100);
}

/**
 * Streak = consecutive taken days counting back from today.
 * Today being un-ticked does NOT break the streak; the streak only breaks
 * once a full past day has gone by with no tick.
 */
export function streak(med: Medicine, logs: LogMap, today = todayISO()): number {
  let count = 0;
  let cur = today;
  // Today only contributes if ticked, but a missing tick today is not a break.
  if (isTaken(logs, med.id, today)) count++;
  cur = addDays(today, -1);
  while (cur >= med.startDate) {
    if (isTaken(logs, med.id, cur)) {
      count++;
      cur = addDays(cur, -1);
    } else {
      break;
    }
  }
  return count;
}
