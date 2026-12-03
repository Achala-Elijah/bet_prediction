import { CalendarDays } from "lucide-react";
import { ResultBadge } from "@/components/badges";
import type { PredictionPickCard } from "@/lib/predictions";
import { cn, formatDateTime } from "@/lib/utils";

type Props = {
  picks: PredictionPickCard[];
  showContent?: boolean;
  className?: string;
};

export function PickList({ picks, showContent = false, className }: Props) {
  return (
    <ul className={cn("flex flex-col gap-2.5", className)}>
      {picks.map((pick, index) => (
        <li
          key={pick.id}
          className="rounded-xl border border-line/70 bg-ink-2/60 px-3 py-2.5"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-bold tracking-wider text-muted-2 uppercase">
                {picks.length > 1 ? `Pick ${index + 1} · ` : ""}
                {pick.league}
              </p>
              <p className="mt-0.5 text-sm font-bold break-words text-white">
                {pick.homeTeam}{" "}
                <span className="text-[11px] font-medium text-muted-2">vs</span>{" "}
                {pick.awayTeam}
              </p>
              <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted-2">
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="size-3" /> {formatDateTime(pick.matchTime)}
                </span>
                <span className="font-bold text-brand">Odds {pick.odds}</span>
              </p>
            </div>
            <ResultBadge result={pick.result} className="shrink-0" />
          </div>
          {showContent && pick.predictionContent && (
            <p className="mt-2 rounded-lg border border-brand-line/40 bg-brand-soft/30 px-2.5 py-1.5 text-xs font-semibold text-brand italic">
              {pick.predictionContent}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
