/**
 * Creates (or updates) the teacher account from TEACHER_* environment variables,
 * and gives a brand-new teacher a sensible default weekly schedule.
 *
 *   npm run db:seed
 */
import { createClient } from "@libsql/client";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/libsql";
import { availabilityRules, users } from "../src/db/schema";

const db = drizzle(
  createClient({
    url: process.env.DATABASE_URL ?? "file:local.db",
    authToken: process.env.DATABASE_AUTH_TOKEN || undefined,
  }),
);

const name = process.env.TEACHER_NAME ?? "Teacher";
const email = (process.env.TEACHER_EMAIL ?? "teacher@example.com").toLowerCase();
const password = process.env.TEACHER_PASSWORD;
const timezone = process.env.TEACHER_TIMEZONE ?? "UTC";

if (!password || password.length < 8) {
  console.error("Set TEACHER_PASSWORD (at least 8 characters) in .env first.");
  process.exit(1);
}

const passwordHash = await bcrypt.hash(password, 12);
const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email));

if (existing) {
  await db
    .update(users)
    .set({ name, passwordHash, timezone, role: "teacher" })
    .where(eq(users.id, existing.id));
  console.log(`Updated teacher ${email}.`);
} else {
  const [teacher] = await db
    .insert(users)
    .values({ name, email, passwordHash, timezone, role: "teacher" })
    .returning({ id: users.id });

  // Monday to Friday, 09:00–13:00 and 16:00–20:00.
  const defaults = [1, 2, 3, 4, 5].flatMap((weekday) => [
    { teacherId: teacher.id, weekday, startTime: "09:00", endTime: "13:00" },
    { teacherId: teacher.id, weekday, startTime: "16:00", endTime: "20:00" },
  ]);
  await db.insert(availabilityRules).values(defaults);
  console.log(`Created teacher ${email} with a default weekday schedule.`);
}
