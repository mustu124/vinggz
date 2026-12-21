import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Compact, efficient admin primitives in the brand palette. */

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-10 flex flex-col gap-6 border-b border-gunmetal pb-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col gap-2">
        <h1 className="font-serif text-4xl text-moonlight">{title}</h1>
        {description ? <p className="max-w-2xl text-sm leading-relaxed text-smoke">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-3">{actions}</div> : null}
    </header>
  );
}

export const inputClass =
  "w-full border border-gunmetal bg-obsidian px-3 py-2.5 text-sm text-moonlight placeholder:text-smoke transition-colors focus:border-silver focus:outline-none disabled:opacity-50";

export function Field({
  label,
  htmlFor,
  error,
  hint,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={htmlFor} className="text-[11px] font-medium uppercase tracking-[0.2em] text-smoke">
        {label}
      </label>
      {children}
      {hint && !error ? <p className="text-xs leading-relaxed text-smoke">{hint}</p> : null}
      {error ? (
        <p role="alert" className="text-xs text-[#d8b0b0]">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cn("border border-gunmetal bg-graphite p-5 sm:p-7", className)}>{children}</section>;
}

export function Toggle({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors duration-300 disabled:opacity-40",
        checked ? "border-silver bg-silver" : "border-gunmetal bg-obsidian",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "inline-block h-3.5 w-3.5 rounded-full transition-transform duration-300",
          checked ? "translate-x-[18px] bg-obsidian" : "translate-x-[2px] bg-smoke",
        )}
      />
    </button>
  );
}

export function DbNotice({ error }: { error: string }) {
  return (
    <div role="alert" className="mb-8 border border-[#6b4d4d] bg-[#1a1213] p-5 text-sm leading-relaxed text-[#e6c9c9]">
      <p className="font-medium">The database could not be read.</p>
      <p className="mt-1 text-[#e6c9c9]/80">{error}</p>
      {/permission denied/i.test(error) ? (
        <p className="mt-2 text-[#e6c9c9]/80">
          Run <code className="font-mono">supabase/migrations/002_grants.sql</code> in the Supabase SQL editor, then reload.
        </p>
      ) : null}
    </div>
  );
}

export const adminBtn = {
  primary:
    "inline-flex h-10 items-center justify-center gap-2 border border-silver bg-silver px-5 text-[12px] font-medium uppercase tracking-[0.18em] text-obsidian transition-colors hover:bg-moonlight disabled:opacity-40",
  ghost:
    "inline-flex h-10 items-center justify-center gap-2 border border-gunmetal px-5 text-[12px] font-medium uppercase tracking-[0.18em] text-moonlight transition-colors hover:border-silver disabled:opacity-40",
  icon: "inline-flex h-8 w-8 items-center justify-center border border-transparent text-smoke transition-colors hover:border-gunmetal hover:text-moonlight disabled:opacity-30",
  danger:
    "inline-flex h-10 items-center justify-center gap-2 border border-[#6b4d4d] px-5 text-[12px] font-medium uppercase tracking-[0.18em] text-[#e6c9c9] transition-colors hover:bg-[#2a1b1c] disabled:opacity-40",
};
