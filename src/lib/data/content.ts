import "server-only";

import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/server";
import type { SiteContentKey, SiteContentMap } from "@/lib/types";
import { safeQuery } from "./safe";

/** One site_content record's value, or {} when it has not been saved yet. */
export const getSiteContent = cache(
  async <K extends SiteContentKey>(key: K): Promise<SiteContentMap[K]> => {
    const row = await safeQuery<{ value: SiteContentMap[K] } | null>(
      `getSiteContent(${key})`,
      null,
      () => createPublicClient().from("site_content").select("value").eq("key", key).maybeSingle(),
    );
    const value = row?.value;
    return (value && typeof value === "object" ? value : {}) as SiteContentMap[K];
  },
);
