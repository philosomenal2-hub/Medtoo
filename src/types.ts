export type Medicine = {
  id: string;
  name: string;
  /** Local calendar date the medicine started, "YYYY-MM-DD". */
  startDate: string;
  /** Daily reminder time "HH:MM" (24h), or null for no reminder. */
  reminderTime: string | null;
  /** Id of the scheduled local notification, so we can reschedule/cancel it. */
  notificationId: string | null;
};

/** Set of taken doses keyed by `${medId}_${dateISO}`. */
export type LogMap = Record<string, true>;

export function doseKey(medId: string, dateISO: string): string {
  return `${medId}_${dateISO}`;
}
