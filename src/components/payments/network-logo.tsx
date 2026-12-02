import { cn } from "@/lib/utils";

const LOGOS: Record<string, { src: string; alt: string }> = {
  mtn: { src: "/logos/mtn.svg", alt: "MTN" },
  telecel: { src: "/logos/telecel.png", alt: "Telecel" },
  opay: { src: "/logos/opay.png", alt: "OPay" },
};

function logoKey(network: string) {
  const value = network.toLowerCase();
  if (value.includes("mtn")) return "mtn";
  if (value.includes("telecel") || value.includes("vodafone")) return "telecel";
  if (value.includes("opay")) return "opay";
  return null;
}

export function NetworkLogo({ network, className }: { network: string; className?: string }) {
  const key = logoKey(network);
  if (!key) return null;

  return (
    <span
      className={cn(
        "inline-flex h-9 w-14 shrink-0 items-center justify-center rounded-lg bg-white px-1.5 py-1",
        className,
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={LOGOS[key].src}
        alt={LOGOS[key].alt}
        loading="lazy"
        decoding="async"
        className="max-h-full max-w-full object-contain"
      />
    </span>
  );
}
