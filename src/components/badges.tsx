import type { PredictionResult, Tier } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function TierBadge({ tier, className }: { tier: Tier; className?: string }) {
  if (tier === "FREE") {
    return <Badge variant="free" className={className}>Free</Badge>;
  }
  if (tier === "VIP") {
    return <Badge variant="vip" className={className}>VIP</Badge>;
  }
  return <Badge variant="vvip" className={className}>VVIP</Badge>;
}

export function ResultBadge({ result, className }: { result: PredictionResult; className?: string }) {
  const label = result === "WON" ? "Won" : result === "LOST" ? "Lost" : "Pending";
  const variant = result === "WON" ? "won" : result === "LOST" ? "lost" : "pending";
  return <Badge variant={variant} className={className}>{label}</Badge>;
}

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const variant =
    status === "APPROVED" ? "won" : status === "REJECTED" ? "lost" : "pending";
  const label =
    status === "APPROVED" ? "Approved" : status === "REJECTED" ? "Rejected" : "Pending";
  return <Badge variant={variant} className={cn(className)}>{label}</Badge>;
}

export function OddsChip({ odds, className }: { odds: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border border-brand-line/70 bg-brand-soft/60 px-2.5 py-1 text-xs font-bold text-brand",
        className,
      )}
    >
      <span className="text-[10px] font-semibold tracking-wider text-brand/60 uppercase">Odds</span>
      {odds}
    </span>
  );
}