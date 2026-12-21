import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Container({
  as: Tag = "div",
  size = "default",
  className,
  children,
  id,
}: {
  as?: ElementType;
  size?: "narrow" | "default" | "wide";
  className?: string;
  children: ReactNode;
  id?: string;
}) {
  return (
    <Tag
      id={id}
      className={cn(
        "mx-auto w-full px-6 sm:px-10 lg:px-16",
        size === "narrow" && "max-w-3xl",
        size === "default" && "max-w-7xl",
        size === "wide" && "max-w-[110rem]",
        className,
      )}
    >
      {children}
    </Tag>
  );
}
