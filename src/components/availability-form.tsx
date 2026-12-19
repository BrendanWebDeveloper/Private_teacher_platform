"use client";

import { useActionState } from "react";
import { addAvailabilityRule } from "@/app/actions/availability";
import { WEEKDAYS } from "@/lib/format";
import { Button, Field, Notice, Select } from "./ui";

export function AvailabilityForm() {
  const [state, action, pending] = useActionState(addAvailabilityRule, undefined);
  return (
    <form action={action} className="space-y-4">
      {state?.message && <Notice tone={state.ok ? "success" : "error"}>{state.message}</Notice>}
      <Select label="Day" name="weekday" key={state?.values?.weekday} defaultValue={state?.values?.weekday ?? "1"} errors={state?.errors?.weekday}>
        {WEEKDAYS.map((day, i) => (
          <option key={day} value={i + 1}>
            {day}
          </option>
        ))}
      </Select>
      <div className="grid grid-cols-2 gap-3">
        <Field label="From" name="startTime" type="time" step={1800} defaultValue={state?.values?.startTime ?? "09:00"} required errors={state?.errors?.startTime} />
        <Field label="To" name="endTime" type="time" step={1800} defaultValue={state?.values?.endTime ?? "13:00"} required errors={state?.errors?.endTime} />
      </div>
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Adding…" : "Add time"}
      </Button>
    </form>
  );
}
