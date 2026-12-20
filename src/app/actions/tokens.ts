"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { requireRole } from "@/lib/dal";
import { addTokenTransaction, getTokenBalance, isStudent } from "@/lib/tokens";
import { tokenLabel } from "@/lib/shop";
import { TokenAdjustmentSchema, type FormState } from "@/lib/validation";

/**
 * Teacher adds or removes class tokens by hand, e.g. for a student who paid
 * by bank transfer, or to correct a mistake.
 */
export async function adjustTokens(_state: FormState, formData: FormData): Promise<FormState> {
  const teacher = await requireRole("teacher");
  const parsed = TokenAdjustmentSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors };
  }
  const { studentId, amount, note } = parsed.data;
  if (!(await isStudent(studentId))) {
    return { message: "That student doesn't exist." };
  }

  const result = await db.transaction(
    async (tx) => {
      const balance = await getTokenBalance(studentId, tx);
      if (balance + amount < 0) return { ok: false as const, balance };
      await addTokenTransaction(tx, {
        studentId,
        amount,
        reason: "adjustment",
        createdBy: teacher.id,
        note,
      });
      return { ok: true as const, balance: balance + amount };
    },
    { behavior: "immediate" },
  );

  if (!result.ok) {
    return { message: `They only have ${tokenLabel(result.balance)}, so you can't remove that many.` };
  }
  revalidatePath("/teacher/students");
  return { ok: true, message: `Done. They now have ${tokenLabel(result.balance)}.` };
}
