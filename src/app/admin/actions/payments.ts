"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { actionFail, actionOk } from "@/lib/admin/action-result";
import { fetchCatalogPriceForBooking } from "@/lib/payments/catalog-price";
import { majorToMinor, isPaymentCurrency } from "@/lib/payments/money";

export async function updateHesabPaySettings(formData: FormData) {
  const { supabase } = await requireAdmin();

  const environment = String(formData.get("environment") ?? "sandbox");
  if (environment !== "sandbox" && environment !== "production") {
    return actionFail("Invalid environment");
  }

  const apiKey = String(formData.get("api_key") ?? "").trim();
  const merchantId = String(formData.get("merchant_id") ?? "").trim();
  const merchantPin = String(formData.get("merchant_pin") ?? "").trim();
  const webhookSecret = String(formData.get("webhook_secret") ?? "").trim();

  const existingKey = String(formData.get("api_key_unchanged") ?? "") === "1";
  const existingPin = String(formData.get("merchant_pin_unchanged") ?? "") === "1";
  const existingWebhook = String(formData.get("webhook_secret_unchanged") ?? "") === "1";

  const payload: Record<string, unknown> = {
    environment,
    sandbox_api_base_url:
      String(formData.get("sandbox_api_base_url") ?? "https://sandbox-api.hesab.com").trim() ||
      "https://sandbox-api.hesab.com",
    production_api_base_url:
      String(formData.get("production_api_base_url") ?? "https://api.hesab.com").trim() ||
      "https://api.hesab.com",
    merchant_id: merchantId || null,
    allowed_checkout_hosts:
      String(formData.get("allowed_checkout_hosts") ?? "").trim() ||
      "api.hesab.com,sandbox-api.hesab.com,pay.hesab.com,checkout.hesab.com",
    updated_at: new Date().toISOString(),
  };

  if (!existingKey && apiKey) payload.api_key = apiKey;
  if (!existingPin && merchantPin) payload.merchant_pin = merchantPin;
  if (!existingWebhook && webhookSecret) payload.webhook_secret = webhookSecret;

  const { error } = await supabase.from("hesabpay_settings").update(payload).eq("id", 1);
  if (error) return actionFail(error.message);

  revalidatePath("/admin/settings");
  return actionOk("HesabPay credentials saved");
}

export async function updateBookingQuote(
  bookingId: string,
  formData: FormData,
): Promise<import("@/lib/admin/action-result").ActionResult> {
  const { supabase } = await requireAdmin();

  const amountRaw = String(formData.get("quoted_amount") ?? "").trim();
  const currency = String(formData.get("quoted_currency") ?? "").trim().toUpperCase();

  if (!amountRaw) {
    const { error } = await supabase
      .from("booking_requests")
      .update({ quoted_amount_minor: null, quoted_currency: null, updated_at: new Date().toISOString() })
      .eq("id", bookingId);
    if (error) return actionFail(error.message);
    revalidatePath(`/admin/bookings/${bookingId}`);
    return actionOk("Quote cleared");
  }

  if (!isPaymentCurrency(currency)) {
    return actionFail("Currency must be USD or AFN");
  }

  let amountMinor: bigint;
  try {
    amountMinor = majorToMinor(amountRaw, currency);
  } catch {
    return actionFail("Invalid amount");
  }

  const { error } = await supabase
    .from("booking_requests")
    .update({
      quoted_amount_minor: Number(amountMinor),
      quoted_currency: currency,
      status: "quoted",
      updated_at: new Date().toISOString(),
    })
    .eq("id", bookingId);

  if (error) return actionFail(error.message);

  revalidatePath(`/admin/bookings/${bookingId}`);
  revalidatePath("/admin/bookings");
  return actionOk("Quote saved");
}

export async function syncBookingFromCatalog(bookingId: string): Promise<import("@/lib/admin/action-result").ActionResult> {
  const { supabase } = await requireAdmin();
  const { data: booking } = await supabase
    .from("booking_requests")
    .select("reference_type, reference_slug, amount_paid_minor")
    .eq("id", bookingId)
    .maybeSingle();

  if (!booking?.reference_slug) {
    return actionFail("No package or tour linked to this booking");
  }

  const catalog = await fetchCatalogPriceForBooking(supabase, booking.reference_type ?? "", booking.reference_slug);
  if (!catalog) {
    return actionFail("No catalog price set for this package or tour. Edit it under Packages or Upcoming Tours.");
  }

  const { error } = await supabase
    .from("booking_requests")
    .update({
      reference_price_minor: catalog.price_minor,
      reference_price_currency: catalog.currency,
      quoted_amount_minor: catalog.price_minor,
      quoted_currency: catalog.currency,
      status: "quoted",
      updated_at: new Date().toISOString(),
    })
    .eq("id", bookingId);

  if (error) return actionFail(error.message);
  revalidatePath(`/admin/bookings/${bookingId}`);
  revalidatePath("/admin/bookings");
  return actionOk("Synced from catalog price");
}
