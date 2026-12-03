"use client";

import { useTransition } from "react";
import { Check, Loader2, RotateCcw, X } from "lucide-react";
import { toast } from "sonner";
import { setPickResultAction } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";

type Result = "PENDING" | "WON" | "LOST";

export function PickResultActions({ pickId, result }: { pickId: string; result: Result }) {
  const [isPending, startTransition] = useTransition();

  function mark(next: Result) {
    startTransition(async () => {
      const response = await setPickResultAction(pickId, next);
      if (response.ok) toast.success(`Pick marked as ${next.toLowerCase()}`);
      else toast.error(response.error ?? "Could not update pick result.");
    });
  }

  return (
    <span className="inline-flex items-center gap-1">
      {isPending && <Loader2 className="size-3 animate-spin text-muted-2" />}
      <Button
        type="button"
        size="icon"
        variant="subtle"
        className={`size-7 ${
          result === "WON"
            ? "border-brand/50 bg-brand-soft/20 text-brand"
            : "text-muted hover:border-brand/40 hover:text-brand"
        }`}
        aria-label="Mark pick as won"
        disabled={isPending || result === "WON"}
        onClick={() => mark("WON")}
      >
        <Check className="size-3" />
      </Button>
      <Button
        type="button"
        size="icon"
        variant="subtle"
        className={`size-7 ${
          result === "LOST"
            ? "border-red-500/50 bg-red-500/10 text-red-400"
            : "text-muted hover:border-red-500/40 hover:text-red-400"
        }`}
        aria-label="Mark pick as lost"
        disabled={isPending || result === "LOST"}
        onClick={() => mark("LOST")}
      >
        <X className="size-3" />
      </Button>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        className="size-7 text-muted-2 hover:text-white"
        aria-label="Reset pick to pending"
        disabled={isPending || result === "PENDING"}
        onClick={() => mark("PENDING")}
      >
        <RotateCcw className="size-3" />
      </Button>
    </span>
  );
}
