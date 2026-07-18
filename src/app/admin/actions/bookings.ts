"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { getSiteSettings } from "@/lib/site-settings";
import { notifyAdminNewBooking } from "@/lib/admin/notify";
import { parseOfferSelectValue } from "@/lib/booking-offers";

export async function submitBookingRequest(formData: FormData) {
  const supabase = (await import("@/lib/supabase/server")).createClient;
  const client = await supabase();

  const settings = await getSiteSettings();
  const rawRef = String(formData.get("reference") || "").trim();

  let referenceType = "general";
  let referenceSlug: string | null = null;
  let referenceCode: string | null = null;
  let referenceTitle: string | null = null;

  if (rawRef && rawRef !== "custom") {
    const parsed = parseOfferSelectValue(rawRef);
    if (parsed) {
      referenceType = parsed.kind;
      referenceSlug = parsed.slug;
      if (parsed.kind === "package") {
        const { data } = await client
          .from("packages")
          .select("reference_code, title_en")
          .eq("slug", parsed.slug)
          .maybeSingle();
        referenceCode = data?.reference_code ?? null;
        referenceTitle = data?.title_en ?? parsed.slug;
      } else if (parsed.kind === "service") {
        const { data } = await client
          .from("services")
          .select("reference_code, title_en")
          .eq("slug", parsed.slug)
          .maybeSingle();
        referenceCode = data?.reference_code ?? null;
        referenceTitle = data?.title_en ?? parsed.slug;
      } else {
        const { data } = await client
          .from("tour_departures")
          .select("reference_code, title_en, start_date")
          .eq("slug", parsed.slug)
          .maybeSingle();
        referenceCode = data?.reference_code ?? null;
        referenceTitle = data
          ? `${data.title_en}${data.start_date ? ` (${data.start_date})` : ""}`
          : parsed.slug;
      }
    }
  } else if (rawRef === "custom") {
    referenceType = "custom";
    referenceTitle = "Custom / not sure yet";
  }

  const fullName = String(formData.get("full_name"));
  const email = String(formData.get("email"));
  const phone = String(formData.get("phone"));
  const travelDate = String(formData.get("travel_date") || "") || null;

  const { error } = await client.from("booking_requests").insert({
    full_name: fullName,
    email,
    phone,
    travel_date: travelDate,
    travelers: Number(formData.get("travelers") || 1),
    nationality: String(formData.get("nationality") || "") || null,
    preferred_language: String(formData.get("preferred_language") || "") || null,
    payment_notes: String(formData.get("payment_notes") || "") || null,
    reference_type: referenceType,
    reference_slug: referenceSlug,
    reference_code: referenceCode,
    reference_title: referenceTitle,
    message: String(formData.get("message") || "") || null,
    status: "new",
    admin_seen: false,
    agreement_accepted_at: new Date().toISOString(),
  });

  if (error) return { ok: false as const, error: error.message };

  await notifyAdminNewBooking({
    fullName,
    email,
    phone,
    travelDate,
    referenceCode,
    referenceTitle,
    nationality: String(formData.get("nationality") || "") || null,
    preferredLanguage: String(formData.get("preferred_language") || "") || null,
    notificationEmail: settings.notification_email,
    telegramBotToken: process.env.TELEGRAM_BOT_TOKEN ?? null,
    telegramChatId: process.env.TELEGRAM_CHAT_ID ?? null,
  });

  return {
    ok: true as const,
    referenceCode,
    referenceTitle,
    fullName,
  };
}

export async function markBookingSeen(id: string) {
  const { supabase } = await requireAdmin();
  await supabase.from("booking_requests").update({ admin_seen: true }).eq("id", id);
  revalidatePath("/admin/bookings");
  revalidatePath("/admin");
}

export async function updateBookingNotes(id: string, adminNotes: string) {
  const { supabase } = await requireAdmin();
  await supabase.from("booking_requests").update({ admin_notes: adminNotes }).eq("id", id);
  revalidatePath(`/admin/bookings/${id}`);
}

export async function updateBookingStatus(id: string, status: string) {
  const { supabase } = await requireAdmin();
  const { BOOKING_STATUSES } = await import("@/lib/booking-offers");
  if (!(BOOKING_STATUSES as readonly string[]).includes(status)) {
    return;
  }
  await supabase.from("booking_requests").update({ status }).eq("id", id);
  revalidatePath(`/admin/bookings/${id}`);
  revalidatePath("/admin/bookings");
  revalidatePath("/admin");
}

export async function deleteBooking(id: string) {
  const { supabase } = await requireAdmin();
  await supabase.from("booking_requests").delete().eq("id", id);
  revalidatePath("/admin/bookings");
  revalidatePath("/admin");
}

export async function deleteContact(id: string) {
  const { supabase } = await requireAdmin();
  await supabase.from("contact_submissions").delete().eq("id", id);
  revalidatePath("/admin/contacts");
  revalidatePath("/admin");
}
