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

/** The video classroom opens this many minutes before a lesson starts… */
export const CLASSROOM_OPENS_MINUTES_BEFORE = 15;
/** …and stays open this many minutes after it ends. */
export const CLASSROOM_CLOSES_MINUTES_AFTER = 30;

export type ClassroomState = "cancelled" | "not-yet-open" | "open" | "ended";

export type ClassroomWindow = { state: ClassroomState; opensAt: Date; closesAt: Date };

/** When the video classroom for a lesson can be joined. */
export function classroomWindow(
  lesson: { startsAt: Date; endsAt: Date; status: "confirmed" | "cancelled" },
  now: Date,
): ClassroomWindow {
  const opensAt = new Date(lesson.startsAt.getTime() - CLASSROOM_OPENS_MINUTES_BEFORE * 60_000);
  const closesAt = new Date(lesson.endsAt.getTime() + CLASSROOM_CLOSES_MINUTES_AFTER * 60_000);
  const state: ClassroomState =
    lesson.status === "cancelled"
      ? "cancelled"
      : now < opensAt
        ? "not-yet-open"
        : now >= closesAt
          ? "ended"
          : "open";
  return { state, opensAt, closesAt };
}
