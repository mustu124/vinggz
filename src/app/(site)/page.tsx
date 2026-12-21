import dynamic from "next/dynamic";
import { InstagramSection } from "@/components/InstagramSection";
import { EnquiryCallout } from "@/components/home/EnquiryCallout";
import { FeaturedWorks } from "@/components/home/FeaturedWorks";
import { Hero } from "@/components/home/Hero";
import { PressPreview } from "@/components/home/PressPreview";
import { Statement } from "@/components/home/Statement";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionTitle } from "@/components/ui/SectionTitle";
import {
  getArtworks,
  getFeaturedArtworks,
  getInstagramPosts,
  getPressMentions,
  getSiteContent,
} from "@/lib/data";
import { FALLBACK } from "@/lib/data/fallbacks";
import { env } from "@/lib/env";

// Below-the-fold collage: its JS is split out and loaded lazily.
const LayersBlock = dynamic(() => import("@/components/home/LayersBlock").then((m) => m.LayersBlock));

export const revalidate = 60;

export default async function HomePage() {
  const [hero, about, featured, artworks, posts, press] = await Promise.all([
    getSiteContent("hero"),
    getSiteContent("about"),
    getFeaturedArtworks(),
    getArtworks(),
    getInstagramPosts(6),
    getPressMentions(3),
  ]);

  // Collage layers: gallery details first, then covers, from up to three works.
  const layerSources = artworks
    .flatMap((a) => [...(a.gallery_images ?? []), a.cover_image].map((src) => ({ src, alt: a.title })))
    .filter((l) => Boolean(l.src))
    .slice(0, 3);

  return (
    <>
      <Hero
        label={hero.subline || "Mixed media artist"}
        line={hero.headline || FALLBACK.heroHeadline}
        primaryLabel={hero.primary_button_label || "View the Works"}
      />

      <FeaturedWorks works={featured} />

      <Statement text={about.statement || FALLBACK.statement} attribution="Vinggz" />

      <LayersBlock layers={layerSources.length ? layerSources : [{ src: null, alt: "" }]} />

      {/* Instagram slot: latest six posts, added manually in the admin panel */}
      <section aria-label="Instagram" className="py-28 sm:py-36">
        <Container size="wide">
          <div className="mb-14 flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <SectionTitle
              label="Instagram"
              title={env.instagramHandle ? `@${env.instagramHandle}` : "From the studio"}
            />
            <div className="flex items-center gap-8">
              <Button href="/instagram" variant="text-link">
                See more
              </Button>
              {env.instagramUrl ? (
                <Button href={env.instagramUrl} variant="ghost-line" size="sm">
                  Follow the studio
                </Button>
              ) : null}
            </div>
          </div>
          <InstagramSection
            posts={posts}
            limit={6}
            profileUrl={env.instagramUrl}
            handle={env.instagramHandle}
          />
        </Container>
      </section>

      <PressPreview items={press} />

      <EnquiryCallout />
    </>
  );
}
