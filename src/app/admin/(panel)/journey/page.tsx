import { requireAdmin } from "@/lib/admin/auth";
import { JourneyAdminClient } from "@/components/admin/journey-admin";

export default async function AdminJourneyPage() {
  const { supabase } = await requireAdmin();
  const { data: routes } = await supabase.from("journey_routes").select("*").order("created_at", { ascending: false });
  const route = routes?.find((r) => r.is_active) ?? routes?.[0] ?? null;
  const { data: stops } = route
    ? await supabase.from("journey_stops").select("*").eq("route_id", route.id).order("sort_order")
    : { data: [] };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Journey map</h1>
      <p className="text-sm text-muted-foreground">Configure the scroll-driven province tour on the homepage.</p>
      <JourneyAdminClient route={route} stops={stops ?? []} />
    </div>
  );
}
