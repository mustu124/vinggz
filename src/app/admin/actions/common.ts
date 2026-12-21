"use server";

import { z } from "zod";
import { assertAdmin, NOT_AUTHORISED, type ActionResult } from "@/lib/auth";
import { revalidatePublic } from "@/lib/revalidate";
import { dbMessage, type Table } from "./shared";

const TABLES = ["artworks", "instagram_posts", "press_mentions"] as const;
const FLAGS: Record<Table, string[]> = {
  artworks: ["is_published", "is_featured"],
  instagram_posts: ["is_visible"],
  press_mentions: ["is_visible"],
};

/** Saves a new order: sort_order = position in the given id list. */
export async function reorderRows(table: Table, orderedIds: string[]): Promise<ActionResult> {
  const t = z.enum(TABLES).safeParse(table);
  const ids = z.array(z.string().uuid()).max(500).safeParse(orderedIds);
  if (!t.success || !ids.success) return { ok: false, error: "Invalid order." };
  const admin = await assertAdmin();
  if (!admin) return NOT_AUTHORISED;

  const results = await Promise.all(
    ids.data.map((id, index) => admin.supabase.from(t.data).update({ sort_order: index * 10 }).eq("id", id)),
  );
  const failed = results.find((r) => r.error);
  if (failed?.error) return { ok: false, error: dbMessage(failed.error) };
  revalidatePublic();
  return { ok: true };
}

/** Flips a boolean flag (published, featured, visible). */
export async function setFlag(table: Table, id: string, flag: string, value: boolean): Promise<ActionResult> {
  const t = z.enum(TABLES).safeParse(table);
  if (!t.success || !z.string().uuid().safeParse(id).success || !FLAGS[t.data].includes(flag)) {
    return { ok: false, error: "Invalid request." };
  }
  const admin = await assertAdmin();
  if (!admin) return NOT_AUTHORISED;
  const { error } = await admin.supabase.from(t.data).update({ [flag]: Boolean(value) }).eq("id", id);
  if (error) return { ok: false, error: dbMessage(error) };
  revalidatePublic();
  return { ok: true };
}
