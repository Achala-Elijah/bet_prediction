"use client";

import { useActionState } from "react";
import Link from "next/link";
import { AlertCircle, LockKeyhole, Mail, User } from "lucide-react";
import { registerAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/submit-button";

export function RegisterForm({ next }: { next: string }) {
  const [state, formAction] = useActionState(registerAction, undefined);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next} />

      {state?.error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-sm text-red-300">
          <AlertCircle className="size-4 shrink-0" />
          {state.error}
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="name">Full name</Label>
        <div className="relative">
          <User className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-2" />
          <Input id="name" name="name" autoComplete="name" placeholder="Kofi Mensah" className="pl-10" required />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="email">Email address</Label>
        <div className="relative">
          <Mail className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-2" />
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className="pl-10"
            required
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <LockKeyhole className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-2" />
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder="Min. 8 characters"
              className="pl-10"
              minLength={8}
              required
            />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="confirmPassword">Confirm password</Label>
          <div className="relative">
            <LockKeyhole className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-2" />
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Repeat password"
              className="pl-10"
              minLength={8}
              required
            />
          </div>
        </div>
      </div>

      <SubmitButton pendingLabel="Creating account…" className="mt-2 w-full" size="lg">
        Create account
      </SubmitButton>

      <p className="text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href={`/login?next=${encodeURIComponent(next)}`} className="font-semibold text-brand hover:underline">
          Log in
        </Link>
      </p>
      <Button asChild variant="ghost" size="sm">
        <Link href="/">← Back to tips</Link>
      </Button>
    </form>
  );
}