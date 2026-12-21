import type { Metadata } from "next";
import { Portrait } from "@/components/about/Portrait";
import { EnquiryCallout } from "@/components/home/EnquiryCallout";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Divider } from "@/components/ui/Divider";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { getSiteContent } from "@/lib/data";
import { FALLBACK } from "@/lib/data/fallbacks";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "About the Artist",
  description: "Biography, artist statement and practice of the mixed-media artist Vinggz.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const about = await getSiteContent("about");
  const biography = about.biography?.filter((p) => p.trim()).length ? about.biography : FALLBACK.biography;
  const statement = about.statement || FALLBACK.statement;
  const materials = about.materials?.filter((m) => m.label && m.value).length
    ? about.materials
    : FALLBACK.materials;

  return (
    <>
      <Container size="wide" className="grid items-start gap-16 pt-36 sm:pt-44 lg:grid-cols-[1fr_1fr] lg:gap-24">
        <Reveal variant="mask" className="lg:sticky lg:top-28">
          <Portrait src={about.portrait_url} alt="Portrait of the artist Vinggz" />
        </Reveal>

        <div className="flex flex-col gap-14 lg:pt-16">
          <Reveal className="flex flex-col gap-5">
            <p className="label text-smoke">About the artist</p>
            <h1 className="font-serif text-5xl leading-[1.02] text-moonlight sm:text-7xl">
              Vinggz<span className="block font-script text-[0.8em] text-silver">in the studio</span>
            </h1>
          </Reveal>

          <RevealGroup className="flex max-w-[36rem] flex-col gap-6 font-serif text-xl leading-[1.85] text-moonlight/85">
            {biography!.map((p, i) => (
              <RevealItem key={i}>
                <p className={i === 0 ? "drop-cap" : undefined}>{p}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </Container>

      {/* Artist statement */}
      <Container size="default" className="mt-32 sm:mt-44">
        <figure className="flex flex-col items-center gap-10 text-center">
          <Divider className="max-w-sm" />
          <p className="label text-smoke">Artist statement</p>
          <Reveal>
            <blockquote className="max-w-4xl font-serif text-3xl italic leading-[1.35] text-moonlight sm:text-5xl">
              &ldquo;{statement}&rdquo;
            </blockquote>
          </Reveal>
          <figcaption className="font-script text-4xl text-silver">Vinggz</figcaption>
        </figure>
      </Container>

      {/* Materials and practice */}
      <Container size="default" className="mt-32 sm:mt-44">
        <Reveal className="mb-12 flex flex-col gap-4">
          <p className="label text-smoke">Materials and practice</p>
          <h2 className="font-serif text-4xl text-moonlight sm:text-5xl">How the work is made</h2>
        </Reveal>
        <RevealGroup as="dl" className="grid border-t border-gunmetal md:grid-cols-3">
          {materials!.map((m) => (
            <RevealItem
              key={m.label}
              className="flex flex-col gap-4 border-b border-gunmetal py-10 md:border-b-0 md:border-r md:px-8 md:first:pl-0 md:last:border-r-0"
            >
              <dt className="label text-silver">{m.label}</dt>
              <dd className="font-serif text-2xl leading-snug text-moonlight/90">{m.value}</dd>
            </RevealItem>
          ))}
        </RevealGroup>

        <Reveal className="mt-20 flex flex-col items-start justify-between gap-6 border-y border-gunmetal py-10 sm:flex-row sm:items-center">
          <p className="font-serif text-2xl italic text-moonlight/90">
            Exhibitions, press and recognition are listed on the Visibility page.
          </p>
          <Button href="/press" variant="ghost-line">
            View visibility
          </Button>
        </Reveal>
      </Container>

      <EnquiryCallout />
    </>
  );
}
