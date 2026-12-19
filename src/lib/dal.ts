import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { readSession, type SessionUser } from "./session";

/**
 * Data Access Layer: the one place pages and actions ask "who is this?".
 * `cache` dedupes the lookup within a single request.
 */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  return readSession();
});

export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireRole(
  role: SessionUser["role"],
): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== role) redirect("/dashboard");
  return user;
}
