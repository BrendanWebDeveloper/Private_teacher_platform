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
    .default(sql`(unixepoch() * 1000)`)
    // Set in the app too, for millisecond precision (the SQL default has
    // whole seconds), so history lists keep the right order.
    .$defaultFn(() => new Date());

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

export const TOKEN_REASONS = ["purchase", "booking", "refund", "adjustment"] as const;
export type TokenReason = (typeof TOKEN_REASONS)[number];

/**
 * Class token ledger. Every change to a student's balance is one row:
 * +5 for a purchased pack, -1 for a booking, +1 for a refunded cancellation.
 * The balance is the sum of `amount`, so the history always explains it.
 */
export const tokenTransactions = sqliteTable(
  "token_transactions",
  {
    id: id(),
    studentId: text("student_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    amount: integer("amount").notNull(),
    reason: text("reason", { enum: TOKEN_REASONS }).notNull(),
    bookingId: text("booking_id").references(() => bookings.id, { onDelete: "set null" }),
    orderId: text("order_id").references(() => orders.id, { onDelete: "set null" }),
    /** Who made a manual adjustment, and why. */
    createdBy: text("created_by").references(() => users.id),
    note: text("note"),
    createdAt: createdAt(),
  },
  (t) => [index("token_tx_student_idx").on(t.studentId, t.createdAt)],
);

export const ORDER_STATUSES = ["pending", "paid", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** A purchase of a token pack in the shop. */
export const orders = sqliteTable(
  "orders",
  {
    id: id(),
    studentId: text("student_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    packId: text("pack_id").notNull(),
    tokens: integer("tokens").notNull(),
    /** Price in the smallest currency unit (cents). */
    amountCents: integer("amount_cents").notNull(),
    currency: text("currency").notNull(),
    status: text("status", { enum: ORDER_STATUSES }).notNull().default("pending"),
    /** Which payment provider handled it ("demo" today; "stripe" later). */
    provider: text("provider").notNull(),
    providerRef: text("provider_ref"),
    paidAt: integer("paid_at", { mode: "timestamp_ms" }),
    createdAt: createdAt(),
  },
  (t) => [index("orders_student_idx").on(t.studentId, t.createdAt)],
);

export type TokenTransaction = typeof tokenTransactions.$inferSelect;
export type Order = typeof orders.$inferSelect;
