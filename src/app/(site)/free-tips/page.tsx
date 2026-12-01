import type { Metadata } from "next";
import { TierTips } from "@/components/predictions/tier-tips";

export const metadata: Metadata = {
  title: "Free Tips",
  description: "Free daily football predictions across Europe's top leagues. No account required.",
};

export default async function FreeTipsPage({
  searchParams,
}: {
  searchParams: Promise<{ odds?: string }>;
}) {
  return <TierTips tier="FREE" searchParams={searchParams} />;
}