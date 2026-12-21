import "server-only";

import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/server";
import type { InstagramPost } from "@/lib/types";
import { safeQuery } from "./safe";

export const getInstagramPosts = cache(async (limit?: number): Promise<InstagramPost[]> => {
  return safeQuery<InstagramPost[]>("getInstagramPosts", [], () => {
    let q = createPublicClient()
      .from("instagram_posts")
      .select("id, image_url, caption, post_url, sort_order, is_visible, created_at")
      .eq("is_visible", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (limit) q = q.limit(limit);
    return q;
  });
});
