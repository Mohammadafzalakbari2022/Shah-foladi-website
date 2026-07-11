"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ContentTable } from "@/app/admin/actions/content";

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
        <h1 className="text-2xl font-semibold">{id ? "Edit" : "New"}</h1>
        <Link href={adminPath} className="text-sm underline">
          Back
        </Link>
      </div>

      <div className="grid gap-4 rounded-2xl border border-border bg-card p-6">
        <Field label="Slug" name="slug" defaultValue={String(item?.slug ?? "")} />
        {nameField ? (
          <>
            <Field label="Name (EN)" name="name_en" defaultValue={String(item?.name_en ?? "")} required />
            <Field label="Name (Dari)" name="name_dari" defaultValue={String(item?.name_dari ?? "")} />
            <Field label="Name (Pashto)" name="name_pashto" defaultValue={String(item?.name_pashto ?? "")} />
            <TextArea label="Bio (EN)" name="bio_en" defaultValue={String(item?.bio_en ?? "")} />
            <Field label="Languages" name="languages" defaultValue={String(item?.languages ?? "")} />
          </>
        ) : (
          <>
            <Field label="Title (EN)" name="title_en" defaultValue={String(item?.title_en ?? "")} required />
            <Field label="Title (Dari)" name="title_dari" defaultValue={String(item?.title_dari ?? "")} />
            <Field label="Title (Pashto)" name="title_pashto" defaultValue={String(item?.title_pashto ?? "")} />
            <TextArea label="Summary (EN)" name="summary_en" defaultValue={String(item?.summary_en ?? "")} />
            <TextArea label="Description (EN)" name="description_en" defaultValue={String(item?.description_en ?? "")} />
          </>
        )}
        {extraFields.includes("price") && (
          <>
            <Field label="Price from (USD)" name="price_from" type="number" defaultValue={String(item?.price_from ?? "")} />
            <Field label="Duration (days)" name="duration_days" type="number" defaultValue={String(item?.duration_days ?? "")} />
          </>
        )}
        {extraFields.includes("location") && (
          <>
            <Field label="Location (EN)" name="location_en" defaultValue={String(item?.location_en ?? "")} />
            <Field label="Latitude" name="latitude" type="number" defaultValue={String(item?.latitude ?? "")} />
            <Field label="Longitude" name="longitude" type="number" defaultValue={String(item?.longitude ?? "")} />
          </>
        )}
        {extraFields.includes("excerpt") && (
          <TextArea label="Excerpt (EN)" name="excerpt_en" defaultValue={String(item?.excerpt_en ?? "")} />
        )}
        {extraFields.includes("content") && (
          <TextArea label="Content (EN)" name="content_en" defaultValue={String(item?.content_en ?? "")} rows={8} />
        )}
        {extraFields.includes("days") && (
          <TextArea
            label="Days JSON"
            name="days_json"
            defaultValue={JSON.stringify(item?.days ?? [], null, 2)}
            rows={8}
          />
        )}
        <Field label="Image URL" name="image_url" defaultValue={String(item?.image_url ?? "")} />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="is_published" defaultChecked={Boolean(item?.is_published ?? true)} />
          Published
        </label>
      </div>

      <div className="flex gap-3">
        <button type="submit" className="rounded-full bg-primary px-6 py-2 text-sm text-primary-foreground">
          Save
        </button>
        {id && (
          <button
            type="button"
            className="rounded-full border border-red-300 px-6 py-2 text-sm text-red-600"
            onClick={async () => {
              if (confirm("Delete this item?")) {
                await deleteAction(table, id);
                router.push(adminPath);
              }
            }}
          >
            Delete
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
