import { describe, expect, it } from "vitest";
import { findPack, formatPrice, packValue, TOKEN_PACKS, tokenLabel } from "./shop";

describe("shop", () => {
  it("has unique pack ids and positive prices", () => {
    expect(new Set(TOKEN_PACKS.map((p) => p.id)).size).toBe(TOKEN_PACKS.length);
    expect(TOKEN_PACKS.every((p) => p.tokens > 0 && p.priceCents > 0)).toBe(true);
  });

  it("has the agreed prices", () => {
    expect(TOKEN_PACKS.map((p) => [p.tokens, formatPrice(p.priceCents), packValue(p).savingPercent])).toEqual([
      [1, "€18.00", 0],
      [5, "€85.00", 6],
      [10, "€160.00", 11],
    ]);
  });

  it("finds packs by id", () => {
    expect(findPack("pack-5")?.tokens).toBe(5);
    expect(findPack("nope")).toBeUndefined();
  });

  it("computes the per-class price and saving", () => {
    // Compared with the €18 single class: €15 a class is a 17% saving.
    const pack = { id: "x", name: "x", tokens: 10, priceCents: 15000, description: "" };
    expect(packValue(pack)).toEqual({ perClassCents: 1500, savingPercent: 17 });
  });

  it("formats prices and token counts", () => {
    expect(formatPrice(8500)).toBe("€85.00");
    expect(tokenLabel(1)).toBe("1 class token");
    expect(tokenLabel(3)).toBe("3 class tokens");
  });
});
