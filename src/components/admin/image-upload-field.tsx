"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const MAX_BYTES = 20 * 1024 * 1024;

type StorageBucket = "gallery" | "brand" | "journey";

/** Upload image directly to Supabase (bypasses Vercel/Server Action body limits). */
export function ImageUploadField({
  label = "Image",
  name = "image_url",
  fileName: _fileName = "image_file",
  defaultUrl = "",
  hint = "Upload an image file (JPEG, PNG, WebP, or GIF) under 20 MB.",
  required = false,
  bucket = "gallery",
}: {
  label?: string;
  name?: string;
  /** Kept for form compatibility; file is uploaded on select and cleared so it is not re-posted. */
  fileName?: string;
  defaultUrl?: string;
  hint?: string;
  required?: boolean;
  bucket?: StorageBucket;
}) {
  const [preview, setPreview] = useState(defaultUrl);
  const [url, setUrl] = useState(defaultUrl);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  return (
    <div className="grid gap-2 text-sm">
      <span className="font-medium">{label}</span>
      <p className="text-xs text-muted-foreground">{hint}</p>

      {preview ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="" className="h-36 w-full rounded-xl border border-border object-cover" />
      ) : null}

      {/* Public URL after direct upload — form actions only receive this string */}
      <input type="hidden" name={name} value={url} />

      <label className="grid gap-1">
        <span className="text-xs text-muted-foreground">
          {url ? "Replace image (optional)" : "Upload image"}
          {required && !url ? " *" : ""}
          {uploading ? " — uploading…" : ""}
        </span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
          required={required && !url}
          disabled={uploading}
          className="rounded-lg border border-border bg-background px-3 py-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-primary file:px-3 file:py-1 file:text-sm file:text-primary-foreground disabled:opacity-60"
          onChange={async (e) => {
            const input = e.target;
            const file = input.files?.[0];
            if (!file) {
              setError(null);
              setPreview(url || defaultUrl);
              return;
            }
            if (file.size > MAX_BYTES) {
              setError("Image must be under 20 MB. Please compress or resize it, then try again.");
              setPreview(url || defaultUrl);
              input.value = "";
              return;
            }

            const allowed =
              bucket === "brand"
                ? ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"]
                : ["image/jpeg", "image/png", "image/webp", "image/gif"];
            if (!allowed.includes(file.type)) {
              setError(
                bucket === "brand"
                  ? "Only JPEG, PNG, WebP, GIF, or SVG images are allowed"
                  : "Only JPEG, PNG, WebP, or GIF images are allowed",
              );
              input.value = "";
              return;
            }

            setUploading(true);
            setError(null);
            setPreview(URL.createObjectURL(file));

            try {
              const supabase = createClient();
              const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
              const path = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
              const { error: uploadError } = await supabase.storage.from(bucket).upload(path, file, {
                contentType: file.type,
                upsert: false,
              });
              if (uploadError) {
                setError(uploadError.message || "Upload failed. Please try again.");
                setPreview(url || defaultUrl);
                input.value = "";
                return;
              }
              const { data } = supabase.storage.from(bucket).getPublicUrl(path);
              setUrl(data.publicUrl);
              setPreview(data.publicUrl);
            } catch (err) {
              setError(err instanceof Error ? err.message : "Upload failed. Please try again.");
              setPreview(url || defaultUrl);
              input.value = "";
            } finally {
              setUploading(false);
              // Never leave the File in the form — avoids Server Action body limits
              input.value = "";
            }
          }}
        />
      </label>
      {error ? <p className="text-xs text-red-600">{error}</p> : null}
    </div>
  );
}
