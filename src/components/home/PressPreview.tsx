import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { SectionTitle } from "@/components/ui/SectionTitle";
import type { PressMention } from "@/lib/types";
import { yearOf } from "@/lib/utils";

const KIND_LABEL: Record<PressMention["kind"], string> = {
  press: "Press",
  exhibition: "Exhibition",
  award: "Award",
  feature: "Feature",
};

/** The three most recent entries as minimal typographic lines. */
export function PressPreview({ items }: { items: PressMention[] }) {
  return (
    <section aria-label="Press and visibility" className="py-28 sm:py-36">
      <Container size="default">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionTitle label="Visibility" title="Exhibitions" accent="& press" />
          <Button href="/press" variant="text-link">
            All exhibitions and press
          </Button>
        </div>

        {items.length ? (
          <RevealGroup as="ul" className="mt-16 border-t border-gunmetal">
            {items.map((item) => {
              const row = (
                <span className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-2 py-8 sm:grid-cols-[8rem_1fr_auto]">
                  <span className="label col-span-2 text-smoke sm:col-span-1">
                    {[yearOf(item.published_on), KIND_LABEL[item.kind]].filter(Boolean).join("  ·  ")}
                  </span>
                  <span className="flex flex-col gap-1">
                    <span className="font-serif text-2xl text-moonlight transition-colors duration-700 group-hover:text-silver sm:text-3xl">
                      {item.title}
                    </span>
                    {item.outlet ? <span className="font-serif text-lg italic text-smoke">{item.outlet}</span> : null}
                  </span>
                  <ArrowUpRight
                    aria-hidden
                    strokeWidth={1}
                    className="h-6 w-6 text-smoke transition-transform duration-700 ease-wing group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-moonlight"
                  />
                </span>
              );
              return (
                <RevealItem as="li" key={item.id} className="border-b border-gunmetal">
                  {item.url ? (
                    <a href={item.url} target="_blank" rel="noopener noreferrer" className="group block">
                      {row}
                    </a>
                  ) : (
                    <Link href="/press" className="group block">
                      {row}
                    </Link>
                  )}
                </RevealItem>
              );
            })}
          </RevealGroup>
        ) : (
          <p className="mt-16 border-y border-gunmetal py-12 text-center font-serif text-2xl italic text-smoke">
            Exhibitions and press will be listed here soon.
          </p>
        )}
      </Container>
    </section>
  );
}
