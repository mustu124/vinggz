import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArtworksManager } from "@/components/admin/ArtworksManager";
import { adminBtn, DbNotice, PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import type { Artwork } from "@/lib/types";

export const metadata: Metadata = { title: "Artworks" };

export default async function AdminArtworksPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("artworks")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  return (
    <>
      <PageHeader
        title="Artworks"
        description="All works, published and hidden. Use the arrows to change the order on the website."
        actions={
          <Link href="/admin/artworks/new" className={adminBtn.primary}>
            <Plus className="h-4 w-4" /> Add artwork
          </Link>
        }
      />
      {error ? <DbNotice error={error.message} /> : null}
      <ArtworksManager artworks={(data ?? []) as Artwork[]} />
    </>
  );
}
