import { createClient } from "@/lib/supabase/server";
import type { BookingOfferOption } from "@/lib/booking-offers";

/** Load published packages, services, and upcoming tours for the booking dropdown. */
export async function getBookingOffers(): Promise<BookingOfferOption[]> {
  try {
    const supabase = await createClient();
    const [{ data: packages }, { data: services }, { data: upcoming }] = await Promise.all([
      supabase
        .from("packages")
        .select("slug, reference_code, title_en, title_dari, title_pashto, duration_days, price_from")
        .eq("is_published", true)
        .order("duration_days", { ascending: true }),
      supabase
        .from("services")
        .select("slug, reference_code, title_en, title_dari, title_pashto")
        .eq("is_published", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("tour_departures")
        .select("slug, reference_code, title_en, title_dari, title_pashto, days, start_date")
        .eq("is_published", true)
        .order("start_date", { ascending: true }),
    ]);

    const packageOffers: BookingOfferOption[] = (packages ?? [])
      .filter((p) => p.reference_code)
      .map((p) => ({
        kind: "package" as const,
        slug: p.slug,
        reference_code: p.reference_code as string,
        title_en: p.title_en,
        title_dari: p.title_dari,
        title_pashto: p.title_pashto,
        duration_days: p.duration_days,
        price_from: p.price_from,
      }));

    const serviceOffers: BookingOfferOption[] = (services ?? [])
      .filter((s) => s.reference_code)
      .map((s) => ({
        kind: "service" as const,
        slug: s.slug,
        reference_code: s.reference_code as string,
        title_en: s.title_en,
        title_dari: s.title_dari,
        title_pashto: s.title_pashto,
      }));

    const upcomingOffers: BookingOfferOption[] = (upcoming ?? [])
      .filter((u) => u.reference_code)
      .map((u) => ({
        kind: "upcoming" as const,
        slug: u.slug,
        reference_code: u.reference_code as string,
        title_en: u.title_en,
        title_dari: u.title_dari,
        title_pashto: u.title_pashto,
        duration_days: u.days,
        start_date: u.start_date,
      }));

    return [...packageOffers, ...serviceOffers, ...upcomingOffers];
  } catch {
    return [];
  }
}
