import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function AdminDashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/admin/login");

  const [{ data: bookings }, { data: contacts }] = await Promise.all([
    supabase.from("booking_requests").select("*").order("created_at", { ascending: false }).limit(10),
    supabase.from("contact_submissions").select("*").order("created_at", { ascending: false }).limit(10),
  ]);

  return (
    <div className="min-h-screen bg-muted/20">
      <header className="border-b border-border bg-background px-6 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold">Shah Foladi Admin</h1>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
          <form action="/admin/logout" method="post">
            <button className="text-sm underline">Sign out</button>
          </form>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-8 px-6 py-10 lg:grid-cols-2">
        <section className="rounded-3xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold">Recent booking requests</h2>
          <div className="mt-4 space-y-3">
            {(bookings ?? []).map((item) => (
              <div key={item.id} className="rounded-2xl border border-border p-4 text-sm">
                <p className="font-medium">{item.full_name}</p>
                <p className="text-muted-foreground">{item.email} · {item.status}</p>
              </div>
            ))}
            {!bookings?.length && <p className="text-sm text-muted-foreground">No booking requests yet.</p>}
          </div>
        </section>

        <section className="rounded-3xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold">Recent contact messages</h2>
          <div className="mt-4 space-y-3">
            {(contacts ?? []).map((item) => (
              <div key={item.id} className="rounded-2xl border border-border p-4 text-sm">
                <p className="font-medium">{item.full_name}</p>
                <p className="text-muted-foreground">{item.subject || item.email}</p>
              </div>
            ))}
            {!contacts?.length && <p className="text-sm text-muted-foreground">No contact submissions yet.</p>}
          </div>
        </section>
      </main>

      <div className="mx-auto max-w-6xl px-6 pb-10">
        <Link href="/en" className="text-sm underline">
          View public website
        </Link>
      </div>
    </div>
  );
}
