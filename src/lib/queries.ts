import "server-only";
import { and, asc, desc, eq, gt, gte, lt } from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";
import { db } from "@/db";
import { availabilityRules, bookings, users } from "@/db/schema";
import { BOOKING_RULES } from "./booking-rules";
import { generateSlots, type Slot } from "./scheduling";

export async function listTeachers() {
  return db
    .select({ id: users.id, name: users.name, timezone: users.timezone })
    .from(users)
    .where(eq(users.role, "teacher"))
    .orderBy(asc(users.name));
}

export async function getTeacher(teacherId: string) {
  const [teacher] = await db
    .select({ id: users.id, name: users.name, timezone: users.timezone })
    .from(users)
    .where(and(eq(users.id, teacherId), eq(users.role, "teacher")))
    .limit(1);
  return teacher ?? null;
}

type Reader = Pick<typeof db, "select">;

export async function listAvailabilityRules(teacherId: string, executor: Reader = db) {
  return executor
    .select()
    .from(availabilityRules)
    .where(eq(availabilityRules.teacherId, teacherId))
    .orderBy(asc(availabilityRules.weekday), asc(availabilityRules.startTime));
}

/** Confirmed lessons of a teacher that end after `from` and start before `to`. */
export async function listTeacherBusy(
  teacherId: string,
  from: Date,
  to: Date,
  executor: Reader = db,
) {
  return executor
    .select({ startsAt: bookings.startsAt, endsAt: bookings.endsAt })
    .from(bookings)
    .where(
      and(
        eq(bookings.teacherId, teacherId),
        eq(bookings.status, "confirmed"),
        gt(bookings.endsAt, from),
        lt(bookings.startsAt, to),
      ),
    );
}

/** Every slot a student could book with this teacher right now. */
export async function getOpenSlots(
  teacherId: string,
  now: Date = new Date(),
): Promise<Slot[]> {
  const teacher = await getTeacher(teacherId);
  if (!teacher) return [];
  const to = new Date(now.getTime() + BOOKING_RULES.bookingWindowDays * 86_400_000);
  const [rules, busy] = await Promise.all([
    listAvailabilityRules(teacherId),
    listTeacherBusy(teacherId, now, to),
  ]);
  return generateSlots({
    rules,
    busy,
    teacherTimezone: teacher.timezone,
    from: now,
    to,
    now,
    config: BOOKING_RULES,
  });
}

const teacher = alias(users, "teacher");
const student = alias(users, "student");

export type LessonView = {
  id: string;
  startsAt: Date;
  endsAt: Date;
  status: "confirmed" | "cancelled";
  note: string | null;
  teacherName: string;
  studentName: string;
  studentEmail: string;
};

/** Lessons for a user (as student or as teacher), upcoming or past. */
export async function listLessons(
  userId: string,
  role: "student" | "teacher",
  when: "upcoming" | "past",
  now: Date = new Date(),
): Promise<LessonView[]> {
  const ownerColumn = role === "teacher" ? bookings.teacherId : bookings.studentId;
  return db
    .select({
      id: bookings.id,
      startsAt: bookings.startsAt,
      endsAt: bookings.endsAt,
      status: bookings.status,
      note: bookings.note,
      teacherName: teacher.name,
      studentName: student.name,
      studentEmail: student.email,
    })
    .from(bookings)
    .innerJoin(teacher, eq(teacher.id, bookings.teacherId))
    .innerJoin(student, eq(student.id, bookings.studentId))
    .where(
      and(
        eq(ownerColumn, userId),
        when === "upcoming" ? gte(bookings.endsAt, now) : lt(bookings.endsAt, now),
      ),
    )
    .orderBy(when === "upcoming" ? asc(bookings.startsAt) : desc(bookings.startsAt))
    .limit(50);
}

/**
 * One lesson, only if `user` is its student or teacher. Returns null otherwise,
 * so callers can't tell someone else's lesson apart from a missing one.
 */
export async function getLessonForUser(
  bookingId: string,
  user: { id: string; role: "student" | "teacher" },
): Promise<LessonView | null> {
  const ownerColumn = user.role === "teacher" ? bookings.teacherId : bookings.studentId;
  const [lesson] = await db
    .select({
      id: bookings.id,
      startsAt: bookings.startsAt,
      endsAt: bookings.endsAt,
      status: bookings.status,
      note: bookings.note,
      teacherName: teacher.name,
      studentName: student.name,
      studentEmail: student.email,
    })
    .from(bookings)
    .innerJoin(teacher, eq(teacher.id, bookings.teacherId))
    .innerJoin(student, eq(student.id, bookings.studentId))
    .where(and(eq(bookings.id, bookingId), eq(ownerColumn, user.id)))
    .limit(1);
  return lesson ?? null;
}
