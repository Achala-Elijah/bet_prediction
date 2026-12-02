import Link from "next/link";
import { ArrowUpRight, MessageCircle, ShieldAlert } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-line bg-ink-2">
      <div className="mx-auto grid w-full max-w-7xl gap-9 px-4 py-10 sm:px-6 sm:py-14 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-lg border border-flame/50 bg-[#1a0805] text-[11px] font-black text-white">
              BBT
            </span>
            <span className="text-sm font-bold text-white">
              Baron <span className="text-flame">Betting</span> Tips
            </span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            The No.1 sports prediction service. High and low risk football prediction slips,
            delivered daily by analysts who watch the games.
          </p>
          <div className="mt-5 flex gap-2 text-xs text-muted-2">
            <span className="rounded-full border border-line px-2.5 py-1">18+</span>
            <span className="rounded-full border border-line px-2.5 py-1">Ghana</span>
            <span className="rounded-full border border-line px-2.5 py-1">Daily tips</span>
          </div>
        </div>

        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-muted-2 uppercase">Quick links</p>
          <ul className="mt-3 flex flex-col text-sm text-muted">
            <li><Link className="inline-flex min-h-10 items-center transition-colors hover:text-brand" href="/">Home</Link></li>
            <li><Link className="inline-flex min-h-10 items-center transition-colors hover:text-brand" href="/free-tips">Free predictions</Link></li>
            <li><Link className="inline-flex min-h-10 items-center transition-colors hover:text-brand" href="/vip">VIP predictions</Link></li>
            <li><Link className="inline-flex min-h-10 items-center transition-colors hover:text-brand" href="/vvip">VVIP predictions</Link></li>
            <li><Link className="inline-flex min-h-10 items-center transition-colors hover:text-brand" href="/history">Results history</Link></li>
            <li><Link className="inline-flex min-h-10 items-center transition-colors hover:text-brand" href="/upgrade">VIP subscription</Link></li>
            <li><Link className="inline-flex min-h-10 items-center transition-colors hover:text-brand" href="/dashboard">My dashboard</Link></li>
            <li><Link className="inline-flex min-h-10 items-center transition-colors hover:text-brand" href="/login">Log in</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-muted-2 uppercase">Get in touch</p>
          <ul className="mt-3 flex flex-col gap-1 text-sm text-muted">
            <li className="flex min-h-10 items-center gap-2.5">
              <MessageCircle className="size-4 shrink-0 text-brand" /> Support via WhatsApp
            </li>
            <li className="flex min-h-10 items-center gap-2.5">
              <ShieldAlert className="size-4 shrink-0 text-brand" /> Report a payment issue
            </li>
            <li>
              <Link href="/upgrade" className="inline-flex min-h-10 items-center gap-2.5 transition-colors hover:text-brand">
                How to join VIP <ArrowUpRight className="size-4" />
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line/70">
        <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
          <p className="text-xs leading-relaxed text-muted-2">
            <span className="font-bold text-muted">Disclaimer:</span> Bet responsibly. Betting
            involves financial risk and there are no guaranteed winnings. Only stake money you can
            afford to lose. This platform is intended for users aged 18+ (or the legal betting age
            in your jurisdiction). If gambling is causing financial, emotional or personal
            difficulties, seek professional support and consider stopping immediately. By using this
            site you acknowledge and accept all risks associated with sports betting and gaming
            activities.
          </p>
          <p className="mt-4 text-xs text-muted-2">
            © {new Date().getFullYear()} Baron Betting Tips. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}