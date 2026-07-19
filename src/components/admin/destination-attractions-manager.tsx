"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { ImageUploadField } from "@/components/admin/image-upload-field";

export type AttractionDraft = {
  title_en: string;
  title_dari: string;
  title_pashto: string;
  summary_en: string;
  summary_dari: string;
  summary_pashto: string;
  image_url: string;
  sort_order: number;
};

function emptyAttraction(sort: number): AttractionDraft {
  return {
    title_en: "",
    title_dari: "",
    title_pashto: "",
    summary_en: "",
    summary_dari: "",
    summary_pashto: "",
    image_url: "",
    sort_order: sort,
  };
}

export function DestinationAttractionsManager({
  initialAttractions = [],
}: {
  initialAttractions?: AttractionDraft[];
}) {
  const [items, setItems] = useState<AttractionDraft[]>(initialAttractions);

  const update = (index: number, patch: Partial<AttractionDraft>) => {
    setItems((prev) => prev.map((d, i) => (i === index ? { ...d, ...patch } : d)));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-medium">Highlights / attractions</h3>
          <p className="text-xs text-muted-foreground">
            Upload each highlight image first, then save the destination to store titles and URLs.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setItems((prev) => [...prev, emptyAttraction(prev.length)])}
          className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-sm text-primary-foreground"
        >
          <Plus className="h-4 w-4" />
          Add highlight
        </button>
      </div>

      {items.length === 0 && (
        <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
          No highlights yet.
        </p>
      )}

      <div className="space-y-4">
        {items.map((item, index) => (
          <div key={index} className="space-y-3 rounded-2xl border border-border bg-background p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">Highlight {index + 1}</p>
              <button
                type="button"
                onClick={() =>
                  setItems((prev) =>
                    prev.filter((_, i) => i !== index).map((d, i) => ({ ...d, sort_order: i })),
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
            <input
              value={item.title_en}
              onChange={(e) => update(index, { title_en: e.target.value })}
              placeholder="Title (EN)"
              className="w-full rounded-lg border border-border px-3 py-2 text-sm"
            />
            <div className="grid gap-2 md:grid-cols-2">
              <input
                value={item.title_dari}
                onChange={(e) => update(index, { title_dari: e.target.value })}
                placeholder="Title (Dari)"
                className="rounded-lg border border-border px-3 py-2 text-sm"
              />
              <input
                value={item.title_pashto}
                onChange={(e) => update(index, { title_pashto: e.target.value })}
                placeholder="Title (Pashto)"
                className="rounded-lg border border-border px-3 py-2 text-sm"
              />
            </div>
            <textarea
              value={item.summary_en}
              onChange={(e) => update(index, { summary_en: e.target.value })}
              placeholder="Summary (EN)"
              rows={2}
              className="w-full rounded-lg border border-border px-3 py-2 text-sm"
            />
            <ImageUploadField
              label="Highlight image"
              name={`attraction_image_url_${index}`}
              defaultUrl={item.image_url}
              hint="Upload here (URL is stored when you save the destination)."
              allowClear
              showSaveHint={false}
              onUrlChange={(url) => update(index, { image_url: url })}
            />
          </div>
        ))}
      </div>

      <input type="hidden" name="destination_attractions_json" value={JSON.stringify(items)} />
    </div>
  );
}
