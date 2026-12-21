import "server-only";

import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/server";
import type { PressMention } from "@/lib/types";
import { safeQuery } from "./safe";

/** Visible entries, most recent first (undated entries last, then by sort order). */
export const getPressMentions = cache(async (limit?: number): Promise<PressMention[]> => {
  return safeQuery<PressMention[]>("getPressMentions", [], () => {
    let q = createPublicClient()
      .from("press_mentions")
      .select("id, kind, title, outlet, url, published_on, logo_image, sort_order, is_visible, created_at")
      .eq("is_visible", true)
      .order("published_on", { ascending: false, nullsFirst: false })
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (limit) q = q.limit(limit);
    return q;
  });
});
