"use server";

import { z } from "zod";
import { assertAdmin, NOT_AUTHORISED, type ActionResult } from "@/lib/auth";
import { BUCKET_NAME } from "@/lib/bucket";
import { revalidatePublic } from "@/lib/revalidate";
import { artworkSchema, type ArtworkInput } from "@/lib/schemas";
import { createAdminClient } from "@/lib/supabase/admin";
import { dbMessage, removeStorageFiles, zodMessage } from "./shared";

export async function saveArtwork(id: string | null, input: ArtworkInput): Promise<ActionResult<{ id: string; slug: string }>> {
  const admin = await assertAdmin();
  if (!admin) return NOT_AUTHORISED;
  if (id !== null && !z.string().uuid().safeParse(id).success) return { ok: false, error: "Invalid artwork." };

  const parsed = artworkSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: zodMessage(parsed.error.issues) };
  const values = parsed.data;

  // Slug must be unique.
  const { data: clash } = await admin.supabase
    .from("artworks")
    .select("id")
    .eq("slug", values.slug)
    .neq("id", id ?? "00000000-0000-0000-0000-000000000000")
    .maybeSingle();
  if (clash) return { ok: false, error: "That slug is already used by another artwork." };

  let oldSlug: string | null = null;
  if (id) {
    const { data: before } = await admin.supabase.from("artworks").select("slug").eq("id", id).maybeSingle();
    oldSlug = before?.slug ?? null;
  }

  const query = id
    ? admin.supabase.from("artworks").update(values).eq("id", id).select("id, slug").single()
    : admin.supabase.from("artworks").insert(values).select("id, slug").single();
  const { data, error } = await query;
  if (error || !data) return { ok: false, error: dbMessage(error) };

  revalidatePublic([`/works/${data.slug}`, ...(oldSlug && oldSlug !== data.slug ? [`/works/${oldSlug}`] : [])]);
  return { ok: true, data: { id: data.id, slug: data.slug }, message: id ? "Artwork saved." : "Artwork created." };
}

/** Deletes the row and every Storage file that belongs to it. Title must be typed to confirm. */
export async function deleteArtwork(id: string, typedTitle: string): Promise<ActionResult> {
  const admin = await assertAdmin();
  if (!admin) return NOT_AUTHORISED;
  if (!z.string().uuid().safeParse(id).success) return { ok: false, error: "Invalid artwork." };

  const { data: work, error: readError } = await admin.supabase
    .from("artworks")
    .select("id, slug, title, cover_image, gallery_images")
    .eq("id", id)
    .maybeSingle();
  if (readError) return { ok: false, error: dbMessage(readError) };
  if (!work) return { ok: false, error: "This artwork no longer exists." };
  if (typedTitle.trim() !== work.title.trim()) return { ok: false, error: "The title you typed does not match." };

  const secret = createAdminClient();
  const { error } = await secret.from("artworks").delete().eq("id", id);
  if (error) return { ok: false, error: dbMessage(error) };

  // Referenced files, plus anything else uploaded under artworks/{slug}/.
  await removeStorageFiles([work.cover_image, ...(work.gallery_images ?? [])]);
  try {
    const folder = `artworks/${work.slug}`;
    const { data: files } = await secret.storage.from(BUCKET_NAME).list(folder, { limit: 1000 });
    if (files?.length) {
      await secret.storage.from(BUCKET_NAME).remove(files.map((f) => `${folder}/${f.name}`));
    }
  } catch {
    /* best effort */
  }

  revalidatePublic([`/works/${work.slug}`]);
  return { ok: true, message: `“${work.title}” was deleted.` };
}
