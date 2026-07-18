import { requireAdmin } from "@/lib/admin/auth";
import { getSiteSettings } from "@/lib/site-settings";
import { updateSiteSettings } from "@/app/admin/actions/settings";
import { getTranslations } from "next-intl/server";

export default async function AdminSettingsPage() {
  await requireAdmin();
  const s = await getSiteSettings();
  const t = await getTranslations("admin.settings");

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-semibold">{t("title")}</h1>
      <form action={updateSiteSettings} encType="multipart/form-data" className="grid gap-4 rounded-2xl border border-border bg-card p-6">
        <h2 className="font-medium">{t("contact")}</h2>
        <Input label={t("whatsapp")} name="whatsapp" defaultValue={s.whatsapp ?? ""} />
        <Input label={t("phone")} name="phone" defaultValue={s.phone ?? ""} />
        <Input label={t("email")} name="email" defaultValue={s.email ?? ""} />
        <Input label={t("telegramUrl")} name="telegram_url" defaultValue={s.telegram_url ?? ""} />
        <Input label={t("notificationEmail")} name="notification_email" defaultValue={s.notification_email ?? ""} />
        <Input label={t("addressEn")} name="address_en" defaultValue={s.address_en ?? ""} />
        <label className="grid gap-1 text-sm">
          <span>About teaser (EN)</span>
          <textarea name="about_teaser_en" defaultValue={s.about_teaser_en ?? ""} rows={4} className="rounded-lg border border-border bg-background px-3 py-2" />
        </label>
        <Input label="TripAdvisor URL" name="tripadvisor_url" defaultValue={s.tripadvisor_url ?? ""} />
        <Input label="Google reviews URL" name="google_reviews_url" defaultValue={s.google_reviews_url ?? ""} />

        <h2 className="pt-4 font-medium">{t("branding")}</h2>
        <label className="grid gap-1 text-sm">
          <span className="font-medium">{t("uploadLogo")}</span>
          <span className="text-xs text-muted-foreground">Upload an image file (PNG, JPG, SVG). This will be used as your brand logo across the site.</span>
          <input name="logo_file" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="rounded-lg border border-border bg-background px-3 py-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-primary file:px-3 file:py-1 file:text-sm file:text-primary-foreground" />
        </label>
        <Input label={`${t("logoUrl")} (optional - overrides uploaded file)`} name="logo_url" defaultValue={s.logo_url ?? ""} />
        <Input label={t("primaryColor")} name="primary_color" type="color" defaultValue={s.primary_color ?? "#0f766e"} />
        <Input label={t("secondaryColor")} name="secondary_color" type="color" defaultValue={s.secondary_color ?? "#134e4a"} />
        <Input label={t("accentColor")} name="accent_color" type="color" defaultValue={s.accent_color ?? "#2dd4bf"} />

        <h2 className="pt-4 font-medium">{t("social")}</h2>
        <Input label="TikTok" name="social_tiktok" defaultValue={s.social_tiktok ?? ""} />
        <Input label="Instagram" name="social_instagram" defaultValue={s.social_instagram ?? ""} />
        <Input label="Facebook" name="social_facebook" defaultValue={s.social_facebook ?? ""} />
        <Input label="X (Twitter)" name="social_x" defaultValue={s.social_x ?? ""} />
        <Input label="YouTube" name="social_youtube" defaultValue={s.social_youtube ?? ""} />
        <Input label="LinkedIn" name="social_linkedin" defaultValue={s.social_linkedin ?? ""} />

        <button type="submit" className="mt-4 w-fit rounded-full bg-primary px-6 py-2 text-sm text-primary-foreground">
          {t("save")}
        </button>
      </form>
    </div>
  );
}

function Input({ label, name, defaultValue, type = "text" }: { label: string; name: string; defaultValue: string; type?: string }) {
  return (
    <label className="grid gap-1 text-sm">
      <span>{label}</span>
      <input name={name} type={type} defaultValue={defaultValue} className="rounded-lg border border-border bg-background px-3 py-2" />
    </label>
  );
}
