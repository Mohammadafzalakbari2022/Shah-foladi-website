import { createClient } from "@/lib/supabase/server";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/config";

export default async function AgreementsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  let docs: Array<{ doc_type: string; title_en: string; content_en: string }> = [];
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("legal_documents").select("*");
    if (data) docs = data;
  } catch {
    // empty
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 md:px-6">
      <h1 className="text-4xl font-semibold tracking-tight">Legal agreements</h1>
      <p className="mt-4 text-muted-foreground">
        Documents for tourist visa applications and tour guide licensing with Shah Foladi Travel Agency.
      </p>
      <div className="mt-10 space-y-10">
        {docs.map((doc) => (
          <article key={doc.doc_type} className="rounded-2xl border border-border bg-card p-6 md:p-8">
            <h2 className="text-xl font-semibold capitalize">{doc.title_en}</h2>
            <div className="prose prose-sm mt-4 max-w-none whitespace-pre-wrap text-muted-foreground">{doc.content_en}</div>
          </article>
        ))}
      </div>
    </div>
  );
}
