"use server";

import { notifyAdminNewContact } from "@/lib/admin/notify";
import { getSiteSettings } from "@/lib/site-settings";
import { createClient } from "@/lib/supabase/server";

export type PublicFormResult = { ok: true } | { ok: false; error: string };

function isBlank(value: FormDataEntryValue | null) {
  return !String(value ?? "").trim();
}

function readHoneypot(formData: FormData) {
  return String(formData.get("company_website") ?? "").trim();
}

export async function submitContactForm(formData: FormData): Promise<PublicFormResult> {
  if (readHoneypot(formData)) {
    return { ok: true };
  }

  const fullName = String(formData.get("full_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim() || null;
  const subject = String(formData.get("subject") ?? "").trim() || null;

  if (!fullName || !email || !message) {
    return { ok: false, error: "missing_fields" };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: "invalid_email" };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("contact_submissions").insert({
    full_name: fullName,
    email,
    phone,
    subject,
    message,
    admin_seen: false,
  });

  if (error) {
    console.error("[submitContactForm]", error.message);
    return { ok: false, error: "submit_failed" };
  }

  const settings = await getSiteSettings();
  await notifyAdminNewContact({
    fullName,
    email,
    phone,
    subject,
    message,
    notificationEmail: settings.notification_email,
    telegramBotToken: process.env.TELEGRAM_BOT_TOKEN ?? null,
    telegramChatId: process.env.TELEGRAM_CHAT_ID ?? null,
  });

  return { ok: true };
}

export async function submitVisitorReview(formData: FormData): Promise<PublicFormResult> {
  if (readHoneypot(formData)) {
    return { ok: true };
  }

  const fullName = String(formData.get("full_name") ?? "").trim();
  const country = String(formData.get("country") ?? "").trim() || null;
  const reviewText = String(formData.get("review_text") ?? "").trim();
  const ratingRaw = Number(formData.get("rating"));
  const rating = Number.isFinite(ratingRaw) ? Math.min(5, Math.max(1, Math.round(ratingRaw))) : 0;

  if (!fullName || !reviewText || rating < 1) {
    return { ok: false, error: "missing_fields" };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("visitor_reviews").insert({
    full_name: fullName,
    country,
    rating,
    review_text: reviewText,
    is_published: false,
    admin_seen: false,
  });

  if (error) return { ok: false, error: "submit_failed" };
  return { ok: true };
}
