/** Mirrors supabase/migrations/001_init.sql */

export type Artwork = {
  id: string;
  slug: string;
  title: string;
  medium: string | null;
  dimensions: string | null;
  year: number | null;
  short_description: string | null;
  story: string | null;
  cover_image: string;
  gallery_images: string[] | null;
  is_featured: boolean | null;
  is_published: boolean | null;
  sort_order: number | null;
  created_at: string;
  updated_at: string;
};

export type InstagramPost = {
  id: string;
  image_url: string;
  caption: string | null;
  post_url: string | null;
  sort_order: number | null;
  is_visible: boolean | null;
  created_at: string;
};

export const PRESS_KINDS = ["press", "exhibition", "award", "feature"] as const;
export type PressKind = (typeof PRESS_KINDS)[number];

export type PressMention = {
  id: string;
  kind: PressKind;
  title: string;
  outlet: string | null;
  url: string | null;
  published_on: string | null;
  logo_image: string | null;
  sort_order: number | null;
  is_visible: boolean | null;
  created_at: string;
};

/* ---------- site_content values, one shape per key ---------- */

export type HeroContent = {
  headline?: string;
  subline?: string;
  primary_button_label?: string;
};

export type MaterialPair = { label: string; value: string };

export type AboutContent = {
  /** Page heading. Text after the first comma is set in the script face. */
  headline?: string;
  biography?: string[];
  statement?: string;
  portrait_url?: string;
  materials?: MaterialPair[];
};

export type ContactContent = {
  email?: string;
  location?: string;
};

export type SocialContent = {
  bio_line?: string;
  follower_count?: string;
  handle_display?: string;
  highlights_note?: string;
};

export type FoundersContent = {
  name?: string;
  role?: string;
  image_url?: string;
  story?: string[];
  quote?: string;
};

export type PressKitContent = {
  url?: string;
  file_name?: string;
};

export type HomepageFeaturedContent = {
  /** Ordered artwork ids. Empty = fall back to artworks.is_featured. */
  artwork_ids?: string[];
};

export type SiteContentMap = {
  hero: HeroContent;
  about: AboutContent;
  contact: ContactContent;
  social: SocialContent;
  press_kit: PressKitContent;
  homepage_featured: HomepageFeaturedContent;
  founders: FoundersContent;
};

export type SiteContentKey = keyof SiteContentMap;

export const SITE_CONTENT_KEYS: SiteContentKey[] = [
  "hero",
  "about",
  "contact",
  "social",
  "press_kit",
  "homepage_featured",
  "founders",
];

export type SiteContentRow<K extends SiteContentKey = SiteContentKey> = {
  key: K;
  value: SiteContentMap[K];
  updated_at: string;
};
