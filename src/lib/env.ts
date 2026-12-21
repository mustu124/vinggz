/**
 * Public environment values. NEXT_PUBLIC_* variables must be referenced
 * literally so Next.js can inline them in the browser bundle.
 */
export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabasePublishableKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "",
  artistName: process.env.NEXT_PUBLIC_ARTIST_NAME || "Vinggz",
  whatsappNumber: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, ""),
  whatsappDefaultMessage:
    process.env.NEXT_PUBLIC_WHATSAPP_DEFAULT_MESSAGE ||
    "Hello Vinggz, I would like to enquire about {title}.",
  instagramHandle: (process.env.NEXT_PUBLIC_INSTAGRAM_HANDLE ?? "").replace(/^@/, ""),
  instagramUrl: process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "",
};

export const hasSupabase = Boolean(env.supabaseUrl && env.supabasePublishableKey);

/** Absolute site URL for metadata. Falls back to Vercel's injected URL, then localhost. */
export function getSiteUrl(): string {
  if (env.siteUrl) return env.siteUrl.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}
