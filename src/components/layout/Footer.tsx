import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { InstagramGlyph, WhatsAppGlyph } from "@/components/ui/icons";
import { StaticWing } from "@/components/ui/Wing";
import { Wordmark } from "@/components/ui/Wordmark";
import { env } from "@/lib/env";
import { enquiryUrl } from "@/lib/whatsapp";
import { NAV_LINKS } from "@/lib/nav";

export function Footer({ statement }: { statement?: string }) {
  const year = new Date().getFullYear();
  return (
    <footer className="relative mt-32 overflow-hidden border-t border-gunmetal bg-obsidian">
      {/* Faint large feather bleeding off the right edge */}
      <StaticWing
        openness={0.85}
        className="pointer-events-none absolute -right-40 -bottom-24 w-[720px] max-w-none opacity-[0.07] sm:-right-24 lg:w-[960px]"
      />
      <Container size="wide" className="relative py-20 sm:py-24">
        <div className="grid gap-14 md:grid-cols-[1.4fr_1fr_1fr]">
          <div className="flex flex-col gap-6">
            <Link href="/" aria-label="Vinggz, home" className="block w-40 text-moonlight">
              <Wordmark className="w-full" />
            </Link>
            <p className="max-w-sm font-serif text-xl italic leading-relaxed text-smoke">
              {statement || "Where shadow holds the light."}
            </p>
          </div>

          <nav aria-label="Footer" className="flex flex-col gap-4">
            <p className="label text-smoke">Explore</p>
            <ul className="flex flex-col gap-3">
              {[...NAV_LINKS, { href: "/contact", label: "Enquire" }].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="link-draw font-serif text-lg text-moonlight/90 hover:text-moonlight">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex flex-col gap-4">
            <p className="label text-smoke">Connect</p>
            <ul className="flex flex-col gap-3">
              {env.instagramUrl ? (
                <li>
                  <a
                    href={env.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-draw inline-flex items-center gap-3 font-serif text-lg text-moonlight/90 hover:text-moonlight"
                  >
                    <InstagramGlyph className="h-4 w-4 text-silver" />
                    {env.instagramHandle ? `@${env.instagramHandle}` : "Instagram"}
                  </a>
                </li>
              ) : null}
              <li>
                <a
                  href={enquiryUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-draw inline-flex items-center gap-3 font-serif text-lg text-moonlight/90 hover:text-moonlight"
                >
                  <WhatsAppGlyph className="h-4 w-4 text-silver" />
                  WhatsApp
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-20 flex flex-col justify-between gap-4 border-t border-gunmetal pt-8 sm:flex-row sm:items-center">
          <p className="label text-smoke">© {year} Vinggz</p>
          <p className="label text-smoke">Original works. Enquiries by WhatsApp.</p>
        </div>
      </Container>
    </footer>
  );
}
