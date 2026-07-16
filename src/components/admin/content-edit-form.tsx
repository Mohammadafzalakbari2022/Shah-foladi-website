"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import type { ContentTable } from "@/app/admin/actions/content";
import { AFGHAN_PROVINCES } from "@/lib/journey/province-geo";

type Props = {
  table: ContentTable;
  adminPath: string;
  item: Record<string, unknown> | null;
  nameField?: boolean;
  extraFields?: string[];
  upsertAction: (table: ContentTable, fd: FormData, id?: string) => Promise<void>;
  deleteAction: (table: ContentTable, id: string) => Promise<void>;
};

export function ContentEditForm({
  table,
  adminPath,
  item,
  nameField,
  extraFields = [],
  upsertAction,
  deleteAction,
}: Props) {
  const router = useRouter();
  const t = useTranslations("admin.content");
  const tc = useTranslations("admin.common");
  const id = item?.id as string | undefined;

  return (
    <form
      action={async (fd) => {
        await upsertAction(table, fd, id);
        router.push(adminPath);
        router.refresh();
      }}
      className="mx-auto max-w-3xl space-y-6"
    >
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{id ? tc("edit") : tc("new")}</h1>
        <Link href={adminPath} className="text-sm underline">
          {tc("back")}
        </Link>
      </div>

      <div className="grid gap-4 rounded-2xl border border-border bg-card p-6">
        <Field label={t("slug")} name="slug" defaultValue={String(item?.slug ?? "")} />
        {nameField ? (
          <>
            <Field label={t("nameEn")} name="name_en" defaultValue={String(item?.name_en ?? "")} required />
            <Field label={t("nameDari")} name="name_dari" defaultValue={String(item?.name_dari ?? "")} />
            <Field label={t("namePashto")} name="name_pashto" defaultValue={String(item?.name_pashto ?? "")} />
            <TextArea label={t("bioEn")} name="bio_en" defaultValue={String(item?.bio_en ?? "")} />
            <Field label={t("languages")} name="languages" defaultValue={String(item?.languages ?? "")} />
          </>
        ) : (
          <>
            <Field label={t("titleEn")} name="title_en" defaultValue={String(item?.title_en ?? "")} required />
            <Field label={t("titleDari")} name="title_dari" defaultValue={String(item?.title_dari ?? "")} />
            <Field label={t("titlePashto")} name="title_pashto" defaultValue={String(item?.title_pashto ?? "")} />
            <TextArea label={t("summaryEn")} name="summary_en" defaultValue={String(item?.summary_en ?? "")} />
            <TextArea label={t("summaryDari")} name="summary_dari" defaultValue={String(item?.summary_dari ?? "")} />
            <TextArea label={t("summaryPashto")} name="summary_pashto" defaultValue={String(item?.summary_pashto ?? "")} />
            <TextArea label={t("descriptionEn")} name="description_en" defaultValue={String(item?.description_en ?? "")} />
            <TextArea label={t("descriptionDari")} name="description_dari" defaultValue={String(item?.description_dari ?? "")} />
            <TextArea label={t("descriptionPashto")} name="description_pashto" defaultValue={String(item?.description_pashto ?? "")} />
          </>
        )}
        {extraFields.includes("price") && (
          <>
            <Field label={t("priceFrom")} name="price_from" type="number" defaultValue={String(item?.price_from ?? "")} />
            <Field label={t("durationDays")} name="duration_days" type="number" defaultValue={String(item?.duration_days ?? "")} />
          </>
        )}
        {extraFields.includes("province") && (
          <label className="grid gap-1 text-sm">
            <span>{t("province")}</span>
            <select
              name="province_slug"
              defaultValue={String(item?.province_slug ?? "")}
              className="rounded-lg border border-border bg-background px-3 py-2"
            >
              <option value="">—</option>
              {AFGHAN_PROVINCES.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
        )}
        {extraFields.includes("location") && (
          <>
            <Field label={t("locationEn")} name="location_en" defaultValue={String(item?.location_en ?? "")} />
            <Field label={t("latitude")} name="latitude" type="number" defaultValue={String(item?.latitude ?? "")} />
            <Field label={t("longitude")} name="longitude" type="number" defaultValue={String(item?.longitude ?? "")} />
          </>
        )}
        {extraFields.includes("excerpt") && (
          <TextArea label={t("excerptEn")} name="excerpt_en" defaultValue={String(item?.excerpt_en ?? "")} />
        )}
        {extraFields.includes("content") && (
          <TextArea label={t("contentEn")} name="content_en" defaultValue={String(item?.content_en ?? "")} rows={8} />
        )}
        {extraFields.includes("days") && (
          <TextArea
            label={t("daysJson")}
            name="days_json"
            defaultValue={JSON.stringify(item?.days ?? [], null, 2)}
            rows={8}
          />
        )}
        <Field label={t("imageUrl")} name="image_url" defaultValue={String(item?.image_url ?? "")} />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="is_published" defaultChecked={Boolean(item?.is_published ?? true)} />
          {tc("published")}
        </label>
      </div>

      <div className="flex gap-3">
        <button type="submit" className="rounded-full bg-primary px-6 py-2 text-sm text-primary-foreground">
          {tc("save")}
        </button>
        {id && (
          <button
            type="button"
            className="rounded-full border border-red-300 px-6 py-2 text-sm text-red-600"
            onClick={async () => {
              if (confirm(tc("confirmDelete"))) {
                await deleteAction(table, id);
                router.push(adminPath);
              }
            }}
          >
            {tc("delete")}
          </button>
        )}
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  defaultValue,
  type = "text",
  required,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="grid gap-1 text-sm">
      <span>{label}</span>
      <input
        name={name}
        type={type}
        defaultValue={defaultValue}
        required={required}
        className="rounded-lg border border-border bg-background px-3 py-2"
      />
    </label>
  );
}

function TextArea({
  label,
  name,
  defaultValue,
  rows = 4,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  rows?: number;
}) {
  return (
    <label className="grid gap-1 text-sm">
      <span>{label}</span>
      <textarea
        name={name}
        rows={rows}
        defaultValue={defaultValue}
        className="rounded-lg border border-border bg-background px-3 py-2"
      />
    </label>
  );
}
