import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { ArtworkForm } from "@/components/admin/ArtworkForm";
import { DbNotice, PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import type { Artwork } from "@/lib/types";

export const metadata: Metadata = { title: "Edit artwork" };

export default async function EditArtworkPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("artworks").select("*").eq("id", id).maybeSingle();
  if (error) return <DbNotice error={error.message} />;
  if (!data) notFound();
  const artwork = data as Artwork;
  return (
    <>
      <PageHeader title={artwork.title} description="Edit the details, images and visibility of this work." />
      <ArtworkForm key={artwork.updated_at} artwork={artwork} />
    </>
  );
}
