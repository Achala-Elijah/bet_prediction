import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { getViewer } from "@/lib/session";
import { safeNext } from "@/lib/utils";

export const metadata: Metadata = { title: "Create account" };

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const viewer = await getViewer();
  const destination = safeNext(next, "/dashboard");

  if (viewer.user) redirect(destination);

  return (
    <AuthShell
      title="Create your account"
      subtitle="Free to join. Upgrade to VIP or VVIP whenever you are ready."
    >
      <RegisterForm next={destination} />
    </AuthShell>
  );
}