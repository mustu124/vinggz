import type { Metadata } from "next";
import { LatestCard, PressSection } from "@/components/PressSection";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { getPressMentions, getSiteContent } from "@/lib/data";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Visibility",
  description: "Exhibitions, press, awards and features for the artist Vinggz.",
  alternates: { canonical: "/press" },
};

export default async function PressPage() {
  const [items, pressKit] = await Promise.all([getPressMentions(), getSiteContent("press_kit")]);
  const latest = items[0];

  return (
    <>
      <Container size="default" className="pt-40 sm:pt-48">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
          <SectionTitle as="h1" label="Visibility" title="Visibility">
            Exhibitions, press and recognition
          </SectionTitle>
          {pressKit.url ? (
            <Reveal>
              <Button href={pressKit.url} external variant="ghost-line">
                Press kit
              </Button>
            </Reveal>
          ) : null}
        </div>
      </Container>

      <Container size="default" className="mt-16 flex flex-col gap-20">
        {latest ? (
          <Reveal>
            <LatestCard item={latest} />
          </Reveal>
        ) : null}

        {items.length ? (
          <PressSection items={items} />
        ) : (
          <Reveal className="border-y border-gunmetal py-20 text-center">
            <p className="font-serif text-3xl italic text-moonlight">Exhibitions and press will be listed here soon.</p>
            <p className="label mt-4 text-smoke">For press enquiries, use the Enquire page.</p>
          </Reveal>
        )}
      </Container>
    </>
  );
}
