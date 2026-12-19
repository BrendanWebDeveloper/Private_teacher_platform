import type { Metadata } from "next";
import { Suspense } from "react";
import { deleteAvailabilityRule } from "@/app/actions/availability";
import { AvailabilityForm } from "@/components/availability-form";
import { Button, Card, PageHeader, Skeleton } from "@/components/ui";
import { BOOKING_RULES } from "@/lib/booking-rules";
import { requireRole } from "@/lib/dal";
import { WEEKDAYS, zoneLabel } from "@/lib/format";
import { listAvailabilityRules } from "@/lib/queries";

export const metadata: Metadata = { title: "Availability" };

export default function AvailabilityPage() {
  return (
    <Suspense fallback={<Skeleton className="h-64" />}>
      <Availability />
    </Suspense>
  );
}

async function Availability() {
  const teacher = await requireRole("teacher");
  const rules = await listAvailabilityRules(teacher.id);

  return (
    <>
      <PageHeader
        title="Weekly availability"
        description={
          <>
            Students can book {BOOKING_RULES.lessonMinutes}-minute lessons inside these times, at least{" "}
            {BOOKING_RULES.minNoticeHours} hours ahead and up to {BOOKING_RULES.bookingWindowDays} days ahead.
            Times are in your time zone ({zoneLabel(teacher.timezone)}).
          </>
        }
      />
      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {WEEKDAYS.map((day, i) => {
            const dayRules = rules.filter((r) => r.weekday === i + 1);
            return (
              <li key={day} className="flex flex-wrap items-start justify-between gap-3 px-5 py-4">
                <span className="w-28 font-medium text-ink">{day}</span>
                <div className="flex flex-1 flex-wrap justify-end gap-2">
                  {dayRules.length === 0 && <span className="text-sm text-ink-faint">Unavailable</span>}
                  {dayRules.map((rule) => (
                    <form
                      key={rule.id}
                      action={deleteAvailabilityRule}
                      className="flex items-center gap-1 rounded-lg border border-line bg-canvas pl-3 text-sm tabular-nums"
                    >
                      {rule.startTime} – {rule.endTime}
                      <input type="hidden" name="id" value={rule.id} />
                      <Button
                        type="submit"
                        variant="ghost"
                        className="px-2 py-1"
                        aria-label={`Remove ${day} ${rule.startTime} to ${rule.endTime}`}
                      >
                        ×
                      </Button>
                    </form>
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
        <aside className="lg:self-start">
          <Card>
            <h2 className="mb-4 font-semibold">Add available time</h2>
            <AvailabilityForm />
          </Card>
        </aside>
      </div>
    </>
  );
}
