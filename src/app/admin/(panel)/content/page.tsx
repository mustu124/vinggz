import type { Metadata } from "next";
import Link from "next/link";
import { ContentEditor } from "@/components/admin/ContentEditor";
import { DbNotice, PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { SITE_CONTENT_KEYS, type Artwork, type SiteContentMap } from "@/lib/types";

export const metadata: Metadata = { title: "Site Content" };

const SECTIONS = [
  ["hero", "Hero"],
  ["homepage_featured", "Homepage featured"],
  ["about", "About"],
  ["founders", "Founders"],
  ["social", "Social"],
  ["contact", "Contact"],
  ["press_kit", "Press kit"],
] as const;

export default async function AdminContentPage() {
  const { supabase } = await requireAdmin();
  const [rows, works] = await Promise.all([
    supabase.from("site_content").select("key, value").in("key", SITE_CONTENT_KEYS),
    supabase.from("artworks").select("*").order("sort_order", { ascending: true }),
  ]);

  const map = new Map((rows.data ?? []).map((r) => [r.key as string, r.value]));
  const pick = <K extends keyof SiteContentMap>(k: K) => {
    const v = map.get(k);
    return (v && typeof v === "object" ? v : {}) as SiteContentMap[K];
  };
  const error = rows.error ?? works.error;

  return (
    <>
      <PageHeader title="Site Content" description="The words and images around the works. Each section saves on its own." />
      {error ? <DbNotice error={error.message} /> : null}
      <nav aria-label="Sections" className="mb-8 flex flex-wrap gap-2">
        {SECTIONS.map(([id, label]) => (
          <Link key={id} href={`#${id}`} className="border border-gunmetal px-3 py-1.5 text-[11px] uppercase tracking-[0.18em] text-smoke hover:border-silver hover:text-moonlight">
            {label}
          </Link>
        ))}
      </nav>
      <ContentEditor
        content={{
          hero: pick("hero"),
          about: pick("about"),
          contact: pick("contact"),
          social: pick("social"),
          press_kit: pick("press_kit"),
          homepage_featured: pick("homepage_featured"),
          founders: pick("founders"),
        }}
        artworks={(works.data ?? []) as Artwork[]}
      />
    </>
  );
}
