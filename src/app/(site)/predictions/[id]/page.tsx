import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PaymentDialog } from "@/components/payments/payment-dialog";
import { ResultBadge, TierBadge } from "@/components/badges";
import { PickList } from "@/components/predictions/pick-list";
import { parseAccounts } from "@/lib/payment-accounts";
import {
  amountInCountry,
  cardAmountInCountry,
  vipCardReference,
  vvipReference,
} from "@/lib/payments";
import { cardLeagueLabel, cardTitle, getPrediction } from "@/lib/predictions";
import { getViewer } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { formatMoney } from "@/lib/utils";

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
  const settled = prediction.result !== "PENDING";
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
        NIGERIA: cardAmountInCountry(prediction, "NIGERIA", settings.ngnRate),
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
  const backHref = settled
    ? "/history"
    : prediction.tier === "FREE"
      ? "/free-tips"
      : prediction.tier === "VIP"
        ? "/vip"
        : "/vvip";
  const title = cardTitle(prediction);
  const pickCount = prediction.picks.length;

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <Link
        href={backHref}
        className="-ml-1 inline-flex min-h-10 items-center gap-2 rounded-lg px-1 text-sm text-muted transition-colors hover:text-white"
      >
        <ArrowLeft className="size-4" /> Back to {settled ? "history" : "tips"}
      </Link>

      <article className="mt-5 overflow-hidden rounded-3xl border border-line bg-panel/70">
        <div className="border-b border-line/70 bg-gradient-to-r from-panel-2/80 to-panel/40 p-5 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <TierBadge tier={prediction.tier} />
            <span className="rounded-full border border-line bg-panel px-2 py-1 text-[10px] font-bold tracking-wider text-muted-2 uppercase">
              {pickCount} {pickCount === 1 ? "pick" : "picks"}
            </span>
            <span className="text-[11px] font-bold tracking-[0.18em] text-brand/80 uppercase">
              {cardLeagueLabel(prediction)}
            </span>
          </div>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            {title}
          </h1>
          {settled && (
            <div className="mt-4">
              <ResultBadge result={prediction.result} />
            </div>
          )}
        </div>

        <div className="p-5 sm:p-8">
          {prediction.unlocked ? (
            <div className="rounded-2xl border border-brand-line/60 bg-[#06150f]/70 p-4 sm:p-5">
              <p className="text-[10px] font-bold tracking-[0.2em] text-brand/70 uppercase">
                Expert predictions
              </p>
              <PickList className="mt-3" picks={prediction.picks} showContent />
              <p className="mt-4 text-xs leading-relaxed text-muted">
                Stake responsibly. These picks reflect our analysts&apos; view and are not a
                guarantee of outcome.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              <PickList picks={prediction.picks} />
              <div className="relative overflow-hidden rounded-2xl border border-line bg-ink-2/70 p-8 text-center">
                <span className="mx-auto grid size-16 place-items-center rounded-2xl border border-brand-line/80 bg-[#06150f] text-brand shadow-[0_0_40px_-10px_rgba(44,243,139,0.6)]">
                  <Lock className="size-7" />
                </span>
                <h2 className="mt-5 text-lg font-extrabold text-white">
                  This {prediction.tier} card is locked
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                  {isVipCard
                    ? "This VIP card is sold on its own. Buy this card to reveal every pick on it — or take VVIP membership to see every game on the site."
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
                    label={sellable ? title : "VVIP membership"}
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
            </div>
          )}

          <div className="mt-6 flex items-center gap-2 text-xs text-muted-2">
            <ShieldCheck className="size-4 text-brand/70" />
            Multi-factor filtered picks, reviewed by the Baron analysis desk.
          </div>
        </div>
      </article>
    </main>
  );
}
