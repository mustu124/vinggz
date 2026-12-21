import { env } from "@/lib/env";

const supabaseHost = (() => {
  try {
    return env.supabaseUrl ? new URL(env.supabaseUrl).hostname : "";
  } catch {
    return "";
  }
})();

/** next/image can only optimise local files and this project's Supabase Storage. */
export function canOptimize(src: string): boolean {
  if (src.startsWith("/")) return true;
  try {
    return Boolean(supabaseHost) && new URL(src).hostname === supabaseHost;
  } catch {
    return false;
  }
}
