"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { approvePaymentAction, rejectPaymentAction } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/input";

type Props = {
  id: string;
  summary: string;
};

export function PaymentReview({ id, summary }: Props) {
  const [isPending, startTransition] = useTransition();
  const [approveOpen, setApproveOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [reason, setReason] = useState("");

  function approve() {
    startTransition(async () => {
      const response = await approvePaymentAction(id);
      if (response.ok) {
        toast.success("Payment approved and access granted");
        setApproveOpen(false);
      } else {
        toast.error(response.error ?? "Could not approve payment.");
      }
    });
  }

  function reject() {
    startTransition(async () => {
      const response = await rejectPaymentAction(id, reason);
      if (response.ok) {
        toast.success("Payment rejected");
        setRejectOpen(false);
        setReason("");
      } else {
        toast.error(response.error ?? "Could not reject payment.");
      }
    });
  }

  return (
    <div className="flex items-center gap-2">
      <Button size="sm" className="h-10 sm:h-9" onClick={() => setApproveOpen(true)} disabled={isPending}>
        <CheckCircle2 className="size-3.5" /> Approve
      </Button>
      <Button
        size="sm"
        variant="outline"
        className="h-10 border-red-500/40 text-red-300 hover:border-red-500/70 hover:bg-red-500/10 sm:h-9"
        onClick={() => setRejectOpen(true)}
        disabled={isPending}
      >
        <XCircle className="size-3.5" /> Reject
      </Button>

      <Dialog open={approveOpen} onOpenChange={setApproveOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Approve payment?</DialogTitle>
            <DialogDescription>
              {summary}. The customer&apos;s access is granted immediately after this approval.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setApproveOpen(false)} disabled={isPending}>
              Cancel
            </Button>
            <Button onClick={approve} disabled={isPending}>
              {isPending ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}
              Approve &amp; activate
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reject payment</DialogTitle>
            <DialogDescription>
              The customer sees this reason on their dashboard. Be specific so they can fix the
              receipt.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`reason-${id}`}>Reason</Label>
            <Textarea
              id={`reason-${id}`}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Receipt is unreadable / amount does not match the plan price…"
            />
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setRejectOpen(false)} disabled={isPending}>
              Cancel
            </Button>
            <Button variant="danger" onClick={reject} disabled={isPending || reason.trim().length < 3}>
              {isPending ? <Loader2 className="size-4 animate-spin" /> : <XCircle className="size-4" />}
              Reject payment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}