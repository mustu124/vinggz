"use server";

import { z } from "zod";
import { assertAdmin, NOT_AUTHORISED, type ActionResult } from "@/lib/auth";
import { revalidatePublic } from "@/lib/revalidate";
import { instagramSchema, type InstagramInput } from "@/lib/schemas";
import { dbMessage, removeStorageFiles, zodMessage } from "./shared";

export async function saveInstagramPost(id: string | null, input: InstagramInput): Promise<ActionResult> {
  const admin = await assertAdmin();
  if (!admin) return NOT_AUTHORISED;
  if (id !== null && !z.string().uuid().safeParse(id).success) return { ok: false, error: "Invalid post." };
  const parsed = instagramSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: zodMessage(parsed.error.issues) };

  let previousImage: string | null = null;
  if (id) {
    const { data } = await admin.supabase.from("instagram_posts").select("image_url").eq("id", id).maybeSingle();
    previousImage = data?.image_url ?? null;
  }
  const { error } = id
    ? await admin.supabase.from("instagram_posts").update(parsed.data).eq("id", id)
    : await admin.supabase.from("instagram_posts").insert(parsed.data);
  if (error) return { ok: false, error: dbMessage(error) };
  if (previousImage && previousImage !== parsed.data.image_url) await removeStorageFiles([previousImage]);

  revalidatePublic();
  return { ok: true, message: id ? "Post saved." : "Post added." };
}

export async function deleteInstagramPost(id: string): Promise<ActionResult> {
  const admin = await assertAdmin();
  if (!admin) return NOT_AUTHORISED;
  if (!z.string().uuid().safeParse(id).success) return { ok: false, error: "Invalid post." };
  const { data } = await admin.supabase.from("instagram_posts").select("image_url").eq("id", id).maybeSingle();
  const { error } = await admin.supabase.from("instagram_posts").delete().eq("id", id);
  if (error) return { ok: false, error: dbMessage(error) };
  await removeStorageFiles([data?.image_url]);
  revalidatePublic();
  return { ok: true, message: "Post deleted." };
}
