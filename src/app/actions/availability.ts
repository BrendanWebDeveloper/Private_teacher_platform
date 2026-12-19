"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { availabilityRules } from "@/db/schema";
import { requireRole } from "@/lib/dal";
import { listAvailabilityRules } from "@/lib/queries";
import { rulesOverlap } from "@/lib/scheduling";
import { AvailabilityRuleSchema, echo, type FormState } from "@/lib/validation";

export async function addAvailabilityRule(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const teacher = await requireRole("teacher");
  const values = echo(formData, ["weekday", "startTime", "endTime"]);
  const parsed = AvailabilityRuleSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors, values };
  }

  const existing = await listAvailabilityRules(teacher.id);
  if (existing.some((rule) => rulesOverlap(rule, parsed.data))) {
    return { message: "This overlaps a time you have already added for that day.", values };
  }

  await db.insert(availabilityRules).values({ ...parsed.data, teacherId: teacher.id });
  revalidatePath("/teacher/availability");
  return { ok: true, message: "Availability added.", values: { weekday: values.weekday } };
}

export async function deleteAvailabilityRule(formData: FormData): Promise<void> {
  const teacher = await requireRole("teacher");
  const id = String(formData.get("id") ?? "");
  await db
    .delete(availabilityRules)
    .where(and(eq(availabilityRules.id, id), eq(availabilityRules.teacherId, teacher.id)));
  revalidatePath("/teacher/availability");
}
