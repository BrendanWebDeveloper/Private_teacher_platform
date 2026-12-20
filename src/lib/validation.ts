import { z } from "zod";
import { toMinutes } from "./scheduling";

const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: "Please enter a valid email address." }));

export const RegisterSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { error: "Name must be at least 2 characters." })
    .max(80, { error: "Name must be at most 80 characters." }),
  email,
  password: z
    .string()
    .min(8, { error: "At least 8 characters." })
    .max(128, { error: "At most 128 characters." })
    .regex(/[a-zA-Z]/, { error: "At least one letter." })
    .regex(/[0-9]/, { error: "At least one number." }),
  timezone: z.string().trim().min(1).default("UTC"),
});

export const LoginSchema = z.object({
  email,
  password: z.string().min(1, { error: "Please enter your password." }),
});

const time = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, { error: "Use the HH:mm format." });

export const AvailabilityRuleSchema = z
  .object({
    weekday: z.coerce.number().int().min(1).max(7),
    startTime: time,
    endTime: time,
  })
  .refine((r) => toMinutes(r.endTime) > toMinutes(r.startTime), {
    error: "The end time must be after the start time.",
    path: ["endTime"],
  });

export const BookLessonSchema = z.object({
  teacherId: z.string().min(1),
  startsAt: z.coerce.number().int().positive(),
  note: z
    .string()
    .trim()
    .max(500, { error: "Keep the note under 500 characters." })
    .optional()
    .transform((v) => (v ? v : undefined)),
});

export type FieldErrors = Record<string, string[] | undefined>;

export type FormState =
  | {
      ok?: boolean;
      message?: string;
      errors?: FieldErrors;
      /** Submitted values to refill the form with (React resets forms after an action). */
      values?: Record<string, string>;
    }
  | undefined;

/** Echo back non-secret fields so the user doesn't have to retype them. */
export function echo(formData: FormData, keys: string[]): Record<string, string> {
  return Object.fromEntries(keys.map((k) => [k, String(formData.get(k) ?? "")]));
}

export const TokenAdjustmentSchema = z.object({
  studentId: z.string().min(1),
  amount: z.coerce
    .number({ error: "Enter a number." })
    .int({ error: "Use a whole number." })
    .min(-50, { error: "Between -50 and 50." })
    .max(50, { error: "Between -50 and 50." })
    .refine((n) => n !== 0, { error: "Enter a number other than 0." }),
  note: z
    .string()
    .trim()
    .max(200, { error: "Keep the note under 200 characters." })
    .optional()
    .transform((v) => (v ? v : undefined)),
});
