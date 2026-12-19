import { DateTime } from "luxon";

export const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

export function weekdayName(isoWeekday: number): string {
  return WEEKDAYS[isoWeekday - 1] ?? "?";
}

/** "Mon 6 Jan" */
export function formatDay(date: Date | string, zone: string): string {
  const dt =
    typeof date === "string"
      ? DateTime.fromISO(date, { zone })
      : DateTime.fromJSDate(date, { zone });
  return dt.toFormat("ccc d LLL");
}

/** "Monday 6 January" */
export function formatLongDay(date: Date, zone: string): string {
  return DateTime.fromJSDate(date, { zone }).toFormat("cccc d LLLL");
}

/** "14:00" */
export function formatTime(date: Date, zone: string): string {
  return DateTime.fromJSDate(date, { zone }).toFormat("HH:mm");
}

/** "14:00 – 15:00" */
export function formatTimeRange(start: Date, end: Date, zone: string): string {
  return `${formatTime(start, zone)} – ${formatTime(end, zone)}`;
}

/** "Central European Time" style label, falling back to the IANA name. */
export function zoneLabel(zone: string): string {
  return zone.replaceAll("_", " ");
}
