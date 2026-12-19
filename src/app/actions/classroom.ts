"use server";

import { classroomWindow } from "@/lib/booking-rules";
import { requireUser } from "@/lib/dal";
import { createClassroomToken, isVideoConfigured } from "@/lib/livekit";
import { getLessonForUser } from "@/lib/queries";

export type JoinResult =
  | { ok: true; token: string; serverUrl: string }
  | { ok: false; message: string };

/** Issues a LiveKit token for the lesson, after checking who's asking and when. */
export async function joinClassroom(bookingId: string): Promise<JoinResult> {
  const user = await requireUser();
  const lesson = await getLessonForUser(String(bookingId), user);
  if (!lesson) return { ok: false, message: "This lesson couldn't be found." };

  const window = classroomWindow(lesson, new Date());
  if (window.state !== "open") {
    const reasons = {
      cancelled: "This lesson was cancelled.",
      "not-yet-open": "The classroom isn't open yet.",
      ended: "This lesson has finished.",
    } as const;
    return { ok: false, message: reasons[window.state] };
  }
  if (!isVideoConfigured()) {
    return { ok: false, message: "Video isn't set up on this server yet." };
  }

  const { token, serverUrl } = await createClassroomToken({
    bookingId: lesson.id,
    user,
    closesAt: window.closesAt,
  });
  return { ok: true, token, serverUrl };
}
