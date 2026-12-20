import type { Metadata } from "next";
import { Suspense } from "react";
import { TokenIcon } from "@/components/token-badge";
import { ButtonLink, Card, PageHeader, Skeleton } from "@/components/ui";
import { requireUser } from "@/lib/dal";
import { formatDay, formatTime, zoneLabel } from "@/lib/format";
import { listOrders } from "@/lib/orders";
import { formatPrice, tokenLabel } from "@/lib/shop";
import { getTokenBalance, listTokenHistory, type TokenHistoryEntry } from "@/lib/tokens";

export const metadata: Metadata = { title: "Profile" };

export default function ProfilePage() {
  return (
    <Suspense fallback={<Skeleton className="h-96" />}>
      <Profile />
    </Suspense>
  );
}

async function Profile() {
  const user = await requireUser();

  const details = (
    <Card>
      <h2 className="mb-4 font-semibold">Your details</h2>
      <dl className="grid gap-3 text-sm sm:grid-cols-[8rem_1fr]">
        <dt className="text-ink-muted">Name</dt>
        <dd className="text-ink">{user.name}</dd>
        <dt className="text-ink-muted">Email</dt>
        <dd className="text-ink">{user.email}</dd>
        <dt className="text-ink-muted">Time zone</dt>
        <dd className="text-ink">{zoneLabel(user.timezone)}</dd>
        <dt className="text-ink-muted">Account</dt>
        <dd className="text-ink capitalize">{user.role}</dd>
      </dl>
    </Card>
  );

  if (user.role === "teacher") {
    return (
      <>
        <PageHeader title="Profile" />
        {details}
      </>
    );
  }

  const [balance, history, orders] = await Promise.all([
    getTokenBalance(user.id),
    listTokenHistory(user.id),
    listOrders(user.id),
  ]);

  return (
    <div className="space-y-8">
      <PageHeader title="Profile" />

      <section
        aria-labelledby="tokens"
        className="flex flex-wrap items-center justify-between gap-6 rounded-2xl bg-brand-900 p-6 text-white sm:p-8"
      >
        <div className="flex items-center gap-4">
          <TokenIcon className="size-12 text-brand-200" />
          <div>
            <h2 id="tokens" className="text-sm text-brand-100">
              Class tokens left
            </h2>
            <p className="text-4xl font-semibold tabular-nums">{balance}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {balance > 0 && (
            <ButtonLink href="/book" variant="secondary">
              Book a class
            </ButtonLink>
          )}
          <ButtonLink href="/shop" className="bg-white !text-brand-900 hover:bg-brand-50">
            Buy tokens
          </ButtonLink>
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <section aria-labelledby="history" className="space-y-3">
          <h2 id="history" className="text-lg font-semibold">
            Token history
          </h2>
          {history.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-ink-muted">
              No activity yet. Tokens you buy and use will show up here.
            </p>
          ) : (
            <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
              {history.map((entry) => (
                <li key={entry.id} className="flex items-center justify-between gap-4 px-5 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink">{describe(entry, user.timezone)}</p>
                    <p className="text-xs text-ink-faint">
                      {formatDay(entry.createdAt, user.timezone)}, {formatTime(entry.createdAt, user.timezone)}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 font-semibold tabular-nums ${entry.amount > 0 ? "text-brand-700" : "text-ink-muted"}`}
                  >
                    {entry.amount > 0 ? `+${entry.amount}` : entry.amount}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-8">
          {details}
          <section aria-labelledby="purchases" className="space-y-3">
            <h2 id="purchases" className="text-lg font-semibold">
              Purchases
            </h2>
            {orders.length === 0 ? (
              <p className="text-sm text-ink-muted">No purchases yet.</p>
            ) : (
              <ul className="divide-y divide-line rounded-xl border border-line bg-surface text-sm">
                {orders.map((o) => (
                  <li key={o.id} className="flex justify-between gap-4 px-5 py-3">
                    <span>
                      {tokenLabel(o.tokens)}
                      <span className="block text-xs text-ink-faint">
                        {formatDay(o.paidAt ?? o.createdAt, user.timezone)}
                      </span>
                    </span>
                    <span className="tabular-nums">{formatPrice(o.amountCents, o.currency)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function describe(entry: TokenHistoryEntry, zone: string): string {
  const lesson = entry.lessonStartsAt
    ? `${formatDay(entry.lessonStartsAt, zone)}, ${formatTime(entry.lessonStartsAt, zone)}`
    : null;
  switch (entry.reason) {
    case "purchase":
      return `Bought ${tokenLabel(entry.amount)}`;
    case "booking":
      return lesson ? `Booked class: ${lesson}` : "Booked a class";
    case "refund":
      return lesson ? `Refund for cancelled class: ${lesson}` : "Refund for a cancelled class";
    case "adjustment":
      return entry.note ? `Added by your teacher: ${entry.note}` : entry.amount > 0 ? "Added by your teacher" : "Removed by your teacher";
  }
}
