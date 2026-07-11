import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import type { ContentTable } from "@/app/admin/actions/content";

type Props = {
  table: ContentTable;
  title: string;
  adminPath: string;
  nameField?: boolean;
};

export async function AdminContentList({ table, title, adminPath, nameField }: Props) {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from(table).select("*").order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{title}</h1>
          <p className="text-sm text-muted-foreground">Create, edit, and publish content.</p>
        </div>
        <Link href={`${adminPath}/new`} className="rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground">
          Add new
        </Link>
      </div>
      <div className="grid gap-3">
        {(data ?? []).map((item) => (
          <Link
            key={item.id}
            href={`${adminPath}/${item.id}`}
            className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4 transition hover:bg-muted/40 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="font-medium">{nameField ? item.name_en : item.title_en}</p>
              <p className="text-xs text-muted-foreground">{item.slug}</p>
            </div>
            <span className="text-xs">{item.is_published ? "Published" : "Draft"}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
