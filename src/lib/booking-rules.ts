/**
 * Business rules for lessons. Kept in one place so they are easy to change
 * (and, later, to turn into per-teacher settings).
 */
export const BOOKING_RULES = {
  /** Length of one lesson. */
  lessonMinutes: 60,
  /** Slots start on this grid inside an availability window (e.g. 9:00, 10:00). */
  slotStepMinutes: 60,
  /** Students can't book a lesson that starts sooner than this. */
  minNoticeHours: 12,
  /** How far ahead students can book. */
  bookingWindowDays: 28,
  /** Students can cancel up to this many hours before the lesson. */
  studentCancelNoticeHours: 24,
} as const;

export type BookingRules = typeof BOOKING_RULES;

/** Students may cancel until `studentCancelNoticeHours` before the lesson. */
export function canStudentCancel(startsAt: Date, now: Date): boolean {
  return (
    startsAt.getTime() - now.getTime() >=
    BOOKING_RULES.studentCancelNoticeHours * 3_600_000
  );
}
