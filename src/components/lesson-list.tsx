import { canStudentCancel, classroomWindow, BOOKING_RULES } from "@/lib/booking-rules";
import { formatLongDay, formatTimeRange } from "@/lib/format";
import type { LessonView } from "@/lib/queries";
import { CancelLessonButton } from "./cancel-lesson-button";
import { Badge, ButtonLink } from "./ui";

export function LessonList({
  lessons,
  viewer,
  now,
  empty,
}: {
  lessons: LessonView[];
  viewer: { role: "student" | "teacher"; timezone: string };
  now: Date;
  empty: React.ReactNode;
}) {
  if (lessons.length === 0) {
    return <div className="rounded-xl border border-dashed border-line p-8 text-center text-ink-muted">{empty}</div>;
  }

  return (
    <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
      {lessons.map((lesson) => {
        const day = formatLongDay(lesson.startsAt, viewer.timezone);
        const time = formatTimeRange(lesson.startsAt, lesson.endsAt, viewer.timezone);
        const cancelled = lesson.status === "cancelled";
        const upcoming = lesson.startsAt > now;
        const classroomOpen = classroomWindow(lesson, now).state === "open";
        const canCancel =
          !cancelled &&
          upcoming &&
          (viewer.role === "teacher" || canStudentCancel(lesson.startsAt, now));

        return (
          <li key={lesson.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
            <div className="min-w-0">
              <p className={`font-medium ${cancelled ? "text-ink-faint line-through" : "text-ink"}`}>
                {day} · {time}
              </p>
              <p className="mt-0.5 text-sm text-ink-muted">
                {viewer.role === "teacher" ? (
                  <>
                    {lesson.studentName}{" "}
                    <span className="text-ink-faint">({lesson.studentEmail})</span>
                  </>
                ) : (
                  <>with {lesson.teacherName}</>
                )}
              </p>
              {lesson.note && (
                <p className="mt-2 max-w-prose text-sm text-ink-muted">
                  <span className="font-medium text-ink">Note:</span> {lesson.note}
                </p>
              )}
            </div>
            <div className="flex items-center gap-3">
              {cancelled && <Badge>Cancelled</Badge>}
              {classroomOpen && (
                <ButtonLink href={`/lessons/${lesson.id}/classroom`}>Join class</ButtonLink>
              )}
              {canCancel && <CancelLessonButton id={lesson.id} when={`${day}, ${time}`} />}
              {!cancelled && upcoming && !canCancel && !classroomOpen && (
                <span className="text-xs text-ink-faint">
                  Less than {BOOKING_RULES.studentCancelNoticeHours}h to go: contact your teacher to cancel
                </span>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
