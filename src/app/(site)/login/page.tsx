import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { getViewer } from "@/lib/session";
import { safeNext } from "@/lib/utils";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const viewer = await getViewer();
  const destination = safeNext(next);

  if (viewer.user) redirect(destination);

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to access your unlocked picks and payment history."
    >
      <LoginForm next={destination} />
    </AuthShell>
  );
}