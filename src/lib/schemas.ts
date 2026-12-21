import { z } from "zod";
import { PRESS_KINDS } from "@/lib/types";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep it under ${max} characters.`)
    .transform((v) => (v === "" ? null : v))
    .nullable();

const optionalUrl = z
  .string()
  .trim()
  .max(2000)
  .refine((v) => v === "" || /^https?:\/\/\S+$/i.test(v), "Enter a full link starting with https://")
  .transform((v) => (v === "" ? null : v))
  .nullable();

export const artworkSchema = z.object({
  title: z.string().trim().min(1, "A title is required.").max(160),
  slug: z
    .string()
    .trim()
    .min(1, "A slug is required.")
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens only."),
  medium: optionalText(160),
  dimensions: optionalText(80),
  year: z
    .union([z.number(), z.string()])
    .transform((v) => (v === "" || v === null ? null : Number(v)))
    .refine((v) => v === null || (Number.isInteger(v) && v >= 1900 && v <= 2100), "Enter a year such as 2025.")
    .nullable(),
  short_description: optionalText(400),
  story: optionalText(10000),
  cover_image: z.string().trim().min(1, "Upload a cover image."),
  gallery_images: z.array(z.string().min(1)).max(40),
  is_featured: z.boolean(),
  is_published: z.boolean(),
  sort_order: z.coerce.number().int().min(-100000).max(100000),
});
export type ArtworkInput = z.input<typeof artworkSchema>;
export type ArtworkOutput = z.output<typeof artworkSchema>;

export const instagramSchema = z.object({
  image_url: z.string().trim().min(1, "Upload an image."),
  caption: optionalText(600),
  post_url: optionalUrl,
  is_visible: z.boolean(),
  sort_order: z.coerce.number().int().min(-100000).max(100000),
});
export type InstagramInput = z.input<typeof instagramSchema>;

export const pressSchema = z.object({
  kind: z.enum(PRESS_KINDS),
  title: z.string().trim().min(1, "A title is required.").max(240),
  outlet: optionalText(160),
  url: optionalUrl,
  published_on: z
    .string()
    .trim()
    .refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), "Pick a date.")
    .transform((v) => (v === "" ? null : v))
    .nullable(),
  logo_image: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : v))
    .nullable(),
  is_visible: z.boolean(),
  sort_order: z.coerce.number().int().min(-100000).max(100000),
});
export type PressInput = z.input<typeof pressSchema>;

/* ---------- site_content ---------- */

const str = (max: number) => z.string().trim().max(max).optional().default("");

export const heroContentSchema = z.object({
  headline: str(160),
  subline: str(120),
  primary_button_label: str(40),
});

export const aboutContentSchema = z.object({
  headline: str(160),
  biography: z.array(z.string().trim().max(3000)).max(12).default([]),
  statement: str(1200),
  portrait_url: str(2000),
  materials: z
    .array(z.object({ label: z.string().trim().max(60), value: z.string().trim().max(300) }))
    .max(8)
    .default([]),
});

export const contactContentSchema = z.object({
  email: z
    .string()
    .trim()
    .max(200)
    .refine((v) => v === "" || z.email().safeParse(v).success, "Enter a valid email address.")
    .optional()
    .default(""),
  location: str(200),
});

export const socialContentSchema = z.object({
  bio_line: str(300),
  follower_count: str(20),
  handle_display: str(60),
  highlights_note: str(200),
});

export const pressKitContentSchema = z.object({
  url: str(2000),
  file_name: str(200),
});

export const foundersContentSchema = z.object({
  name: str(120),
  role: str(120),
  image_url: str(2000),
  story: z.array(z.string().trim().max(3000)).max(12).default([]),
  quote: str(600),
});

export const homepageFeaturedSchema = z.object({
  artwork_ids: z.array(z.string().uuid()).max(24).default([]),
});

export const siteContentSchemas = {
  hero: heroContentSchema,
  about: aboutContentSchema,
  contact: contactContentSchema,
  social: socialContentSchema,
  press_kit: pressKitContentSchema,
  homepage_featured: homepageFeaturedSchema,
  founders: foundersContentSchema,
} as const;
