import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LessonList } from "@/components/lesson-list";
import { ButtonLink, Notice, PageHeader, Skeleton } from "@/components/ui";
import { requireUser } from "@/lib/dal";
import { zoneLabel } from "@/lib/format";
import { listLessons } from "@/lib/queries";
import { tokenLabel } from "@/lib/shop";
import { getTokenBalance } from "@/lib/tokens";
import { TokenIcon } from "@/components/token-badge";

export const metadata: Metadata = { title: "My lessons" };

export default function DashboardPage(props: PageProps<"/dashboard">) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <Dashboard searchParams={props.searchParams} />
    </Suspense>
  );
}

const FLASH: Record<string, { tone: "success" | "error"; text: string }> = {
  booked: { tone: "success", text: "Your lesson is booked. See you there!" },
  cancelled: { tone: "success", text: "The lesson was cancelled. If it used a class token, the token is back in your account." },
  "not-found": { tone: "error", text: "That lesson couldn't be found or was already cancelled." },
  "too-late": { tone: "error", text: "It's too late to cancel this lesson online. Please contact your teacher." },
};

async function Dashboard({ searchParams }: { searchParams: PageProps<"/dashboard">["searchParams"] }) {
  const user = await requireUser();
  const params = await searchParams;
  const now = new Date();
  const [upcoming, past, balance] = await Promise.all([
    listLessons(user.id, user.role, "upcoming", now),
    listLessons(user.id, user.role, "past", now),
    user.role === "student" ? getTokenBalance(user.id) : Promise.resolve(null),
  ]);

  const flashKey = params.booked ? "booked" : params.cancelled ? "cancelled" : String(params.error ?? "");
  const flash = FLASH[flashKey];
  const isTeacher = user.role === "teacher";

  return (
    <div className="space-y-10">
      <PageHeader
        title={`Hi, ${user.name.split(" ")[0]}`}
        description={<>Times are shown in your time zone: {zoneLabel(user.timezone)}.</>}
        action={
          isTeacher ? (
            <ButtonLink href="/teacher/availability" variant="secondary">
              Edit availability
            </ButtonLink>
          ) : (
            <ButtonLink href="/book">Book a lesson</ButtonLink>
          )
        }
      />

      {flash && <Notice tone={flash.tone}>{flash.text}</Notice>}

      {balance !== null && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-surface px-5 py-4">
          <p className="flex items-center gap-3 text-ink">
            <TokenIcon className="size-6 text-brand-600" />
            <span>
              You have <strong className="tabular-nums">{tokenLabel(balance)}</strong> left.
            </span>
          </p>
          <ButtonLink href="/shop" variant={balance === 0 ? "primary" : "secondary"}>
            {balance === 0 ? "Get class tokens" : "Buy more"}
          </ButtonLink>
        </div>
      )}

      <section aria-labelledby="upcoming" className="space-y-3">
        <h2 id="upcoming" className="text-lg font-semibold">
          Upcoming lessons
        </h2>
        <LessonList
          lessons={upcoming}
          viewer={user}
          now={now}
          empty={
            isTeacher ? (
              "No lessons booked yet. Make sure your availability is set so students can book."
            ) : (
              <>
                No lessons booked yet.{" "}
                <Link href="/book" className="font-medium text-brand-700 hover:underline">
                  Find a time
                </Link>
                .
              </>
            )
          }
        />
      </section>

      {past.length > 0 && (
        <section aria-labelledby="past" className="space-y-3">
          <h2 id="past" className="text-lg font-semibold">
            Past lessons
          </h2>
          <LessonList lessons={past} viewer={user} now={now} empty={null} />
        </section>
      )}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy>
      <Skeleton className="h-10 w-56" />
      <Skeleton className="h-20" />
      <Skeleton className="h-20" />
    </div>
  );
}
