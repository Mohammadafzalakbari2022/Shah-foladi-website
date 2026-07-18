"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { submitBookingRequest } from "@/app/admin/actions/bookings";
import {
  formatOfferLabel,
  offerSelectValue,
  type BookingOfferOption,
} from "@/lib/booking-offers";

type BookingFormProps = {
  /** Pre-select a package or service, e.g. package:slug */
  selectedValue?: string;
  offers: BookingOfferOption[];
};

export function BookingForm({ selectedValue = "", offers }: BookingFormProps) {
  const t = useTranslations("booking");
  const tc = useTranslations("common");
  const locale = useLocale();
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const packages = offers.filter((o) => o.kind === "package");
  const services = offers.filter((o) => o.kind === "service");

  async function onSubmit(formData: FormData) {
    if (!formData.get("agreement")) {
      setErrorMsg(t("agreementRequired"));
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
        <p className="text-sm">{t("successBody")}</p>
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
        <Field label={t("travelers")} name="travelers" type="number" defaultValue="1" min={1} />
        <label className="grid gap-2 text-sm md:col-span-2">
          <span>{t("reference")}</span>
          <select
            name="reference"
            required
            defaultValue={selectedValue || ""}
            className="rounded-xl border border-border bg-background px-3 py-2"
          >
            <option value="" disabled>
              {t("referencePlaceholder")}
            </option>
            <option value="custom">{t("referenceCustom")}</option>
            {packages.length > 0 && (
              <optgroup label={t("referencePackages")}>
                {packages.map((opt) => (
                  <option key={offerSelectValue(opt)} value={offerSelectValue(opt)}>
                    {formatOfferLabel(opt, locale)}
                  </option>
                ))}
              </optgroup>
            )}
            {services.length > 0 && (
              <optgroup label={t("referenceServices")}>
                {services.map((opt) => (
                  <option key={offerSelectValue(opt)} value={offerSelectValue(opt)}>
                    {formatOfferLabel(opt, locale)}
                  </option>
                ))}
              </optgroup>
            )}
          </select>
          <span className="text-xs text-muted-foreground">{t("referenceHint")}</span>
        </label>
      </div>
      <label className="grid gap-2 text-sm">
        <span>{t("message")}</span>
        <textarea name="message" rows={5} className="rounded-xl border border-border bg-background px-3 py-2" />
      </label>
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" name="agreement" required className="mt-1" />
        <span>
          {t("agreementAcceptPrefix")}{" "}
          <Link href="/agreements" target="_blank" className="underline">
            {t("agreementLinkText")}
          </Link>{" "}
          {t("agreementAcceptSuffix")}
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
  min,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  defaultValue?: string;
  min?: number;
}) {
  return (
    <label className="grid gap-2 text-sm">
      <span>{label}</span>
      <input
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        min={min}
        className="rounded-xl border border-border bg-background px-3 py-2"
      />
    </label>
  );
}
