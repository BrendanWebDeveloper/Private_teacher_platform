import Link from "next/link";

export function TokenIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden className={className}>
      <circle cx="10" cy="10" r="8.25" fill="currentColor" opacity=".15" />
      <circle cx="10" cy="10" r="8.25" stroke="currentColor" strokeWidth="1.5" />
      <path d="M7 7.5h6M10 7.5v6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** Compact balance shown in the header; links to the profile. */
export function TokenBadge({ balance }: { balance: number }) {
  const empty = balance === 0;
  return (
    <Link
      href="/profile"
      title={`${balance} class token${balance === 1 ? "" : "s"} left`}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium tabular-nums transition-colors ${
        empty
          ? "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
          : "border-brand-200 bg-brand-50 text-brand-700 hover:bg-brand-100"
      }`}
    >
      <TokenIcon />
      {balance}
      <span className="sr-only"> class tokens left</span>
    </Link>
  );
}
