"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { requireRole } from "@/lib/dal";
import { fulfillOrder, getOrderForStudent } from "@/lib/orders";
import { checkoutUrl, paymentProvider } from "@/lib/payments";
import { findPack, SHOP } from "@/lib/shop";

/** Creates a pending order for a pack and sends the student to pay for it. */
export async function buyPack(formData: FormData): Promise<void> {
  const student = await requireRole("student");
  const provider = paymentProvider();
  const pack = findPack(String(formData.get("packId") ?? ""));
  if (!provider || !pack) redirect("/shop?error=unavailable");

  // The price comes from the server-side pack list, never from the form.
  const [order] = await db
    .insert(orders)
    .values({
      studentId: student.id,
      packId: pack.id,
      tokens: pack.tokens,
      amountCents: pack.priceCents,
      currency: SHOP.currency,
      provider,
    })
    .returning({ id: orders.id });

  redirect(checkoutUrl(provider, order.id));
}

/** Test-mode payment: marks the order paid without charging anyone. */
export async function completeDemoCheckout(formData: FormData): Promise<void> {
  const student = await requireRole("student");
  if (paymentProvider() !== "demo") redirect("/shop?error=unavailable");

  const order = await getOrderForStudent(String(formData.get("orderId") ?? ""), student.id);
  if (!order || order.provider !== "demo") redirect("/shop?error=unavailable");

  const result = await fulfillOrder(order.id, `demo_${Date.now()}`);
  if (result === "not-payable") redirect("/shop?error=unavailable");

  revalidatePath("/shop");
  revalidatePath("/profile");
  redirect(`/shop?purchased=${order.tokens}`);
}

export async function cancelCheckout(formData: FormData): Promise<void> {
  const student = await requireRole("student");
  const id = String(formData.get("orderId") ?? "");
  await db
    .update(orders)
    .set({ status: "cancelled" })
    .where(and(eq(orders.id, id), eq(orders.studentId, student.id), eq(orders.status, "pending")));
  redirect("/shop");
}
