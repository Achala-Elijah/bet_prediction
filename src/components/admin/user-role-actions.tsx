"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ShieldCheck, ShieldOff } from "lucide-react";
import { toast } from "sonner";
import { setUserRoleAction } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";

type Props = {
  id: string;
  role: "ADMIN" | "USER";
  isSelf: boolean;
};

export function UserRoleActions({ id, role, isSelf }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const nextRole = role === "ADMIN" ? "USER" : "ADMIN";

  if (isSelf) {
    return <span className="text-xs font-semibold text-muted-2">This is you</span>;
  }

  function change() {
    startTransition(async () => {
      const response = await setUserRoleAction(id, nextRole);
      if (response.ok) {
        toast.success(response.message ?? "Role updated");
        router.refresh();
      } else {
        toast.error(response.error ?? "Could not update role.");
      }
    });
  }

  return (
    <Button
      size="sm"
      variant={role === "ADMIN" ? "outline" : "subtle"}
      className="h-10 shrink-0 sm:h-9"
      onClick={change}
      disabled={isPending}
    >
      {isPending ? (
        <Loader2 className="size-3.5 animate-spin" />
      ) : role === "ADMIN" ? (
        <ShieldOff className="size-3.5" />
      ) : (
        <ShieldCheck className="size-3.5" />
      )}
      {role === "ADMIN" ? "Remove admin" : "Make admin"}
    </Button>
  );
}