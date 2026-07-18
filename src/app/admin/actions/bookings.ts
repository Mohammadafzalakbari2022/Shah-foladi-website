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
          .select("reference_code, title_en, title_dari, title_pashto")
          .eq("slug", parsed.slug)
          .maybeSingle();
        referenceCode = data?.reference_code ?? null;
        referenceTitle = data?.title_en ?? parsed.slug;
      } else {
        const { data } = await client
          .from("services")
          .select("reference_code, title_en")
          .eq("slug", parsed.slug)
          .maybeSingle();
        referenceCode = data?.reference_code ?? null;
        referenceTitle = data?.title_en ?? parsed.slug;
      }
    }
  } else if (rawRef === "custom") {
    referenceType = "custom";
    referenceTitle = "Custom / not sure yet";
  }

  const { error } = await client.from("booking_requests").insert({
    full_name: String(formData.get("full_name")),
    email: String(formData.get("email")),
    phone: String(formData.get("phone")),
    travel_date: String(formData.get("travel_date") || "") || null,
    travelers: Number(formData.get("travelers") || 1),
    reference_type: referenceType,
    reference_slug: referenceSlug,
    reference_code: referenceCode,
    reference_title: referenceTitle,
    message: String(formData.get("message") || "") || null,
    status: "confirmed",
    admin_seen: false,
    agreement_accepted_at: new Date().toISOString(),
  });

  if (error) return { ok: false as const, error: error.message };

  await notifyAdminNewBooking({
    fullName: String(formData.get("full_name")),
    email: String(formData.get("email")),
    phone: String(formData.get("phone")),
    travelDate: String(formData.get("travel_date") || "") || null,
    referenceCode,
    referenceTitle,
    notificationEmail: settings.notification_email,
    telegramBotToken: process.env.TELEGRAM_BOT_TOKEN ?? null,
    telegramChatId: process.env.TELEGRAM_CHAT_ID ?? null,
  });

  return { ok: true as const };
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
  await supabase.from("booking_requests").update({ status }).eq("id", id);
  revalidatePath(`/admin/bookings/${id}`);
  revalidatePath("/admin/bookings");
  revalidatePath("/admin");
}
