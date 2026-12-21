import "server-only";

import { hasSupabase } from "@/lib/env";

/**
 * Runs a public read and never throws: missing env, a missing table
 * (migration not run yet) or a network error all return the fallback,
 * so pages render their empty states instead of crashing.
 */
export async function safeQuery<T>(
  label: string,
  fallback: T,
  run: () => PromiseLike<{ data: T | null; error: { message: string } | null }>,
): Promise<T> {
  if (!hasSupabase) return fallback;
  try {
    const { data, error } = await run();
    if (error) {
      if (process.env.NODE_ENV !== "production") {
        console.warn(`[data] ${label}: ${error.message}`);
      }
      return fallback;
    }
    return data ?? fallback;
  } catch (err) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(`[data] ${label}:`, err instanceof Error ? err.message : err);
    }
    return fallback;
  }
}
