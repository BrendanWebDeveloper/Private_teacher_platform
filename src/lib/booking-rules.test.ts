import { describe, expect, it } from "vitest";
import { canStudentCancel, classroomWindow } from "./booking-rules";

const lesson = {
  startsAt: new Date("2026-01-05T10:00:00Z"),
  endsAt: new Date("2026-01-05T11:00:00Z"),
  status: "confirmed" as const,
};
const at = (iso: string) => new Date(iso);

describe("classroomWindow", () => {
  it("opens 15 minutes before the lesson", () => {
    expect(classroomWindow(lesson, at("2026-01-05T09:44:59Z")).state).toBe("not-yet-open");
    expect(classroomWindow(lesson, at("2026-01-05T09:45:00Z")).state).toBe("open");
  });

  it("closes 30 minutes after the lesson ends", () => {
    expect(classroomWindow(lesson, at("2026-01-05T11:29:59Z")).state).toBe("open");
    expect(classroomWindow(lesson, at("2026-01-05T11:30:00Z")).state).toBe("ended");
  });

  it("never opens for a cancelled lesson", () => {
    expect(classroomWindow({ ...lesson, status: "cancelled" }, at("2026-01-05T10:15:00Z")).state).toBe(
      "cancelled",
    );
  });
});

describe("canStudentCancel", () => {
  it("allows cancelling until 24 hours before", () => {
    expect(canStudentCancel(lesson.startsAt, at("2026-01-04T10:00:00Z"))).toBe(true);
    expect(canStudentCancel(lesson.startsAt, at("2026-01-04T10:00:01Z"))).toBe(false);
  });
});
