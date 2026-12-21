import type { Artwork } from "@/lib/types";

/**
 * Built-in catalogue of the studio's works, with images in /public/images/works.
 *
 * Used only while the database has no artworks (see artworks.ts). Once works
 * exist in Supabase (added in /admin, or by running supabase/seed_artworks.sql,
 * which inserts these same entries), the database takes over completely.
 *
 * Titles are working titles and can be renamed in the admin panel. Years come
 * from the photo dates; null where the photo carried no date.
 */
type Entry = Pick<Artwork, "slug" | "title" | "medium" | "year" | "short_description" | "cover_image"> & {
  gallery?: string[];
  featured?: boolean;
};

const img = (name: string) => `/images/works/${name}.webp`;

const ENTRIES: Entry[] = [
  {
    slug: "ocean-geode",
    title: "Ocean Geode",
    medium: "Resin, crystals and calligraphy on panel",
    year: 2022,
    short_description:
      "Deep blue resin poured in rings like a cut geode, edged in crystal, with calligraphy at its heart.",
    cover_image: img("ocean-geode"),
    featured: true,
  },
  {
    slug: "pressed-botanical-series",
    title: "Pressed Botanical Series",
    medium: "Pressed flowers in framed resin",
    year: 2025,
    short_description: "Wild flowers and leaves held in clear resin, each panel framed in warm oak.",
    cover_image: img("pressed-botanical-series"),
    gallery: [img("pressed-botanical-series-2"), img("pressed-botanical-series-3")],
    featured: true,
  },
  {
    slug: "crimson-figure",
    title: "Crimson Figure",
    medium: "Acrylic and line work on canvas",
    year: 2026,
    short_description: "A single figure in deep crimson, drawn in one confident gesture against a pale ground.",
    cover_image: img("crimson-figure"),
    featured: true,
  },
  {
    slug: "pearl-geode",
    title: "Pearl Geode",
    medium: "Resin, crystals and calligraphy",
    year: 2024,
    short_description: "Pearl-white resin with a free, organic edge, circled by rings of calligraphy.",
    cover_image: img("pearl-geode"),
    gallery: [img("pearl-geode-2")],
    featured: true,
  },
  {
    slug: "floral-resin-tabletop-duo",
    title: "Floral Resin Tabletop Duo",
    medium: "Pressed flowers in resin on a stone base",
    year: null,
    short_description: "A round table top filled with pressed blossoms, set on a deep green column base.",
    cover_image: img("floral-resin-tabletop-duo"),
    featured: true,
  },
  {
    slug: "ember-horizon",
    title: "Ember Horizon",
    medium: "Acrylic on canvas",
    year: 2026,
    short_description: "A horizon of fire and blush light breaking over a cool, rolling sea.",
    cover_image: img("ember-horizon"),
    featured: true,
  },
  {
    slug: "aqua-calligraphy",
    title: "Aqua Calligraphy",
    medium: "Resin and Arabic calligraphy on canvas",
    year: 2023,
    short_description: "Calligraphy in burnished gold, set over sweeping currents of aqua and white resin.",
    cover_image: img("aqua-calligraphy"),
  },
  {
    slug: "rose-geode-mirror",
    title: "Rose Geode Mirror",
    medium: "Resin and crystals around a mirror",
    year: 2025,
    short_description: "A mirror framed in blush and gold resin, its edge shaped like the inside of a stone.",
    cover_image: img("rose-geode-mirror"),
  },
  {
    slug: "olive-grid",
    title: "Olive Grid",
    medium: "Textured mixed media on canvas",
    year: 2026,
    short_description: "Raised squares of olive and stone, arranged in a quiet, tactile rhythm.",
    cover_image: img("olive-grid"),
  },
  {
    slug: "terracotta-line",
    title: "Terracotta Line",
    medium: "Textured acrylic on canvas",
    year: 2025,
    short_description: "Terracotta, black and chalk white, joined by a single wandering line.",
    cover_image: img("terracotta-line"),
  },
  {
    slug: "quiet-texture",
    title: "Quiet Texture",
    medium: "Textured mixed media, framed",
    year: 2026,
    short_description: "Layers of plaster-like texture in soft neutrals, made to be seen in raking light.",
    cover_image: img("quiet-texture"),
  },
  {
    slug: "botanical-coffee-table",
    title: "Botanical Coffee Table",
    medium: "Pressed botanicals in resin, metal legs",
    year: 2022,
    short_description: "A low table with ferns and leaves suspended in clear resin.",
    cover_image: img("botanical-coffee-table"),
  },
  {
    slug: "geode-plaque-collection",
    title: "Geode Plaque Collection",
    medium: "Resin, crystals and calligraphy",
    year: 2024,
    short_description: "A set of small round geode plaques in blues, greens and white, shown on easels.",
    cover_image: img("geode-plaque-collection"),
  },
  {
    slug: "depend-only-on-god",
    title: "Depend Only on God",
    medium: "Resin and lettering on a wooden board",
    year: 2023,
    short_description: "A wooden board with a resin wave at its foot and a saying of Imam Ali (a.s.).",
    cover_image: img("depend-only-on-god"),
  },
];

const EPOCH = "2026-01-01T00:00:00.000Z";

export const CATALOG: Artwork[] = ENTRIES.map((e, i) => ({
  id: `catalog-${e.slug}`,
  slug: e.slug,
  title: e.title,
  medium: e.medium,
  dimensions: null,
  year: e.year,
  short_description: e.short_description,
  story: null,
  cover_image: e.cover_image,
  gallery_images: e.gallery ?? [],
  is_featured: Boolean(e.featured),
  is_published: true,
  sort_order: i * 10,
  created_at: EPOCH,
  updated_at: EPOCH,
}));

