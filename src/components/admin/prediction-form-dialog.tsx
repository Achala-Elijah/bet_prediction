"use client";

import { useActionState, useEffect, useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import {
  createPredictionAction,
  updatePredictionAction,
} from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/submit-button";

export type PredictionFormValues = {
  id: string;
  league: string;
  homeTeam: string;
  awayTeam: string;
  matchTime: string;
  odds: string;
  predictionContent: string;
  tier: "FREE" | "VIP" | "VVIP";
  result: "PENDING" | "WON" | "LOST";
  cardPrice: number;
};

export function PredictionFormDialog({ initial }: { initial?: PredictionFormValues }) {
  const [open, setOpen] = useState(false);
  const [state, formAction] = useActionState(
    initial ? updatePredictionAction : createPredictionAction,
    undefined,
  );
  const isEdit = Boolean(initial);

  useEffect(() => {
    if (!state) return;
    if (state.ok) {
      toast.success(state.message ?? "Saved");
      setOpen(false);
    } else if (state.error) {
      toast.error(state.error);
    }
  }, [state]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {isEdit ? (
          <Button variant="subtle" size="sm" className="h-10 lg:h-9">
            <Pencil className="size-3.5" /> Edit
          </Button>
        ) : (
          <Button>
            <Plus className="size-4" /> New prediction
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit prediction" : "Publish a prediction"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update the details or mark the final result."
              : "Locked tiers hide this content until the customer upgrades."}
          </DialogDescription>
        </DialogHeader>

        <form action={formAction} className="flex flex-col gap-4">
          {isEdit && <input type="hidden" name="id" value={initial!.id} />}

          <div className="grid gap-4 sm:grid-cols-[1.6fr_1fr]">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="league">League</Label>
              <Input
                id="league"
                name="league"
                placeholder="UEFA Europa League"
                defaultValue={initial?.league}
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="tier">Tier</Label>
              <Select id="tier" name="tier" defaultValue={initial?.tier ?? "FREE"}>
                <option value="FREE">FREE</option>
                <option value="VIP">VIP</option>
                <option value="VVIP">VVIP</option>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="homeTeam">Home team</Label>
              <Input
                id="homeTeam"
                name="homeTeam"
                placeholder="Marseille"
                defaultValue={initial?.homeTeam}
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="awayTeam">Away team</Label>
              <Input
                id="awayTeam"
                name="awayTeam"
                placeholder="PFC Levski Sofia"
                defaultValue={initial?.awayTeam}
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="matchTime">Kick-off</Label>
              <Input
                id="matchTime"
                name="matchTime"
                type="datetime-local"
                defaultValue={initial?.matchTime}
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="odds">Odds</Label>
              <Input
                id="odds"
                name="odds"
                placeholder="1.75 or 20+"
                defaultValue={initial?.odds}
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="cardPrice">VIP card price (GHS)</Label>
              <Input
                id="cardPrice"
                name="cardPrice"
                type="number"
                step="0.01"
                min="0"
                placeholder="30 or 40"
                defaultValue={initial?.cardPrice ?? 30}
              />
              <p className="text-[11px] leading-snug text-muted-2">
                Used only when Tier is VIP. Nigeria is converted with the rate in Settings.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="predictionContent">Prediction</Label>
            <Textarea
              id="predictionContent"
              name="predictionContent"
              placeholder="Home Over 1.5 Goals"
              defaultValue={initial?.predictionContent}
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="result">Result</Label>
            <Select id="result" name="result" defaultValue={initial?.result ?? "PENDING"}>
              <option value="PENDING">Pending</option>
              <option value="WON">Won</option>
              <option value="LOST">Lost</option>
            </Select>
          </div>

          <div className="mt-2 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <SubmitButton pendingLabel="Saving…">
              {isEdit ? "Save changes" : "Publish"}
            </SubmitButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}