"use client";

import { useState } from "react";

/** Dual image input: upload a file (preferred) or paste a URL. */
export function ImageUploadField({
  label = "Image",
  name = "image_url",
  fileName = "image_file",
  defaultUrl = "",
  hint = "Upload an image, or paste a URL as a fallback.",
}: {
  label?: string;
  name?: string;
  fileName?: string;
  defaultUrl?: string;
  hint?: string;
}) {
  const [preview, setPreview] = useState(defaultUrl);
  const [urlValue, setUrlValue] = useState(defaultUrl);

  return (
    <div className="grid gap-2 text-sm">
      <span className="font-medium">{label}</span>
      <p className="text-xs text-muted-foreground">{hint}</p>

      {preview ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="" className="h-36 w-full rounded-xl border border-border object-cover" />
      ) : null}

      <label className="grid gap-1">
        <span className="text-xs text-muted-foreground">Upload file</span>
        <input
          name={fileName}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="rounded-lg border border-border bg-background px-3 py-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-primary file:px-3 file:py-1 file:text-sm file:text-primary-foreground"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const objectUrl = URL.createObjectURL(file);
            setPreview(objectUrl);
          }}
        />
      </label>

      <label className="grid gap-1">
        <span className="text-xs text-muted-foreground">Or image URL</span>
        <input
          name={name}
          type="url"
          value={urlValue}
          onChange={(e) => {
            setUrlValue(e.target.value);
            setPreview(e.target.value);
          }}
          placeholder="https://…"
          className="rounded-lg border border-border bg-background px-3 py-2"
        />
      </label>
    </div>
  );
}
