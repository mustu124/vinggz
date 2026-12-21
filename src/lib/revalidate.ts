import "server-only";

import { revalidatePath, updateTag } from "next/cache";
import { CONTENT_TAG } from "@/lib/supabase/server";

/**
 * After any admin write: expire the cached Supabase reads immediately and
 * refresh the public pages that show them.
 */
export function revalidatePublic(extraPaths: string[] = []) {
  updateTag(CONTENT_TAG);
  for (const p of ["/", "/works", "/instagram", "/press", "/about", "/founders", "/contact", ...extraPaths]) {
    revalidatePath(p);
  }
  revalidatePath("/works/[slug]", "page");
  revalidatePath("/sitemap.xml");
}
