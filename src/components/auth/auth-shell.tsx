export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col px-4 py-12 sm:py-16">
      <div className="rounded-3xl border border-line bg-panel/80 p-6 shadow-2xl sm:p-9">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-lg border border-flame/50 bg-[#1a0805] text-[11px] font-black text-white">
            BBT
          </span>
          <span className="text-xs font-bold tracking-[0.2em] text-muted uppercase">
            Member access
          </span>
        </div>
        <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-white">{title}</h1>
        <p className="mt-1.5 text-sm text-muted">{subtitle}</p>
        <div className="mt-7">{children}</div>
      </div>
    </main>
  );
}