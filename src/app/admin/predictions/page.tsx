import type { Metadata } from "next";
import { CalendarClock } from "lucide-react";
import { ResultBadge, TierBadge } from "@/components/badges";
import { PickResultActions } from "@/components/admin/pick-result-actions";
import {
  PredictionFormDialog,
  type PredictionFormValues,
} from "@/components/admin/prediction-form-dialog";
import { PredictionRowActions } from "@/components/admin/prediction-row-actions";
import { amountInCountry } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { formatDateTime, formatMoney, toDateTimeLocalValue } from "@/lib/utils";

export const metadata: Metadata = { title: "Predictions" };

export default async function AdminPredictionsPage() {
  const [predictions, settings] = await Promise.all([
    prisma.prediction.findMany({
      orderBy: [{ matchTime: "desc" }],
      take: 200,
      include: { picks: { orderBy: [{ matchTime: "asc" }, { createdAt: "asc" }] } },
    }),
    getSettings(),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.2em] text-brand/80 uppercase">Content</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Predictions
          </h1>
          <p className="mt-2 text-sm text-muted">
            Build cards with one or more predictions, settle each pick, and closed cards move to
            History automatically.
          </p>
        </div>
        <PredictionFormDialog />
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-panel/60">
        {predictions.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-sm font-semibold text-white">No predictions yet</p>
            <p className="mt-1 text-xs text-muted">Publish your first card to populate the site.</p>
            <div className="mt-5 flex justify-center">
              <PredictionFormDialog />
            </div>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {predictions.map((prediction) => {
              const { picks } = prediction;
              const title = prediction.title?.trim() || `${prediction.homeTeam} vs ${prediction.awayTeam}`;
              const leagues = new Set(picks.map((pick) => pick.league));
              const leagueLabel =
                leagues.size === 0
                  ? prediction.league
                  : leagues.size === 1
                    ? [...leagues][0]
                    : `${leagues.size} leagues`;
              const initial: PredictionFormValues = {
                id: prediction.id,
                title: prediction.title ?? "",
                tier: prediction.tier,
                cardPrice: prediction.cardPrice,
                cardPriceNgn:
                  prediction.cardPriceNgn ||
                  (prediction.cardPrice > 0
                    ? amountInCountry(prediction.cardPrice, "NIGERIA", settings.ngnRate)
                    : 0),
                picks: picks.map((pick) => ({
                  league: pick.league,
                  homeTeam: pick.homeTeam,
                  awayTeam: pick.awayTeam,
                  matchTime: toDateTimeLocalValue(pick.matchTime),
                  odds: pick.odds,
                  predictionContent: pick.predictionContent,
                  result: pick.result,
                })),
              };

              return (
                <li
                  key={prediction.id}
                  className="flex flex-col gap-4 px-4 py-4 sm:px-5 lg:flex-row lg:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <TierBadge tier={prediction.tier} />
                      <span className="rounded-full border border-line bg-panel px-2 py-0.5 text-[10px] font-bold tracking-wider text-muted-2 uppercase">
                        {picks.length} {picks.length === 1 ? "pick" : "picks"}
                      </span>
                      <span className="text-[11px] font-bold tracking-wider text-brand/70 uppercase">
                        {leagueLabel}
                      </span>
                    </div>
                    <p className="mt-1.5 font-bold text-white">{title}</p>
                    <ul className="mt-2 flex flex-col gap-1">
                      {picks.map((pick) => (
                        <li
                          key={pick.id}
                          className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted"
                        >
                          <span className="font-semibold text-white">
                            {pick.homeTeam} vs {pick.awayTeam}
                          </span>
                          <span className="text-[10px] font-bold text-brand">@{pick.odds}</span>
                          <span className="text-muted-2">· {pick.predictionContent}</span>
                          <ResultBadge result={pick.result} />
                          <PickResultActions pickId={pick.id} result={pick.result} />
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                    <div>
                      <p className="text-[10px] font-bold tracking-wider text-muted-2 uppercase">
                        First kick-off
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                        <CalendarClock className="size-3" /> {formatDateTime(prediction.matchTime)}
                      </p>
                    </div>
                    {prediction.tier === "VIP" && (
                      <div>
                        <p className="text-[10px] font-bold tracking-wider text-muted-2 uppercase">
                          Card price
                        </p>
                        <p className="mt-0.5 text-xs font-bold text-amber-300">
                          {formatMoney(prediction.cardPrice, "GHS")}
                          {prediction.cardPriceNgn > 0 && (
                            <span className="font-semibold text-muted">
                              {" "}
                              · {formatMoney(prediction.cardPriceNgn, "NGN")}
                            </span>
                          )}
                        </p>
                      </div>
                    )}
                    <ResultBadge result={prediction.result} />

                    <div className="flex items-center gap-1.5">
                      <PredictionFormDialog initial={initial} />
                      <PredictionRowActions
                        id={prediction.id}
                        result={prediction.result}
                        matchLabel={title}
                      />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
