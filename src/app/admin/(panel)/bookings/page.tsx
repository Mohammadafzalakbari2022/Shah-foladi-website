import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";

export default async function AdminBookingsPage() {
  const { supabase } = await requireAdmin();
  const { data: bookings } = await supabase
    .from("booking_requests")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Booking requests</h1>
        <p className="text-sm text-muted-foreground">Auto-confirmed on submit — informational inbox for your team.</p>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-border bg-muted/50">
            <tr>
              <th className="p-4">Guest</th>
              <th className="p-4">Contact</th>
              <th className="p-4">Travel date</th>
              <th className="p-4">Status</th>
              <th className="p-4">Seen</th>
            </tr>
          </thead>
          <tbody>
            {(bookings ?? []).map((b) => (
              <tr key={b.id} className="border-b border-border last:border-0">
                <td className="p-4">
                  <Link href={`/admin/bookings/${b.id}`} className="font-medium hover:underline">
                    {b.full_name}
                  </Link>
                </td>
                <td className="p-4 text-muted-foreground">{b.email}</td>
                <td className="p-4">{b.travel_date ?? "—"}</td>
                <td className="p-4">
                  <span className="rounded-full bg-emerald-100 px-2 py-1 text-xs text-emerald-800">{b.status}</span>
                </td>
                <td className="p-4">{b.admin_seen ? "Yes" : "New"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
