"use client";

import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { deleteArtwork } from "@/app/admin/actions/artworks";
import { setFlag } from "@/app/admin/actions/common";
import { canOptimize } from "@/lib/images";
import type { Artwork } from "@/lib/types";
import { ConfirmDelete } from "./ConfirmDelete";
import { adminBtn, Toggle } from "./ui";
import { useSortable } from "./useSortable";

export function ArtworksManager({ artworks }: { artworks: Artwork[] }) {
  const router = useRouter();
  const { items, setItems, move, pending: reordering } = useSortable("artworks", artworks);
  const [toDelete, setToDelete] = useState<Artwork | null>(null);
  const [deleting, startDelete] = useTransition();
  const [, startFlag] = useTransition();

  function toggle(a: Artwork, flag: "is_published" | "is_featured", value: boolean) {
    setItems((list) => list.map((x) => (x.id === a.id ? { ...x, [flag]: value } : x)));
    startFlag(async () => {
      const res = await setFlag("artworks", a.id, flag, value);
      if (!res.ok) {
        setItems((list) => list.map((x) => (x.id === a.id ? { ...x, [flag]: !value } : x)));
        toast.error(res.error);
      } else {
        toast.success(flag === "is_published" ? (value ? "Published." : "Unpublished.") : value ? "Featured." : "No longer featured.");
      }
    });
  }

  if (!items.length) {
    return (
      <div className="flex flex-col items-center gap-5 border border-dashed border-gunmetal px-6 py-20 text-center">
        <p className="font-serif text-3xl text-moonlight">No artworks yet</p>
        <p className="max-w-lg text-sm leading-relaxed text-smoke">
          The website is currently showing the studio&rsquo;s 14 built-in works. To edit them here, run{" "}
          <code className="font-mono text-moonlight">supabase/seed_artworks.sql</code> in the Supabase SQL editor. As soon as
          any artwork exists here, the website shows only the works in this list.
        </p>
        <Link href="/admin/artworks/new" className={adminBtn.primary}>
          <Plus className="h-4 w-4" /> Add artwork
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto border border-gunmetal">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-gunmetal bg-graphite text-[11px] uppercase tracking-[0.18em] text-smoke">
            <tr>
              <th scope="col" className="w-20 px-3 py-3 font-medium">Order</th>
              <th scope="col" className="px-3 py-3 font-medium">Artwork</th>
              <th scope="col" className="px-3 py-3 font-medium">Medium</th>
              <th scope="col" className="px-3 py-3 font-medium">Year</th>
              <th scope="col" className="px-3 py-3 font-medium">Published</th>
              <th scope="col" className="px-3 py-3 font-medium">Featured</th>
              <th scope="col" className="px-3 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((a, i) => (
              <tr key={a.id} className="border-b border-gunmetal/70 last:border-b-0 hover:bg-graphite/50">
                <td className="px-3 py-3">
                  <div className="flex">
                    <button type="button" onClick={() => move(a.id, -1)} disabled={i === 0 || reordering} className={adminBtn.icon} aria-label={`Move ${a.title} up`}>
                      <ArrowUp className="h-4 w-4" strokeWidth={1.4} />
                    </button>
                    <button type="button" onClick={() => move(a.id, 1)} disabled={i === items.length - 1 || reordering} className={adminBtn.icon} aria-label={`Move ${a.title} down`}>
                      <ArrowDown className="h-4 w-4" strokeWidth={1.4} />
                    </button>
                  </div>
                </td>
                <td className="px-3 py-3">
                  <div className="flex items-center gap-4">
                    <div className="relative h-14 w-11 shrink-0 overflow-hidden border border-gunmetal bg-obsidian">
                      {a.cover_image ? (
                        <Image src={a.cover_image} alt="" fill sizes="44px" unoptimized={!canOptimize(a.cover_image)} className="object-cover" />
                      ) : null}
                    </div>
                    <div className="min-w-0">
                      <Link href={`/admin/artworks/${a.id}`} className="block truncate font-serif text-lg text-moonlight hover:text-silver">
                        {a.title}
                      </Link>
                      <p className="truncate text-xs text-smoke">/works/{a.slug}</p>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3 text-smoke">{a.medium || "—"}</td>
                <td className="px-3 py-3 text-smoke">{a.year ?? "—"}</td>
                <td className="px-3 py-3">
                  <Toggle checked={Boolean(a.is_published)} onChange={(v) => toggle(a, "is_published", v)} label={`Published: ${a.title}`} />
                </td>
                <td className="px-3 py-3">
                  <Toggle checked={Boolean(a.is_featured)} onChange={(v) => toggle(a, "is_featured", v)} label={`Featured: ${a.title}`} />
                </td>
                <td className="px-3 py-3">
                  <div className="flex justify-end gap-1">
                    <Link href={`/admin/artworks/${a.id}`} className={adminBtn.icon} aria-label={`Edit ${a.title}`}>
                      <Pencil className="h-4 w-4" strokeWidth={1.4} />
                    </Link>
                    <button type="button" onClick={() => setToDelete(a)} className={adminBtn.icon} aria-label={`Delete ${a.title}`}>
                      <Trash2 className="h-4 w-4" strokeWidth={1.4} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDelete
        open={Boolean(toDelete)}
        title="Delete this artwork?"
        description="The artwork and all of its uploaded images will be permanently removed. This cannot be undone."
        requireText={toDelete?.title}
        pending={deleting}
        onCancel={() => setToDelete(null)}
        onConfirm={(typed) => {
          const target = toDelete;
          if (!target) return;
          startDelete(async () => {
            const res = await deleteArtwork(target.id, typed);
            if (res.ok) {
              toast.success(res.message ?? "Deleted.");
              setItems((list) => list.filter((x) => x.id !== target.id));
              setToDelete(null);
              router.refresh();
            } else toast.error(res.error);
          });
        }}
      />
    </>
  );
}
