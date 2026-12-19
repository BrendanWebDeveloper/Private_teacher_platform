import { DateTime } from "luxon";
import type { BookingRules } from "./booking-rules";

export type WeeklyRule = {
  /** ISO weekday, 1 = Monday … 7 = Sunday. */
  weekday: number;
  /** "HH:mm" in the teacher's time zone. */
  startTime: string;
  /** "HH:mm" in the teacher's time zone. */
  endTime: string;
};

export type BusyRange = { startsAt: Date; endsAt: Date };

export type Slot = { startsAt: Date; endsAt: Date };

const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function parseTime(value: string): { hour: number; minute: number } {
  const match = TIME_RE.exec(value);
  if (!match) throw new Error(`Invalid time "${value}", expected HH:mm`);
  return { hour: Number(match[1]), minute: Number(match[2]) };
}

export function toMinutes(value: string): number {
  const { hour, minute } = parseTime(value);
  return hour * 60 + minute;
}

/** True when two half-open ranges [aStart, aEnd) and [bStart, bEnd) overlap. */
export function overlaps(
  aStart: Date,
  aEnd: Date,
  bStart: Date,
  bEnd: Date,
): boolean {
  return aStart < bEnd && bStart < aEnd;
}

/** True when two weekly rules on the same weekday overlap. */
export function rulesOverlap(a: WeeklyRule, b: WeeklyRule): boolean {
  if (a.weekday !== b.weekday) return false;
  return (
    toMinutes(a.startTime) < toMinutes(b.endTime) &&
    toMinutes(b.startTime) < toMinutes(a.endTime)
  );
}

export type GenerateSlotsInput = {
  rules: WeeklyRule[];
  /** Existing confirmed lessons for the teacher. */
  busy: BusyRange[];
  /** The teacher's IANA time zone; rules are interpreted in it. */
  teacherTimezone: string;
  /** Only slots starting inside [from, to) are returned. */
  from: Date;
  to: Date;
  now: Date;
  config: Pick<
    BookingRules,
    "lessonMinutes" | "slotStepMinutes" | "minNoticeHours" | "bookingWindowDays"
  >;
};

/**
 * Expands the teacher's weekly availability into concrete bookable slots.
 *
 * Rules are wall-clock times in the teacher's zone, so a 09:00 rule stays
 * 09:00 for the teacher across daylight-saving changes. Slots that clash with
 * an existing lesson, start too soon, or lie beyond the booking window are
 * left out.
 */
export function generateSlots(input: GenerateSlotsInput): Slot[] {
  const { rules, busy, teacherTimezone, now } = input;
  const { lessonMinutes, slotStepMinutes, minNoticeHours, bookingWindowDays } =
    input.config;

  const earliest = DateTime.fromJSDate(now).plus({ hours: minNoticeHours });
  const latest = DateTime.fromJSDate(now).plus({ days: bookingWindowDays });
  const rangeStart = DateTime.max(DateTime.fromJSDate(input.from), earliest);
  const rangeEnd = DateTime.min(DateTime.fromJSDate(input.to), latest);
  if (rangeStart >= rangeEnd) return [];

  // Walk every calendar day (in the teacher's zone) that touches the range.
  let day = rangeStart.setZone(teacherTimezone).startOf("day");
  const lastDay = rangeEnd.setZone(teacherTimezone).startOf("day");

  const slots: Slot[] = [];
  const seen = new Set<number>();

  while (day <= lastDay) {
    for (const rule of rules) {
      if (rule.weekday !== day.weekday) continue;
      const start = day.set({ ...parseTime(rule.startTime), second: 0, millisecond: 0 });
      const end = day.set({ ...parseTime(rule.endTime), second: 0, millisecond: 0 });

      for (
        let slotStart = start;
        slotStart.plus({ minutes: lessonMinutes }) <= end;
        slotStart = slotStart.plus({ minutes: slotStepMinutes })
      ) {
        const slotEnd = slotStart.plus({ minutes: lessonMinutes });
        if (slotStart < rangeStart || slotStart >= rangeEnd) continue;

        const startsAt = slotStart.toJSDate();
        const endsAt = slotEnd.toJSDate();
        if (seen.has(startsAt.getTime())) continue;
        if (busy.some((b) => overlaps(startsAt, endsAt, b.startsAt, b.endsAt))) {
          continue;
        }
        seen.add(startsAt.getTime());
        slots.push({ startsAt, endsAt });
      }
    }
    day = day.plus({ days: 1 });
  }

  return slots.sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
}

/** Groups slots by calendar day in the viewer's time zone ("yyyy-MM-dd"). */
export function groupSlotsByDay(
  slots: Slot[],
  viewerTimezone: string,
): Map<string, Slot[]> {
  const groups = new Map<string, Slot[]>();
  for (const slot of slots) {
    const key = DateTime.fromJSDate(slot.startsAt, { zone: viewerTimezone }).toISODate()!;
    const list = groups.get(key) ?? [];
    list.push(slot);
    groups.set(key, list);
  }
  return groups;
}

export function isValidTimezone(zone: string): boolean {
  return DateTime.local().setZone(zone).isValid;
}
