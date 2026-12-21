"use client";

import { createClient } from "@/lib/supabase/client";

import { BUCKET_NAME } from "@/lib/bucket";

export const BUCKET = BUCKET_NAME;
const MAX_EDGE = 2400;
const QUALITY = 0.85;

function safeName(name: string) {
  const base = name.replace(/\.[^.]+$/, "");
  return (
    base
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "image"
  );
}

function supportsWebp() {
  try {
    const c = document.createElement("canvas");
    return c.toDataURL("image/webp").startsWith("data:image/webp");
  } catch {
    return false;
  }
}

/**
 * Resizes to max 2400px on the long edge and re-encodes as WebP (or JPEG
 * when the browser cannot encode WebP) at 0.85. SVG and GIF pass through.
 */
export async function compressImage(file: File): Promise<{ blob: Blob; ext: string; type: string }> {
  if (!file.type.startsWith("image/") || file.type === "image/svg+xml" || file.type === "image/gif") {
    const ext = file.name.split(".").pop()?.toLowerCase() || "bin";
    return { blob: file, ext, type: file.type || "application/octet-stream" };
  }
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) throw new Error("This image format cannot be read by your browser. Try a JPEG or PNG.");
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not process the image.");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  const webp = supportsWebp();
  const type = webp ? "image/webp" : "image/jpeg";
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, type, QUALITY));
  if (!blob) throw new Error("Could not compress the image.");
  return { blob, ext: webp ? "webp" : "jpg", type };
}

/**
 * Uploads with progress. Supabase's JS upload has no progress events, so
 * this posts to the Storage REST endpoint with XHR and the admin's token.
 */
export async function uploadToStorage(
  file: File,
  folder: string,
  onProgress?: (pct: number) => void,
  options: { compress?: boolean } = {},
): Promise<string> {
  const supabase = createClient();
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Your session has ended. Please sign in again.");

  const compress = options.compress ?? true;
  const prepared = compress
    ? await compressImage(file)
    : { blob: file as Blob, ext: file.name.split(".").pop()?.toLowerCase() || "bin", type: file.type };
  const path = `${folder.replace(/^\/|\/$/g, "")}/${Date.now()}-${safeName(file.name)}.${prepared.ext}`;
  const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/${BUCKET}/${path}`;

  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.setRequestHeader("apikey", process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "");
    xhr.setRequestHeader("Content-Type", prepared.type);
    xhr.setRequestHeader("x-upsert", "false");
    xhr.setRequestHeader("cache-control", "max-age=31536000");
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else {
        let msg = `Upload failed (${xhr.status}).`;
        try {
          const body = JSON.parse(xhr.responseText);
          if (body?.message) msg = `Upload failed: ${body.message}`;
        } catch {
          /* keep generic message */
        }
        reject(new Error(msg));
      }
    };
    xhr.onerror = () => reject(new Error("Upload failed. Check your connection."));
    xhr.send(prepared.blob);
  });

  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}
