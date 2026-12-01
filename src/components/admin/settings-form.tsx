"use client";

import { useActionState, useEffect } from "react";
import { AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { updateSettingsAction } from "@/app/actions/admin";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/submit-button";

type Props = {
  settings: {
    vvipPrice: number;
    vvipDurationDays: number;
    ngnRate: number;
    ghanaAccounts: string;
    nigeriaAccounts: string;
  };
};

export function SettingsForm({ settings }: Props) {
  const [state, formAction] = useActionState(updateSettingsAction, undefined);

  useEffect(() => {
    if (state?.ok) toast.success(state.message ?? "Settings saved");
    else if (state?.error) toast.error(state.error);
  }, [state]);

  return (
    <form action={formAction} className="flex flex-col gap-5">
      {state?.error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-sm text-red-300">
          <AlertCircle className="size-4 shrink-0" />
          {state.error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="vvipPrice">VVIP price (GHS)</Label>
          <Input
            id="vvipPrice"
            name="vvipPrice"
            type="number"
            step="0.01"
            min="1"
            defaultValue={settings.vvipPrice}
            required
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="vvipDurationDays">VVIP duration (days)</Label>
          <Input
            id="vvipDurationDays"
            name="vvipDurationDays"
            type="number"
            step="1"
            min="1"
            defaultValue={settings.vvipDurationDays}
            required
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="ngnRate">Naira per cedi</Label>
          <Input
            id="ngnRate"
            name="ngnRate"
            type="number"
            step="0.01"
            min="0.01"
            defaultValue={settings.ngnRate}
            required
          />
        </div>
      </div>

      <p className="rounded-xl border border-line bg-ink-2/70 px-3 py-2.5 text-xs leading-relaxed text-muted-2">
        Nigerian amounts are converted automatically: cedi price × naira-per-cedi rate. A ₵30 card
        at rate {settings.ngnRate} shows as ₦{Math.round(30 * settings.ngnRate)}. VIP card prices are
        set on each prediction.
      </p>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="ghanaAccounts">Ghana payment accounts</Label>
        <Textarea
          id="ghanaAccounts"
          name="ghanaAccounts"
          className="min-h-28 font-mono text-xs leading-relaxed"
          defaultValue={settings.ghanaAccounts}
          required
        />
        <p className="text-xs text-muted-2">
          One account per line: <span className="font-mono">Network | Number | ACCOUNT NAME</span>.
          Names are shown in capital letters.
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="nigeriaAccounts">Nigeria payment accounts</Label>
        <Textarea
          id="nigeriaAccounts"
          name="nigeriaAccounts"
          className="min-h-28 font-mono text-xs leading-relaxed"
          defaultValue={settings.nigeriaAccounts}
          required
        />
        <p className="text-xs text-muted-2">
          Same format: <span className="font-mono">Opay | 8133096304 | JULIANA APOBA</span>.
        </p>
      </div>

      <div>
        <SubmitButton pendingLabel="Saving…" className="w-full sm:w-auto">
          Save settings
        </SubmitButton>
      </div>
    </form>
  );
}
