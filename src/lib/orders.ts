import "server-only";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { addTokenTransaction } from "./tokens";

/**
 * Marks an order paid and credits its tokens, exactly once. Safe to call
 * again (e.g. a payment webhook delivered twice): a paid order is left alone.
 */
export async function fulfillOrder(
  orderId: string,
  providerRef?: string,
): Promise<"paid" | "already-paid" | "not-payable"> {
  return db.transaction(
    async (tx) => {
      const [order] = await tx.select().from(orders).where(eq(orders.id, orderId)).limit(1);
      if (!order || order.status === "cancelled") return "not-payable" as const;
      if (order.status === "paid") return "already-paid" as const;

      await tx
        .update(orders)
        .set({ status: "paid", paidAt: new Date(), providerRef: providerRef ?? order.providerRef })
        .where(and(eq(orders.id, orderId), eq(orders.status, "pending")));
      await addTokenTransaction(tx, {
        studentId: order.studentId,
        amount: order.tokens,
        reason: "purchase",
        orderId: order.id,
      });
      return "paid" as const;
    },
    { behavior: "immediate" },
  );
}

/** One of the student's own orders. */
export async function getOrderForStudent(orderId: string, studentId: string) {
  const [order] = await db
    .select()
    .from(orders)
    .where(and(eq(orders.id, orderId), eq(orders.studentId, studentId)))
    .limit(1);
  return order ?? null;
}

export async function listOrders(studentId: string, limit = 20) {
  return db
    .select()
    .from(orders)
    .where(and(eq(orders.studentId, studentId), eq(orders.status, "paid")))
    .orderBy(desc(orders.createdAt))
    .limit(limit);
}
