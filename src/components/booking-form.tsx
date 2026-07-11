"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { createClient } from "@/lib/supabase/client";

type BookingFormProps = {
  reference?: string;
};

export function BookingForm({ reference = "" }: BookingFormProps) {
  const t = useTranslations("booking");
  const tc = useTranslations("common");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  async function onSubmit(formData: FormData) {
    setStatus("loading");
    const supabase = createClient();
    const { error } = await supabase.from("booking_requests").insert({
      full_name: String(formData.get("full_name")),
      email: String(formData.get("email")),
      phone: String(formData.get("phone")),
      travel_date: String(formData.get("travel_date") || null) || null,
      travelers: Number(formData.get("travelers") || 1),
      reference_type: "general",
      reference_slug: String(formData.get("reference") || reference || null) || null,
      message: String(formData.get("message") || null) || null,
    });

    setStatus(error ? "error" : "success");
  }

  if (status === "success") {
    return <p className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800">{tc("success")}</p>;
  }

  return (
    <form action={onSubmit} className="grid gap-4 rounded-3xl border border-border bg-card p-6 md:p-8">
      <div className="grid gap-4 md:grid-cols-2">
        <Field label={t("fullName")} name="full_name" required />
        <Field label={t("email")} name="email" type="email" required />
        <Field label={t("phone")} name="phone" required />
        <Field label={t("travelDate")} name="travel_date" type="date" />
        <Field label={t("travelers")} name="travelers" type="number" defaultValue="1" />
        <Field label={t("reference")} name="reference" defaultValue={reference} />
      </div>
      <label className="grid gap-2 text-sm">
        <span>{t("message")}</span>
        <textarea name="message" rows={5} className="rounded-xl border border-border bg-background px-3 py-2" />
      </label>
      {status === "error" && <p className="text-sm text-red-600">{tc("error")}</p>}
      <button
        type="submit"
        disabled={status === "loading"}
        className="w-fit rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground disabled:opacity-60"
      >
        {status === "loading" ? tc("loading") : tc("submit")}
      </button>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  defaultValue,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  defaultValue?: string;
}) {
  return (
    <label className="grid gap-2 text-sm">
      <span>{label}</span>
      <input
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        className="rounded-xl border border-border bg-background px-3 py-2"
      />
    </label>
  );
}
