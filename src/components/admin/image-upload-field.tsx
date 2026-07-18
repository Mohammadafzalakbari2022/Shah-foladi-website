"use client";

import { useState } from "react";

/** Upload-only image field. Keeps existing preview when editing without a new file. */
export function ImageUploadField({
  label = "Image",
  name = "image_url",
  fileName = "image_file",
  defaultUrl = "",
  hint = "Upload an image file (JPEG, PNG, WebP, or GIF).",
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
            const file = e.target.files?.[0];
            if (!file) {
              setPreview(defaultUrl);
              return;
            }
            setPreview(URL.createObjectURL(file));
          }}
        />
      </label>
    </div>
  );
}
