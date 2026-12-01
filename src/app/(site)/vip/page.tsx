import type { Metadata } from "next";
import { TierTips } from "@/components/predictions/tier-tips";

export const metadata: Metadata = {
  title: "VIP Tips",
  description:
    "VIP fixed-odds football slips with bet codes, published daily. Unlock with a MoMo membership.",
};

export default async function VipTipsPage({
  searchParams,
}: {
  searchParams: Promise<{ odds?: string }>;
}) {
  return <TierTips tier="VIP" searchParams={searchParams} />;
}