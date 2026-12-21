import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EnquireButton } from "@/components/EnquireButton";
import { Container } from "@/components/ui/Container";
import { Divider } from "@/components/ui/Divider";
import { Reveal } from "@/components/ui/Reveal";
import { DetailHero } from "@/components/works/DetailHero";
import { GalleryLightbox } from "@/components/works/GalleryLightbox";
import { getAdjacentArtworks, getAllArtworkSlugs, getArtworkBySlug } from "@/lib/data";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const slugs = await getAllArtworkSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const work = await getArtworkBySlug(slug);
  if (!work) return { title: "Work not found" };
  const description =
    work.short_description ||
    [work.medium, work.dimensions, work.year].filter(Boolean).join(", ") ||
    `${work.title}, an original work by Vinggz.`;
  return {
    title: work.title,
    description,
    alternates: { canonical: `/works/${work.slug}` },
    openGraph: {
      type: "article",
      title: `${work.title} | Vinggz`,
      description,
      images: work.cover_image ? [{ url: work.cover_image, alt: work.title }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${work.title} | Vinggz`,
      description,
      images: work.cover_image ? [work.cover_image] : undefined,
    },
  };
}

function paragraphs(text: string | null | undefined): string[] {
  return (text ?? "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export default async function ArtworkPage({ params }: Props) {
  const { slug } = await params;
  const work = await getArtworkBySlug(slug);
  if (!work) notFound();

  const { previous, next } = await getAdjacentArtworks(work.slug);
  const gallery = (work.gallery_images ?? []).filter(Boolean);
  const story = paragraphs(work.story);
  const facts = [
    { label: "Year", value: work.year ? String(work.year) : null },
    { label: "Medium", value: work.medium },
    { label: "Dimensions", value: work.dimensions },
  ].filter((f): f is { label: string; value: string } => Boolean(f.value));

  return (
    <article className="pb-28 lg:pb-0">
      <DetailHero src={work.cover_image} title={work.title} />

      <Container size="wide" className="relative mt-16 grid gap-16 lg:mt-24 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-24">
        <div className="flex flex-col gap-14">
          <Reveal className="flex flex-col gap-6">
            <Link href="/works" className="label link-draw w-fit text-smoke hover:text-moonlight">
              The Works
            </Link>
            <h1 className="font-serif text-5xl leading-[1.02] text-moonlight sm:text-6xl lg:text-7xl">
              {work.title}
            </h1>
            {facts.length ? (
              <p className="label text-silver">{facts.map((f) => f.value).join("  ·  ")}</p>
            ) : null}
          </Reveal>

          {work.short_description ? (
            <Reveal delay={0.04}>
              <p className="max-w-2xl font-serif text-2xl italic leading-relaxed text-moonlight/90 sm:text-3xl">
                {work.short_description}
              </p>
            </Reveal>
          ) : null}

          {story.length ? (
            <Reveal delay={0.08} className="max-w-[36rem]">
              <p className="label mb-6 text-smoke">The story</p>
              <div className="flex flex-col gap-6 font-serif text-xl leading-[1.85] text-moonlight/85">
                {story.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </Reveal>
          ) : null}

          {gallery.length ? (
            <div className="flex flex-col gap-8 pt-6">
              <Divider className="max-w-sm" />
              <GalleryLightbox images={gallery} title={work.title} />
            </div>
          ) : null}
        </div>

        {/* Desktop: sticky side card */}
        <aside className="hidden lg:block">
          <div className="sticky top-28 flex flex-col gap-8 border border-gunmetal bg-graphite/70 p-8 backdrop-blur">
            <p className="label text-smoke">Original work</p>
            <p className="font-serif text-3xl leading-tight text-moonlight">{work.title}</p>
            {facts.length ? (
              <dl className="flex flex-col divide-y divide-gunmetal border-y border-gunmetal">
                {facts.map((f) => (
                  <div key={f.label} className="flex justify-between gap-6 py-3">
                    <dt className="label text-smoke">{f.label}</dt>
                    <dd className="text-right font-serif text-lg text-moonlight/90">{f.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            <p className="text-base leading-relaxed text-smoke">
              Send a message on WhatsApp to ask about availability, viewing or commissions.
            </p>
            <EnquireButton title={work.title} label="Enquire Now" variant="solid-silver" size="lg" showIcon className="w-full" />
          </div>
        </aside>
      </Container>

      {/* Previous / next */}
      {previous && next ? (
        <Container size="wide" className="mt-32">
          <nav aria-label="More works" className="grid border-y border-gunmetal sm:grid-cols-2">
            <Link
              href={`/works/${previous.slug}`}
              className="group flex flex-col gap-3 border-b border-gunmetal py-10 sm:border-b-0 sm:border-r sm:pr-10"
            >
              <span className="label inline-flex items-center gap-3 text-smoke">
                <ArrowLeft strokeWidth={1} className="h-4 w-4 transition-transform duration-700 group-hover:-translate-x-1" />
                Previous work
              </span>
              <span className="font-serif text-3xl text-moonlight transition-colors duration-700 group-hover:text-silver">
                {previous.title}
              </span>
            </Link>
            <Link
              href={`/works/${next.slug}`}
              className="group flex flex-col items-end gap-3 py-10 text-right sm:pl-10"
            >
              <span className="label inline-flex items-center gap-3 text-smoke">
                Next work
                <ArrowRight strokeWidth={1} className="h-4 w-4 transition-transform duration-700 group-hover:translate-x-1" />
              </span>
              <span className="font-serif text-3xl text-moonlight transition-colors duration-700 group-hover:text-silver">
                {next.title}
              </span>
            </Link>
          </nav>
        </Container>
      ) : null}

      {/* Mobile: sticky enquire bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gunmetal bg-graphite/85 px-5 py-4 backdrop-blur-xl lg:hidden">
        <div className="flex items-center justify-between gap-4">
          <p className="min-w-0 truncate font-serif text-lg text-moonlight">{work.title}</p>
          <EnquireButton title={work.title} label="Enquire Now" variant="solid-silver" size="sm" className="shrink-0" />
        </div>
      </div>
    </article>
  );
}
