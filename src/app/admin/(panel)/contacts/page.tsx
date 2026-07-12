import { requireAdmin } from "@/lib/admin/auth";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { getTranslations } from "next-intl/server";

export default async function AdminContactsPage() {
  const { supabase } = await requireAdmin();
  const t = await getTranslations("admin.contacts");
  const { data } = await supabase.from("contact_submissions").select("*").order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <AdminPageHeader title={t("title")} description={t("description")} />
      <div className="space-y-3">
        {(data ?? []).map((c) => (
          <div key={c.id} className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <p className="font-medium text-foreground">{c.full_name}</p>
              <p className="text-xs text-muted-foreground">{new Date(c.created_at).toLocaleString()}</p>
            </div>
            <p className="text-sm text-muted-foreground">{c.email} · {c.subject}</p>
            <p className="mt-3 text-sm leading-relaxed">{c.message}</p>
          </div>
        ))}
        {!data?.length && (
          <p className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            {t("empty")}
          </p>
        )}
      </div>
    </div>
  );
}
