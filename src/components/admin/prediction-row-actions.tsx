"use client";

import { useState, useTransition } from "react";
import { Check, Loader2, RotateCcw, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import {
  deletePredictionAction,
  setPredictionResultAction,
} from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Props = {
  id: string;
  result: "PENDING" | "WON" | "LOST";
  matchLabel: string;
};

export function PredictionRowActions({ id, result, matchLabel }: Props) {
  const [isPending, startTransition] = useTransition();
  const [confirmOpen, setConfirmOpen] = useState(false);

  function mark(next: "PENDING" | "WON" | "LOST") {
    startTransition(async () => {
      const response = await setPredictionResultAction(id, next);
      if (response.ok) toast.success(`Marked as ${next.toLowerCase()}`);
      else toast.error(response.error ?? "Could not update result.");
    });
  }

  function remove() {
    startTransition(async () => {
      const response = await deletePredictionAction(id);
      if (response.ok) {
        toast.success("Prediction deleted");
        setConfirmOpen(false);
      } else {
        toast.error(response.error ?? "Could not delete prediction.");
      }
    });
  }

  return (
    <div className="flex items-center gap-1.5">
      {isPending && <Loader2 className="size-3.5 animate-spin text-muted" />}
      <Button
        type="button"
        size="icon"
        variant="subtle"
        className={`size-10 lg:size-8 ${
          result === "WON"
            ? "border-brand/50 bg-brand-soft/20 text-brand"
            : "text-muted hover:border-brand/40 hover:text-brand"
        }`}
        aria-label="Mark as won"
        disabled={isPending || result === "WON"}
        onClick={() => mark("WON")}
      >
        <Check className="size-3.5" />
      </Button>
      <Button
        type="button"
        size="icon"
        variant="subtle"
        className={`size-10 lg:size-8 ${
          result === "LOST"
            ? "border-red-500/50 bg-red-500/10 text-red-400"
            : "text-muted hover:border-red-500/40 hover:text-red-400"
        }`}
        aria-label="Mark as lost"
        disabled={isPending || result === "LOST"}
        onClick={() => mark("LOST")}
      >
        <X className="size-3.5" />
      </Button>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        className="size-10 text-muted-2 hover:text-white lg:size-8"
        aria-label="Reset to pending"
        disabled={isPending || result === "PENDING"}
        onClick={() => mark("PENDING")}
      >
        <RotateCcw className="size-3.5" />
      </Button>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        className="size-10 text-red-400 hover:bg-red-500/10 lg:size-8"
        aria-label="Delete prediction"
        disabled={isPending}
        onClick={() => setConfirmOpen(true)}
      >
        <Trash2 className="size-3.5" />
      </Button>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete this prediction?</DialogTitle>
            <DialogDescription>
              {matchLabel} will be removed permanently. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={remove} disabled={isPending}>
              {isPending ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}