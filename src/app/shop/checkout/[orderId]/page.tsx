import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { cancelCheckout, completeDemoCheckout } from "@/app/actions/shop";
import { Button, Card, Skeleton } from "@/components/ui";
import { requireRole } from "@/lib/dal";
import { getOrderForStudent } from "@/lib/orders";
import { paymentProvider } from "@/lib/payments";
import { findPack, formatPrice, tokenLabel } from "@/lib/shop";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage(props: PageProps<"/shop/checkout/[orderId]">) {
  return (
    <Suspense fallback={<Skeleton className="mx-auto h-80 max-w-md" />}>
      <Checkout params={props.params} />
    </Suspense>
  );
}

/** Test-mode stand-in for a payment provider's hosted checkout page. */
async function Checkout({ params }: { params: PageProps<"/shop/checkout/[orderId]">["params"] }) {
  const student = await requireRole("student");
  const { orderId } = await params;
  if (paymentProvider() !== "demo") redirect("/shop");

  const order = await getOrderForStudent(orderId, student.id);
  if (!order || order.provider !== "demo") notFound();
  if (order.status !== "pending") redirect("/shop");

  const pack = findPack(order.packId);
  const price = formatPrice(order.amountCents, order.currency);

  return (
    <div className="mx-auto max-w-md space-y-4">
      <div className="rounded-lg border border-dashed border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        <strong>Test checkout.</strong> This page stands in for a real payment page. No card is needed and
        nothing is charged.
      </div>
      <Card className="space-y-6">
        <div>
          <p className="text-sm text-ink-muted">Order summary</p>
          <div className="mt-3 flex items-baseline justify-between gap-4">
            <span className="font-medium text-ink">{pack?.name ?? "Class tokens"}</span>
            <span className="font-semibold tabular-nums">{price}</span>
          </div>
          <p className="text-sm text-ink-muted">{tokenLabel(order.tokens)}</p>
        </div>
        <div className="border-t border-line pt-4">
          <div className="flex items-baseline justify-between">
            <span className="font-medium">Total</span>
            <span className="text-xl font-semibold tabular-nums">{price}</span>
          </div>
        </div>
        <form action={completeDemoCheckout}>
          <input type="hidden" name="orderId" value={order.id} />
          <Button type="submit" className="w-full py-3">
            Pay {price} (test)
          </Button>
        </form>
        <form action={cancelCheckout}>
          <input type="hidden" name="orderId" value={order.id} />
          <Button type="submit" variant="ghost" className="w-full">
            Cancel and go back
          </Button>
        </form>
      </Card>
    </div>
  );
}
