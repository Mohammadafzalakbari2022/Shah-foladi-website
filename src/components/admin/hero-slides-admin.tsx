"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { upsertHeroSlide, deleteHeroSlide } from "@/app/admin/actions/content";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { useAdminFeedback } from "@/components/admin/admin-feedback";

export type HeroSlideAdminRow = {
  id: string;
  image_url: string;
  title_en: string;
  title_dari: string | null;
  title_pashto: string | null;
  subtitle_en: string | null;
  subtitle_dari: string | null;
  subtitle_pashto: string | null;
  cta_primary_label_en: string | null;
  cta_primary_href: string | null;
  cta_secondary_label_en: string | null;
  cta_secondary_href: string | null;
  sort_order: number;
  is_published: boolean;
};

export function HeroSlidesAdminClient({ items }: { items: HeroSlideAdminRow[] }) {
  const router = useRouter();
  const feedback = useAdminFeedback();
  const [pending, startTransition] = useTransition();

  return (
    <div className="space-y-8">
      <p className="text-sm text-muted-foreground">
        Each slide has its own background image and overlay text. When the hero advances, both the image and the text change with a sharp flash.
      </p>

      <form
        action={(fd) => {
          startTransition(async () => {
            const ok = await feedback.run(() => upsertHeroSlide(fd), {
              successMessage: "Hero slide added",
            });
            if (ok) router.refresh();
          });
        }}
        encType="multipart/form-data"
        className="grid gap-3 rounded-2xl border border-border bg-card p-6 sm:grid-cols-2"
        aria-busy={pending}
      >
        <h2 className="text-lg font-medium sm:col-span-2">Add hero slide</h2>
        <ImageUploadField
          label="Background image"
          hint="Upload a wide landscape photo (recommended 1600×900+)."
          required
        />
        <input name="title_en" required placeholder="Title (EN) — e.g. Discover Bamyan" className="rounded-lg border border-border px-3 py-2 sm:col-span-2" />
        <input name="title_dari" placeholder="Title (Dari)" className="rounded-lg border border-border px-3 py-2" />
        <input name="title_pashto" placeholder="Title (Pashto)" className="rounded-lg border border-border px-3 py-2" />
        <textarea name="subtitle_en" placeholder="Subtitle (EN)" rows={2} className="rounded-lg border border-border px-3 py-2 sm:col-span-2" />
        <textarea name="subtitle_dari" placeholder="Subtitle (Dari)" rows={2} className="rounded-lg border border-border px-3 py-2" />
        <textarea name="subtitle_pashto" placeholder="Subtitle (Pashto)" rows={2} className="rounded-lg border border-border px-3 py-2" />
        <input name="cta_primary_label_en" placeholder="Primary CTA label" defaultValue="Start your adventure" className="rounded-lg border border-border px-3 py-2" />
        <input name="cta_primary_href" placeholder="Primary CTA link" defaultValue="/packages" className="rounded-lg border border-border px-3 py-2" />
        <input name="cta_secondary_label_en" placeholder="Secondary CTA label" defaultValue="Request a booking" className="rounded-lg border border-border px-3 py-2" />
        <input name="cta_secondary_href" placeholder="Secondary CTA link" defaultValue="/book" className="rounded-lg border border-border px-3 py-2" />
        <input name="sort_order" type="number" placeholder="Sort order" defaultValue={items.length} className="rounded-lg border border-border px-3 py-2" />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="is_published" defaultChecked /> Published
        </label>
        <button type="submit" className="rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground sm:col-span-2 sm:w-fit">
          Add slide
        </button>
      </form>

      <div className="space-y-4">
        {items.map((item) => (
          <form
            key={item.id}
            action={(fd) => {
              startTransition(async () => {
                const ok = await feedback.run(() => upsertHeroSlide(fd, item.id), {
                  successMessage: "Hero slide updated",
                });
                if (ok) router.refresh();
              });
            }}
            encType="multipart/form-data"
            className="grid gap-3 rounded-2xl border border-border bg-card p-6 sm:grid-cols-2"
          >
            <input type="hidden" name="id" value={item.id} />
            <div className="sm:col-span-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.image_url} alt={item.title_en} className="h-40 w-full rounded-xl object-cover" />
            </div>
            <ImageUploadField
              label="Replace image"
              defaultUrl={item.image_url}
              hint="Leave empty to keep the current image, or upload a new file."
            />
            <input name="title_en" required defaultValue={item.title_en} className="rounded-lg border border-border px-3 py-2 sm:col-span-2" />
            <input name="title_dari" defaultValue={item.title_dari ?? ""} placeholder="Title (Dari)" className="rounded-lg border border-border px-3 py-2" />
            <input name="title_pashto" defaultValue={item.title_pashto ?? ""} placeholder="Title (Pashto)" className="rounded-lg border border-border px-3 py-2" />
            <textarea name="subtitle_en" defaultValue={item.subtitle_en ?? ""} rows={2} className="rounded-lg border border-border px-3 py-2 sm:col-span-2" />
            <textarea name="subtitle_dari" defaultValue={item.subtitle_dari ?? ""} rows={2} className="rounded-lg border border-border px-3 py-2" />
            <textarea name="subtitle_pashto" defaultValue={item.subtitle_pashto ?? ""} rows={2} className="rounded-lg border border-border px-3 py-2" />
            <input name="cta_primary_label_en" defaultValue={item.cta_primary_label_en ?? ""} className="rounded-lg border border-border px-3 py-2" />
            <input name="cta_primary_href" defaultValue={item.cta_primary_href ?? "/packages"} className="rounded-lg border border-border px-3 py-2" />
            <input name="cta_secondary_label_en" defaultValue={item.cta_secondary_label_en ?? ""} className="rounded-lg border border-border px-3 py-2" />
            <input name="cta_secondary_href" defaultValue={item.cta_secondary_href ?? "/book"} className="rounded-lg border border-border px-3 py-2" />
            <input name="sort_order" type="number" defaultValue={item.sort_order} className="rounded-lg border border-border px-3 py-2" />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="is_published" defaultChecked={item.is_published} /> Published
            </label>
            <div className="flex flex-wrap gap-3 sm:col-span-2">
              <button type="submit" className="rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground">
                Save slide
              </button>
              <button
                type="button"
                className="rounded-full border border-red-300 px-4 py-2 text-sm text-red-600"
                onClick={() => {
                  startTransition(async () => {
                    const confirmed = await feedback.confirm({
                      title: "Delete hero slide?",
                      message: "Delete this hero slide permanently? This cannot be undone.",
                      confirmLabel: "Delete",
                      cancelLabel: "Cancel",
                      danger: true,
                    });
                    if (!confirmed) return;
                    const ok = await feedback.run(() => deleteHeroSlide(item.id), {
                      successMessage: "Hero slide deleted",
                      errorMessage: "Could not delete",
                    });
                    if (ok) router.refresh();
                  });
                }}
              >
                Delete
              </button>
            </div>
          </form>
        ))}
      </div>
    </div>
  );
}
