"use client";

import { useFormStatus } from "react-dom";
import { cancelLesson } from "@/app/actions/bookings";
import { Button } from "./ui";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="danger" disabled={pending}>
      {pending ? "Cancelling…" : "Cancel"}
    </Button>
  );
}

export function CancelLessonButton({ id, when }: { id: string; when: string }) {
  return (
    <form
      action={cancelLesson}
      onSubmit={(e) => {
        if (!confirm(`Cancel the lesson on ${when}?`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <Submit />
    </form>
  );
}
