"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useTransition, type ReactNode } from "react";
import type { ContentTable } from "@/app/admin/actions/content";
import { AFGHAN_PROVINCES } from "@/lib/provinces";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { SERVICE_ICON_OPTIONS } from "@/lib/service-icons";
import { useAdminFeedback } from "@/components/admin/admin-feedback";
import type { ActionResult } from "@/lib/admin/action-result";

type Props = {
  table: ContentTable;
  adminPath: string;
  item: Record<string, unknown> | null;
  nameField?: boolean;
  extraFields?: string[];
  upsertAction: (table: ContentTable, fd: FormData, id?: string) => Promise<ActionResult | void>;
  deleteAction: (table: ContentTable, id: string) => Promise<ActionResult | void>;
  children?: ReactNode;
};

export function ContentEditForm({
  table,
  adminPath,
  item,
  nameField,
  extraFields = [],
  upsertAction,
  deleteAction,
  children,
}: Props) {
  const router = useRouter();
  const feedback = useAdminFeedback();
  const [pending, startTransition] = useTransition();
  const t = useTranslations("admin.content");
  const tc = useTranslations("admin.common");
  const id = item?.id as string | undefined;
  const travelStyle =
    item?.travel_style && typeof item.travel_style === "object"
      ? (item.travel_style as Record<string, string>)
      : {};

  return (
    <form
      action={(fd) => {
        startTransition(async () => {
          const ok = await feedback.run(() => upsertAction(table, fd, id), {
            successMessage: id ? "Changes saved" : "Created successfully",
          });
          if (!ok) return;
          router.push(adminPath);
          router.refresh();
        });
      }}
      encType="multipart/form-data"
      className="mx-auto max-w-3xl space-y-6"
      aria-busy={pending}
    >
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{id ? tc("edit") : tc("new")}</h1>
        <Link href={adminPath} className="text-sm underline">
          {tc("back")}
        </Link>
      </div>

      <div className="grid gap-4 rounded-2xl border border-border bg-card p-6">
        {nameField ? (
          table === "team_members" ? (
            <>
              <Field label="Name" name="name" defaultValue={String(item?.name ?? "")} required />
              <Field label="Role (EN)" name="role_en" defaultValue={String(item?.role_en ?? "")} />
              <Field label="Role (Dari)" name="role_dari" defaultValue={String(item?.role_dari ?? "")} />
              <Field label="Role (Pashto)" name="role_pashto" defaultValue={String(item?.role_pashto ?? "")} />
              <TextArea label={t("bioEn")} name="bio_en" defaultValue={String(item?.bio_en ?? "")} />
              <TextArea label="Bio (Dari)" name="bio_dari" defaultValue={String(item?.bio_dari ?? "")} />
              <TextArea label="Bio (Pashto)" name="bio_pashto" defaultValue={String(item?.bio_pashto ?? "")} />
              <Field label="Sort order" name="sort_order" type="number" defaultValue={String(item?.sort_order ?? 0)} />
            </>
          ) : (
            <>
              <Field label={t("nameEn")} name="name_en" defaultValue={String(item?.name_en ?? "")} required />
              <Field label={t("nameDari")} name="name_dari" defaultValue={String(item?.name_dari ?? "")} />
              <Field label={t("namePashto")} name="name_pashto" defaultValue={String(item?.name_pashto ?? "")} />
              <TextArea label={t("bioEn")} name="bio_en" defaultValue={String(item?.bio_en ?? "")} />
              <Field label={t("languages")} name="languages" defaultValue={String(item?.languages ?? "")} />
            </>
          )
        ) : extraFields.includes("faq") ? (
          <>
            <Field label="Category" name="category" defaultValue={String(item?.category ?? "general")} />
            <TextArea label="Question (EN)" name="question_en" defaultValue={String(item?.question_en ?? "")} required />
            <TextArea label="Answer (EN)" name="answer_en" defaultValue={String(item?.answer_en ?? "")} required />
            <TextArea label="Question (Dari)" name="question_dari" defaultValue={String(item?.question_dari ?? "")} />
            <TextArea label="Answer (Dari)" name="answer_dari" defaultValue={String(item?.answer_dari ?? "")} />
            <TextArea label="Question (Pashto)" name="question_pashto" defaultValue={String(item?.question_pashto ?? "")} />
            <TextArea label="Answer (Pashto)" name="answer_pashto" defaultValue={String(item?.answer_pashto ?? "")} />
            <Field label="Sort order" name="sort_order" type="number" defaultValue={String(item?.sort_order ?? 0)} />
          </>
        ) : (
          <>
            {table !== "faqs" && (
              <Field label={t("slug")} name="slug" defaultValue={String(item?.slug ?? "")} />
            )}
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

        {extraFields.includes("packageExtra") && (
          <>
            <Field label="Route label" name="route_label" defaultValue={String(item?.route_label ?? "")} />
            <TextArea label="Audience (EN)" name="audience_en" defaultValue={String(item?.audience_en ?? "")} />
            <TextArea label="Audience (Dari)" name="audience_dari" defaultValue={String(item?.audience_dari ?? "")} />
            <TextArea label="Audience (Pashto)" name="audience_pashto" defaultValue={String(item?.audience_pashto ?? "")} />
            <TextArea label="Important notes (EN)" name="important_notes_en" defaultValue={String(item?.important_notes_en ?? "")} />
            <TextArea label="Important notes (Dari)" name="important_notes_dari" defaultValue={String(item?.important_notes_dari ?? "")} />
            <TextArea label="Important notes (Pashto)" name="important_notes_pashto" defaultValue={String(item?.important_notes_pashto ?? "")} />
            <TextArea
              label="Includes (one per line)"
              name="includes_text"
              defaultValue={Array.isArray(item?.includes) ? (item?.includes as string[]).join("\n") : ""}
            />
            <TextArea
              label="Excludes (one per line)"
              name="excludes_text"
              defaultValue={Array.isArray(item?.excludes) ? (item?.excludes as string[]).join("\n") : ""}
            />
            <div className="grid gap-3 rounded-xl border border-border p-4">
              <p className="text-sm font-medium">Travel style</p>
              <Field label="Type" name="travel_style_type" defaultValue={String(travelStyle.type ?? "")} />
              <Field label="Pace" name="travel_style_pace" defaultValue={String(travelStyle.pace ?? "")} />
              <Field label="Accommodation" name="travel_style_accommodation" defaultValue={String(travelStyle.accommodation ?? "")} />
              <Field label="Transport" name="travel_style_transport" defaultValue={String(travelStyle.transport ?? "")} />
            </div>
          </>
        )}

        {extraFields.includes("departure") && (
          <>
            <Field label="Start date" name="start_date" type="date" defaultValue={String(item?.start_date ?? "")} />
            <Field label="End date" name="end_date" type="date" defaultValue={String(item?.end_date ?? "")} />
            <Field label="Nights" name="nights" type="number" defaultValue={String(item?.nights ?? "")} />
            <Field label="Days" name="days" type="number" defaultValue={String(item?.days ?? "")} />
            <Field label="Badge" name="badge" defaultValue={String(item?.badge ?? "")} />
            <Field
              label="Reference ID (e.g. UPC-001)"
              name="reference_code"
              defaultValue={String(item?.reference_code ?? "")}
            />
            <Field label="Sort order" name="sort_order" type="number" defaultValue={String(item?.sort_order ?? 0)} />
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
          <>
            <TextArea label={t("excerptEn")} name="excerpt_en" defaultValue={String(item?.excerpt_en ?? "")} />
            <TextArea label="Excerpt (Dari)" name="excerpt_dari" defaultValue={String(item?.excerpt_dari ?? "")} />
            <TextArea label="Excerpt (Pashto)" name="excerpt_pashto" defaultValue={String(item?.excerpt_pashto ?? "")} />
          </>
        )}
        {extraFields.includes("content") && (
          <>
            <TextArea label={t("contentEn")} name="content_en" defaultValue={String(item?.content_en ?? "")} rows={8} />
            <TextArea label="Content (Dari)" name="content_dari" defaultValue={String(item?.content_dari ?? "")} rows={6} />
            <TextArea label="Content (Pashto)" name="content_pashto" defaultValue={String(item?.content_pashto ?? "")} rows={6} />
          </>
        )}

        {table === "services" && (
          <>
            <Field label="Reference ID (e.g. SVC-001)" name="reference_code" defaultValue={String(item?.reference_code ?? "")} />
            <label className="grid gap-1 text-sm">
              <span className="font-medium">Service icon</span>
              <select
                name="icon_key"
                defaultValue={String(item?.icon_key ?? "compass")}
                className="rounded-lg border border-border bg-background px-3 py-2"
              >
                {SERVICE_ICON_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
            <Field label="Sort order" name="sort_order" type="number" defaultValue={String(item?.sort_order ?? 0)} />
          </>
        )}

        {table === "packages" && (
          <Field
            label="Reference ID (e.g. PKG-001)"
            name="reference_code"
            defaultValue={String(item?.reference_code ?? "")}
          />
        )}

        {table !== "faqs" && (
          <ImageUploadField
            label={t("imageUrl")}
            defaultUrl={String(item?.image_url ?? "")}
            hint="Upload an image from your computer (JPEG, PNG, WebP, or GIF)."
          />
        )}

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="is_published" defaultChecked={Boolean(item?.is_published ?? true)} />
          {tc("published")}
        </label>
      </div>

      {children}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-primary px-6 py-2 text-sm text-primary-foreground disabled:opacity-60"
        >
          {pending ? "Saving…" : tc("save")}
        </button>
        {id && (
          <button
            type="button"
            disabled={pending}
            className="rounded-full border border-red-300 px-6 py-2 text-sm text-red-600 disabled:opacity-60"
            onClick={() => {
              startTransition(async () => {
                const confirmed = await feedback.confirm({
                  title: "Delete this item?",
                  message: tc("confirmDelete"),
                  confirmLabel: tc("delete"),
                  cancelLabel: "Cancel",
                  danger: true,
                });
                if (!confirmed) return;
                const ok = await feedback.run(() => deleteAction(table, id), {
                  successMessage: "Deleted",
                  errorMessage: "Could not delete",
                });
                if (!ok) return;
                router.push(adminPath);
                router.refresh();
              });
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
  required,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  rows?: number;
  required?: boolean;
}) {
  return (
    <label className="grid gap-1 text-sm">
      <span>{label}</span>
      <textarea
        name={name}
        rows={rows}
        defaultValue={defaultValue}
        required={required}
        className="rounded-lg border border-border bg-background px-3 py-2"
      />
    </label>
  );
}
