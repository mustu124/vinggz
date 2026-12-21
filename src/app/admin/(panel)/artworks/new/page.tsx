import type { Metadata } from "next";
import { ArtworkForm } from "@/components/admin/ArtworkForm";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "New artwork" };

export default async function NewArtworkPage() {
  await requireAdmin();
  return (
    <>
      <PageHeader title="New artwork" description="Images are resized to 2400px and compressed before upload." />
      <ArtworkForm />
    </>
  );
}
