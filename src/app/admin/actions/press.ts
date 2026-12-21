"use server";

import { z } from "zod";
import { assertAdmin, NOT_AUTHORISED, type ActionResult } from "@/lib/auth";
import { revalidatePublic } from "@/lib/revalidate";
import { pressSchema, type PressInput } from "@/lib/schemas";
import { dbMessage, removeStorageFiles, zodMessage } from "./shared";

export async function savePressMention(id: string | null, input: PressInput): Promise<ActionResult> {
  const admin = await assertAdmin();
  if (!admin) return NOT_AUTHORISED;
  if (id !== null && !z.string().uuid().safeParse(id).success) return { ok: false, error: "Invalid entry." };
  const parsed = pressSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: zodMessage(parsed.error.issues) };

  let previousLogo: string | null = null;
  if (id) {
    const { data } = await admin.supabase.from("press_mentions").select("logo_image").eq("id", id).maybeSingle();
    previousLogo = data?.logo_image ?? null;
  }
  const { error } = id
    ? await admin.supabase.from("press_mentions").update(parsed.data).eq("id", id)
    : await admin.supabase.from("press_mentions").insert(parsed.data);
  if (error) return { ok: false, error: dbMessage(error) };
  if (previousLogo && previousLogo !== parsed.data.logo_image) await removeStorageFiles([previousLogo]);

  revalidatePublic();
  return { ok: true, message: id ? "Entry saved." : "Entry added." };
}

export async function deletePressMention(id: string): Promise<ActionResult> {
  const admin = await assertAdmin();
  if (!admin) return NOT_AUTHORISED;
  if (!z.string().uuid().safeParse(id).success) return { ok: false, error: "Invalid entry." };
  const { data } = await admin.supabase.from("press_mentions").select("logo_image").eq("id", id).maybeSingle();
  const { error } = await admin.supabase.from("press_mentions").delete().eq("id", id);
  if (error) return { ok: false, error: dbMessage(error) };
  await removeStorageFiles([data?.logo_image]);
  revalidatePublic();
  return { ok: true, message: "Entry deleted." };
}
