"use client";

import { ChevronLeft, ChevronRight, ImagePlus, Loader2, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";
import { canOptimize } from "@/lib/images";
import { uploadToStorage } from "@/lib/upload";
import { cn } from "@/lib/utils";

function Thumb({ src, alt }: { src: string; alt: string }) {
  return (
    <Image src={src} alt={alt} fill sizes="200px" unoptimized={!canOptimize(src)} className="object-cover" />
  );
}

function Progress({ pct, label }: { pct: number; label: string }) {
  return (
    <div className="flex flex-col gap-1.5" role="status" aria-label={`${label} ${pct}%`}>
      <div className="flex justify-between text-[11px] text-smoke">
        <span className="truncate">{label}</span>
        <span>{pct}%</span>
      </div>
      <div className="h-px w-full bg-gunmetal">
        <div className="h-px bg-silver transition-[width] duration-300" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/** One image (cover, Instagram post, press logo, portrait). */
export function SingleImageUpload({
  value,
  onChange,
  folder,
  label,
  disabled,
  aspect = "aspect-[4/5]",
  disabledReason,
}: {
  value: string | null;
  onChange: (url: string | null) => void;
  folder: string;
  label: string;
  disabled?: boolean;
  aspect?: string;
  disabledReason?: string;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [pct, setPct] = useState<number | null>(null);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setPct(0);
    try {
      const url = await uploadToStorage(file, folder, setPct);
      onChange(url);
      toast.success("Image uploaded.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setPct(null);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className={cn("relative w-full max-w-[260px] overflow-hidden border border-gunmetal bg-obsidian", aspect)}>
        {value ? (
          <>
            <Thumb src={value} alt={label} />
            <button
              type="button"
              onClick={() => onChange(null)}
              className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center bg-obsidian/80 text-moonlight hover:bg-obsidian"
              aria-label={`Remove ${label.toLowerCase()}`}
            >
              <X className="h-4 w-4" strokeWidth={1.4} />
            </button>
          </>
        ) : (
          <button
            type="button"
            disabled={disabled || pct !== null}
            onClick={() => input.current?.click()}
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-smoke transition-colors hover:text-moonlight disabled:opacity-40"
          >
            {pct !== null ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" strokeWidth={1.2} />}
            <span className="text-[11px] uppercase tracking-[0.18em]">{pct !== null ? "Uploading" : "Upload"}</span>
          </button>
        )}
      </div>
      {pct !== null ? <Progress pct={pct} label="Uploading" /> : null}
      {value && pct === null ? (
        <button
          type="button"
          disabled={disabled}
          onClick={() => input.current?.click()}
          className="w-fit text-[11px] uppercase tracking-[0.18em] text-silver hover:text-moonlight disabled:opacity-40"
        >
          Replace image
        </button>
      ) : null}
      {disabled && disabledReason ? <p className="text-xs text-smoke">{disabledReason}</p> : null}
      <input
        id={id}
        ref={input}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => onFile(e.target.files?.[0])}
      />
    </div>
  );
}

/** Many images with reorder and remove. Removing only drops the reference. */
export function GalleryUpload({
  value,
  onChange,
  folder,
  disabled,
  disabledReason,
}: {
  value: string[];
  onChange: (urls: string[]) => void;
  folder: string;
  disabled?: boolean;
  disabledReason?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [uploads, setUploads] = useState<{ name: string; pct: number }[]>([]);
  const latest = useRef(value);
  useEffect(() => {
    latest.current = value;
  }, [value]);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    const list = Array.from(files);
    setUploads(list.map((f) => ({ name: f.name, pct: 0 })));
    const added: string[] = [];
    for (let i = 0; i < list.length; i++) {
      try {
        const url = await uploadToStorage(list[i], folder, (pct) =>
          setUploads((u) => u.map((x, j) => (j === i ? { ...x, pct } : x))),
        );
        added.push(url);
        onChange([...latest.current, url]);
      } catch (e) {
        toast.error(`${list[i].name}: ${e instanceof Error ? e.message : "upload failed"}`);
      }
    }
    if (added.length) toast.success(`${added.length} image${added.length > 1 ? "s" : ""} uploaded.`);
    setUploads([]);
    if (input.current) input.current.value = "";
  }

  function move(i: number, d: number) {
    const j = i + d;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  }

  return (
    <div className="flex flex-col gap-4">
      {value.length ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {value.map((src, i) => (
            <li key={`${src}-${i}`} className="flex flex-col gap-2">
              <div className="relative aspect-square overflow-hidden border border-gunmetal bg-obsidian">
                <Thumb src={src} alt={`Gallery image ${i + 1}`} />
                <span className="absolute left-1.5 top-1.5 bg-obsidian/80 px-1.5 text-[10px] text-silver">{i + 1}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="inline-flex h-7 w-7 items-center justify-center text-smoke hover:text-moonlight disabled:opacity-30" aria-label={`Move image ${i + 1} earlier`}>
                    <ChevronLeft className="h-4 w-4" strokeWidth={1.4} />
                  </button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === value.length - 1} className="inline-flex h-7 w-7 items-center justify-center text-smoke hover:text-moonlight disabled:opacity-30" aria-label={`Move image ${i + 1} later`}>
                    <ChevronRight className="h-4 w-4" strokeWidth={1.4} />
                  </button>
                </div>
                <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="inline-flex h-7 w-7 items-center justify-center text-smoke hover:text-[#e6c9c9]" aria-label={`Remove image ${i + 1}`}>
                  <X className="h-4 w-4" strokeWidth={1.4} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-smoke">No gallery images yet.</p>
      )}
      {uploads.length ? (
        <div className="flex flex-col gap-3">
          {uploads.map((u, i) => (
            <Progress key={i} pct={u.pct} label={u.name} />
          ))}
        </div>
      ) : null}
      <button
        type="button"
        disabled={disabled || uploads.length > 0}
        onClick={() => input.current?.click()}
        className="inline-flex h-10 w-fit items-center gap-2 border border-dashed border-gunmetal px-4 text-[12px] uppercase tracking-[0.18em] text-silver transition-colors hover:border-silver hover:text-moonlight disabled:opacity-40"
      >
        <ImagePlus className="h-4 w-4" strokeWidth={1.2} /> Add images
      </button>
      {disabled && disabledReason ? <p className="text-xs text-smoke">{disabledReason}</p> : null}
      <input ref={input} type="file" accept="image/*" multiple className="sr-only" tabIndex={-1} onChange={(e) => onFiles(e.target.files)} />
    </div>
  );
}
