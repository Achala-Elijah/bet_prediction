import type { Metadata } from "next";
import { CalendarClock } from "lucide-react";
import { ResultBadge, TierBadge } from "@/components/badges";
import { PredictionFormDialog, type PredictionFormValues } from "@/components/admin/prediction-form-dialog";
import { PredictionRowActions } from "@/components/admin/prediction-row-actions";
import { prisma } from "@/lib/prisma";
import { formatDateTime, formatMoney, toDateTimeLocalValue } from "@/lib/utils";

export const metadata: Metadata = { title: "Predictions" };

export default async function AdminPredictionsPage() {
  const predictions = await prisma.prediction.findMany({
    orderBy: [{ matchTime: "desc" }],
    take: 200,
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.2em] text-brand/80 uppercase">Content</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Predictions
          </h1>
          <p className="mt-2 text-sm text-muted">
            Create, edit and settle tips. Locked tiers stay hidden on the public site.
          </p>
        </div>
        <PredictionFormDialog />
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-panel/60">
        {predictions.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-sm font-semibold text-white">No predictions yet</p>
            <p className="mt-1 text-xs text-muted">Publish your first tip to populate the site.</p>
            <div className="mt-5 flex justify-center">
              <PredictionFormDialog />
            </div>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {predictions.map((prediction) => {
              const initial: PredictionFormValues = {
                id: prediction.id,
                league: prediction.league,
                homeTeam: prediction.homeTeam,
                awayTeam: prediction.awayTeam,
                matchTime: toDateTimeLocalValue(prediction.matchTime),
                odds: prediction.odds,
                predictionContent: prediction.predictionContent,
                tier: prediction.tier,
                result: prediction.result,
                cardPrice: prediction.cardPrice,
              };

              return (
                <li key={prediction.id} className="flex flex-col gap-4 px-4 py-4 sm:px-5 lg:flex-row lg:items-center">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <TierBadge tier={prediction.tier} />
                      <span className="text-[11px] font-bold tracking-wider text-brand/70 uppercase">
                        {prediction.league}
                      </span>
                    </div>
                    <p className="mt-1.5 font-bold text-white">
                      {prediction.homeTeam}{" "}
                      <span className="text-xs font-medium text-muted-2">vs</span>{" "}
                      {prediction.awayTeam}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted">
                      Prediction: <span className="text-muted">{prediction.predictionContent}</span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                    <div>
                      <p className="text-[10px] font-bold tracking-wider text-muted-2 uppercase">Kick-off</p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                        <CalendarClock className="size-3" /> {formatDateTime(prediction.matchTime)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold tracking-wider text-muted-2 uppercase">Odds</p>
                      <p className="mt-0.5 text-xs font-bold text-brand">{prediction.odds}</p>
                    </div>
                    {prediction.tier === "VIP" && (
                      <div>
                        <p className="text-[10px] font-bold tracking-wider text-muted-2 uppercase">Card price</p>
                        <p className="mt-0.5 text-xs font-bold text-amber-300">
                          {formatMoney(prediction.cardPrice, "GHS")}
                        </p>
                      </div>
                    )}
                    <ResultBadge result={prediction.result} />

                    <div className="flex items-center gap-1.5">
                      <PredictionFormDialog initial={initial} />
                      <PredictionRowActions
                        id={prediction.id}
                        result={prediction.result}
                        matchLabel={`${prediction.homeTeam} vs ${prediction.awayTeam}`}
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