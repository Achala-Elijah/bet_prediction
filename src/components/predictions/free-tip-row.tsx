import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { PickList } from "@/components/predictions/pick-list";
import { cardLeagueLabel, cardTitle, type PredictionCard } from "@/lib/predictions";

export function FreeTipRow({ prediction }: { prediction: PredictionCard }) {
  return (
    <Link
      href={`/predictions/${prediction.id}`}
      className="group flex flex-col gap-3 px-5 py-5 transition-colors hover:bg-panel-2/50 sm:flex-row sm:items-center"
    >
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-bold tracking-[0.14em] text-brand/80 uppercase">
          {cardLeagueLabel(prediction)}
        </p>
        <p className="mt-1.5 text-base font-bold text-white">{cardTitle(prediction)}</p>
        <PickList
          className="mt-3"
          picks={prediction.picks}
          showContent={prediction.unlocked}
        />
      </div>

      <ChevronRight className="size-4 shrink-0 self-end text-muted-2 transition-transform group-hover:translate-x-0.5 group-hover:text-brand sm:self-center" />
    </Link>
  );
}
