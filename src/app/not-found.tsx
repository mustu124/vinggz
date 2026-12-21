import Link from "next/link";
import { StaticWing } from "@/components/ui/Wing";
import { Wordmark } from "@/components/ui/Wordmark";

/** Fallback for URLs outside every route (the site shell is not available here). */
export default function RootNotFound() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center gap-8 overflow-hidden px-6 text-center">
      <StaticWing openness={0.4} className="pointer-events-none absolute top-1/2 left-1/2 w-[560px] max-w-none -translate-x-1/2 -translate-y-1/2 opacity-10" />
      <Link href="/" aria-label="Vinggz, home" className="w-40 text-moonlight">
        <Wordmark className="w-full" />
      </Link>
      <p className="label text-smoke">Page not found</p>
      <h1 className="font-serif text-5xl text-moonlight">
        This page has <span className="font-script text-silver">flown</span>
      </h1>
      <Link href="/works" className="label link-draw text-silver hover:text-moonlight">
        View the Works
      </Link>
    </main>
  );
}
