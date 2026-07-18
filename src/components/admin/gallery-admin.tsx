"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { upsertGalleryImage, deleteGalleryImage } from "@/app/admin/actions/content";
import { ImageUploadField } from "@/components/admin/image-upload-field";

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
  const t = useTranslations("admin.gallery");
  const tc = useTranslations("admin.common");

  return (
    <div className="space-y-6">
      <form
        action={async (fd) => {
          await upsertGalleryImage(fd);
          router.refresh();
        }}
        encType="multipart/form-data"
        className="grid gap-3 rounded-2xl border border-border bg-card p-6 sm:grid-cols-2"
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

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <form
            key={item.id}
            action={async (fd) => {
              await upsertGalleryImage(fd, item.id);
              router.refresh();
            }}
            encType="multipart/form-data"
            className="rounded-xl border border-border bg-card p-4"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.image_url} alt={item.title_en ?? ""} className="aspect-video w-full rounded-lg object-cover" />
            <div className="mt-3 grid gap-2">
              <input name="title_en" defaultValue={item.title_en ?? ""} placeholder={t("titlePlaceholder")} className="rounded-lg border border-border px-3 py-2 text-sm" />
              <input name="location_tag" defaultValue={item.location_tag ?? ""} placeholder="Location tag" className="rounded-lg border border-border px-3 py-2 text-sm" />
              <ImageUploadField label="Replace image" defaultUrl={item.image_url} hint="Upload a new file to replace this image." />
              <input name="sort_order" type="number" defaultValue={item.sort_order} className="rounded-lg border border-border px-3 py-2 text-sm" />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="is_published" defaultChecked={item.is_published} /> {tc("published")}
              </label>
              <div className="flex gap-3">
                <button type="submit" className="rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground">
                  {tc("save")}
                </button>
                <button
                  type="button"
                  className="text-sm text-red-600"
                  onClick={async () => {
                    if (confirm(tc("confirmDeleteImage"))) {
                      await deleteGalleryImage(item.id);
                      router.refresh();
                    }
                  }}
                >
                  {tc("delete")}
                </button>
              </div>
            </div>
          </form>
        ))}
      </div>
    </div>
  );
}
