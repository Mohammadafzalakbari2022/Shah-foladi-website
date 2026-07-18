"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { submitBookingRequest } from "@/app/admin/actions/bookings";
import {
  buildBookingWhatsAppUrl,
  formatOfferLabel,
  offerSelectValue,
  type BookingOfferOption,
} from "@/lib/booking-offers";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";

type BookingFormProps = {
  selectedValue?: string;
  offers: BookingOfferOption[];
  whatsapp: string;
  whatsappNote?: string | null;
};

export function BookingForm({
  selectedValue = "",
  offers,
  whatsapp,
  whatsappNote,
}: BookingFormProps) {
  const t = useTranslations("booking");
  const tc = useTranslations("common");
  const locale = useLocale();
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMeta, setSuccessMeta] = useState<{
    referenceCode: string | null;
    referenceTitle: string | null;
    fullName: string;
  } | null>(null);

  const packages = offers.filter((o) => o.kind === "package");
  const services = offers.filter((o) => o.kind === "service");
  const upcoming = offers.filter((o) => o.kind === "upcoming");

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
    setSuccessMeta({
      referenceCode: result.referenceCode,
      referenceTitle: result.referenceTitle,
      fullName: result.fullName,
    });
    setStatus("success");
  }

  if (status === "success" && successMeta) {
    const waUrl = buildBookingWhatsAppUrl({
      whatsapp,
      referenceCode: successMeta.referenceCode,
      referenceTitle: successMeta.referenceTitle,
      fullName: successMeta.fullName,
      note: whatsappNote,
    });
    return (
      <div className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-900">
        <p className="font-medium">{tc("success")}</p>
        <p className="text-sm">{t("successBody")}</p>
        {(successMeta.referenceCode || successMeta.referenceTitle) && (
          <p className="text-sm">
            <span className="font-medium">{t("yourReference")}: </span>
            <span className="font-mono font-semibold">
              {[successMeta.referenceCode, successMeta.referenceTitle].filter(Boolean).join(" — ")}
            </span>
          </p>
        )}
        <p className="text-sm">{t("whatsappNext")}</p>
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-medium text-white"
        >
          <WhatsAppIcon className="h-5 w-5" />
          {t("whatsappConfirm")}
        </a>
      </div>
    );
  }

  return (
    <form
      action={onSubmit}
      className="grid min-w-0 gap-3 overflow-hidden rounded-2xl border border-border bg-card p-4 sm:gap-4 sm:rounded-3xl sm:p-6 md:p-8"
    >
      <div className="grid min-w-0 gap-3 sm:gap-4 md:grid-cols-2">
        <Field label={t("fullName")} name="full_name" required />
        <Field label={t("email")} name="email" type="email" required />
        <Field label={t("phone")} name="phone" required />
        <Field label={t("travelDate")} name="travel_date" type="date" />
        <Field label={t("travelers")} name="travelers" type="number" defaultValue="1" min={1} />
        <Field label={t("nationality")} name="nationality" placeholder={t("nationalityPlaceholder")} />
        <label className="grid min-w-0 gap-1.5 text-sm sm:gap-2">
          <span>{t("preferredLanguage")}</span>
          <select
            name="preferred_language"
            className="w-full min-w-0 max-w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm sm:rounded-xl"
          >
            <option value="">{t("languageAny")}</option>
            <option value="en">English</option>
            <option value="dari">Dari</option>
            <option value="ps">Pashto</option>
            <option value="other">{t("languageOther")}</option>
          </select>
        </label>
        <label className="grid min-w-0 gap-1.5 text-sm sm:gap-2 md:col-span-2">
          <span>{t("reference")}</span>
          <select
            name="reference"
            required
            defaultValue={selectedValue || ""}
            className="w-full min-w-0 max-w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm sm:rounded-xl"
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
            {upcoming.length > 0 && (
              <optgroup label={t("referenceUpcoming")}>
                {upcoming.map((opt) => (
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
      <label className="grid min-w-0 gap-1.5 text-sm sm:gap-2">
        <span>{t("paymentNotes")}</span>
        <textarea
          name="payment_notes"
          rows={2}
          placeholder={t("paymentNotesPlaceholder")}
          className="w-full min-w-0 max-w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm sm:rounded-xl"
        />
        <span className="text-xs text-muted-foreground">{t("paymentNotesHint")}</span>
      </label>
      <label className="grid min-w-0 gap-1.5 text-sm sm:gap-2">
        <span>{t("message")}</span>
        <textarea
          name="message"
          rows={3}
          className="w-full min-w-0 max-w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm sm:rounded-xl"
        />
      </label>
      <label className="flex items-start gap-2.5 text-sm sm:gap-3">
        <input type="checkbox" name="agreement" required className="mt-1 shrink-0" />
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
        className="w-full rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground disabled:opacity-60 sm:w-fit"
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
  placeholder,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  defaultValue?: string;
  min?: number;
  placeholder?: string;
}) {
  return (
    <label className="grid min-w-0 gap-1.5 text-sm sm:gap-2">
      <span>{label}</span>
      <input
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        min={min}
        placeholder={placeholder}
        className="w-full min-w-0 max-w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm sm:rounded-xl"
      />
    </label>
  );
}
