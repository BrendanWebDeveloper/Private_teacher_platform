import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Classroom } from "@/components/classroom";
import { ButtonLink, Card, Skeleton } from "@/components/ui";
import { classroomWindow, CLASSROOM_OPENS_MINUTES_BEFORE } from "@/lib/booking-rules";
import { requireUser } from "@/lib/dal";
import { formatLongDay, formatTime, formatTimeRange } from "@/lib/format";
import { isVideoConfigured } from "@/lib/livekit";
import { getLessonForUser } from "@/lib/queries";

export const metadata: Metadata = { title: "Classroom" };

export default function ClassroomPage(props: PageProps<"/lessons/[id]/classroom">) {
  return (
    <Suspense fallback={<Skeleton className="h-96" />}>
      <ClassroomContent params={props.params} />
    </Suspense>
  );
}

async function ClassroomContent({ params }: { params: PageProps<"/lessons/[id]/classroom">["params"] }) {
  const user = await requireUser();
  const { id } = await params;
  const lesson = await getLessonForUser(id, user);
  if (!lesson) notFound();

  const window = classroomWindow(lesson, new Date());
  const otherPerson = user.role === "teacher" ? lesson.studentName : lesson.teacherName;
  const when = `${formatLongDay(lesson.startsAt, user.timezone)}, ${formatTimeRange(lesson.startsAt, lesson.endsAt, user.timezone)}`;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-brand-700">Classroom</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Class with {otherPerson}</h1>
        <p className="mt-1 text-ink-muted">{when}</p>
      </div>

      {window.state === "open" && isVideoConfigured() ? (
        <>
          {lesson.note && (
            <p className="text-sm text-ink-muted">
              <span className="font-medium text-ink">Lesson note:</span> {lesson.note}
            </p>
          )}
          <Classroom bookingId={lesson.id} userName={user.name} />
        </>
      ) : (
        <Card className="space-y-4">
          <p className="text-ink">
            {window.state === "open" && "Video isn't set up on this server yet. Please contact your teacher."}
            {window.state === "not-yet-open" &&
              `The classroom opens ${CLASSROOM_OPENS_MINUTES_BEFORE} minutes before the class, at ${formatTime(window.opensAt, user.timezone)}.`}
            {window.state === "ended" && "This class has finished."}
            {window.state === "cancelled" && "This class was cancelled."}
          </p>
          <ButtonLink href="/dashboard" variant="secondary">
            Back to my lessons
          </ButtonLink>
        </Card>
      )}
    </div>
  );
}
