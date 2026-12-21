import type { Metadata } from "next";
import { InstagramManager } from "@/components/admin/InstagramManager";
import { DbNotice, PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import type { InstagramPost } from "@/lib/types";

export const metadata: Metadata = { title: "Instagram" };

export default async function AdminInstagramPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("instagram_posts")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  return (
    <>
      <PageHeader
        title="Instagram"
        description="Posts are added by hand: upload the image, add the caption and paste the post link. There is no automatic Instagram connection."
      />
      {error ? <DbNotice error={error.message} /> : null}
      <InstagramManager posts={(data ?? []) as InstagramPost[]} />
    </>
  );
}
