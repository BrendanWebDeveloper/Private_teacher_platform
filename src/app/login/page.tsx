import type { Metadata } from "next";
import { LoginForm } from "@/components/auth-forms";
import { Card } from "@/components/ui";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-sm">
      <h1 className="mb-6 text-center text-2xl font-semibold tracking-tight">Welcome back</h1>
      <Card>
        <LoginForm />
      </Card>
    </div>
  );
}
