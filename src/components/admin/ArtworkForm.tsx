"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { saveArtwork } from "@/app/admin/actions/artworks";
import { artworkSchema, type ArtworkInput, type ArtworkOutput } from "@/lib/schemas";
import type { Artwork } from "@/lib/types";
import { slugify } from "@/lib/utils";
import { GalleryUpload, SingleImageUpload } from "./ImageUpload";
import { adminBtn, Field, inputClass, Panel, Toggle } from "./ui";

export function ArtworkForm({ artwork }: { artwork?: Artwork }) {
  const router = useRouter();
  const [saving, start] = useTransition();
  const [slugTouched, setSlugTouched] = useState(Boolean(artwork));

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isDirty },
    reset,
  } = useForm<ArtworkInput, unknown, ArtworkOutput>({
    resolver: zodResolver(artworkSchema),
    defaultValues: {
      title: artwork?.title ?? "",
      slug: artwork?.slug ?? "",
      medium: artwork?.medium ?? "",
      dimensions: artwork?.dimensions ?? "",
      year: artwork?.year ?? "",
      short_description: artwork?.short_description ?? "",
      story: artwork?.story ?? "",
      cover_image: artwork?.cover_image ?? "",
      gallery_images: artwork?.gallery_images ?? [],
      is_featured: artwork?.is_featured ?? false,
      is_published: artwork?.is_published ?? true,
      sort_order: artwork?.sort_order ?? 0,
    },
  });

  const slug = useWatch({ control, name: "slug" });
  const folder = `artworks/${slug || "untitled"}`;

  const onSubmit = (values: ArtworkOutput) => {
    start(async () => {
      const res = await saveArtwork(artwork?.id ?? null, values);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(res.message ?? "Saved.");
      if (!artwork && res.data) {
        router.replace(`/admin/artworks/${res.data.id}`);
      } else {
        reset(values as unknown as ArtworkInput);
        router.refresh();
      }
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit, () => toast.error("Please check the highlighted fields."))} className="grid gap-8 xl:grid-cols-[1fr_340px]" noValidate>
      <div className="flex flex-col gap-8">
        <Panel>
          <div className="grid gap-6 md:grid-cols-2">
            <Field label="Title" htmlFor="title" error={errors.title?.message} className="md:col-span-2">
              <input
                id="title"
                className={inputClass}
                {...register("title", {
                  onChange: (e) => {
                    if (!slugTouched) setValue("slug", slugify(e.target.value), { shouldValidate: true });
                  },
                })}
              />
            </Field>
            <Field label="Slug" htmlFor="slug" error={errors.slug?.message} hint={`Web address: /works/${slug || "…"}`} className="md:col-span-2">
              <input
                id="slug"
                className={inputClass}
                {...register("slug", {
                  onChange: () => setSlugTouched(true),
                  setValueAs: (v: string) => slugify(v ?? ""),
                })}
              />
            </Field>
            <Field label="Medium" htmlFor="medium" error={errors.medium?.message} hint="e.g. Mixed media on canvas">
              <input id="medium" className={inputClass} {...register("medium")} />
            </Field>
            <Field label="Dimensions" htmlFor="dimensions" error={errors.dimensions?.message} hint="e.g. 90 x 120 cm">
              <input id="dimensions" className={inputClass} {...register("dimensions")} />
            </Field>
            <Field label="Year" htmlFor="year" error={errors.year?.message}>
              <input id="year" inputMode="numeric" className={inputClass} {...register("year")} />
            </Field>
            <Field label="Sort order" htmlFor="sort_order" error={errors.sort_order?.message} hint="Lower numbers appear first.">
              <input id="sort_order" type="number" className={inputClass} {...register("sort_order")} />
            </Field>
            <Field label="Short description" htmlFor="short_description" error={errors.short_description?.message} className="md:col-span-2">
              <textarea id="short_description" rows={3} className={inputClass} {...register("short_description")} />
            </Field>
            <Field label="Story" htmlFor="story" error={errors.story?.message} hint="The longer artist note. Leave an empty line between paragraphs." className="md:col-span-2">
              <textarea id="story" rows={10} className={`${inputClass} leading-relaxed`} {...register("story")} />
            </Field>
          </div>
        </Panel>

        <Panel>
          <Field label="Gallery images" hint="Detail shots and alternative views. Use the arrows to reorder.">
            <Controller
              control={control}
              name="gallery_images"
              render={({ field }) => (
                <GalleryUpload
                  value={field.value ?? []}
                  onChange={field.onChange}
                  folder={folder}
                  disabled={!slug}
                  disabledReason={!slug ? "Enter a title first." : undefined}
                />
              )}
            />
          </Field>
        </Panel>
      </div>

      <div className="flex flex-col gap-8">
        <Panel>
          <Field label="Cover image" error={errors.cover_image?.message}>
            <Controller
              control={control}
              name="cover_image"
              render={({ field }) => (
                <SingleImageUpload
                  value={field.value || null}
                  onChange={(url) => field.onChange(url ?? "")}
                  folder={folder}
                  label="Cover image"
                  disabled={!slug}
                  disabledReason={!slug ? "Enter a title first." : undefined}
                />
              )}
            />
          </Field>
        </Panel>

        <Panel className="flex flex-col gap-5">
          <Controller
            control={control}
            name="is_published"
            render={({ field }) => (
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-moonlight">Published</p>
                  <p className="text-xs text-smoke">Visible on the website.</p>
                </div>
                <Toggle checked={Boolean(field.value)} onChange={field.onChange} label="Published" />
              </div>
            )}
          />
          <Controller
            control={control}
            name="is_featured"
            render={({ field }) => (
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-moonlight">Featured</p>
                  <p className="text-xs text-smoke">Shown on the homepage.</p>
                </div>
                <Toggle checked={Boolean(field.value)} onChange={field.onChange} label="Featured" />
              </div>
            )}
          />
        </Panel>

        <div className="flex flex-col gap-3 xl:sticky xl:top-8">
          <button type="submit" disabled={saving} className={adminBtn.primary}>
            {saving ? "Saving" : artwork ? "Save changes" : "Create artwork"}
          </button>
          <Link href="/admin/artworks" className={adminBtn.ghost}>
            {isDirty ? "Discard and go back" : "Back to artworks"}
          </Link>
          {artwork?.is_published ? (
            <a href={`/works/${artwork.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 py-2 text-xs text-smoke hover:text-moonlight">
              View on website <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : null}
        </div>
      </div>
    </form>
  );
}
