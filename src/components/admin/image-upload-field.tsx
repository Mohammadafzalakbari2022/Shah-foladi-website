"use client";

import { useState } from "react";

const MAX_BYTES = 8 * 1024 * 1024;

/** Upload-only image field. Keeps existing preview when editing without a new file. */
export function ImageUploadField({
  label = "Image",
  name = "image_url",
  fileName = "image_file",
  defaultUrl = "",
  hint = "Upload an image file (JPEG, PNG, WebP, or GIF) under 8 MB.",
  required = false,
}: {
  label?: string;
  name?: string;
  fileName?: string;
  defaultUrl?: string;
  hint?: string;
  required?: boolean;
}) {
  const [preview, setPreview] = useState(defaultUrl);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="grid gap-2 text-sm">
      <span className="font-medium">{label}</span>
      <p className="text-xs text-muted-foreground">{hint}</p>

      {preview ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="" className="h-36 w-full rounded-xl border border-border object-cover" />
      ) : null}

      {/* Preserve existing URL when no new file is uploaded */}
      <input type="hidden" name={name} value={defaultUrl} />

      <label className="grid gap-1">
        <span className="text-xs text-muted-foreground">
          {defaultUrl ? "Replace image (optional)" : "Upload image"}
          {required && !defaultUrl ? " *" : ""}
        </span>
        <input
          name={fileName}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          required={required && !defaultUrl}
          className="rounded-lg border border-border bg-background px-3 py-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-primary file:px-3 file:py-1 file:text-sm file:text-primary-foreground"
          onChange={(e) => {
            const input = e.target;
            const file = input.files?.[0];
            if (!file) {
              setError(null);
              setPreview(defaultUrl);
              return;
            }
            if (file.size > MAX_BYTES) {
              setError("Image must be under 8 MB. Please compress or resize it, then try again.");
              setPreview(defaultUrl);
              input.value = "";
              return;
            }
            setError(null);
            setPreview(URL.createObjectURL(file));
          }}
        />
      </label>
      {error ? <p className="text-xs text-red-600">{error}</p> : null}
    </div>
  );
}
