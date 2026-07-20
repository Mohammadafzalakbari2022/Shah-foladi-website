"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const MAX_BYTES = 20 * 1024 * 1024;

type StorageBucket = "gallery" | "brand" | "journey";

export type ImageUploadFieldHandle = {
  /** Current public URL (from hidden input — safe to read at form submit). */
  getUrl: () => string;
  isUploading: () => boolean;
  isDirty: () => boolean;
};

function mimeFromName(name: string): string | null {
  const ext = name.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "jpg":
    case "jpeg":
      return "image/jpeg";
    case "png":
      return "image/png";
    case "webp":
      return "image/webp";
    case "gif":
      return "image/gif";
    case "svg":
      return "image/svg+xml";
    default:
      return null;
  }
}

function allowedTypes(bucket: StorageBucket) {
  return bucket === "brand"
    ? ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"]
    : ["image/jpeg", "image/png", "image/webp", "image/gif"];
}

/**
 * Upload image directly to Supabase Storage (avoids Vercel/Server Action body limits),
 * then expose the public URL to the parent form via a hidden input.
 */
export const ImageUploadField = forwardRef<
  ImageUploadFieldHandle,
  {
    label?: string;
    name?: string;
    /** Kept for form compatibility; file is uploaded on select and not re-posted. */
    fileName?: string;
    defaultUrl?: string;
    hint?: string;
    required?: boolean;
    bucket?: StorageBucket;
    previewFit?: "cover" | "contain";
    /** Fixed preview/placeholder box (e.g. logo 8.5rem × 9.5rem). Always shown. */
    previewFrameClassName?: string;
    /** Image classes inside the fixed frame (e.g. logo crop/scale). */
    previewImageClassName?: string;
    showDownload?: boolean;
    allowClear?: boolean;
    /** Show “click Save image” hint after a successful upload. */
    showSaveHint?: boolean;
    /** When true, uploads are center-cropped to the hero carousel frame (16:9). */
    heroCrop?: boolean;
    /** Optional callback when the public URL changes (e.g. attraction drafts). */
    onUrlChange?: (url: string) => void;
    /** Fires while a file upload is in progress (disable parent submit buttons). */
    onUploadingChange?: (uploading: boolean) => void;
  }
>(function ImageUploadField(
  {
    label = "Image",
    name = "image_url",
    fileName: _fileName = "image_file",
    defaultUrl = "",
    hint = "Upload an image file (JPEG, PNG, WebP, or GIF) under 20 MB.",
    required = false,
    bucket = "gallery",
    previewFit = "cover",
    previewFrameClassName,
    previewImageClassName,
    showDownload = true,
    allowClear = true,
    showSaveHint = true,
    heroCrop = false,
    onUrlChange,
    onUploadingChange,
  },
  ref,
) {
  const [preview, setPreview] = useState(defaultUrl);
  const [url, setUrl] = useState(defaultUrl);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dirty, setDirty] = useState(false);
  const hiddenRef = useRef<HTMLInputElement>(null);
  const blobRef = useRef<string | null>(null);
  const dirtyRef = useRef(false);
  const uploadingRef = useRef(false);

  useImperativeHandle(ref, () => ({
    getUrl: () => hiddenRef.current?.value?.trim() ?? url.trim(),
    isUploading: () => uploadingRef.current,
    isDirty: () => dirtyRef.current,
  }));

  useEffect(() => {
    uploadingRef.current = uploading;
    onUploadingChange?.(uploading);
  }, [uploading, onUploadingChange]);

  // Sync from server only when the saved URL changes — never clobber an in-progress upload.
  useEffect(() => {
    if (dirtyRef.current) return;
    setUrl(defaultUrl);
    setPreview(defaultUrl);
    setDirty(false);
    dirtyRef.current = false;
    setError(null);
    if (hiddenRef.current) hiddenRef.current.value = defaultUrl;
  }, [defaultUrl]);

  useEffect(() => {
    return () => {
      if (blobRef.current) {
        URL.revokeObjectURL(blobRef.current);
        blobRef.current = null;
      }
    };
  }, []);

  const setBlobPreview = (file: File) => {
    if (blobRef.current) URL.revokeObjectURL(blobRef.current);
    const blobUrl = URL.createObjectURL(file);
    blobRef.current = blobUrl;
    setPreview(blobUrl);
  };

  const applyUrl = (next: string, markDirty: boolean) => {
    if (blobRef.current) {
      URL.revokeObjectURL(blobRef.current);
      blobRef.current = null;
    }
    setUrl(next);
    setPreview(next);
    setDirty(markDirty);
    dirtyRef.current = markDirty;
    if (hiddenRef.current) hiddenRef.current.value = next;
    onUrlChange?.(next);
  };

  const clearImage = () => {
    applyUrl("", true);
    setError(null);
  };

  const frameClass = previewFrameClassName
    ? cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-muted/30",
        previewFrameClassName,
      )
    : null;

  return (
    <div className="grid gap-2 text-sm">
      <span className="font-medium">{label}</span>
      <p className="text-xs text-muted-foreground">{hint}</p>

      {frameClass ? (
        <div className={frameClass}>
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={preview}
              alt=""
              className={previewImageClassName ?? "h-full w-full object-contain"}
              onError={() => {
                if (preview.startsWith("blob:")) return;
                setError(
                  "Preview could not load this image URL. If you just uploaded, wait a moment and try Save — or re-upload.",
                );
              }}
            />
          ) : (
            <span className="px-2 text-center text-[11px] text-muted-foreground">No image yet</span>
          )}
        </div>
      ) : preview ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={preview}
          alt=""
          className={
            previewFit === "contain"
              ? "h-36 w-full rounded-xl border border-border bg-muted/30 object-contain p-2"
              : "h-36 w-full rounded-xl border border-border object-cover"
          }
          onError={() => {
            if (preview.startsWith("blob:")) return;
            setError(
              "Preview could not load this image URL. If you just uploaded, wait a moment and try Save — or re-upload.",
            );
          }}
        />
      ) : null}

      {/* Uncontrolled hidden input — React controlled hidden fields can be omitted from FormData. */}
      <input ref={hiddenRef} type="hidden" name={name} defaultValue={defaultUrl} />

      <label className="grid gap-1">
        <span className="text-xs text-muted-foreground">
          {url ? "Replace image" : "Upload image"}
          {required && !url ? " *" : ""}
          {uploading ? " — uploading…" : dirty && url ? " — ready to save" : ""}
        </span>
        <input
          type="file"
          accept={
            bucket === "brand"
              ? "image/jpeg,image/png,image/webp,image/gif,image/svg+xml,.jpg,.jpeg,.png,.webp,.gif,.svg"
              : "image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif"
          }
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

            const contentType = file.type || mimeFromName(file.name) || "";
            const allowed = allowedTypes(bucket);
            if (!contentType || !allowed.includes(contentType)) {
              setError(
                bucket === "brand"
                  ? "Only JPEG, PNG, WebP, GIF, or SVG images are allowed"
                  : "Only JPEG, PNG, WebP, or GIF images are allowed",
              );
              input.value = "";
              return;
            }

            setUploading(true);
            uploadingRef.current = true;
            setError(null);
            setBlobPreview(file);

            const previousUrl = hiddenRef.current?.value?.trim() ?? url;

            try {
              if (heroCrop) {
                const body = new FormData();
                body.set("file", file);
                const res = await fetch("/api/admin/upload/hero", {
                  method: "POST",
                  body,
                  credentials: "same-origin",
                });
                const payload = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
                if (res.ok && payload.url) {
                  applyUrl(payload.url, true);
                  return;
                }
                setError(payload.error || "Upload failed. Please try again.");
                setPreview(previousUrl);
                if (hiddenRef.current) hiddenRef.current.value = previousUrl;
                input.value = "";
                return;
              }

              const supabase = createClient();
              const {
                data: { user },
                error: userError,
              } = await supabase.auth.getUser();

              if (userError || !user) {
                const { data: refreshed, error: refreshError } = await supabase.auth.refreshSession();
                if (refreshError || !refreshed.session) {
                  setError("Your admin session expired. Please sign in again, then retry the upload.");
                  setPreview(previousUrl);
                  if (hiddenRef.current) hiddenRef.current.value = previousUrl;
                  input.value = "";
                  return;
                }
              }

              const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
              const path = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
              const { error: uploadError } = await supabase.storage.from(bucket).upload(path, file, {
                contentType,
                upsert: false,
              });

              if (uploadError) {
                // Fallback for small files if browser storage auth fails
                if (file.size <= 4 * 1024 * 1024) {
                  const body = new FormData();
                  body.set("file", file);
                  body.set("bucket", bucket);
                  const res = await fetch("/api/admin/upload", {
                    method: "POST",
                    body,
                    credentials: "same-origin",
                  });
                  const payload = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
                  if (res.ok && payload.url) {
                    applyUrl(payload.url, true);
                    return;
                  }
                  setError(payload.error || uploadError.message || "Upload failed. Please try again.");
                } else {
                  setError(uploadError.message || "Upload failed. Please try again.");
                }
                setPreview(previousUrl);
                if (hiddenRef.current) hiddenRef.current.value = previousUrl;
                input.value = "";
                return;
              }

              const { data } = supabase.storage.from(bucket).getPublicUrl(path);
              applyUrl(data.publicUrl, true);
            } catch (err) {
              setError(err instanceof Error ? err.message : "Upload failed. Please try again.");
              setPreview(previousUrl);
              if (hiddenRef.current) hiddenRef.current.value = previousUrl;
              input.value = "";
            } finally {
              setUploading(false);
              uploadingRef.current = false;
              input.value = "";
            }
          }}
        />
      </label>

      {(url || showDownload || allowClear) && (
        <div className="flex flex-wrap gap-2">
          {url && showDownload ? (
            <a
              href={url}
              download
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted"
            >
              Download
            </a>
          ) : null}
          {url && allowClear ? (
            <button
              type="button"
              onClick={clearImage}
              className="rounded-full border border-border px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
            >
              Remove image
            </button>
          ) : null}
        </div>
      )}

      {error ? <p className="text-xs text-red-600">{error}</p> : null}
      {!error && showSaveHint && dirty && url ? (
        <p className="text-xs text-amber-700">Image uploaded — click Save image to apply it on the site.</p>
      ) : null}
    </div>
  );
});
