import { upsertContent, deleteContent, type ContentTable } from "@/app/admin/actions/content";
import { ContentEditForm } from "@/components/admin/content-edit-form";
import { PackageDestinationsManager } from "@/components/admin/package-destinations-manager";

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
  extraFields?: ("price" | "location" | "languages" | "days" | "excerpt" | "content" | "province" | "faq" | "departure" | "packageExtra")[];
}) {
  let item: Record<string, unknown> | null = null;
  let packageDestEntries: Array<{
    id: string;
    destination_id: string;
    dest_title: string;
    dest_slug: string;
    days: number | null;
    sort_order: number;
  }> = [];
  let allDestinations: Array<{ id: string; slug: string; title_en: string }> = [];

  if (id) {
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();
    const { data } = await supabase.from(table).select("*").eq("id", id).maybeSingle();
    item = data;

    if (table === "packages" && id) {
      const { getPackageDestinations } = await import("@/app/admin/actions/package-destinations");
      packageDestEntries = await getPackageDestinations(id);

      const { data: dests } = await supabase
        .from("destinations")
        .select("id, slug, title_en")
        .eq("is_published", true);
      allDestinations = (dests ?? []) as Array<{ id: string; slug: string; title_en: string }>;
    }
  }

  return (
    <>
      <ContentEditForm
        table={table}
        adminPath={adminPath}
        item={item}
        nameField={nameField}
        extraFields={extraFields}
        upsertAction={upsertContent}
        deleteAction={deleteContent}
      />
      {table === "packages" && (
        <div className="mx-auto mt-6 max-w-3xl rounded-2xl border border-border bg-card p-6">
          <PackageDestinationsManager
            initialEntries={packageDestEntries}
            allDestinations={allDestinations}
          />
        </div>
      )}
    </>
  );
}
