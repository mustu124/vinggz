import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { DbNotice, PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const { supabase } = await requireAdmin();
  const count = (table: string, filter?: [string, boolean]) => {
    let q = supabase.from(table).select("id", { count: "exact", head: true });
    if (filter) q = q.eq(filter[0], filter[1]);
    return q;
  };
  const [all, published, featured, insta, press] = await Promise.all([
    count("artworks"),
    count("artworks", ["is_published", true]),
    count("artworks", ["is_featured", true]),
    count("instagram_posts"),
    count("press_mentions"),
  ]);
  const error = [all, published, featured, insta, press].find((r) => r.error)?.error;

  const cards = [
    { label: "Artworks", value: all.count, href: "/admin/artworks", note: `${featured.count ?? 0} featured` },
    { label: "Published", value: published.count, href: "/admin/artworks", note: `${(all.count ?? 0) - (published.count ?? 0)} hidden` },
    { label: "Instagram posts", value: insta.count, href: "/admin/instagram", note: "Added manually" },
    { label: "Press entries", value: press.count, href: "/admin/press", note: "Exhibitions, press, awards" },
  ];
  const quick = [
    { label: "Add an artwork", href: "/admin/artworks/new" },
    { label: "Add an Instagram post", href: "/admin/instagram" },
    { label: "Add a press entry", href: "/admin/press" },
    { label: "Edit the About page", href: "/admin/content#about" },
    { label: "Edit the Founders page", href: "/admin/content#founders" },
    { label: "Choose homepage featured works", href: "/admin/content#homepage_featured" },
  ];

  return (
    <>
      <PageHeader title="Dashboard" description="An overview of the studio's website content." />
      {error ? <DbNotice error={error.message} /> : null}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="group flex flex-col gap-3 border border-gunmetal bg-graphite p-6 transition-colors hover:border-silver/60">
            <span className="text-[11px] uppercase tracking-[0.2em] text-smoke">{c.label}</span>
            <span className="font-serif text-5xl text-moonlight">{c.value ?? "—"}</span>
            <span className="text-xs text-smoke">{c.note}</span>
          </Link>
        ))}
      </div>
      <h2 className="mt-14 mb-5 text-[11px] uppercase tracking-[0.2em] text-smoke">Quick links</h2>
      <ul className="grid gap-px border border-gunmetal bg-gunmetal sm:grid-cols-2 xl:grid-cols-3">
        {quick.map((q) => (
          <li key={q.href} className="bg-obsidian">
            <Link href={q.href} className="group flex items-center justify-between px-5 py-4 text-sm text-moonlight transition-colors hover:bg-graphite">
              {q.label}
              <ArrowUpRight className="h-4 w-4 text-smoke transition-colors group-hover:text-moonlight" strokeWidth={1.4} />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
