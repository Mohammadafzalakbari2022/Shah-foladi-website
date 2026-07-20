"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import {
  upsertHeroSlide,
  deleteHeroSlide,
  updateHeroSlideImage,
} from "@/app/admin/actions/content";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { AdminDeleteButton } from "@/components/admin/admin-delete-button";
import { AdminSubmitForm } from "@/components/admin/admin-submit-form";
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
        Each slide has its own background image and overlay text. Save the image separately from the
        text fields.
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
        <div className="sm:col-span-2">
          <ImageUploadField
            label="Background image"
            hint="Upload a wide landscape photo. It is auto-cropped to the hero frame (extra top/bottom trimmed as needed)."
            required
            showSaveHint={false}
            heroCrop
            previewFrameClassName="aspect-[16/9] w-full max-w-2xl"
            previewImageClassName="h-full w-full object-cover object-center scale-110"
          />
        </div>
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

      <div className="space-y-6">
        {items.map((item) => (
          <div key={item.id} className="space-y-4 rounded-2xl border border-border bg-card p-6">
            <AdminSubmitForm
              action={updateHeroSlideImage.bind(null, item.id)}
              successMessage="Hero image saved"
              encType="multipart/form-data"
              className="grid gap-3"
              onSuccess={() => router.refresh()}
            >
              <h2 className="text-base font-medium">Background image</h2>
              <ImageUploadField
                label="Replace image"
                defaultUrl={item.image_url}
                hint="Upload a new file, then click Save image. Images are cropped to the hero frame."
                allowClear={false}
                heroCrop
                previewFrameClassName="aspect-[16/9] w-full max-w-2xl"
                previewImageClassName="h-full w-full object-cover object-center scale-110"
              />
              <button type="submit" className="w-fit rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground">
                Save image
              </button>
            </AdminSubmitForm>

            <form
              action={(fd) => {
                startTransition(async () => {
                  const ok = await feedback.run(() => upsertHeroSlide(fd, item.id), {
                    successMessage: "Hero slide updated",
                  });
                  if (ok) router.refresh();
                });
              }}
              className="grid gap-3 border-t border-border pt-4 sm:grid-cols-2"
            >
              <input type="hidden" name="id" value={item.id} />
              <h2 className="text-base font-medium sm:col-span-2">Slide text &amp; settings</h2>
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
                  Save slide text
                </button>
                <AdminDeleteButton
                  label="Delete"
                  confirmTitle="Delete hero slide?"
                  confirmMessage="Delete this hero slide permanently? This cannot be undone."
                  successMessage="Hero slide deleted"
                  action={deleteHeroSlide.bind(null, item.id)}
                />
              </div>
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}
