import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { AdminDataTable, AdminPageHeader } from "@/components/admin/admin-ui";

export default async function AdminBookingsPage() {
  const { supabase } = await requireAdmin();
  const { data: bookings } = await supabase
    .from("booking_requests")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Booking requests"
        description="Auto-confirmed on submit — informational inbox for your team."
      />
      <AdminDataTable
        headers={["Guest", "Contact", "Travel date", "Status", "Seen"]}
        emptyMessage="No booking requests yet."
      >
        {(bookings ?? []).map((b) => (
          <tr key={b.id} className="hover:bg-muted/40">
            <td className="px-4 py-3">
              <Link href={`/admin/bookings/${b.id}`} className="font-medium text-primary hover:underline">
                {b.full_name}
              </Link>
            </td>
            <td className="px-4 py-3 text-muted-foreground">{b.email}</td>
            <td className="px-4 py-3">{b.travel_date ?? "—"}</td>
            <td className="px-4 py-3">
              <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                {b.status}
              </span>
            </td>
            <td className="px-4 py-3">
              <span className={b.admin_seen ? "text-muted-foreground" : "font-medium text-amber-600"}>
                {b.admin_seen ? "Seen" : "New"}
              </span>
            </td>
          </tr>
        ))}
      </AdminDataTable>
    </div>
  );
}
