import type { Metadata } from "next";
import { Suspense } from "react";
import { TokenAdjustForm } from "@/components/token-adjust-form";
import { Card, PageHeader, Skeleton } from "@/components/ui";
import { requireRole } from "@/lib/dal";
import { formatDay } from "@/lib/format";
import { listStudentsWithBalances } from "@/lib/tokens";

export const metadata: Metadata = { title: "Students" };

export default function StudentsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-80" />}>
      <Students />
    </Suspense>
  );
}

async function Students() {
  const teacher = await requireRole("teacher");
  const students = await listStudentsWithBalances();

  return (
    <>
      <PageHeader
        title="Students"
        description="Everyone with an account, and how many class tokens they have left."
      />
      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        {students.length === 0 ? (
          <Card>No students have signed up yet.</Card>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-line bg-surface">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-ink-muted">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">Student</th>
                  <th scope="col" className="px-5 py-3 font-medium">Joined</th>
                  <th scope="col" className="px-5 py-3 text-right font-medium">Tokens</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {students.map((s) => (
                  <tr key={s.id}>
                    <td className="px-5 py-3">
                      <span className="font-medium text-ink">{s.name}</span>
                      <span className="block text-ink-faint">{s.email}</span>
                    </td>
                    <td className="px-5 py-3 text-ink-muted">{formatDay(s.createdAt, teacher.timezone)}</td>
                    <td className="px-5 py-3 text-right">
                      <span
                        className={`inline-block min-w-8 rounded-full px-2 py-0.5 text-center font-semibold tabular-nums ${
                          s.balance === 0 ? "bg-amber-50 text-amber-800" : "bg-brand-50 text-brand-700"
                        }`}
                      >
                        {s.balance}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {students.length > 0 && (
          <aside className="lg:self-start">
            <Card>
              <h2 className="mb-1 font-semibold">Add or remove tokens</h2>
              <p className="mb-4 text-sm text-ink-muted">
                For students who pay you directly, or to fix a mistake.
              </p>
              <TokenAdjustForm students={students} />
            </Card>
          </aside>
        )}
      </div>
    </>
  );
}
