import { createClient } from "@/lib/supabase/server";
import type { BookingOfferOption } from "@/lib/booking-offers";

/** Load published packages + services for the booking reference dropdown. */
export async function getBookingOffers(): Promise<BookingOfferOption[]> {
  try {
    const supabase = await createClient();
    const [{ data: packages }, { data: services }] = await Promise.all([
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

    return [...packageOffers, ...serviceOffers];
  } catch {
    return [];
  }
}
