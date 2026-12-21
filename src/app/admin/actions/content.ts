"use server";

import { assertAdmin, NOT_AUTHORISED, type ActionResult } from "@/lib/auth";
import { revalidatePublic } from "@/lib/revalidate";
import { siteContentSchemas } from "@/lib/schemas";
import type { SiteContentKey } from "@/lib/types";
import { dbMessage, zodMessage } from "./shared";

/** Validates one site_content record against its form schema and upserts it. */
export async function saveSiteContent(key: SiteContentKey, value: unknown): Promise<ActionResult> {
  const admin = await assertAdmin();
  if (!admin) return NOT_AUTHORISED;
  const schema = siteContentSchemas[key];
  if (!schema) return { ok: false, error: "Unknown content section." };
  const parsed = schema.safeParse(value);
  if (!parsed.success) return { ok: false, error: zodMessage(parsed.error.issues) };

  let clean: Record<string, unknown> = parsed.data;
  if (key === "founders") {
    const v = parsed.data as { story: string[] };
    clean = { ...parsed.data, story: v.story.filter((p) => p.trim()) };
  }
  if (key === "about") {
    const v = parsed.data as { biography: string[]; materials: { label: string; value: string }[] };
    clean = {
      ...parsed.data,
      biography: v.biography.filter((p) => p.trim()),
      materials: v.materials.filter((m) => m.label.trim() && m.value.trim()),
    };
  }

  const { error } = await admin.supabase
    .from("site_content")
    .upsert({ key, value: clean, updated_at: new Date().toISOString() }, { onConflict: "key" });
  if (error) return { ok: false, error: dbMessage(error) };
  revalidatePublic();
  return { ok: true, message: "Saved." };
}
