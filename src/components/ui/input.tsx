import * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      className={cn(
        "flex h-12 w-full rounded-xl border border-line bg-ink-2 px-3.5 text-base text-white placeholder:text-muted-2 transition-colors outline-none focus-visible:border-brand/60 focus-visible:ring-2 focus-visible:ring-brand/20 disabled:opacity-50 sm:h-11 sm:text-sm",
        "file:mr-3 file:rounded-lg file:border-0 file:bg-panel-2 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-brand",
        className,
      )}
      {...props}
    />
  );
}

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        "flex min-h-24 w-full rounded-xl border border-line bg-ink-2 px-3.5 py-3 text-base text-white placeholder:text-muted-2 transition-colors outline-none focus-visible:border-brand/60 focus-visible:ring-2 focus-visible:ring-brand/20 disabled:opacity-50 sm:text-sm",
        className,
      )}
      {...props}
    />
  );
}

function Select({ className, ...props }: React.ComponentProps<"select">) {
  return (
    <select
      className={cn(
        "flex h-12 w-full appearance-none rounded-xl border border-line bg-ink-2 px-3.5 text-base text-white outline-none focus-visible:border-brand/60 focus-visible:ring-2 focus-visible:ring-brand/20 disabled:opacity-50 sm:h-11 sm:text-sm",
        className,
      )}
      {...props}
    />
  );
}

export { Input, Textarea, Select };