import type { Metadata } from "next";
import { Portrait } from "@/components/about/Portrait";
import { EnquiryCallout } from "@/components/home/EnquiryCallout";
import { Container } from "@/components/ui/Container";
import { Divider } from "@/components/ui/Divider";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { getSiteContent } from "@/lib/data";
import { FALLBACK } from "@/lib/data/fallbacks";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const founders = await getSiteContent("founders");
  const name = founders.name?.trim();
  return {
    title: "Founders",
    description: name
      ? `${name}, ${founders.role?.trim() || "founder"} of Vinggz: the story behind the studio.`
      : "The founder of Vinggz and the story behind the studio.",
    alternates: { canonical: "/founders" },
  };
}

export default async function FoundersPage() {
  const founders = await getSiteContent("founders");
  const hasStory = Boolean(founders.story?.some((p) => p.trim()));
  const name = founders.name?.trim() || FALLBACK.founders.name;
  const role = founders.role?.trim() || FALLBACK.founders.role;
  const story = hasStory ? founders.story!.filter((p) => p.trim()) : FALLBACK.founders.story;
  const quote = founders.quote?.trim() || (hasStory ? "" : FALLBACK.founders.quote);

  return (
    <>
      <Container size="wide" className="grid items-start gap-14 pt-36 sm:pt-44 lg:grid-cols-[45fr_55fr] lg:gap-24">
        {/* Portrait: first on mobile, left column (about 45%) on desktop */}
        <Reveal className="lg:sticky lg:top-28">
          <Portrait src={founders.image_url || FALLBACK.founders.image} alt={`Portrait of ${name}`} fallback="frame"
            contain
            className="relative aspect-[5/6] w-full overflow-hidden border border-gunmetal bg-graphite"
          />
        </Reveal>

        <div className="flex flex-col gap-12 lg:pt-12">
          <Reveal className="flex flex-col gap-5">
            <p className="label text-smoke">Founders</p>
            <h1 className="font-serif text-5xl leading-[1.02] text-moonlight sm:text-7xl">{name}</h1>
            <p className="label text-silver">{role}</p>
          </Reveal>

          <RevealGroup className="flex max-w-[36rem] flex-col gap-6 font-serif text-xl leading-[1.85] text-moonlight/85">
            {story.map((p, i) => (
              <RevealItem key={i}>
                <p className={i === 0 ? "drop-cap" : undefined}>{p}</p>
              </RevealItem>
            ))}
          </RevealGroup>

          {quote ? (
            <Reveal>
              <figure className="flex max-w-[36rem] flex-col gap-6 pt-4">
                <Divider className="max-w-xs" />
                <blockquote className="font-serif text-3xl italic leading-snug text-moonlight sm:text-4xl">
                  &ldquo;{quote}&rdquo;
                </blockquote>
                <figcaption className="font-script text-3xl text-silver">{name}</figcaption>
              </figure>
            </Reveal>
          ) : null}
        </div>
      </Container>

      <EnquiryCallout />
    </>
  );
}
