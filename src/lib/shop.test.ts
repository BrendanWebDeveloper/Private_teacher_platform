import { describe, expect, it } from "vitest";
import { findPack, formatPrice, packValue, TOKEN_PACKS, tokenLabel } from "./shop";

describe("shop", () => {
  it("has unique pack ids and positive prices", () => {
    expect(new Set(TOKEN_PACKS.map((p) => p.id)).size).toBe(TOKEN_PACKS.length);
    expect(TOKEN_PACKS.every((p) => p.tokens > 0 && p.priceCents > 0)).toBe(true);
  });

  it("finds packs by id", () => {
    expect(findPack("pack-5")?.tokens).toBe(5);
    expect(findPack("nope")).toBeUndefined();
  });

  it("computes the per-class price and saving", () => {
    const pack = { id: "x", name: "x", tokens: 10, priceCents: 20000, description: "" };
    expect(packValue(pack)).toEqual({ perClassCents: 2000, savingPercent: 20 });
  });

  it("formats prices and token counts", () => {
    expect(formatPrice(11500, "USD")).toBe("$115.00");
    expect(tokenLabel(1)).toBe("1 class token");
    expect(tokenLabel(3)).toBe("3 class tokens");
  });
});
