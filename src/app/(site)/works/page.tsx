import type { Metadata } from "next";
import { EnquiryCallout } from "@/components/home/EnquiryCallout";
import { ImagePlaceholder } from "@/components/ui/ArtworkImage";
import { Container } from "@/components/ui/Container";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { WorksGallery } from "@/components/works/WorksGallery";
import { getArtworks } from "@/lib/data";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "The Works",
  description: "Original mixed-media works by Vinggz. Enquire about any piece on WhatsApp.",
  alternates: { canonical: "/works" },
};

export default async function WorksPage() {
  const works = await getArtworks();

  return (
    <>
      <Container size="wide" className="pt-40 pb-16 sm:pt-48">
        <SectionTitle as="h1" label="Portfolio" title="The" accent="Works">
          Each piece is original and one of a kind. Select a work to read its story, or enquire directly.
        </SectionTitle>
      </Container>

      <Container size="wide">
        {works.length ? (
          <WorksGallery works={works} />
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="relative aspect-[4/5]">
                <ImagePlaceholder note="Coming soon" />
              </div>
            ))}
          </div>
        )}
      </Container>

      <EnquiryCallout />
    </>
  );
}
