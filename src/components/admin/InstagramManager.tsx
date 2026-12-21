"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowDown, ArrowUp, ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { setFlag } from "@/app/admin/actions/common";
import { deleteInstagramPost, saveInstagramPost } from "@/app/admin/actions/instagram";
import { canOptimize } from "@/lib/images";
import { instagramSchema, type InstagramInput } from "@/lib/schemas";
import type { InstagramPost } from "@/lib/types";
import { ConfirmDelete } from "./ConfirmDelete";
import { Drawer } from "./Drawer";
import { SingleImageUpload } from "./ImageUpload";
import { adminBtn, Field, inputClass, Toggle } from "./ui";
import { useSortable } from "./useSortable";

function PostForm({ post, nextOrder, onDone }: { post: InstagramPost | null; nextOrder: number; onDone: () => void }) {
  const [saving, start] = useTransition();
  const { register, control, handleSubmit, formState: { errors } } = useForm<InstagramInput, unknown, InstagramInput>({
    resolver: zodResolver(instagramSchema) as never,
    defaultValues: {
      image_url: post?.image_url ?? "",
      caption: post?.caption ?? "",
      post_url: post?.post_url ?? "",
      is_visible: post?.is_visible ?? true,
      sort_order: post?.sort_order ?? nextOrder,
    },
  });

  return (
    <form
      noValidate
      className="flex flex-col gap-6"
      onSubmit={handleSubmit((values) =>
        start(async () => {
          const res = await saveInstagramPost(post?.id ?? null, values);
          if (res.ok) {
            toast.success(res.message ?? "Saved.");
            onDone();
          } else toast.error(res.error);
        }),
      )}
    >
      <Field label="Image" error={errors.image_url?.message}>
        <Controller
          control={control}
          name="image_url"
          render={({ field }) => (
            <SingleImageUpload value={field.value || null} onChange={(u) => field.onChange(u ?? "")} folder="instagram" label="Post image" aspect="aspect-square" />
          )}
        />
      </Field>
      <Field label="Post link" htmlFor="post_url" error={errors.post_url?.message} hint="Paste the link to the Instagram post you want to feature.">
        <input id="post_url" placeholder="https://www.instagram.com/p/…" className={inputClass} {...register("post_url")} />
      </Field>
      <Field label="Caption" htmlFor="caption" error={errors.caption?.message}>
        <textarea id="caption" rows={4} className={inputClass} {...register("caption")} />
      </Field>
      <div className="grid grid-cols-2 gap-6">
        <Field label="Order" htmlFor="sort_order" error={errors.sort_order?.message} hint="Lower appears first.">
          <input id="sort_order" type="number" className={inputClass} {...register("sort_order")} />
        </Field>
        <Field label="Visible">
          <Controller control={control} name="is_visible" render={({ field }) => <Toggle checked={Boolean(field.value)} onChange={field.onChange} label="Visible on the website" />} />
        </Field>
      </div>
      <button type="submit" disabled={saving} className={adminBtn.primary}>
        {saving ? "Saving" : post ? "Save post" : "Add post"}
      </button>
    </form>
  );
}

export function InstagramManager({ posts }: { posts: InstagramPost[] }) {
  const router = useRouter();
  const { items, setItems, move, pending } = useSortable("instagram_posts", posts);
  const [editing, setEditing] = useState<InstagramPost | null | "new">(null);
  const [toDelete, setToDelete] = useState<InstagramPost | null>(null);
  const [deleting, startDelete] = useTransition();
  const [, startFlag] = useTransition();
  const close = useCallback(() => setEditing(null), []);

  return (
    <>
      <div className="mb-6 flex justify-end">
        <button type="button" onClick={() => setEditing("new")} className={adminBtn.primary}>
          <Plus className="h-4 w-4" /> Add post
        </button>
      </div>

      {items.length ? (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((p, i) => (
            <li key={p.id} className="flex gap-4 border border-gunmetal bg-graphite p-4">
              <div className="relative h-24 w-24 shrink-0 overflow-hidden border border-gunmetal bg-obsidian">
                <Image src={p.image_url} alt="" fill sizes="96px" unoptimized={!canOptimize(p.image_url)} className="object-cover" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                <p className="line-clamp-2 text-sm text-moonlight">{p.caption || <span className="text-smoke">No caption</span>}</p>
                {p.post_url ? (
                  <a href={p.post_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 truncate text-xs text-smoke hover:text-moonlight">
                    Open post <ExternalLink className="h-3 w-3" />
                  </a>
                ) : null}
                <div className="flex items-center justify-between">
                  <Toggle
                    checked={Boolean(p.is_visible)}
                    label={`Visible: post ${i + 1}`}
                    onChange={(v) => {
                      setItems((l) => l.map((x) => (x.id === p.id ? { ...x, is_visible: v } : x)));
                      startFlag(async () => {
                        const r = await setFlag("instagram_posts", p.id, "is_visible", v);
                        if (!r.ok) {
                          toast.error(r.error);
                          setItems((l) => l.map((x) => (x.id === p.id ? { ...x, is_visible: !v } : x)));
                        }
                      });
                    }}
                  />
                  <div className="flex">
                    <button type="button" className={adminBtn.icon} disabled={i === 0 || pending} onClick={() => move(p.id, -1)} aria-label="Move earlier"><ArrowUp className="h-4 w-4" strokeWidth={1.4} /></button>
                    <button type="button" className={adminBtn.icon} disabled={i === items.length - 1 || pending} onClick={() => move(p.id, 1)} aria-label="Move later"><ArrowDown className="h-4 w-4" strokeWidth={1.4} /></button>
                    <button type="button" className={adminBtn.icon} onClick={() => setEditing(p)} aria-label="Edit post"><Pencil className="h-4 w-4" strokeWidth={1.4} /></button>
                    <button type="button" className={adminBtn.icon} onClick={() => setToDelete(p)} aria-label="Delete post"><Trash2 className="h-4 w-4" strokeWidth={1.4} /></button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="border border-dashed border-gunmetal px-6 py-16 text-center">
          <p className="font-serif text-2xl text-moonlight">No posts yet</p>
          <p className="mt-2 text-sm text-smoke">Add posts by hand. The website shows “New posts coming soon” until then.</p>
        </div>
      )}

      <Drawer open={editing !== null} title={editing === "new" ? "Add Instagram post" : "Edit Instagram post"} onClose={close}>
        {editing !== null ? (
          <PostForm
            key={editing === "new" ? "new" : editing.id}
            post={editing === "new" ? null : editing}
            nextOrder={(items.length + 1) * 10}
            onDone={() => {
              close();
              router.refresh();
            }}
          />
        ) : null}
      </Drawer>

      <ConfirmDelete
        open={Boolean(toDelete)}
        title="Delete this post?"
        description="The post and its uploaded image will be removed from the website."
        pending={deleting}
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          const t = toDelete;
          if (!t) return;
          startDelete(async () => {
            const r = await deleteInstagramPost(t.id);
            if (r.ok) {
              toast.success(r.message ?? "Deleted.");
              setItems((l) => l.filter((x) => x.id !== t.id));
              setToDelete(null);
              router.refresh();
            } else toast.error(r.error);
          });
        }}
      />
    </>
  );
}
