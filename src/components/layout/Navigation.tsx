"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { buttonClasses, Shimmer } from "@/components/ui/Button";
import { Wordmark } from "@/components/ui/Wordmark";
import { EASE } from "@/lib/motion";
import { NAV_LINKS } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { getLenis } from "./SmoothScroll";


function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navigation() {
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const overlay = useRef<HTMLDivElement>(null);

  useMotionValueEvent(scrollY, "change", (v) => setScrolled(v > 40));

  // Close the menu on navigation.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  // Lock scroll, trap focus and close on Escape while the mobile menu is open.
  useEffect(() => {
    if (!open) return;
    const lenis = getLenis();
    lenis?.stop();
    document.body.style.overflow = "hidden";
    const first = overlay.current?.querySelector<HTMLElement>("a, button");
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
      if (e.key === "Tab" && overlay.current) {
        const items = Array.from(overlay.current.querySelectorAll<HTMLElement>("a, button"));
        if (!items.length) return;
        const firstEl = items[0];
        const lastEl = items[items.length - 1];
        if (e.shiftKey && document.activeElement === firstEl) {
          e.preventDefault();
          lastEl.focus();
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault();
          firstEl.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      lenis?.start();
    };
  }, [open]);

  const activeHref = NAV_LINKS.find((l) => isActive(pathname, l.href))?.href ?? null;
  const underlineHref = hovered ?? activeHref;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-[600ms] ease-wing",
        scrolled && !open
          ? "border-b border-gunmetal/70 bg-graphite/70 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent",
      )}
    >
      <nav
        aria-label="Main"
        className="mx-auto flex h-20 w-full max-w-[110rem] items-center justify-between px-6 sm:px-10 lg:px-16"
      >
        <Link href="/" aria-label="Vinggz, home" className="relative z-[61] -ml-2 block w-28 text-moonlight sm:w-32">
          <Wordmark className="w-full" />
        </Link>

        <div className="hidden items-center gap-10 md:flex">
          <ul className="flex items-center gap-9" onMouseLeave={() => setHovered(null)}>
            {NAV_LINKS.map((link) => {
              const active = isActive(pathname, link.href);
              return (
                <li key={link.href} className="relative">
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    onMouseEnter={() => setHovered(link.href)}
                    onFocus={() => setHovered(link.href)}
                    onBlur={() => setHovered(null)}
                    className={cn(
                      "label block py-2 transition-colors duration-700",
                      active ? "text-moonlight" : "text-smoke hover:text-moonlight",
                    )}
                  >
                    {link.label}
                  </Link>
                  {underlineHref === link.href ? (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute inset-x-0 -bottom-0.5 h-px bg-silver"
                      transition={{ duration: 0.6, ease: EASE }}
                    />
                  ) : null}
                </li>
              );
            })}
          </ul>
          <Link
            href="/contact"
            aria-current={isActive(pathname, "/contact") ? "page" : undefined}
            className={buttonClasses("ghost-line", "sm", "border-silver/60")}
          >
            <Shimmer variant="ghost-line" />
            <span className="relative z-[1]">Enquire</span>
          </Link>
        </div>

        <button
          ref={menuButton}
          type="button"
          className="relative z-[61] -mr-2 flex h-11 w-11 flex-col items-center justify-center gap-[7px] md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          <motion.span
            className="block h-px w-7 bg-moonlight"
            animate={open ? { rotate: 45, y: 4 } : { rotate: 0, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
          />
          <motion.span
            className="block h-px w-7 bg-moonlight"
            animate={open ? { rotate: -45, y: -4 } : { rotate: 0, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
          />
        </button>
      </nav>

      <AnimatePresence>
        {open ? (
          <motion.div
            ref={overlay}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-[60] flex flex-col justify-between bg-obsidian px-6 pb-10 pt-28 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.6, ease: EASE } }}
            exit={{ opacity: 0, transition: { duration: 0.5, ease: EASE } }}
          >
            <motion.ul
              className="flex flex-col gap-2"
              initial="hidden"
              animate="visible"
              variants={{ visible: { transition: { staggerChildren: 0.04, delayChildren: 0.08 } } }}
            >
              {[...NAV_LINKS, { href: "/contact", label: "Enquire" }].map((link) => (
                <motion.li
                  key={link.href}
                  variants={{
                    hidden: { opacity: 0, y: 28 },
                    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
                  }}
                  className="border-b border-gunmetal/60"
                >
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    aria-current={isActive(pathname, link.href) ? "page" : undefined}
                    className="flex items-baseline justify-between py-5 font-serif text-4xl text-moonlight"
                  >
                    {link.label}
                    {isActive(pathname, link.href) ? <span className="h-px w-8 bg-silver" aria-hidden /> : null}
                  </Link>
                </motion.li>
              ))}
            </motion.ul>
            <motion.p
              className="label text-smoke"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.2, duration: 0.6 } }}
            >
              Mixed media artist
            </motion.p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
