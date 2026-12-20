/**
 * Class token packs sold in the shop. One token = one class.
 * Edit names, sizes and prices here. Prices are in the smallest currency unit
 * (cents), so 2500 = 25.00.
 */
export const SHOP = {
  currency: "USD",
  locale: "en-US",
} as const;

export type TokenPack = {
  id: string;
  name: string;
  tokens: number;
  priceCents: number;
  description: string;
  highlight?: boolean;
};

export const TOKEN_PACKS: TokenPack[] = [
  {
    id: "single",
    name: "Single class",
    tokens: 1,
    priceCents: 2500,
    description: "Try a class, or top up when you need one more.",
  },
  {
    id: "pack-5",
    name: "5-class pack",
    tokens: 5,
    priceCents: 11500,
    description: "A steady month of practice, one class a week.",
    highlight: true,
  },
  {
    id: "pack-10",
    name: "10-class pack",
    tokens: 10,
    priceCents: 22000,
    description: "The best value, for real, consistent progress.",
  },
];

export function findPack(id: string): TokenPack | undefined {
  return TOKEN_PACKS.find((p) => p.id === id);
}

export function formatPrice(cents: number, currency: string = SHOP.currency): string {
  return new Intl.NumberFormat(SHOP.locale, { style: "currency", currency }).format(cents / 100);
}

/** Price per class, and the saving compared with buying single classes. */
export function packValue(pack: TokenPack): { perClassCents: number; savingPercent: number } {
  const single = TOKEN_PACKS.find((p) => p.tokens === 1) ?? pack;
  const perClassCents = Math.round(pack.priceCents / pack.tokens);
  const savingPercent = Math.round((1 - perClassCents / single.priceCents) * 100);
  return { perClassCents, savingPercent: Math.max(0, savingPercent) };
}

export function tokenLabel(n: number): string {
  return `${n} class token${n === 1 ? "" : "s"}`;
}
