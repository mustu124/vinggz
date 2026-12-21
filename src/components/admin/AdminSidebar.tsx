"use client";

import {
  ExternalLink,
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  Palette,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { signOut } from "@/app/admin/auth-actions";
import { Wordmark } from "@/components/ui/Wordmark";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/artworks", label: "Artworks", icon: Palette },
  { href: "/admin/instagram", label: "Instagram", icon: ImageIcon },
  { href: "/admin/press", label: "Press and Visibility", icon: Newspaper },
  { href: "/admin/content", label: "Site Content", icon: FileText },
];

export function AdminSidebar({ email }: { email: string | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  const nav = (
    <nav aria-label="Admin" className="flex h-full flex-col gap-10">
      <Link href="/admin" className="block w-28 text-moonlight" aria-label="Studio dashboard">
        <Wordmark className="w-full" />
      </Link>
      <ul className="flex flex-col gap-1">
        {LINKS.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 border-l px-4 py-3 text-[13px] tracking-wide transition-colors duration-500",
                  active
                    ? "border-silver bg-graphite text-moonlight"
                    : "border-transparent text-smoke hover:border-gunmetal hover:text-moonlight",
                )}
              >
                <Icon strokeWidth={1.2} className="h-4 w-4" aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="mt-auto flex flex-col gap-1 border-t border-gunmetal pt-6">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 px-4 py-3 text-[13px] tracking-wide text-smoke transition-colors hover:text-moonlight"
        >
          <ExternalLink strokeWidth={1.2} className="h-4 w-4" aria-hidden />
          View website
        </a>
        <form action={signOut}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 px-4 py-3 text-left text-[13px] tracking-wide text-smoke transition-colors hover:text-moonlight"
          >
            <LogOut strokeWidth={1.2} className="h-4 w-4" aria-hidden />
            Sign out
          </button>
        </form>
        {email ? <p className="truncate px-4 pt-2 text-[11px] text-smoke">{email}</p> : null}
      </div>
    </nav>
  );

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-gunmetal bg-obsidian px-4 py-8 lg:block">
        {nav}
      </aside>

      <div className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-gunmetal bg-obsidian/90 px-5 backdrop-blur lg:hidden">
        <Link href="/admin" className="block w-24 text-moonlight" aria-label="Studio dashboard">
          <Wordmark className="w-full" />
        </Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open admin menu"
          aria-expanded={open}
          className="flex h-10 w-10 items-center justify-center text-silver"
        >
          <Menu strokeWidth={1.2} className="h-5 w-5" />
        </button>
      </div>
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <button
            type="button"
            className="absolute inset-0 bg-obsidian/80"
            aria-label="Close admin menu"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-72 border-r border-gunmetal bg-obsidian px-4 py-8">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close admin menu"
              className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center text-silver"
            >
              <X strokeWidth={1.2} className="h-5 w-5" />
            </button>
            {nav}
          </div>
        </div>
      ) : null}
    </>
  );
}
