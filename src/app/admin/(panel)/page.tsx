import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";

export default async function AdminOverviewPage() {
  const { supabase } = await requireAdmin();

  const [
    { count: bookings },
    { count: unseen },
    { count: contacts },
    { count: packages },
    { count: destinations },
  ] = await Promise.all([
    supabase.from("booking_requests").select("*", { count: "exact", head: true }),
    supabase.from("booking_requests").select("*", { count: "exact", head: true }).eq("admin_seen", false),
    supabase.from("contact_submissions").select("*", { count: "exact", head: true }),
    supabase.from("packages").select("*", { count: "exact", head: true }),
    supabase.from("destinations").select("*", { count: "exact", head: true }),
  ]);

  const stats = [
    { label: "Booking requests", value: bookings ?? 0, href: "/admin/bookings" },
    { label: "New unseen bookings", value: unseen ?? 0, href: "/admin/bookings" },
    { label: "Contact messages", value: contacts ?? 0, href: "/admin/contacts" },
    { label: "Packages", value: packages ?? 0, href: "/admin/packages" },
    { label: "Destinations", value: destinations ?? 0, href: "/admin/destinations" },
  ];

  const { data: recentBookings } = await supabase
    .from("booking_requests")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(5);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Overview</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Visitor analytics via Vercel dashboard. Booking and content stats below.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="rounded-2xl border border-border bg-card p-5 transition hover:border-primary/40"
          >
            <p className="text-3xl font-semibold">{s.value}</p>
            <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
          </Link>
        ))}
      </div>

      <section className="rounded-2xl border border-border bg-card p-6">
        <h2 className="text-lg font-semibold">Recent booking requests</h2>
        <div className="mt-4 space-y-3">
          {(recentBookings ?? []).map((b) => (
            <Link
              key={b.id}
              href={`/admin/bookings/${b.id}`}
              className="flex flex-col gap-1 rounded-xl border border-border p-4 text-sm transition hover:bg-muted/50 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-medium">{b.full_name}</p>
                <p className="text-muted-foreground">{b.email}</p>
              </div>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800">
                {b.status}
              </span>
            </Link>
          ))}
          {!recentBookings?.length && (
            <p className="text-sm text-muted-foreground">No booking requests yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}
