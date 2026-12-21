import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "solid-silver" | "ghost-line" | "text-link";
export type ButtonSize = "sm" | "md" | "lg";

const base =
  "group/btn relative inline-flex items-center justify-center gap-3 overflow-hidden font-sans uppercase tracking-[0.28em] text-[11px] md:text-[12px] font-medium transition-[color,background-color,border-color,box-shadow] duration-[600ms] ease-wing disabled:pointer-events-none disabled:opacity-40 select-none";

const variants: Record<ButtonVariant, string> = {
  "solid-silver":
    "bg-silver text-obsidian border border-silver hover:bg-moonlight hover:border-moonlight hover:shadow-[0_0_40px_-8px_rgba(201,204,211,0.45)]",
  "ghost-line":
    "border border-gunmetal text-moonlight hover:border-silver hover:text-moonlight hover:shadow-[0_0_40px_-12px_rgba(201,204,211,0.35)]",
  "text-link": "link-draw text-silver hover:text-moonlight px-0",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-10 px-5",
  md: "h-12 px-7",
  lg: "h-14 px-9",
};

export function buttonClasses(
  variant: ButtonVariant = "ghost-line",
  size: ButtonSize = "md",
  className?: string,
) {
  return cn(base, variants[variant], variant !== "text-link" && sizes[size], className);
}

/** One silver sweep across the button on hover (0.6s, single pass). */
export function Shimmer({ variant }: { variant: ButtonVariant }) {
  if (variant === "text-link") return null;
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-[120%] opacity-0",
        "group-hover/btn:animate-shimmer group-hover/btn:opacity-100 group-focus-visible/btn:animate-shimmer group-focus-visible/btn:opacity-100",
        variant === "solid-silver"
          ? "bg-gradient-to-r from-transparent via-white/70 to-transparent"
          : "bg-gradient-to-r from-transparent via-silver/25 to-transparent",
      )}
    />
  );
}

type CommonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
};

type ButtonAsButton = CommonProps &
  Omit<ComponentPropsWithoutRef<"button">, "className" | "children"> & { href?: undefined };

type ButtonAsLink = CommonProps &
  Omit<ComponentPropsWithoutRef<"a">, "className" | "children" | "href"> & {
    href: string;
    external?: boolean;
  };

export function Button(props: ButtonAsButton | ButtonAsLink) {
  const { variant = "ghost-line", size = "md", className, children } = props;
  const classes = buttonClasses(variant, size, className);
  const inner = (
    <>
      <Shimmer variant={variant} />
      <span className="relative z-[1] inline-flex items-center gap-3">{children}</span>
    </>
  );

  if (props.href !== undefined) {
    const { href, external, variant: _v, size: _s, className: _c, children: _ch, ...rest } =
      props as ButtonAsLink;
    void _v;
    void _s;
    void _c;
    void _ch;
    const isExternal = external ?? /^(https?:|mailto:|tel:)/.test(href);
    if (isExternal) {
      return (
        <a href={href} target="_blank" rel="noopener noreferrer" className={classes} {...rest}>
          {inner}
        </a>
      );
    }
    return (
      <Link href={href} className={classes} {...rest}>
        {inner}
      </Link>
    );
  }

  const { variant: _v, size: _s, className: _c, children: _ch, type, ...rest } =
    props as ButtonAsButton;
  void _v;
  void _s;
  void _c;
  void _ch;
  return (
    <button type={type ?? "button"} className={classes} {...rest}>
      {inner}
    </button>
  );
}
