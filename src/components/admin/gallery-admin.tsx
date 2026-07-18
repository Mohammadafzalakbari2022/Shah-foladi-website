"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useTransition } from "react";
import { upsertGalleryImage, deleteGalleryImage } from "@/app/admin/actions/content";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { AdminDeleteButton } from "@/components/admin/admin-delete-button";
import { useAdminFeedback } from "@/components/admin/admin-feedback";

type GalleryItem = {
  id: string;
  title_en: string | null;
  image_url: string;
  location_tag?: string | null;
  sort_order: number;
  is_published: boolean;
};

export function GalleryAdminClient({ items }: { items: GalleryItem[] }) {
  const router = useRouter();
  const feedback = useAdminFeedback();
  const [pending, startTransition] = useTransition();
  const t = useTranslations("admin.gallery");
  const tc = useTranslations("admin.common");

  return (
    <div className="space-y-6">
      <form
        action={(fd) => {
          startTransition(async () => {
            const ok = await feedback.run(() => upsertGalleryImage(fd), {
              successMessage: "Gallery image added",
            });
            if (ok) router.refresh();
          });
        }}
        encType="multipart/form-data"
        className="grid gap-3 rounded-2xl border border-border bg-card p-6 sm:grid-cols-2"
        aria-busy={pending}
      >
        <input name="title_en" placeholder={t("titlePlaceholder")} className="rounded-lg border border-border px-3 py-2" />
        <input name="location_tag" placeholder="Location tag (e.g. Bamyan)" className="rounded-lg border border-border px-3 py-2" />
        <div className="sm:col-span-2">
          <ImageUploadField label={t("uploadImage")} hint="Upload an image file (JPEG, PNG, WebP, or GIF)." required />
        </div>
        <input name="sort_order" type="number" placeholder={t("sortOrder")} defaultValue={0} className="rounded-lg border border-border px-3 py-2" />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="is_published" defaultChecked /> {tc("published")}
        </label>
        <button type="submit" className="rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground sm:col-span-2 sm:w-fit">
          {t("addImage")}
        </button>
      </form>

      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
          No gallery images yet. Upload one above.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div key={item.id} className="rounded-xl border border-border bg-card p-4">
              <form
                action={(fd) => {
                  startTransition(async () => {
                    const ok = await feedback.run(() => upsertGalleryImage(fd, item.id), {
                      successMessage: "Gallery image updated",
                    });
                    if (ok) router.refresh();
                  });
                }}
                encType="multipart/form-data"
                className="grid gap-2"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image_url}
                  alt={item.title_en ?? ""}
                  className="aspect-video w-full rounded-lg object-cover"
                />
                <input
                  name="title_en"
                  defaultValue={item.title_en ?? ""}
                  placeholder={t("titlePlaceholder")}
                  className="rounded-lg border border-border px-3 py-2 text-sm"
                />
                <input
                  name="location_tag"
                  defaultValue={item.location_tag ?? ""}
                  placeholder="Location tag"
                  className="rounded-lg border border-border px-3 py-2 text-sm"
                />
                <ImageUploadField
                  label="Replace image"
                  defaultUrl={item.image_url}
                  hint="Upload a new file to replace this image."
                />
                <input
                  name="sort_order"
                  type="number"
                  defaultValue={item.sort_order}
                  className="rounded-lg border border-border px-3 py-2 text-sm"
                />
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="is_published" defaultChecked={item.is_published} />{" "}
                  {tc("published")}
                </label>
                <button
                  type="submit"
                  className="w-fit rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground"
                >
                  {tc("save")}
                </button>
              </form>
              <div className="mt-3 border-t border-border pt-3">
                <AdminDeleteButton
                  label={tc("delete")}
                  confirmTitle="Delete image?"
                  confirmMessage={tc("confirmDeleteImage")}
                  confirmLabel={tc("delete")}
                  successMessage="Image deleted"
                  action={deleteGalleryImage.bind(null, item.id)}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
