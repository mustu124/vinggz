import "server-only";

import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/server";
import type { Artwork } from "@/lib/types";
import { CATALOG } from "./catalog";
import { getSiteContent } from "./content";
import { safeQuery } from "./safe";

const COLUMNS =
  "id, slug, title, medium, dimensions, year, short_description, story, cover_image, gallery_images, is_featured, is_published, sort_order, created_at, updated_at";

/**
 * All published artworks in display order. While the database holds no
 * artworks (or cannot be read), the built-in catalogue is shown instead.
 */
export const getArtworks = cache(async (): Promise<Artwork[]> => {
  const rows = await safeQuery<Artwork[]>("getArtworks", [], () =>
    createPublicClient()
      .from("artworks")
      .select(COLUMNS)
      .eq("is_published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false }),
  );
  return rows.length ? rows : CATALOG;
});

/**
 * Featured works for the homepage. Order of precedence:
 * 1. the list chosen in Admin > Site content > Homepage featured,
 * 2. artworks flagged is_featured,
 * 3. the first six published works.
 */
export const getFeaturedArtworks = cache(async (): Promise<Artwork[]> => {
  const [all, chosen] = await Promise.all([getArtworks(), getSiteContent("homepage_featured")]);
  const ids = chosen.artwork_ids ?? [];
  if (ids.length) {
    const byId = new Map(all.map((a) => [a.id, a]));
    const picked = ids.map((id) => byId.get(id)).filter((a): a is Artwork => Boolean(a));
    if (picked.length) return picked;
  }
  const flagged = all.filter((a) => a.is_featured);
  return flagged.length ? flagged : all.slice(0, 6);
});

/** One published artwork (from the same source as getArtworks). */
export const getArtworkBySlug = cache(async (slug: string): Promise<Artwork | null> => {
  const all = await getArtworks();
  return all.find((a) => a.slug === slug) ?? null;
});

export const getAllArtworkSlugs = cache(async (): Promise<string[]> => {
  return (await getArtworks()).map((a) => a.slug);
});

/** Previous / next published work around a slug, in display order. */
export async function getAdjacentArtworks(slug: string) {
  const all = await getArtworks();
  const i = all.findIndex((a) => a.slug === slug);
  if (i === -1 || all.length < 2) return { previous: null, next: null };
  return {
    previous: all[(i - 1 + all.length) % all.length],
    next: all[(i + 1) % all.length],
  };
}
