"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { upsertHeroSlide, deleteHeroSlide, updateHeroSlideImage } from "@/app/admin/actions/content";
import { ImageUploadField, type ImageUploadFieldHandle } from "@/components/admin/image-upload-field";
import { AdminDeleteButton } from "@/components/admin/admin-delete-button";
import { useAdminFeedback } from "@/components/admin/admin-feedback";
import { ensureUploadFieldInFormData, requireUsableUploadUrl } from "@/lib/admin/form-upload-url";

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

const TRANSLATION_HINT =
  "English is required. Dari and Pashto are optional — leave blank to show English on the public site.";

function HeroSlideImageForm({
  slideId,
  imageUrl,
  onSaved,
}: {
  slideId: string;
  imageUrl: string;
  onSaved: () => void;
}) {
  const feedback = useAdminFeedback();
  const [pending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const imageRef = useRef<ImageUploadFieldHandle>(null);

  return (
    <form
      action={(fd) => {
        if (imageRef.current?.isUploading()) {
          feedback.error("Still uploading", "Wait for the image upload to finish, then click Save image.");
          return;
        }
        startTransition(async () => {
          const url = ensureUploadFieldInFormData(fd, imageRef.current);
          const check = requireUsableUploadUrl(url, "background image");
          if (!check.ok) {
            feedback.error("Image required", check.error);
            return;
          }
          const ok = await feedback.run(() => updateHeroSlideImage(slideId, fd), {
            successMessage: "Hero image saved",
          });
          if (ok) {
            imageRef.current?.markSaved();
            onSaved();
          }
        });
      }}
      encType="multipart/form-data"
      className="grid gap-3 sm:grid-cols-2"
      aria-busy={pending || uploading}
    >
      <div className="sm:col-span-2">
        <ImageUploadField
          ref={imageRef}
          key={slideId}
          label="Background image"
          defaultUrl={imageUrl}
          hint="Upload a new file, wait until you see “ready to save”, then click Save image."
          allowClear={false}
          showSaveHint
          heroCrop
          onUploadingChange={setUploading}
          previewFrameClassName="aspect-[16/9] w-full max-w-2xl"
          previewImageClassName="h-full w-full object-cover object-center scale-110"
        />
      </div>
      <button
        type="submit"
        disabled={uploading}
        className="rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-60 sm:col-span-2 sm:w-fit"
      >
        {uploading ? "Uploading image…" : "Save image"}
      </button>
    </form>
  );
}

export function HeroSlidesAdminClient({ items }: { items: HeroSlideAdminRow[] }) {
  const router = useRouter();
  const feedback = useAdminFeedback();
  const [pending, startTransition] = useTransition();
  const [uploadingNew, setUploadingNew] = useState(false);
  const newSlideImageRef = useRef<ImageUploadFieldHandle>(null);

  return (
    <div className="space-y-8">
      <div className="space-y-2 rounded-2xl border border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
        <p>
          The homepage hero is a <strong className="font-medium text-foreground">carousel</strong> — each row below is
          one rotating slide (background + headline). You can have one slide or many; three is common, not required.
        </p>
        <p>
          Title and subtitle appear in <strong className="font-medium text-foreground">three languages</strong> (English,
          Dari, Pashto) because the site is multilingual — that is not three separate slides.
        </p>
        <p>
          <strong className="font-medium text-foreground">Step 1:</strong> upload the background image and wait until
          you see “ready to save”. <strong className="font-medium text-foreground">Step 2:</strong> click Save image
          (existing slides) or Add slide (new slide). Images are stored in Supabase — not local website folders.
        </p>
      </div>

      <form
        action={(fd) => {
          if (newSlideImageRef.current?.isUploading()) {
            feedback.error("Still uploading", "Wait for the image upload to finish, then click Add slide.");
            return;
          }
          startTransition(async () => {
            const imageUrl = ensureUploadFieldInFormData(fd, newSlideImageRef.current);
            const check = requireUsableUploadUrl(imageUrl, "background image");
            if (!check.ok) {
              feedback.error("Image required", check.error);
              return;
            }
            const ok = await feedback.run(() => upsertHeroSlide(fd), {
              successMessage: "Hero slide added",
            });
            if (ok) {
              newSlideImageRef.current?.markSaved();
              router.refresh();
            }
          });
        }}
        encType="multipart/form-data"
        className="grid gap-3 rounded-2xl border border-border bg-card p-6 sm:grid-cols-2"
        aria-busy={pending || uploadingNew}
      >
        <h2 className="text-lg font-medium sm:col-span-2">Add hero slide</h2>
        <div className="sm:col-span-2">
          <ImageUploadField
            ref={newSlideImageRef}
            label="Background image"
            hint="Upload a wide landscape photo. It is auto-cropped to the hero frame (extra top/bottom trimmed as needed)."
            required
            showSaveHint={false}
            heroCrop
            onUploadingChange={setUploadingNew}
            previewFrameClassName="aspect-[16/9] w-full max-w-2xl"
            previewImageClassName="h-full w-full object-cover object-center scale-110"
          />
        </div>
        <input name="title_en" required placeholder="Title (EN) — e.g. Discover Bamyan" className="rounded-lg border border-border px-3 py-2 sm:col-span-2" />
        <input name="title_dari" placeholder="Title (Dari) — optional" className="rounded-lg border border-border px-3 py-2" />
        <input name="title_pashto" placeholder="Title (Pashto) — optional" className="rounded-lg border border-border px-3 py-2" />
        <textarea name="subtitle_en" placeholder="Subtitle (EN)" rows={2} className="rounded-lg border border-border px-3 py-2 sm:col-span-2" />
        <textarea name="subtitle_dari" placeholder="Subtitle (Dari) — optional" rows={2} className="rounded-lg border border-border px-3 py-2" />
        <textarea name="subtitle_pashto" placeholder="Subtitle (Pashto) — optional" rows={2} className="rounded-lg border border-border px-3 py-2" />
        <input name="cta_primary_label_en" placeholder="Primary CTA label" defaultValue="Start your adventure" className="rounded-lg border border-border px-3 py-2" />
        <input name="cta_primary_href" placeholder="Primary CTA link" defaultValue="/packages" className="rounded-lg border border-border px-3 py-2" />
        <input name="cta_secondary_label_en" placeholder="Secondary CTA label" defaultValue="Request a booking" className="rounded-lg border border-border px-3 py-2" />
        <input name="cta_secondary_href" placeholder="Secondary CTA link" defaultValue="/book" className="rounded-lg border border-border px-3 py-2" />
        <input name="sort_order" type="number" placeholder="Sort order" defaultValue={items.length} className="rounded-lg border border-border px-3 py-2" />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="is_published" defaultChecked /> Published
        </label>
        <p className="text-xs text-muted-foreground sm:col-span-2">{TRANSLATION_HINT}</p>
        <button
          type="submit"
          disabled={uploadingNew}
          className="rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-60 sm:col-span-2 sm:w-fit"
        >
          {uploadingNew ? "Uploading image…" : "Add slide"}
        </button>
      </form>

      <div className="space-y-6">
        {items.map((item) => (
          <section key={item.id} className="space-y-4 rounded-2xl border border-border bg-card p-6">
            <h2 className="text-base font-medium">
              Slide {item.sort_order + 1}: {item.title_en}
            </h2>

            <HeroSlideImageForm slideId={item.id} imageUrl={item.image_url} onSaved={() => router.refresh()} />

            <form
              action={(fd) => {
                startTransition(async () => {
                  const ok = await feedback.run(() => upsertHeroSlide(fd, item.id), {
                    successMessage: "Hero slide saved",
                  });
                  if (ok) router.refresh();
                });
              }}
              encType="multipart/form-data"
              className="grid gap-3 border-t border-border pt-4 sm:grid-cols-2"
              aria-busy={pending}
            >
              <input type="hidden" name="id" value={item.id} />
              <p className="text-xs text-muted-foreground sm:col-span-2">
                Text and settings below — save separately from the image above.
              </p>
              <input name="title_en" required defaultValue={item.title_en} className="rounded-lg border border-border px-3 py-2 sm:col-span-2" />
              <input name="title_dari" defaultValue={item.title_dari ?? ""} placeholder="Title (Dari) — optional" className="rounded-lg border border-border px-3 py-2" />
              <input name="title_pashto" defaultValue={item.title_pashto ?? ""} placeholder="Title (Pashto) — optional" className="rounded-lg border border-border px-3 py-2" />
              <textarea name="subtitle_en" defaultValue={item.subtitle_en ?? ""} rows={2} className="rounded-lg border border-border px-3 py-2 sm:col-span-2" />
              <textarea name="subtitle_dari" defaultValue={item.subtitle_dari ?? ""} rows={2} placeholder="Subtitle (Dari) — optional" className="rounded-lg border border-border px-3 py-2" />
              <textarea name="subtitle_pashto" defaultValue={item.subtitle_pashto ?? ""} rows={2} placeholder="Subtitle (Pashto) — optional" className="rounded-lg border border-border px-3 py-2" />
              <input name="cta_primary_label_en" defaultValue={item.cta_primary_label_en ?? ""} className="rounded-lg border border-border px-3 py-2" />
              <input name="cta_primary_href" defaultValue={item.cta_primary_href ?? "/packages"} className="rounded-lg border border-border px-3 py-2" />
              <input name="cta_secondary_label_en" defaultValue={item.cta_secondary_label_en ?? ""} className="rounded-lg border border-border px-3 py-2" />
              <input name="cta_secondary_href" defaultValue={item.cta_secondary_href ?? "/book"} className="rounded-lg border border-border px-3 py-2" />
              <input name="sort_order" type="number" defaultValue={item.sort_order} className="rounded-lg border border-border px-3 py-2" />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="is_published" defaultChecked={item.is_published} /> Published
              </label>
              <p className="text-xs text-muted-foreground sm:col-span-2">{TRANSLATION_HINT}</p>
              <div className="flex flex-wrap gap-3 sm:col-span-2">
                <button
                  type="submit"
                  className="rounded-full border border-border px-4 py-2 text-sm font-medium hover:bg-muted"
                >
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
          </section>
        ))}
      </div>
    </div>
  );
}
