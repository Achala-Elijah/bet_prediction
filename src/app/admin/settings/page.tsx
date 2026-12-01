import type { Metadata } from "next";
import { SettingsForm } from "@/components/admin/settings-form";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Settings" };

export default async function AdminSettingsPage() {
  const settings = await getSettings();

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div>
        <p className="text-[11px] font-bold tracking-[0.2em] text-brand/80 uppercase">Configuration</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">Settings</h1>
        <p className="mt-2 text-sm text-muted">
          VVIP pricing, the cedi-to-naira rate, and the Ghana and Nigeria accounts customers pay
          into. Individual VIP card prices are set on each prediction.
        </p>
      </div>

      <div className="rounded-2xl border border-line bg-panel/70 p-5 sm:p-7">
        <SettingsForm
          settings={{
            vvipPrice: settings.vvipPrice,
            vvipDurationDays: settings.vvipDurationDays,
            ngnRate: settings.ngnRate,
            ghanaAccounts: settings.ghanaAccounts,
            nigeriaAccounts: settings.nigeriaAccounts,
          }}
        />
      </div>
    </div>
  );
}
