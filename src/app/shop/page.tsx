import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { buyPack } from "@/app/actions/shop";
import { TokenIcon } from "@/components/token-badge";
import { Button, ButtonLink, Notice, PageHeader, Skeleton } from "@/components/ui";
import { getCurrentUser } from "@/lib/dal";
import { paymentProvider } from "@/lib/payments";
import { formatPrice, packValue, TOKEN_PACKS, tokenLabel } from "@/lib/shop";
import { getTokenBalance } from "@/lib/tokens";

export const metadata: Metadata = { title: "Shop" };

export default function ShopPage(props: PageProps<"/shop">) {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Class tokens"
        description="One token = one 60-minute private class. Buy a pack, then book whenever it suits you."
      />
      <Suspense fallback={<Skeleton className="h-80" />}>
        <Shop searchParams={props.searchParams} />
      </Suspense>
      <ul className="grid gap-2 text-sm text-ink-muted sm:grid-cols-3">
        <li>✓ Tokens never expire.</li>
        <li>✓ Cancel in time and your token comes back.</li>
        <li>✓ Use them for any type of class.</li>
      </ul>
    </div>
  );
}

async function Shop({ searchParams }: { searchParams: PageProps<"/shop">["searchParams"] }) {
  const [user, params] = await Promise.all([getCurrentUser(), searchParams]);
  const balance = user?.role === "student" ? await getTokenBalance(user.id) : null;
  const provider = paymentProvider();
  const purchased = Number(params.purchased);

  return (
    <div className="space-y-6">
      {purchased > 0 && (
        <Notice tone="success">
          Thank you! {tokenLabel(purchased)} {purchased === 1 ? "was" : "were"} added to your account.{" "}
          <Link href="/book" className="font-medium underline">
            Book a class
          </Link>
        </Notice>
      )}
      {params.error && <Notice tone="error">Sorry, that purchase couldn&apos;t be completed. Please try again.</Notice>}

      {balance !== null && (
        <div className="flex items-center gap-3 rounded-xl border border-line bg-surface px-5 py-4">
          <TokenIcon className="size-6 text-brand-600" />
          <p className="text-ink">
            You have <span className="font-semibold tabular-nums">{tokenLabel(balance)}</span>.
          </p>
        </div>
      )}

      {provider === "demo" && user?.role === "student" && (
        <Notice tone="info">
          <strong>Test mode:</strong> checkout is simulated and no real payment is taken.
        </Notice>
      )}

      <ul className="grid gap-4 md:grid-cols-3">
        {TOKEN_PACKS.map((pack) => {
          const { perClassCents, savingPercent } = packValue(pack);
          return (
            <li
              key={pack.id}
              className={`relative flex flex-col rounded-2xl border bg-surface p-6 ${
                pack.highlight ? "border-brand-500 ring-1 ring-brand-500" : "border-line"
              }`}
            >
              {pack.highlight && (
                <span className="absolute -top-3 left-6 rounded-full bg-brand-600 px-3 py-0.5 text-xs font-medium text-white">
                  Most popular
                </span>
              )}
              <h2 className="font-semibold text-ink">{pack.name}</h2>
              <p className="mt-1 text-sm text-ink-muted">{pack.description}</p>
              <p className="mt-6 text-3xl font-semibold tracking-tight text-ink tabular-nums">
                {formatPrice(pack.priceCents)}
              </p>
              <p className="mt-1 text-sm text-ink-muted">
                {formatPrice(perClassCents)} per class
                {savingPercent > 0 && <span className="ml-2 font-medium text-brand-700">Save {savingPercent}%</span>}
              </p>
              <div className="mt-6 flex-1" />
              <BuyButton packId={pack.id} tokens={pack.tokens} highlight={pack.highlight} role={user?.role} enabled={!!provider} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function BuyButton({
  packId,
  tokens,
  highlight,
  role,
  enabled,
}: {
  packId: string;
  tokens: number;
  highlight?: boolean;
  role?: "student" | "teacher";
  enabled: boolean;
}) {
  const variant = highlight ? "primary" : "secondary";
  if (!role) {
    return (
      <ButtonLink href="/register" variant={variant} className="w-full">
        Sign up to buy
      </ButtonLink>
    );
  }
  if (role === "teacher") {
    return <p className="text-center text-sm text-ink-faint">Students buy tokens here.</p>;
  }
  if (!enabled) {
    return (
      <Button variant={variant} className="w-full" disabled>
        Coming soon
      </Button>
    );
  }
  return (
    <form action={buyPack}>
      <input type="hidden" name="packId" value={packId} />
      <Button type="submit" variant={variant} className="w-full">
        Buy {tokenLabel(tokens)}
      </Button>
    </form>
  );
}
