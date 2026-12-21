import type { Metadata } from "next";
import { PressManager } from "@/components/admin/PressManager";
import { DbNotice, PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import type { PressMention } from "@/lib/types";

export const metadata: Metadata = { title: "Press and Visibility" };

export default async function AdminPressPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("press_mentions")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("published_on", { ascending: false, nullsFirst: false });
  return (
    <>
      <PageHeader
        title="Press and Visibility"
        description="Exhibitions, press, awards and features. The website lists them newest first by date; the order here breaks ties."
      />
      {error ? <DbNotice error={error.message} /> : null}
      <PressManager entries={(data ?? []) as PressMention[]} />
    </>
  );
}
