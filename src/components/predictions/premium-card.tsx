import Link from "next/link";
import { CalendarDays, Lock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PaymentDialog } from "@/components/payments/payment-dialog";
import { OddsChip, ResultBadge, TierBadge } from "@/components/badges";
import type { PaymentAccount } from "@/lib/payment-accounts";
import { amountInCountry, vipCardReference, vvipReference } from "@/lib/payments";
import type { PredictionCard } from "@/lib/predictions";
import { cn, formatDateTime, formatMoney, parseOdds } from "@/lib/utils";

type Country = "GHANA" | "NIGERIA";

type Props = {
  prediction: PredictionCard;
  membershipPrice: number;
  membershipAmounts: Record<Country, number>;
  accounts: Record<Country, PaymentAccount[]>;
  ngnRate: number;
  isAuthed: boolean;
  userId?: string;
  currency: string;
};

export function PremiumCard({
  prediction,
  membershipPrice,
  membershipAmounts,
  accounts,
  ngnRate,
  isAuthed,
  userId,
  currency,
}: Props) {
  const locked = !prediction.unlocked;
  const isHighOdds = parseOdds(prediction.odds) >= 20;
  const isVipCard = prediction.tier === "VIP";
  const sellable = isVipCard && prediction.cardPrice > 0;
  const cardAmounts: Record<Country, number> = {
    GHANA: prediction.cardPrice,
    NIGERIA: amountInCountry(prediction.cardPrice, "NIGERIA", ngnRate),
  };
  const reference = sellable
    ? vipCardReference(prediction.id)
    : userId
      ? vvipReference(userId)
      : undefined;

  return (
    <article
      className={cn(
        "flex flex-col overflow-hidden rounded-3xl border bg-gradient-to-b from-panel-2/90 to-panel/70 p-5 transition-colors",
        locked ? "border-line hover:border-brand/40" : "border-brand-line/60",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <TierBadge tier={prediction.tier} />
        {isHighOdds && (
          <span className="inline-flex items-center gap-1 rounded-full border border-brand-line bg-brand-soft/70 px-2.5 py-1 text-[10px] font-bold tracking-wider text-brand uppercase">
            <Sparkles className="size-3" /> {parseOdds(prediction.odds)}+ odds
          </span>
        )}
      </div>

      <p className="mt-4 text-[11px] font-bold tracking-[0.14em] text-brand/70 uppercase">
        {prediction.league}
      </p>
      <Link
        href={`/predictions/${prediction.id}`}
        className="mt-1 block py-1.5 text-base font-bold text-white hover:text-brand"
      >
        {prediction.homeTeam}{" "}
        <span className="mx-1 text-xs font-medium text-muted-2">vs</span>{" "}
        {prediction.awayTeam}
      </Link>

      <div className="relative mt-4 flex h-44 items-center justify-center overflow-hidden rounded-2xl border border-line/70 bg-ink-2/80">
        {locked ? (
          <>
            <div className="absolute inset-0 flex flex-col justify-center gap-3 px-6 opacity-35" aria-hidden>
              <span className="blurred-tip h-3 w-4/5 rounded bg-muted/40" />
              <span className="blurred-tip h-3 w-3/5 rounded bg-muted/40" />
              <span className="blurred-tip h-3 w-2/3 rounded bg-muted/40" />
            </div>
            <div className="relative grid size-16 place-items-center rounded-2xl border border-brand-line/80 bg-[#06150f] text-brand shadow-[0_0_40px_-10px_rgba(44,243,139,0.6)]">
              <Lock className="size-7" />
            </div>
          </>
        ) : (
          <div className="px-5 text-center">
            <p className="text-[10px] font-bold tracking-[0.2em] text-muted-2 uppercase">Prediction</p>
            <p className="mt-2 text-xl font-extrabold text-brand italic">
              {prediction.predictionContent}
            </p>
            <div className="mt-3 flex justify-center">
              <ResultBadge result={prediction.result} />
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center gap-1.5 text-xs text-muted-2">
        <CalendarDays className="size-3.5" />
        {formatDateTime(prediction.matchTime)}
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 pt-4">
        <OddsChip odds={prediction.odds} />
        {locked && (
          <span className="text-right text-xs text-muted-2">
            {sellable ? (
              <>
                Price{" "}
                <span className="ml-1 text-base font-extrabold text-white">
                  {formatMoney(prediction.cardPrice, currency)}
                </span>{" "}
                / card
              </>
            ) : (
              <>
                Included in{" "}
                <span className="text-base font-extrabold text-white">
                  {formatMoney(membershipPrice, currency)}
                </span>{" "}
                VVIP
              </>
            )}
          </span>
        )}
      </div>

      {locked ? (
        <PaymentDialog
          kind={sellable ? "CARD" : "VVIP"}
          predictionId={sellable ? prediction.id : undefined}
          label={
            sellable
              ? `${prediction.homeTeam} vs ${prediction.awayTeam}`
              : "VVIP membership"
          }
          reference={reference}
          amounts={sellable ? cardAmounts : membershipAmounts}
          accounts={accounts}
          isAuthed={isAuthed}
          loginNext={sellable ? `/predictions/${prediction.id}/buy` : "/upgrade?tier=VVIP"}
          title={sellable ? "Pay for this VIP card" : "Unlock VVIP all-access"}
          variant="flame"
          size="lg"
          className="mt-4 w-full"
        >
          <Lock className="size-4" /> {sellable ? "Buy this card" : "Unlock VVIP"}
        </PaymentDialog>
      ) : (
        <Button asChild variant="subtle" className="mt-4 w-full">
          <Link href={`/predictions/${prediction.id}`}>View full details</Link>
        </Button>
      )}
    </article>
  );
}
