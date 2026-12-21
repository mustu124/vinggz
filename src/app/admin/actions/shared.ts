import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { BUCKET_NAME } from "@/lib/bucket";
import { storagePathFromUrl } from "@/lib/storage-paths";

export type Table = "artworks" | "instagram_posts" | "press_mentions";

export function zodMessage(issues: { message: string; path: PropertyKey[] }[]) {
  const first = issues[0];
  return first ? `${first.path.join(".") || "Form"}: ${first.message}` : "Please check the form.";
}

export function dbMessage(error: { message: string; code?: string } | null | undefined) {
  if (!error) return "Something went wrong.";
  if (error.code === "23505") return "That slug is already used by another artwork.";
  if (/permission denied/i.test(error.message))
    return "Database permission denied. Run supabase/migrations/002_grants.sql in the SQL editor.";
  if (/row-level security/i.test(error.message)) return "Not authorised to change this record.";
  return error.message;
}

/** Best-effort removal of Storage files referenced by public URLs. */
export async function removeStorageFiles(urls: (string | null | undefined)[]) {
  const paths = Array.from(new Set(urls.map(storagePathFromUrl).filter((p): p is string => Boolean(p))));
  if (!paths.length) return;
  try {
    await createAdminClient().storage.from(BUCKET_NAME).remove(paths);
  } catch {
    /* the row is already gone; an orphaned file is harmless */
  }
}
