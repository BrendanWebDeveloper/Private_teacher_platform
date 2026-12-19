import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/dal";
import { SITE } from "@/lib/site";
import { Button, ButtonLink } from "./ui";

export function SiteHeader() {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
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
      <nav className="flex items-center gap-2">
        <ButtonLink href="/login" variant="ghost">
          Log in
        </ButtonLink>
        <ButtonLink href="/register">Sign up</ButtonLink>
      </nav>
    );
  }

  return (
    <nav className="flex items-center gap-1 text-sm">
      <ButtonLink href="/dashboard" variant="ghost">
        My lessons
      </ButtonLink>
      {user.role === "student" ? (
        <ButtonLink href="/book" variant="ghost">
          Book
        </ButtonLink>
      ) : (
        <ButtonLink href="/teacher/availability" variant="ghost">
          Availability
        </ButtonLink>
      )}
      <span className="mx-2 hidden text-ink-faint sm:inline" aria-hidden>
        |
      </span>
      <span className="hidden text-ink-muted sm:inline">{user.name}</span>
      <form action={logout}>
        <Button variant="ghost" type="submit">
          Log out
        </Button>
      </form>
    </nav>
  );
}
