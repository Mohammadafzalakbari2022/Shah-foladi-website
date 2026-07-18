"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { upsertGalleryImage, deleteGalleryImage } from "@/app/admin/actions/content";

export function GalleryAdminClient({
  items,
}: {
  items: Array<{ id: string; title_en: string | null; image_url: string; sort_order: number; is_published: boolean }>;
}) {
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
        <input name="location_tag" placeholder="Location tag (optional)" className="rounded-lg border border-border px-3 py-2" />
        <input name="image_url" placeholder={t("imageUrlPlaceholder")} className="rounded-lg border border-border px-3 py-2 sm:col-span-2" />
        <label className="grid gap-1 text-sm sm:col-span-2">
          <span>{t("uploadImage")}</span>
          <span className="text-xs text-muted-foreground">Preferred: upload a file from your computer.</span>
          <input name="image_file" type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="text-sm" />
        </label>
        <input name="sort_order" type="number" placeholder={t("sortOrder")} defaultValue={0} className="rounded-lg border border-border px-3 py-2" />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="is_published" defaultChecked /> {tc("published")}
        </label>
        <button type="submit" className="rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground sm:col-span-2 sm:w-fit">
          {t("addImage")}
        </button>
      </form>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div key={item.id} className="rounded-xl border border-border bg-card p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.image_url} alt={item.title_en ?? ""} className="aspect-video w-full rounded-lg object-cover" />
            <p className="mt-2 font-medium">{item.title_en}</p>
            <button
              type="button"
              className="mt-2 text-sm text-red-600"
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
        ))}
      </div>
    </div>
  );
}
