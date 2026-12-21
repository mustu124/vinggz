import type { MetadataRoute } from "next";
import { getArtworks } from "@/lib/data";
import { getSiteUrl } from "@/lib/env";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const now = new Date();
  const pages = ["", "/works", "/about", "/founders", "/instagram", "/press", "/contact"].map((p) => ({
    url: `${base}${p}`,
    lastModified: now,
    changeFrequency: p === "" || p === "/works" ? ("weekly" as const) : ("monthly" as const),
    priority: p === "" ? 1 : p === "/works" ? 0.9 : 0.6,
  }));
  const works = (await getArtworks()).map((w) => ({
    url: `${base}/works/${w.slug}`,
    lastModified: new Date(w.updated_at || w.created_at),
    changeFrequency: "monthly" as const,
    priority: 0.8,
    images: w.cover_image ? [w.cover_image] : undefined,
  }));
  return [...pages, ...works];
}
