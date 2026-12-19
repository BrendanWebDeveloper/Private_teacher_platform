import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth-forms";
import { Card } from "@/components/ui";

export const metadata: Metadata = { title: "Sign up" };

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-sm">
      <h1 className="mb-2 text-center text-2xl font-semibold tracking-tight">Create your account</h1>
      <p className="mb-6 text-center text-sm text-ink-muted">Book your first lesson in a minute.</p>
      <Card>
        <RegisterForm />
      </Card>
    </div>
  );
}
