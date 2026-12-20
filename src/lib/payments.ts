import "server-only";

/**
 * Which payment provider the shop uses, from PAYMENTS_PROVIDER:
 *
 *   demo  A test checkout page that marks orders as paid without charging
 *         anyone. For development and portfolio demos only.
 *   (unset) The shop shows packs but purchasing is switched off.
 *
 * A real provider (e.g. Stripe Checkout) slots in here: create a checkout
 * session for the order, send the student to it, and call `fulfillOrder`
 * from the provider's webhook once payment succeeds.
 */
export type PaymentProvider = "demo";

export function paymentProvider(): PaymentProvider | null {
  return process.env.PAYMENTS_PROVIDER === "demo" ? "demo" : null;
}

/** Where to send the student to pay for an order. */
export function checkoutUrl(provider: PaymentProvider, orderId: string): string {
  switch (provider) {
    case "demo":
      return `/shop/checkout/${orderId}`;
  }
}
