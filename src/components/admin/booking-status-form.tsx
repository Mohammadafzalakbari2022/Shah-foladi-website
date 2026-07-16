"use client";

import { useTranslations } from "next-intl";

const STATUSES = ["new", "reviewed", "confirmed", "declined"] as const;

export function BookingStatusForm({
  bookingId,
  currentStatus,
  action,
}: {
  bookingId: string;
  currentStatus: string;
  action: (id: string, status: string) => Promise<void>;
}) {
  const t = useTranslations("admin.bookings");

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <p className="text-sm font-medium">{t("status")}</p>
      <form
        action={async (fd) => {
          const status = fd.get("status") as string;
          await action(bookingId, status);
        }}
        className="mt-3 flex items-center gap-3"
      >
        <select
          name="status"
          defaultValue={currentStatus}
          className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground"
        >
          {t("updateStatus")}
        </button>
      </form>
    </div>
  );
}
