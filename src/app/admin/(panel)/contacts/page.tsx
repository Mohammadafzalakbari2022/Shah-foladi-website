import { requireAdmin } from "@/lib/admin/auth";

export default async function AdminContactsPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("contact_submissions").select("*").order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Contact messages</h1>
      <div className="space-y-3">
        {(data ?? []).map((c) => (
          <div key={c.id} className="rounded-xl border border-border bg-card p-4">
            <p className="font-medium">{c.full_name}</p>
            <p className="text-sm text-muted-foreground">{c.email} · {c.subject}</p>
            <p className="mt-2 text-sm">{c.message}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
