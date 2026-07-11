import { upsertContent, deleteContent, type ContentTable } from "@/app/admin/actions/content";
import { ContentEditForm } from "@/components/admin/content-edit-form";

export async function AdminContentEdit({
  table,
  adminPath,
  id,
  nameField,
  extraFields,
}: {
  table: ContentTable;
  adminPath: string;
  id?: string;
  nameField?: boolean;
  extraFields?: ("price" | "location" | "languages" | "days" | "excerpt" | "content")[];
}) {
  let item: Record<string, unknown> | null = null;
  if (id) {
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();
    const { data } = await supabase.from(table).select("*").eq("id", id).maybeSingle();
    item = data;
  }

  return (
    <ContentEditForm
      table={table}
      adminPath={adminPath}
      item={item}
      nameField={nameField}
      extraFields={extraFields}
      upsertAction={upsertContent}
      deleteAction={deleteContent}
    />
  );
}
