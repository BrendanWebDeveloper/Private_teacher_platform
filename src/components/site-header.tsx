import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/dal";
import { SITE } from "@/lib/site";
import { getTokenBalance } from "@/lib/tokens";
import { TokenBadge } from "./token-badge";
import { Button, ButtonLink } from "./ui";

export function SiteHeader() {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex min-h-16 max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight text-ink">
          <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-600 text-sm text-white">
            {SITE.monogram}
          </span>
          <span className="hidden sm:inline">{SITE.name}</span>
          <span className="sm:hidden">{SITE.shortName}</span>
        </Link>
        <Suspense fallback={<div className="h-9 w-40" />}>
          <UserNav />
        </Suspense>
      </div>
    </header>
  );
}

async function UserNav() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <nav className="flex items-center gap-1">
        <ButtonLink href="/shop" variant="ghost" className="px-2.5 sm:px-4">
          Prices
        </ButtonLink>
        <ButtonLink href="/login" variant="ghost" className="px-2.5 sm:px-4">
          Log in
        </ButtonLink>
        <ButtonLink href="/register">Sign up</ButtonLink>
      </nav>
    );
  }

  const balance = user.role === "student" ? await getTokenBalance(user.id) : null;

  return (
    <nav className="-mx-2.5 flex flex-wrap items-center gap-x-1 text-sm sm:mx-0">
      <ButtonLink href="/dashboard" variant="ghost" className="px-2.5 sm:px-4">
        My lessons
      </ButtonLink>
      {user.role === "student" ? (
        <>
          <ButtonLink href="/book" variant="ghost" className="px-2.5 sm:px-4">
            Book
          </ButtonLink>
          <ButtonLink href="/shop" variant="ghost" className="px-2.5 sm:px-4">
            Shop
          </ButtonLink>
        </>
      ) : (
        <>
          <ButtonLink href="/teacher/availability" variant="ghost" className="px-2.5 sm:px-4">
            Availability
          </ButtonLink>
          <ButtonLink href="/teacher/students" variant="ghost" className="px-2.5 sm:px-4">
            Students
          </ButtonLink>
        </>
      )}
      <span className="mx-1 hidden text-ink-faint sm:inline" aria-hidden>
        |
      </span>
      {balance !== null ? (
        <TokenBadge balance={balance} />
      ) : (
        <ButtonLink href="/profile" variant="ghost" className="px-2.5 sm:px-4">
          Profile
        </ButtonLink>
      )}
      <form action={logout}>
        <Button variant="ghost" type="submit" className="px-2.5 sm:px-4">
          Log out
        </Button>
      </form>
    </nav>
  );
}
