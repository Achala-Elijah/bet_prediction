import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PaymentDialog } from "@/components/payments/payment-dialog";
import { OddsChip, ResultBadge, TierBadge } from "@/components/badges";
import { parseAccounts } from "@/lib/payment-accounts";
import { amountInCountry, vipCardReference, vvipReference } from "@/lib/payments";
import { getPrediction } from "@/lib/predictions";
import { getViewer } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { formatDateTime, formatMoney } from "@/lib/utils";

export default async function PredictionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const viewer = await getViewer();
  const prediction = await getPrediction(id, {
    tier: viewer.tier,
    userId: viewer.user?.id ?? null,
  });
  if (!prediction) notFound();

  const settings = await getSettings();
  const isVipCard = prediction.tier === "VIP";
  const sellable = isVipCard && prediction.cardPrice > 0;
  const price = sellable ? prediction.cardPrice : settings.vvipPrice;
  const accounts = {
    GHANA: parseAccounts(settings.ghanaAccounts),
    NIGERIA: parseAccounts(settings.nigeriaAccounts),
  };
  const amounts = sellable
    ? {
        GHANA: prediction.cardPrice,
        NIGERIA: amountInCountry(prediction.cardPrice, "NIGERIA", settings.ngnRate),
      }
    : {
        GHANA: settings.vvipPrice,
        NIGERIA: amountInCountry(settings.vvipPrice, "NIGERIA", settings.ngnRate),
      };
  const reference = sellable
    ? vipCardReference(prediction.id)
    : viewer.user
      ? vvipReference(viewer.user.id)
      : undefined;
  const backHref =
    prediction.tier === "FREE" ? "/free-tips" : prediction.tier === "VIP" ? "/vip" : "/vvip";

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <Link
        href={backHref}
        className="-ml-1 inline-flex min-h-10 items-center gap-2 rounded-lg px-1 text-sm text-muted transition-colors hover:text-white"
      >
        <ArrowLeft className="size-4" /> Back to tips
      </Link>

      <article className="mt-5 overflow-hidden rounded-3xl border border-line bg-panel/70">
        <div className="border-b border-line/70 bg-gradient-to-r from-panel-2/80 to-panel/40 p-5 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <TierBadge tier={prediction.tier} />
            <span className="text-[11px] font-bold tracking-[0.18em] text-brand/80 uppercase">
              {prediction.league}
            </span>
          </div>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            {prediction.homeTeam}{" "}
            <span className="mx-1 text-base font-medium text-muted-2">vs</span>{" "}
            {prediction.awayTeam}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-4" /> {formatDateTime(prediction.matchTime)}
            </span>
            <OddsChip odds={prediction.odds} />
            <ResultBadge result={prediction.result} />
          </div>
        </div>

        <div className="p-5 sm:p-8">
          {prediction.unlocked ? (
            <div className="rounded-2xl border border-brand-line/60 bg-[#06150f]/70 p-6">
              <p className="text-[10px] font-bold tracking-[0.2em] text-brand/70 uppercase">
                Expert prediction
              </p>
              <p className="mt-3 text-xl leading-snug font-extrabold text-brand italic sm:text-2xl">
                {prediction.predictionContent}
              </p>
              <p className="mt-4 text-xs leading-relaxed text-muted">
                Stake responsibly. This pick reflects our analysts&apos; view and is not a
                guarantee of outcome.
              </p>
            </div>
          ) : (
            <div className="relative overflow-hidden rounded-2xl border border-line bg-ink-2/70 p-8 text-center">
              <span className="mx-auto grid size-16 place-items-center rounded-2xl border border-brand-line/80 bg-[#06150f] text-brand shadow-[0_0_40px_-10px_rgba(44,243,139,0.6)]">
                <Lock className="size-7" />
              </span>
              <h2 className="mt-5 text-lg font-extrabold text-white">
                This {prediction.tier} prediction is locked
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                {isVipCard
                  ? "This VIP card is sold on its own. Buy this one pick to reveal it — or take VVIP membership to see every game on the site."
                  : "VVIP cards are reserved for VVIP members. One membership unlocks every VIP and VVIP card for the whole period."}
              </p>
              <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-line bg-panel px-4 py-2 text-sm">
                <span className="text-muted-2">Price</span>
                <span className="font-extrabold text-white">{formatMoney(price, "GHS")}</span>
                <span className="text-muted-2">
                  {sellable ? "/ card" : `/ ${settings.vvipDurationDays} days`}
                </span>
              </div>
              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <PaymentDialog
                  kind={sellable ? "CARD" : "VVIP"}
                  predictionId={sellable ? prediction.id : undefined}
                  label={
                    sellable
                      ? `${prediction.homeTeam} vs ${prediction.awayTeam}`
                      : "VVIP membership"
                  }
                  reference={reference}
                  amounts={amounts}
                  accounts={accounts}
                  isAuthed={Boolean(viewer.user)}
                  loginNext={sellable ? `/predictions/${prediction.id}/buy` : "/upgrade?tier=VVIP"}
                  title={sellable ? "Pay for this VIP card" : "Unlock VVIP all-access"}
                  variant="flame"
                  size="lg"
                >
                  <Lock className="size-4" /> {sellable ? "Buy this card" : "Unlock VVIP"}
                </PaymentDialog>
                <Button asChild variant="outline" size="lg">
                  <Link href="/dashboard">Check my membership</Link>
                </Button>
              </div>
            </div>
          )}

          <div className="mt-6 flex items-center gap-2 text-xs text-muted-2">
            <ShieldCheck className="size-4 text-brand/70" />
            Multi-factor filtered pick, reviewed by the Baron analysis desk.
          </div>
        </div>
      </article>
    </main>
  );
}