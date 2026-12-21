import { Footer } from "@/components/layout/Footer";
import { IntroLoader } from "@/components/layout/IntroLoader";
import { Navigation } from "@/components/layout/Navigation";
import { PageTransition } from "@/components/layout/PageTransition";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { getSiteContent } from "@/lib/data";

/** Public site shell. The admin panel lives outside this group and has its own layout. */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const hero = await getSiteContent("hero");
  return (
    <>
      <a
        href="#main"
        className="label fixed left-4 top-4 z-[110] -translate-y-24 bg-silver px-5 py-3 text-obsidian transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>
      <IntroLoader />
      <SmoothScroll />
      <ScrollProgress />
      <Navigation />
      <main id="main" tabIndex={-1} className="outline-none">
        <PageTransition>{children}</PageTransition>
      </main>
      <Footer statement={hero.headline} />
    </>
  );
}
