"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { submitBookingRequest } from "@/app/admin/actions/bookings";

type BookingFormProps = {
  reference?: string;
};

export function BookingForm({ reference = "" }: BookingFormProps) {
  const t = useTranslations("booking");
  const tc = useTranslations("common");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function onSubmit(formData: FormData) {
    if (!formData.get("agreement")) {
      setErrorMsg("You must accept the visa invitation agreement.");
      setStatus("error");
      return;
    }
    setStatus("loading");
    const result = await submitBookingRequest(formData);
    if (!result.ok) {
      setErrorMsg(result.error);
      setStatus("error");
      return;
    }
    setStatus("success");
  }

  if (status === "success") {
    return (
      <div className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-900">
        <p className="font-medium">{tc("success")}</p>
        <p className="text-sm">
          Your request is automatically recorded as confirmed. For travel coordination, please contact us on WhatsApp,
          Telegram, or email.
        </p>
      </div>
    );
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
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" name="agreement" required className="mt-1" />
        <span>
          I accept the{" "}
          <a href="/en/agreements" target="_blank" className="underline">
            tourist visa invitation agreement
          </a>{" "}
          with Shah Foladi Travel Agency.
        </span>
      </label>
      {status === "error" && <p className="text-sm text-red-600">{errorMsg || tc("error")}</p>}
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
