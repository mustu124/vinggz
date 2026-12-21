import type { Metadata } from "next";
import { InstagramSection } from "@/components/InstagramSection";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Divider } from "@/components/ui/Divider";
import { InstagramGlyph } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import { getInstagramPosts, getSiteContent } from "@/lib/data";
import { FALLBACK } from "@/lib/data/fallbacks";
import { env } from "@/lib/env";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Instagram",
  description: "Studio notes, works in progress and new pieces from Vinggz on Instagram.",
  alternates: { canonical: "/instagram" },
};

export default async function InstagramPage() {
  const [posts, social] = await Promise.all([getInstagramPosts(), getSiteContent("social")]);
  const handle = social.handle_display?.replace(/^@/, "") || env.instagramHandle;

  return (
    <>
      <Container size="wide" className="pt-40 sm:pt-48">
        <Reveal className="flex flex-col items-start justify-between gap-10 md:flex-row md:items-end">
          <div className="flex flex-col gap-5">
            <p className="label inline-flex items-center gap-3 text-smoke">
              <InstagramGlyph className="h-4 w-4 text-silver" /> Instagram
            </p>
            <h1 className="font-serif text-5xl leading-none text-moonlight sm:text-7xl">
              {handle ? `@${handle}` : "From the studio"}
            </h1>
          </div>
          {env.instagramUrl ? (
            <Button href={env.instagramUrl} variant="solid-silver" size="lg">
              Follow the studio
            </Button>
          ) : null}
        </Reveal>
      </Container>

      {/* Profile-style block */}
      <Container size="wide" className="mt-16">
        <Reveal
          delay={0.04}
          className="grid gap-10 border-y border-gunmetal py-10 md:grid-cols-[auto_1fr_auto] md:items-center md:gap-14"
        >
          <div className="flex items-center gap-6">
            <div className="flex h-20 w-20 items-center justify-center rounded-full border border-gunmetal bg-graphite">
              <span className="font-script text-3xl text-moonlight">V</span>
            </div>
            <div>
              <p className="font-serif text-2xl text-moonlight">{env.artistName}</p>
              <p className="label text-smoke">Mixed media artist</p>
            </div>
          </div>
          <p className="max-w-xl font-serif text-xl italic leading-relaxed text-moonlight/85">
            {social.bio_line || FALLBACK.socialBio}
          </p>
          {social.follower_count ? (
            <div className="flex flex-col md:items-end">
              <span className="font-serif text-4xl text-moonlight">{social.follower_count}</span>
              <span className="label text-smoke">Followers</span>
            </div>
          ) : null}
        </Reveal>
        <p className="label mt-6 text-smoke">
          {social.highlights_note || "Latest highlights from the studio, selected by the artist."}
        </p>
      </Container>

      <Container size="wide" className="mt-14">
        <InstagramSection posts={posts} profileUrl={env.instagramUrl} handle={handle} />
      </Container>

      <Container size="narrow" className="mt-28 flex flex-col items-center gap-8 text-center">
        <Divider className="max-w-xs" />
        <p className="font-serif text-2xl italic text-smoke">More of the process lives on Instagram.</p>
        {env.instagramUrl ? (
          <Button href={env.instagramUrl} variant="ghost-line">
            Open Instagram
          </Button>
        ) : null}
      </Container>
    </>
  );
}
