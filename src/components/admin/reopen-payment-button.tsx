"use client";

import { useTransition } from "react";
import { Loader2, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { reopenPaymentAction } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";

export function ReopenPaymentButton({ id }: { id: string }) {
  const [isPending, startTransition] = useTransition();

  function reopen() {
    startTransition(async () => {
      const response = await reopenPaymentAction(id);
      if (response.ok) {
        toast.success("Payment moved back to pending");
      } else {
        toast.error(response.error ?? "Could not reopen payment.");
      }
    });
  }

  return (
    <Button
      size="sm"
      variant="outline"
      className="h-10 sm:h-9"
      onClick={reopen}
      disabled={isPending}
    >
      {isPending ? <Loader2 className="size-3.5 animate-spin" /> : <RotateCcw className="size-3.5" />}
      Mark pending
    </Button>
  );
}