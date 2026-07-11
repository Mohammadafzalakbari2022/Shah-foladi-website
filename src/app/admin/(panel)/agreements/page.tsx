import { requireAdmin } from "@/lib/admin/auth";
import { updateLegalDocument } from "@/app/admin/actions/settings";

export default async function AdminAgreementsPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("legal_documents").select("*").order("doc_type");

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">Legal agreements</h1>
      {(data ?? []).map((doc) => (
        <form
          key={doc.id}
          action={updateLegalDocument.bind(null, doc.doc_type)}
          className="grid gap-4 rounded-2xl border border-border bg-card p-6"
        >
          <h2 className="font-medium capitalize">{doc.doc_type.replace("_", " ")}</h2>
          <Field label="Title EN" name="title_en" defaultValue={doc.title_en} />
          <Field label="Title Dari" name="title_dari" defaultValue={doc.title_dari ?? ""} />
          <Field label="Title Pashto" name="title_pashto" defaultValue={doc.title_pashto ?? ""} />
          <Area label="Content EN" name="content_en" defaultValue={doc.content_en} />
          <Area label="Content Dari" name="content_dari" defaultValue={doc.content_dari ?? ""} />
          <Area label="Content Pashto" name="content_pashto" defaultValue={doc.content_pashto ?? ""} />
          <button type="submit" className="w-fit rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground">
            Save
          </button>
        </form>
      ))}
    </div>
  );
}

function Field({ label, name, defaultValue }: { label: string; name: string; defaultValue: string }) {
  return (
    <label className="grid gap-1 text-sm">
      <span>{label}</span>
      <input name={name} defaultValue={defaultValue} className="rounded-lg border border-border px-3 py-2" />
    </label>
  );
}

function Area({ label, name, defaultValue }: { label: string; name: string; defaultValue: string }) {
  return (
    <label className="grid gap-1 text-sm">
      <span>{label}</span>
      <textarea name={name} rows={6} defaultValue={defaultValue} className="rounded-lg border border-border px-3 py-2" />
    </label>
  );
}
