import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const ROLES = ["student", "teacher"] as const;
export type Role = (typeof ROLES)[number];

export const BOOKING_STATUSES = ["confirmed", "cancelled"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

const id = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID());

const createdAt = () =>
  integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`);

export const users = sqliteTable("users", {
  id: id(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: text("role", { enum: ROLES }).notNull().default("student"),
  /** IANA time zone, e.g. "Europe/Madrid". Used to show times to this user. */
  timezone: text("timezone").notNull().default("UTC"),
  createdAt: createdAt(),
});

export const sessions = sqliteTable(
  "sessions",
  {
    /** SHA-256 of the session token. The raw token only lives in the cookie. */
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

/**
 * A weekly recurring window in which the teacher accepts lessons,
 * expressed in the teacher's own time zone.
 */
export const availabilityRules = sqliteTable(
  "availability_rules",
  {
    id: id(),
    teacherId: text("teacher_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    /** ISO weekday: 1 = Monday … 7 = Sunday. */
    weekday: integer("weekday").notNull(),
    /** "HH:mm", 24h clock. */
    startTime: text("start_time").notNull(),
    /** "HH:mm", 24h clock, after startTime. */
    endTime: text("end_time").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("availability_teacher_idx").on(t.teacherId)],
);

export const bookings = sqliteTable(
  "bookings",
  {
    id: id(),
    teacherId: text("teacher_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    studentId: text("student_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    startsAt: integer("starts_at", { mode: "timestamp_ms" }).notNull(),
    endsAt: integer("ends_at", { mode: "timestamp_ms" }).notNull(),
    status: text("status", { enum: BOOKING_STATUSES })
      .notNull()
      .default("confirmed"),
    /** Optional message from the student, e.g. what they want to practise. */
    note: text("note"),
    cancelledAt: integer("cancelled_at", { mode: "timestamp_ms" }),
    cancelledBy: text("cancelled_by").references(() => users.id),
    createdAt: createdAt(),
  },
  (t) => [
    index("bookings_teacher_time_idx").on(t.teacherId, t.startsAt),
    index("bookings_student_time_idx").on(t.studentId, t.startsAt),
  ],
);

export type User = typeof users.$inferSelect;
export type AvailabilityRule = typeof availabilityRules.$inferSelect;
export type Booking = typeof bookings.$inferSelect;
