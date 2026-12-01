import Link from "next/link";
import { cn } from "@/lib/utils";

const BUCKETS = [
  { label: "All Tips", value: "" },
  { label: "2+ Odds", value: "2" },
  { label: "5+ Odds", value: "5" },
  { label: "10+ Odds", value: "10" },
  { label: "20+ Odds", value: "20" },
];

export function OddsFilter({ activeOdds, basePath = "/" }: { activeOdds?: string; basePath?: string }) {
  return (
    <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      {BUCKETS.map((bucket) => {
        const active = (activeOdds ?? "") === bucket.value;
        return (
          <Link
            key={bucket.value || "all"}
            href={bucket.value ? `${basePath}?odds=${bucket.value}` : basePath}
            className={cn(
              "inline-flex h-11 shrink-0 items-center rounded-full border px-4 text-sm font-semibold whitespace-nowrap transition-colors",
              active
                ? "border-flame bg-flame text-white shadow-[0_8px_24px_-10px_rgba(255,75,43,0.8)]"
                : "border-line bg-panel/60 text-muted hover:border-line-2 hover:text-white",
            )}
          >
            {bucket.label}
          </Link>
        );
      })}
    </div>
  );
}