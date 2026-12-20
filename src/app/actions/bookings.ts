"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { bookings } from "@/db/schema";
import { BOOKING_RULES, canStudentCancel } from "@/lib/booking-rules";
import { requireRole, requireUser } from "@/lib/dal";
import { getTeacher, listAvailabilityRules, listTeacherBusy } from "@/lib/queries";
import { generateSlots } from "@/lib/scheduling";
import { addTokenTransaction, getTokenBalance, refundBookingToken } from "@/lib/tokens";
import { BookLessonSchema, echo, type FormState } from "@/lib/validation";

export async function bookLesson(_state: FormState, formData: FormData): Promise<FormState> {
  const student = await requireRole("student");
  const values = echo(formData, ["note"]);
  const parsed = BookLessonSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors, values };
  }
  const { teacherId, note } = parsed.data;
  const startsAt = new Date(parsed.data.startsAt);
  const endsAt = new Date(startsAt.getTime() + BOOKING_RULES.lessonMinutes * 60_000);

  const teacher = await getTeacher(teacherId);
  if (!teacher) return { message: "That teacher doesn't exist." };

  // A write transaction holds the database lock from the first statement, so two
  // students can't both see a slot as free and book it at the same time.
  const result = await db.transaction(
    async (tx) => {
      const now = new Date();
      const rules = await listAvailabilityRules(teacherId, tx);
      const busy = await listTeacherBusy(teacherId, startsAt, endsAt, tx);
      const open = generateSlots({
        rules,
        busy,
        teacherTimezone: teacher.timezone,
        from: startsAt,
        to: new Date(startsAt.getTime() + 1),
        now,
        config: BOOKING_RULES,
      });
      if (!open.some((s) => s.startsAt.getTime() === startsAt.getTime())) {
        return "unavailable" as const;
      }
      // Checked inside the same transaction, so two quick bookings can't
      // both spend the last token.
      if ((await getTokenBalance(student.id, tx)) < 1) {
        return "no-tokens" as const;
      }
      const [booking] = await tx
        .insert(bookings)
        .values({ teacherId, studentId: student.id, startsAt, endsAt, note })
        .returning({ id: bookings.id });
      await addTokenTransaction(tx, {
        studentId: student.id,
        amount: -1,
        reason: "booking",
        bookingId: booking.id,
      });
      return "booked" as const;
    },
    { behavior: "immediate" },
  );

  if (result === "unavailable") {
    return { message: "Sorry, that time is no longer available. Please pick another.", values };
  }
  if (result === "no-tokens") {
    return { message: "You need a class token to book. Get one in the shop.", values };
  }

  revalidatePath("/dashboard");
  redirect("/dashboard?booked=1");
}

export async function cancelLesson(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = String(formData.get("id") ?? "");

  const [booking] = await db
    .select()
    .from(bookings)
    .where(eq(bookings.id, id))
    .limit(1);

  const isOwner =
    booking &&
    (user.role === "teacher" ? booking.teacherId === user.id : booking.studentId === user.id);
  if (!isOwner || booking.status !== "confirmed") {
    redirect("/dashboard?error=not-found");
  }

  if (
    user.role === "student" &&
    !canStudentCancel(booking.startsAt, new Date())
  ) {
    redirect("/dashboard?error=too-late");
  }

  // Cancel and give the class token back in one transaction, so a token is
  // refunded only if this request is the one that cancelled the lesson.
  await db.transaction(
    async (tx) => {
      const cancelled = await tx
        .update(bookings)
        .set({ status: "cancelled", cancelledAt: new Date(), cancelledBy: user.id })
        .where(and(eq(bookings.id, id), eq(bookings.status, "confirmed")))
        .returning({ id: bookings.id });
      if (cancelled.length === 0) return;
      await refundBookingToken(
        tx,
        booking,
        user.role === "teacher" ? "Lesson cancelled by teacher" : "Lesson cancelled",
      );
    },
    { behavior: "immediate" },
  );

  revalidatePath("/dashboard");
  redirect("/dashboard?cancelled=1");
}
