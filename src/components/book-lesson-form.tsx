"use client";

import { useActionState } from "react";
import { bookLesson } from "@/app/actions/bookings";
import { Button, FieldErrors, Notice } from "./ui";

export function BookLessonForm({ teacherId, startsAt }: { teacherId: string; startsAt: number }) {
  const [state, action, pending] = useActionState(bookLesson, undefined);
  return (
    <form action={action} className="space-y-4">
      {state?.message && <Notice tone="error">{state.message}</Notice>}
      <input type="hidden" name="teacherId" value={teacherId} />
      <input type="hidden" name="startsAt" value={startsAt} />
      <div className="space-y-1.5">
        <label htmlFor="note" className="block text-sm font-medium text-ink">
          Anything your teacher should know? <span className="font-normal text-ink-faint">(optional)</span>
        </label>
        <textarea
          id="note"
          name="note"
          rows={3}
          maxLength={500}
          defaultValue={state?.values?.note}
          placeholder="e.g. I'd like to practise for a job interview."
          className="block w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-brand-500 focus:outline-2 focus:outline-brand-500/20"
        />
        <FieldErrors id="note-error" errors={state?.errors?.note} />
      </div>
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Booking…" : "Confirm booking"}
      </Button>
    </form>
  );
}
