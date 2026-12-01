import type { Metadata } from "next";
import { TierTips } from "@/components/predictions/tier-tips";

export const metadata: Metadata = {
  title: "VVIP Tips",
  description:
    "VVIP banker slips: 20+ odds singles, big single fixed and double correct scores. Highest-return picks.",
};

export default async function VvipTipsPage({
  searchParams,
}: {
  searchParams: Promise<{ odds?: string }>;
}) {
  return <TierTips tier="VVIP" searchParams={searchParams} />;
}