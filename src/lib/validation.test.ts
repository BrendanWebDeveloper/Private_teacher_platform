import { describe, expect, it } from "vitest";
import { AvailabilityRuleSchema, RegisterSchema } from "./validation";

describe("RegisterSchema", () => {
  it("normalises the email", () => {
    const r = RegisterSchema.parse({
      name: "Ana",
      email: "  Ana@Example.COM ",
      password: "secret123",
      timezone: "Europe/Madrid",
    });
    expect(r.email).toBe("ana@example.com");
  });

  it("rejects weak passwords", () => {
    const r = RegisterSchema.safeParse({ name: "Ana", email: "a@b.co", password: "short" });
    expect(r.success).toBe(false);
  });
});

describe("AvailabilityRuleSchema", () => {
  it("requires the end to be after the start", () => {
    const r = AvailabilityRuleSchema.safeParse({ weekday: "1", startTime: "12:00", endTime: "09:00" });
    expect(r.success).toBe(false);
  });

  it("coerces form values", () => {
    const r = AvailabilityRuleSchema.parse({ weekday: "3", startTime: "09:00", endTime: "10:00" });
    expect(r.weekday).toBe(3);
  });
});
