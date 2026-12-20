import "server-only";
import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { bookings, tokenTransactions, users, type TokenReason } from "@/db/schema";

type Reader = Pick<typeof db, "select">;
type Writer = Pick<typeof db, "select" | "insert">;

/** A student's current number of class tokens (the sum of their ledger). */
export async function getTokenBalance(studentId: string, executor: Reader = db): Promise<number> {
  const [row] = await executor
    .select({ balance: sql<number>`coalesce(sum(${tokenTransactions.amount}), 0)` })
    .from(tokenTransactions)
    .where(eq(tokenTransactions.studentId, studentId));
  return Number(row?.balance ?? 0);
}

export async function addTokenTransaction(
  executor: Writer,
  entry: {
    studentId: string;
    amount: number;
    reason: TokenReason;
    bookingId?: string;
    orderId?: string;
    createdBy?: string;
    note?: string;
  },
): Promise<void> {
  await executor.insert(tokenTransactions).values(entry);
}

/**
 * Gives back the token a booking used, once. Bookings made before tokens
 * existed never used one, so they get nothing back.
 */
export async function refundBookingToken(
  executor: Writer,
  booking: { id: string; studentId: string },
  note: string,
): Promise<boolean> {
  const entries = await executor
    .select({ amount: tokenTransactions.amount })
    .from(tokenTransactions)
    .where(eq(tokenTransactions.bookingId, booking.id));
  const charged = entries.reduce((sum, e) => sum + e.amount, 0);
  if (charged >= 0) return false;
  await addTokenTransaction(executor, {
    studentId: booking.studentId,
    amount: -charged,
    reason: "refund",
    bookingId: booking.id,
    note,
  });
  return true;
}

export type TokenHistoryEntry = {
  id: string;
  amount: number;
  reason: TokenReason;
  note: string | null;
  createdAt: Date;
  lessonStartsAt: Date | null;
};

export async function listTokenHistory(studentId: string, limit = 50): Promise<TokenHistoryEntry[]> {
  return db
    .select({
      id: tokenTransactions.id,
      amount: tokenTransactions.amount,
      reason: tokenTransactions.reason,
      note: tokenTransactions.note,
      createdAt: tokenTransactions.createdAt,
      lessonStartsAt: bookings.startsAt,
    })
    .from(tokenTransactions)
    .leftJoin(bookings, eq(bookings.id, tokenTransactions.bookingId))
    .where(eq(tokenTransactions.studentId, studentId))
    .orderBy(desc(tokenTransactions.createdAt), desc(tokenTransactions.id))
    .limit(limit);
}

/** Every student with their token balance, for the teacher's Students page. */
export async function listStudentsWithBalances() {
  const balance = sql<number>`coalesce(sum(${tokenTransactions.amount}), 0)`;
  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      createdAt: users.createdAt,
      balance,
    })
    .from(users)
    .leftJoin(tokenTransactions, eq(tokenTransactions.studentId, users.id))
    .where(eq(users.role, "student"))
    .groupBy(users.id)
    .orderBy(users.name);
  return rows.map((r) => ({ ...r, balance: Number(r.balance) }));
}

export async function isStudent(userId: string): Promise<boolean> {
  const [row] = await db
    .select({ id: users.id })
    .from(users)
    .where(and(eq(users.id, userId), eq(users.role, "student")))
    .limit(1);
  return Boolean(row);
}
