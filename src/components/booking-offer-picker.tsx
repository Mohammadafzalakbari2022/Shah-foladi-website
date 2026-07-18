"use client";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useLocale, useTranslations } from "next-intl";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  offerSelectValue,
  type BookingOfferOption,
} from "@/lib/booking-offers";

type BookingOfferPickerProps = {
  name?: string;
  offers: BookingOfferOption[];
  defaultValue?: string;
  required?: boolean;
};

function offerTitle(option: BookingOfferOption, locale: string) {
  if (locale === "dari" && option.title_dari) return option.title_dari;
  if (locale === "ps" && option.title_pashto) return option.title_pashto;
  return option.title_en;
}

function offerMeta(option: BookingOfferOption) {
  const bits: string[] = [];
  if (option.kind === "package" && option.duration_days) bits.push(`${option.duration_days}d`);
  if (option.kind === "upcoming" && option.start_date) bits.push(option.start_date);
  if (option.kind === "upcoming" && option.duration_days) bits.push(`${option.duration_days}d`);
  if (option.price_from != null) bits.push(`from $${option.price_from}`);
  return bits.join(" · ");
}

export function BookingOfferPicker({
  name = "reference",
  offers,
  defaultValue = "",
  required,
}: BookingOfferPickerProps) {
  const t = useTranslations("booking");
  const locale = useLocale();
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [value, setValue] = useState(defaultValue);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const packages = offers.filter((o) => o.kind === "package");
  const services = offers.filter((o) => o.kind === "service");
  const upcoming = offers.filter((o) => o.kind === "upcoming");

  const selectedOffer = useMemo(
    () => offers.find((o) => offerSelectValue(o) === value) ?? null,
    [offers, value],
  );

  const selectedLabel =
    value === "custom"
      ? t("referenceCustom")
      : selectedOffer
        ? offerTitle(selectedOffer, locale)
        : "";

  const selectedCode = selectedOffer?.reference_code ?? "";

  const filterOffers = (list: BookingOfferOption[]) => {
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter((o) => {
      const title = offerTitle(o, locale).toLowerCase();
      return title.includes(q) || o.reference_code.toLowerCase().includes(q);
    });
  };

  const filteredPackages = filterOffers(packages);
  const filteredUpcoming = filterOffers(upcoming);
  const filteredServices = filterOffers(services);
  const customMatches =
    !query.trim() ||
    t("referenceCustom").toLowerCase().includes(query.trim().toLowerCase());

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prev;
    };
  }, [open]);

  function select(next: string) {
    setValue(next);
    setOpen(false);
    setQuery("");
  }

  const panel = open ? (
    <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-4">
      <button
        type="button"
        className="absolute inset-0 bg-[#2c2419]/45"
        aria-label="Close"
        onClick={() => setOpen(false)}
      />
      <div
        id={listId}
        role="listbox"
        className={cn(
          "relative z-[101] flex w-full max-w-lg flex-col overflow-hidden",
          "rounded-t-3xl border border-[#d9cfc0] bg-[#f7f2ea] text-[#1f1a14] shadow-2xl",
          "sm:rounded-3xl",
          "max-h-[min(82dvh,640px)]",
        )}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#e4d9c8] px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-[#1f1a14]">{t("reference")}</p>
            <p className="text-[11px] text-[#6b5f52]">{t("referenceHint")}</p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-full bg-white p-2 text-[#6b5f52] shadow-sm ring-1 ring-[#e4d9c8]"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-[#e4d9c8] bg-white/70 px-3 py-2.5">
          <label className="flex items-center gap-2 rounded-2xl border border-[#e4d9c8] bg-white px-3 py-2.5">
            <Search className="h-4 w-4 shrink-0 text-[#8a7b6a]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("referenceSearch")}
              className="min-w-0 flex-1 bg-transparent text-sm text-[#1f1a14] outline-none placeholder:text-[#9a8c7c]"
              autoFocus
            />
          </label>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain bg-[#f7f2ea] p-2">
          {customMatches ? (
            <OptionRow
              selected={value === "custom"}
              title={t("referenceCustom")}
              onSelect={() => select("custom")}
            />
          ) : null}

          <Group label={t("referencePackages")}>
            {filteredPackages.map((opt) => (
              <OptionRow
                key={offerSelectValue(opt)}
                selected={value === offerSelectValue(opt)}
                title={offerTitle(opt, locale)}
                code={opt.reference_code}
                meta={offerMeta(opt)}
                onSelect={() => select(offerSelectValue(opt))}
              />
            ))}
          </Group>

          <Group label={t("referenceUpcoming")}>
            {filteredUpcoming.map((opt) => (
              <OptionRow
                key={offerSelectValue(opt)}
                selected={value === offerSelectValue(opt)}
                title={offerTitle(opt, locale)}
                code={opt.reference_code}
                meta={offerMeta(opt)}
                onSelect={() => select(offerSelectValue(opt))}
              />
            ))}
          </Group>

          <Group label={t("referenceServices")}>
            {filteredServices.map((opt) => (
              <OptionRow
                key={offerSelectValue(opt)}
                selected={value === offerSelectValue(opt)}
                title={offerTitle(opt, locale)}
                code={opt.reference_code}
                meta={offerMeta(opt)}
                onSelect={() => select(offerSelectValue(opt))}
              />
            ))}
          </Group>

          {!customMatches &&
          filteredPackages.length === 0 &&
          filteredUpcoming.length === 0 &&
          filteredServices.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-[#6b5f52]">{t("referenceNoResults")}</p>
          ) : null}
        </div>
      </div>
    </div>
  ) : null;

  return (
    <div ref={rootRef} className="relative min-w-0">
      <input type="hidden" name={name} value={value} required={required} />

      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        className={cn(
          "flex w-full min-w-0 items-center justify-between gap-3 rounded-xl border border-[#d9cfc0] bg-white px-3 py-3 text-start shadow-sm transition",
          "hover:border-[#b8a48a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
          open && "border-primary ring-2 ring-primary/20",
        )}
      >
        <span className="min-w-0 flex-1">
          {value ? (
            <>
              <span className="block truncate text-sm font-medium text-[#1f1a14]">{selectedLabel}</span>
              {selectedCode ? (
                <span className="mt-0.5 block truncate font-mono text-[11px] text-[#6b5f52]">
                  {selectedCode}
                  {selectedOffer && offerMeta(selectedOffer) ? ` · ${offerMeta(selectedOffer)}` : ""}
                </span>
              ) : null}
            </>
          ) : (
            <span className="block truncate text-sm text-[#8a7b6a]">{t("referencePlaceholder")}</span>
          )}
        </span>
        <ChevronDown
          className={cn("h-4 w-4 shrink-0 text-[#8a7b6a] transition", open && "rotate-180")}
        />
      </button>

      {mounted && panel ? createPortal(panel, document.body) : null}
    </div>
  );
}

function Group({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const childArray = Array.isArray(children) ? children.filter(Boolean) : [children];
  if (childArray.length === 0) return null;

  return (
    <div className="mb-2">
      <p className="px-2 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8a7b6a]">
        {label}
      </p>
      <div className="space-y-1">{children}</div>
    </div>
  );
}

function OptionRow({
  selected,
  title,
  code,
  meta,
  onSelect,
}: {
  selected: boolean;
  title: string;
  code?: string;
  meta?: string;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role="option"
      aria-selected={selected}
      onClick={onSelect}
      className={cn(
        "flex w-full items-start gap-3 rounded-2xl border px-3 py-3 text-start transition",
        selected
          ? "border-primary/30 bg-white text-[#1f1a14] shadow-sm"
          : "border-transparent bg-white/70 text-[#1f1a14] hover:border-[#e4d9c8] hover:bg-white",
      )}
    >
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold leading-snug">{title}</span>
        {(code || meta) && (
          <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[#6b5f52]">
            {code ? (
              <span className="rounded-md bg-[#efe6d8] px-1.5 py-0.5 font-mono font-semibold text-[#3d342a]">
                {code}
              </span>
            ) : null}
            {meta ? <span>{meta}</span> : null}
          </span>
        )}
      </span>
      {selected ? <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> : null}
    </button>
  );
}
