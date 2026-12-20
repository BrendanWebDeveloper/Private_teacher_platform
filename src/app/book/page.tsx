import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BookLessonForm } from "@/components/book-lesson-form";
import { ButtonLink, Card, PageHeader, Skeleton } from "@/components/ui";
import { BOOKING_RULES } from "@/lib/booking-rules";
import { requireRole } from "@/lib/dal";
import { formatDay, formatLongDay, formatTimeRange, formatTime, zoneLabel } from "@/lib/format";
import { getOpenSlots, listTeachers } from "@/lib/queries";
import { groupSlotsByDay } from "@/lib/scheduling";
import { tokenLabel } from "@/lib/shop";
import { getTokenBalance } from "@/lib/tokens";

export const metadata: Metadata = { title: "Book a lesson" };

export default function BookPage(props: PageProps<"/book">) {
  return (
    <Suspense fallback={<BookSkeleton />}>
      <Book searchParams={props.searchParams} />
    </Suspense>
  );
}

function one(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

async function Book({ searchParams }: { searchParams: PageProps<"/book">["searchParams"] }) {
  const student = await requireRole("student");
  const params = await searchParams;
  const [teachers, balance] = await Promise.all([listTeachers(), getTokenBalance(student.id)]);

  if (teachers.length === 0) {
    return (
      <>
        <PageHeader title="Book a lesson" />
        <Card>No teachers are available yet. Please check back soon.</Card>
      </>
    );
  }

  const teacher = teachers.find((t) => t.id === one(params.teacher)) ?? teachers[0];
  const slots = await getOpenSlots(teacher.id);
  const byDay = groupSlotsByDay(slots, student.timezone);
  const selectedMs = Number(one(params.slot));
  const selected = slots.find((s) => s.startsAt.getTime() === selectedMs);
  const hrefFor = (slot?: number) =>
    `/book?teacher=${teacher.id}${slot ? `&slot=${slot}` : ""}`;

  return (
    <>
      <PageHeader
        title="Book a lesson"
        description={
          <>
            {BOOKING_RULES.lessonMinutes}-minute lessons with {teacher.name}. Times are in your time zone (
            {zoneLabel(student.timezone)}).
          </>
        }
      />

      {teachers.length > 1 && (
        <nav aria-label="Teachers" className="mb-6 flex flex-wrap gap-2">
          {teachers.map((t) => (
            <ButtonLink
              key={t.id}
              href={`/book?teacher=${t.id}`}
              variant={t.id === teacher.id ? "primary" : "secondary"}
            >
              {t.name}
            </ButtonLink>
          ))}
        </nav>
      )}

      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-6">
          {byDay.size === 0 && (
            <Card>
              <p className="text-ink-muted">
                There are no open times in the next {BOOKING_RULES.bookingWindowDays} days. Please check back
                later.
              </p>
            </Card>
          )}
          {[...byDay].map(([day, daySlots]) => (
            <section key={day} aria-labelledby={`day-${day}`}>
              <h2 id={`day-${day}`} className="mb-2 text-sm font-semibold text-ink">
                {formatDay(day, student.timezone)}
              </h2>
              <ul className="flex flex-wrap gap-2">
                {daySlots.map((slot) => {
                  const ms = slot.startsAt.getTime();
                  const isSelected = ms === selected?.startsAt.getTime();
                  return (
                    <li key={ms}>
                      <Link
                        href={hrefFor(ms)}
                        scroll={false}
                        aria-current={isSelected ? "true" : undefined}
                        className={`inline-block rounded-lg border px-3 py-1.5 text-sm tabular-nums transition-colors ${
                          isSelected
                            ? "border-brand-600 bg-brand-600 text-white"
                            : "border-line bg-surface text-ink hover:border-brand-500 hover:text-brand-700"
                        }`}
                      >
                        {formatTime(slot.startsAt, student.timezone)}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <Card>
            {selected ? (
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-ink-muted">Your lesson</p>
                  <p className="mt-1 font-semibold text-ink">{formatLongDay(selected.startsAt, student.timezone)}</p>
                  <p className="text-ink">
                    {formatTimeRange(selected.startsAt, selected.endsAt, student.timezone)}
                  </p>
                  <p className="mt-1 text-sm text-ink-muted">with {teacher.name}</p>
                </div>
                {balance > 0 ? (
                  <>
                    <p className="rounded-lg bg-canvas px-3 py-2 text-sm text-ink-muted">
                      Uses <strong className="text-ink">1 class token</strong>. You&apos;ll have{" "}
                      {tokenLabel(balance - 1)} left.
                    </p>
                    <BookLessonForm
                      key={selected.startsAt.getTime()}
                      teacherId={teacher.id}
                      startsAt={selected.startsAt.getTime()}
                    />
                    <p className="text-xs text-ink-faint">
                      Cancel online up to {BOOKING_RULES.studentCancelNoticeHours} hours before and your token
                      comes back.
                    </p>
                  </>
                ) : (
                  <NoTokens />
                )}
              </div>
            ) : (
              <div className="space-y-4">
              {balance === 0 && <NoTokens />}
              <p className="text-sm text-ink-muted">
                {one(params.slot)
                  ? "That time is no longer available. Please pick another one."
                  : `Pick a time to book your lesson. You have ${tokenLabel(balance)}.`}
              </p>
              </div>
            )}
          </Card>
        </aside>
      </div>
    </>
  );
}

function NoTokens() {
  return (
    <div className="space-y-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
      <p>You need a class token to book. One token is one class.</p>
      <ButtonLink href="/shop" className="w-full">
        Get class tokens
      </ButtonLink>
    </div>
  );
}

function BookSkeleton() {
  return (
    <div className="space-y-6" aria-busy>
      <Skeleton className="h-10 w-56" />
      <Skeleton className="h-16" />
      <Skeleton className="h-16" />
      <Skeleton className="h-16" />
    </div>
  );
}
