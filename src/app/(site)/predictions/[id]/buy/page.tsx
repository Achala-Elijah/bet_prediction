import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Banknote, CalendarDays, Lock, ShieldCheck, Sparkles } from "lucide-react";
import { OddsChip, TierBadge } from "@/components/badges";
import { CountryPaymentForm } from "@/components/payments/country-payment-form";
import { PaymentDialog } from "@/components/payments/payment-dialog";
import { Button } from "@/components/ui/button";
import { parseAccounts } from "@/lib/payment-accounts";
import {
  amountInCountry,
  getPendingCardPayment,
  PENDING_PAYMENT_MESSAGE,
  vipCardReference,
  vvipReference,
} from "@/lib/payments";
import { getPrediction } from "@/lib/predictions";
import { getViewer } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { formatDateTime, formatMoney } from "@/lib/utils";

export const metadata: Metadata = { title: "Buy VIP card" };

export default async function BuyCardPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await getViewer();
  if (!viewer.user) {
    redirect(`/login?next=${encodeURIComponent(`/predictions/${id}/buy`)}`);
  }

  const prediction = await getPrediction(id, { tier: viewer.tier, userId: viewer.user.id });
  if (!prediction) notFound();

  const detailHref = `/predictions/${prediction.id}`;
  if (prediction.tier !== "VIP" || prediction.cardPrice <= 0 || prediction.unlocked) {
    redirect(detailHref);
  }

  const [settings, pending] = await Promise.all([
    getSettings(),
    getPendingCardPayment(viewer.user.id, prediction.id),
  ]);

  const reference = vipCardReference(prediction.id);
  const amounts = {
    GHANA: prediction.cardPrice,
    NIGERIA: amountInCountry(prediction.cardPrice, "NIGERIA", settings.ngnRate),
  };
  const vvipAmounts = {
    GHANA: settings.vvipPrice,
    NIGERIA: amountInCountry(settings.vvipPrice, "NIGERIA", settings.ngnRate),
  };
  const accounts = {
    GHANA: parseAccounts(settings.ghanaAccounts),
    NIGERIA: parseAccounts(settings.nigeriaAccounts),
  };

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <Link
        href={`/vip`}
        className="-ml-1 inline-flex min-h-10 items-center gap-2 rounded-lg px-1 text-sm text-muted transition-colors hover:text-white"
      >
        <ArrowLeft className="size-4" /> Back to VIP tips
      </Link>

      <div className="mt-5 overflow-hidden rounded-3xl border border-amber-400/25 bg-gradient-to-br from-amber-400/10 via-panel to-panel">
        <div className="border-b border-line/70 p-5 sm:p-7">
          <div className="flex flex-wrap items-center gap-2">
            <TierBadge tier={prediction.tier} />
            <span className="text-[11px] font-bold tracking-[0.18em] text-amber-300/90 uppercase">
              {prediction.league}
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            {prediction.homeTeam}{" "}
            <span className="mx-1 text-base font-medium text-muted-2">vs</span>{" "}
            {prediction.awayTeam}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-4" /> {formatDateTime(prediction.matchTime)}
            </span>
            <OddsChip odds={prediction.odds} />
            <span className="inline-flex items-center gap-1.5 font-bold text-white">
              <Lock className="size-4 text-amber-300" />
              {formatMoney(prediction.cardPrice, "GHS")} per card
            </span>
          </div>
        </div>

        <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[1fr_1.1fr]">
          <section>
            <h2 className="text-lg font-extrabold text-white">Single-card purchase</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              You are buying this one prediction. Once an admin confirms your payment, the pick stays
              unlocked in your account permanently — including the final WON/LOST result.
            </p>
            <ul className="mt-5 flex flex-col gap-3 text-sm text-muted">
              <li className="flex items-start gap-2">
                <Sparkles className="mt-0.5 size-4 shrink-0 text-amber-300" />
                Ghana: {formatMoney(amounts.GHANA, "GHS")} · Nigeria:{" "}
                {formatMoney(amounts.NIGERIA, "NGN")}
              </li>
              <li className="flex items-start gap-2">
                <Banknote className="mt-0.5 size-4 shrink-0 text-amber-300" />
                Pay with the Ghana or Nigeria account shown next to your country.
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-brand" />
                Upload the payment screenshot and wait for approval.
              </li>
            </ul>
            <p className="mt-6 text-xs leading-relaxed text-muted-2">
              Want every game instead? VVIP membership unlocks all VIP and VVIP cards for{" "}
              {settings.vvipDurationDays} days.
            </p>
            <PaymentDialog
              kind="VVIP"
              label={`VVIP membership · ${settings.vvipDurationDays} days`}
              reference={vvipReference(viewer.user.id)}
              amounts={vvipAmounts}
              accounts={accounts}
              isAuthed
              loginNext="/upgrade"
              title="Unlock VVIP all-access"
              variant="outline"
              className="mt-4 w-full sm:w-auto"
            >
              <Sparkles className="size-4" /> Get VVIP all-access
            </PaymentDialog>
          </section>

          <section className="rounded-2xl border border-line bg-panel/70 p-4 sm:p-5">
            <h2 className="text-sm font-bold text-white">Pay and submit your receipt</h2>
            <div className="mt-4">
              {pending ? (
                <div className="rounded-xl border border-yellow-500/30 bg-yellow-500/5 p-5">
                  <p className="text-sm font-bold text-yellow-300">Payment awaiting approval</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {PENDING_PAYMENT_MESSAGE} Payment for{" "}
                    <span className="font-semibold text-white">
                      {prediction.homeTeam} vs {prediction.awayTeam}
                    </span>
                    .
                  </p>
                  <p className="mt-2 text-xs text-muted-2">
                    Reference{" "}
                    <span className="font-mono font-bold text-white">{reference}</span>
                  </p>
                  <Button asChild variant="outline" className="mt-4 w-full">
                    <Link href="/dashboard">View payment history</Link>
                  </Button>
                </div>
              ) : (
                <CountryPaymentForm
                  kind="CARD"
                  predictionId={prediction.id}
                  label={`${prediction.homeTeam} vs ${prediction.awayTeam}`}
                  reference={reference}
                  amounts={amounts}
                  accounts={accounts}
                />
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
