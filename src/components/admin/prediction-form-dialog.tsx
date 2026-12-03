"use client";

import { useActionState, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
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

export type PredictionPickValues = {
  league: string;
  homeTeam: string;
  awayTeam: string;
  matchTime: string;
  odds: string;
  predictionContent: string;
  result: "PENDING" | "WON" | "LOST";
};

export type PredictionFormValues = {
  id: string;
  title: string;
  tier: "FREE" | "VIP" | "VVIP";
  cardPrice: number;
  cardPriceNgn: number;
  picks: PredictionPickValues[];
};

const emptyPick = (): PredictionPickValues => ({
  league: "",
  homeTeam: "",
  awayTeam: "",
  matchTime: "",
  odds: "",
  predictionContent: "",
  result: "PENDING",
});

export function PredictionFormDialog({ initial }: { initial?: PredictionFormValues }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [tier, setTier] = useState<PredictionFormValues["tier"]>(initial?.tier ?? "FREE");
  const [cardPrice, setCardPrice] = useState(String(initial?.cardPrice ?? 30));
  const [cardPriceNgn, setCardPriceNgn] = useState(
    initial?.cardPriceNgn ? String(initial.cardPriceNgn) : "",
  );
  const [picks, setPicks] = useState<PredictionPickValues[]>(
    initial && initial.picks.length > 0 ? initial.picks : [emptyPick()],
  );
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

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (next && !isEdit) {
      setTitle("");
      setTier("FREE");
      setCardPrice("30");
      setCardPriceNgn("");
      setPicks([emptyPick()]);
    }
  }

  function updatePick(index: number, patch: Partial<PredictionPickValues>) {
    setPicks((current) =>
      current.map((pick, position) => (position === index ? { ...pick, ...patch } : pick)),
    );
  }

  function addPick() {
    setPicks((current) => [...current, emptyPick()]);
  }

  function removePick(index: number) {
    setPicks((current) => current.filter((_, position) => position !== index));
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {isEdit ? (
          <Button variant="subtle" size="sm" className="h-10 lg:h-9">
            <Pencil className="size-3.5" /> Edit
          </Button>
        ) : (
          <Button>
            <Plus className="size-4" /> New card
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit card" : "Publish a card"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update the card, its predictions or mark each pick's final result."
              : "A card can hold several predictions. Locked tiers hide the tips until the customer pays."}
          </DialogDescription>
        </DialogHeader>

        <form action={formAction} className="flex flex-col gap-4">
          {isEdit && <input type="hidden" name="id" value={initial!.id} />}
          <input type="hidden" name="picks" value={JSON.stringify(picks)} />

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="title">Card name (optional)</Label>
            <Input
              id="title"
              name="title"
              placeholder="Saturday Banker — leave blank to show the first fixture"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1.4fr]">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="tier">Tier</Label>
              <Select
                id="tier"
                name="tier"
                value={tier}
                onChange={(event) =>
                  setTier(event.target.value as PredictionFormValues["tier"])
                }
              >
                <option value="FREE">FREE</option>
                <option value="VIP">VIP</option>
                <option value="VVIP">VVIP</option>
              </Select>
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
                value={cardPrice}
                onChange={(event) => setCardPrice(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="cardPriceNgn">VIP card price (NGN)</Label>
              <Input
                id="cardPriceNgn"
                name="cardPriceNgn"
                type="number"
                step="1"
                min="0"
                placeholder="5000 or 8000"
                value={cardPriceNgn}
                onChange={(event) => setCardPriceNgn(event.target.value)}
              />
            </div>
            <p className="self-end pb-2 text-[11px] leading-snug text-muted-2">
              Prices apply only to VIP cards. Nigerian buyers pay the Naira price you set here.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-white">Predictions on this card</p>
              <span className="text-[11px] text-muted-2">
                {picks.length} {picks.length === 1 ? "pick" : "picks"}
              </span>
            </div>

            {picks.map((pick, index) => (
              <div
                key={index}
                className="flex flex-col gap-3 rounded-2xl border border-line/80 bg-ink-2/50 p-4"
              >
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold tracking-wider text-brand uppercase">
                    Pick {index + 1}
                  </p>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-8 text-red-400 hover:bg-red-500/10"
                    aria-label={`Remove pick ${index + 1}`}
                    disabled={picks.length === 1}
                    onClick={() => removePick(index)}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>

                <div className="grid gap-3 sm:grid-cols-[1.6fr_1fr]">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor={`league-${index}`}>League</Label>
                    <Input
                      id={`league-${index}`}
                      value={pick.league}
                      placeholder="UEFA Europa League"
                      required
                      onChange={(event) => updatePick(index, { league: event.target.value })}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor={`odds-${index}`}>Odds</Label>
                    <Input
                      id={`odds-${index}`}
                      value={pick.odds}
                      placeholder="1.75 or 20+"
                      required
                      onChange={(event) => updatePick(index, { odds: event.target.value })}
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor={`home-${index}`}>Home team</Label>
                    <Input
                      id={`home-${index}`}
                      value={pick.homeTeam}
                      placeholder="Marseille"
                      required
                      onChange={(event) => updatePick(index, { homeTeam: event.target.value })}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor={`away-${index}`}>Away team</Label>
                    <Input
                      id={`away-${index}`}
                      value={pick.awayTeam}
                      placeholder="PFC Levski Sofia"
                      required
                      onChange={(event) => updatePick(index, { awayTeam: event.target.value })}
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor={`kickoff-${index}`}>Kick-off</Label>
                    <Input
                      id={`kickoff-${index}`}
                      type="datetime-local"
                      value={pick.matchTime}
                      required
                      onChange={(event) => updatePick(index, { matchTime: event.target.value })}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor={`result-${index}`}>Pick result</Label>
                    <Select
                      id={`result-${index}`}
                      value={pick.result}
                      onChange={(event) =>
                        updatePick(index, {
                          result: event.target.value as PredictionPickValues["result"],
                        })
                      }
                    >
                      <option value="PENDING">Pending</option>
                      <option value="WON">Won</option>
                      <option value="LOST">Lost</option>
                    </Select>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor={`content-${index}`}>Prediction</Label>
                  <Textarea
                    id={`content-${index}`}
                    value={pick.predictionContent}
                    placeholder="Home Over 1.5 Goals"
                    required
                    onChange={(event) =>
                      updatePick(index, { predictionContent: event.target.value })
                    }
                  />
                </div>
              </div>
            ))}

            <Button type="button" variant="outline" onClick={addPick}>
              <Plus className="size-4" /> Add another prediction
            </Button>
            <p className="text-[11px] leading-snug text-muted-2">
              The card moves to History automatically once every pick has a Won or Lost result. A
              card only counts as Won when all of its picks win.
            </p>
          </div>

          <div className="mt-2 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <SubmitButton pendingLabel="Saving…">
              {isEdit ? "Save changes" : "Publish card"}
            </SubmitButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
