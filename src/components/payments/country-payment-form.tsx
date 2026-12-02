"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  ImageUp,
  Lock,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { submitPaymentAction } from "@/app/actions/payments";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { NetworkLogo } from "@/components/payments/network-logo";
import { SubmitButton } from "@/components/submit-button";
import type { PaymentAccount } from "@/lib/payment-accounts";
import { cn, formatMoney } from "@/lib/utils";

type Country = "GHANA" | "NIGERIA";

const COUNTRY_COPY: Record<Country, { title: string; currency: string; note: string }> = {
  GHANA: { title: "Ghana · Cedis", currency: "GHS", note: "Mobile money" },
  NIGERIA: { title: "Nigeria · Naira", currency: "NGN", note: "Bank transfer" },
};

type Props = {
  kind: "CARD" | "VVIP";
  predictionId?: string;
  label: string;
  reference?: string;
  amounts: Record<Country, number>;
  accounts: Record<Country, PaymentAccount[]>;
};

export function CountryPaymentForm({
  kind,
  predictionId,
  label,
  reference,
  amounts,
  accounts,
}: Props) {
  const [state, formAction] = useActionState(submitPaymentAction, undefined);
  const [country, setCountry] = useState<Country>("GHANA");
  const [fileName, setFileName] = useState<string | null>(null);
  const activeAccounts = accounts[country];
  const activeCopy = COUNTRY_COPY[country];

  async function copyValue(value: string, message: string) {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(message);
    } catch {
      toast.error("Could not copy — select it manually.");
    }
  }

  if (state?.ok) {
    return (
      <div className="rounded-2xl border border-brand-line/60 bg-brand-soft/20 p-6">
        <div className="flex items-center gap-2 text-brand">
          <CheckCircle2 className="size-5" />
          <h3 className="text-sm font-bold">Receipt received</h3>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted">{state.message}</p>
        <p className="mt-2 text-xs text-muted-2">
          Payment for <span className="font-semibold text-white">{label}</span>
        </p>
        <Button asChild className="mt-5 w-full">
          <Link href="/dashboard">Go to my dashboard</Link>
        </Button>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <input type="hidden" name="kind" value={kind} />
      {predictionId && <input type="hidden" name="predictionId" value={predictionId} />}
      <input type="hidden" name="country" value={country} />

      <div>
        <Label>Where are you paying from?</Label>
        <div className="mt-2 grid grid-cols-2 gap-3">
          {(Object.keys(COUNTRY_COPY) as Country[]).map((option) => {
            const active = country === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setCountry(option)}
                aria-pressed={active}
                className={cn(
                  "rounded-xl border p-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand/60",
                  active ? "border-brand bg-brand-soft/40" : "border-line bg-ink-2 hover:border-line-2",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-extrabold text-white">{COUNTRY_COPY[option].title}</span>
                  {active && <CheckCircle2 className="size-4 shrink-0 text-brand" />}
                </div>
                <p className="mt-1 text-[11px] text-muted">{COUNTRY_COPY[option].note}</p>
                <p className="mt-1 text-xs font-bold text-brand">
                  {formatMoney(amounts[option], COUNTRY_COPY[option].currency)}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-xl border border-line bg-ink-2/70 px-4 py-3">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="text-muted">Amount to pay</span>
          <span className="text-lg font-extrabold text-white">
            {formatMoney(amounts[country], activeCopy.currency)}
          </span>
        </div>
        <p className="mt-1 text-[11px] text-muted-2">
          Send exactly this amount, then upload the screenshot below.
        </p>
      </div>

      {reference && (
        <div className="rounded-xl border border-brand-line/60 bg-brand-soft/20 px-4 py-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-bold tracking-wider text-muted-2 uppercase">
                Payment reference
              </p>
              <p className="mt-0.5 font-mono text-base font-extrabold tracking-wide break-all text-white">
                {reference}
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-9 shrink-0"
              onClick={() => copyValue(reference, "Reference copied")}
            >
              <Copy className="size-3.5" /> Copy
            </Button>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-muted-2">
            Put this code in the reference or note of your transfer so we can match the payment to{" "}
            <span className="font-semibold text-white">{label}</span>.
          </p>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <Label>Send the money to</Label>
        {activeAccounts.length === 0 ? (
          <p className="rounded-xl border border-line bg-ink-2/70 px-4 py-3 text-sm text-muted">
            No {activeCopy.title.split(" · ")[0]} account is listed yet. Contact support before paying.
          </p>
        ) : (
          <div className="flex flex-col gap-2.5">
            {activeAccounts.map((account) => (
              <div
                key={`${account.network}-${account.number}`}
                className="rounded-xl border border-line bg-ink-2/70 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <NetworkLogo network={account.network} />
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold tracking-wider text-muted-2 uppercase">
                        {account.network}
                      </p>
                      <p className="mt-0.5 font-mono text-lg font-extrabold break-all text-white">
                        {account.number}
                      </p>
                      <p className="mt-0.5 text-xs font-semibold text-muted">{account.name}</p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-9 shrink-0"
                    onClick={() => copyValue(account.number, "Number copied")}
                  >
                    <Copy className="size-3.5" /> Copy
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
        <p className="text-[11px] leading-relaxed text-muted-2">
          The account name must match {activeAccounts[0]?.name ?? "the account shown above"} when you
          pay. Keep your transaction receipt.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="receipt">Payment screenshot</Label>
        <label
          htmlFor="receipt"
          className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line-2 bg-ink-2 px-4 py-8 text-center transition-colors hover:border-brand/50"
        >
          <ImageUp className="size-6 text-muted" />
          <span className="text-sm font-semibold text-white">
            {fileName ?? "Upload screenshot after paying"}
          </span>
          <span className="text-xs text-muted-2">JPG, PNG or WebP · max 5 MB</span>
          <input
            id="receipt"
            name="receipt"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            required
            className="sr-only"
            onChange={(event) => setFileName(event.target.files?.[0]?.name ?? null)}
          />
        </label>
      </div>

      {state?.error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-sm text-red-300">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {state.error}
        </div>
      )}

      <SubmitButton variant="flame" size="lg" className="w-full" pendingLabel="Uploading receipt…">
        <Upload className="size-4" /> Submit for approval
      </SubmitButton>

      <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-muted-2">
        <Lock className="size-3" /> Manual verification · access granted after approval
      </p>
      <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-muted-2">
        <ShieldCheck className="size-3" /> Never share your PIN or OTP with anyone.
      </p>
    </form>
  );
}
