import { describe, expect, it } from "vitest";
import { BOOKING_RULES } from "./booking-rules";
import { generateSlots, groupSlotsByDay, overlaps, rulesOverlap, type GenerateSlotsInput } from "./scheduling";

const iso = (d: Date) => d.toISOString();

function input(overrides: Partial<GenerateSlotsInput> = {}): GenerateSlotsInput {
  return {
    rules: [{ weekday: 1, startTime: "09:00", endTime: "12:00" }],
    busy: [],
    teacherTimezone: "Europe/Madrid",
    // Thursday 1 Jan 2026, 12:00 UTC
    now: new Date("2026-01-01T12:00:00Z"),
    from: new Date("2026-01-01T12:00:00Z"),
    to: new Date("2026-01-08T00:00:00Z"),
    config: BOOKING_RULES,
    ...overrides,
  };
}

describe("generateSlots", () => {
  it("expands a weekly rule into hourly slots in the teacher's time zone", () => {
    const slots = generateSlots(input());
    // Monday 5 Jan, 09:00–12:00 Madrid (UTC+1) → 08:00, 09:00, 10:00 UTC
    expect(slots.map((s) => iso(s.startsAt))).toEqual([
      "2026-01-05T08:00:00.000Z",
      "2026-01-05T09:00:00.000Z",
      "2026-01-05T10:00:00.000Z",
    ]);
    expect(iso(slots[0].endsAt)).toBe("2026-01-05T09:00:00.000Z");
  });

  it("only creates slots that fully fit in the window", () => {
    const slots = generateSlots(
      input({ rules: [{ weekday: 1, startTime: "09:00", endTime: "10:30" }] }),
    );
    expect(slots).toHaveLength(1);
  });

  it("skips slots that overlap an existing lesson", () => {
    const slots = generateSlots(
      input({
        busy: [
          {
            startsAt: new Date("2026-01-05T08:30:00Z"),
            endsAt: new Date("2026-01-05T09:30:00Z"),
          },
        ],
      }),
    );
    expect(slots.map((s) => iso(s.startsAt))).toEqual(["2026-01-05T10:00:00.000Z"]);
  });

  it("respects the minimum notice", () => {
    // Monday 5 Jan, 00:00 UTC: 12h notice → first slot must start at or after 12:00 UTC.
    const now = new Date("2026-01-05T00:00:00Z");
    const slots = generateSlots(
      input({
        now,
        from: now,
        rules: [{ weekday: 1, startTime: "09:00", endTime: "15:00" }],
      }),
    );
    expect(iso(slots[0].startsAt)).toBe("2026-01-05T12:00:00.000Z");
  });

  it("does not offer slots beyond the booking window", () => {
    const slots = generateSlots(
      input({ to: new Date("2026-06-01T00:00:00Z") }),
    );
    const latest = new Date("2026-01-01T12:00:00Z").getTime() + BOOKING_RULES.bookingWindowDays * 86_400_000;
    expect(slots.length).toBeGreaterThan(0);
    expect(slots.every((s) => s.startsAt.getTime() < latest)).toBe(true);
  });

  it("keeps the teacher's wall-clock time across daylight saving changes", () => {
    // Spain moves to summer time on Sunday 29 March 2026.
    const now = new Date("2026-03-20T00:00:00Z");
    const slots = generateSlots(
      input({
        now,
        from: now,
        to: new Date("2026-04-01T00:00:00Z"),
        rules: [{ weekday: 1, startTime: "09:00", endTime: "10:00" }],
      }),
    );
    expect(slots.map((s) => iso(s.startsAt))).toEqual([
      "2026-03-23T08:00:00.000Z", // 09:00 CET (UTC+1)
      "2026-03-30T07:00:00.000Z", // 09:00 CEST (UTC+2)
    ]);
  });

  it("returns nothing when there are no rules", () => {
    expect(generateSlots(input({ rules: [] }))).toEqual([]);
  });
});

describe("groupSlotsByDay", () => {
  it("groups by the viewer's local day", () => {
    const slots = generateSlots(
      input({ rules: [{ weekday: 1, startTime: "00:00", endTime: "02:00" }] }),
    );
    // 00:00 and 01:00 Madrid on Monday are Sunday 23:00 / Monday 00:00 in UTC.
    const groups = groupSlotsByDay(slots, "UTC");
    expect([...groups.keys()]).toEqual(["2026-01-04", "2026-01-05"]);
  });
});

describe("overlap helpers", () => {
  it("treats touching ranges as not overlapping", () => {
    const a = new Date("2026-01-01T10:00:00Z");
    const b = new Date("2026-01-01T11:00:00Z");
    const c = new Date("2026-01-01T12:00:00Z");
    expect(overlaps(a, b, b, c)).toBe(false);
    expect(overlaps(a, c, b, c)).toBe(true);
  });

  it("detects overlapping weekly rules on the same day only", () => {
    const morning = { weekday: 1, startTime: "09:00", endTime: "12:00" };
    expect(rulesOverlap(morning, { weekday: 1, startTime: "11:00", endTime: "13:00" })).toBe(true);
    expect(rulesOverlap(morning, { weekday: 1, startTime: "12:00", endTime: "13:00" })).toBe(false);
    expect(rulesOverlap(morning, { weekday: 2, startTime: "09:00", endTime: "12:00" })).toBe(false);
  });
});
