"use client";

import { useActionState } from "react";
import { adjustTokens } from "@/app/actions/tokens";
import { Button, Field, Notice, Select } from "./ui";

export function TokenAdjustForm({ students }: { students: { id: string; name: string; email: string }[] }) {
  const [state, action, pending] = useActionState(adjustTokens, undefined);
  return (
    <form action={action} className="space-y-4">
      {state?.message && <Notice tone={state.ok ? "success" : "error"}>{state.message}</Notice>}
      <Select label="Student" name="studentId" required errors={state?.errors?.studentId}>
        {students.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name} ({s.email})
          </option>
        ))}
      </Select>
      <Field
        label="Tokens"
        name="amount"
        type="number"
        min={-50}
        max={50}
        step={1}
        defaultValue={1}
        required
        hint="Use a negative number to remove tokens."
        errors={state?.errors?.amount}
      />
      <Field
        label="Note"
        name="note"
        placeholder="e.g. Paid by bank transfer"
        maxLength={200}
        hint="The student sees this in their token history."
        errors={state?.errors?.note}
      />
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Saving…" : "Update tokens"}
      </Button>
    </form>
  );
}
