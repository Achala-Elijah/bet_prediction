import Link from "next/link";
import { CalendarDays, ChevronRight } from "lucide-react";
import type { PredictionCard } from "@/lib/predictions";
import { OddsChip, ResultBadge } from "@/components/badges";
import { formatDateTime } from "@/lib/utils";

export function FreeTipRow({ prediction }: { prediction: PredictionCard }) {
  return (
    <Link
      href={`/predictions/${prediction.id}`}
      className="group flex flex-col gap-4 px-5 py-5 transition-colors hover:bg-panel-2/50 sm:flex-row sm:items-center"
    >
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-bold tracking-[0.14em] text-brand/80 uppercase">
          {prediction.league}
        </p>
        <p className="mt-1.5 text-base font-bold text-white">
          {prediction.homeTeam}{" "}
          <span className="mx-1 text-xs font-medium text-muted-2">vs</span>{" "}
          {prediction.awayTeam}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="rounded-full border border-brand-line/60 bg-brand-soft/50 px-3.5 py-1.5 text-sm font-semibold text-brand italic">
            {prediction.predictionContent ?? "Prediction locked"}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-2">
            <CalendarDays className="size-3.5" />
            {formatDateTime(prediction.matchTime)}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end sm:justify-center">
        <div className="flex items-center gap-2">
          <OddsChip odds={prediction.odds} />
          <ResultBadge result={prediction.result} />
        </div>
        <ChevronRight className="size-4 text-muted-2 transition-transform group-hover:translate-x-0.5 group-hover:text-brand" />
      </div>
    </Link>
  );
}