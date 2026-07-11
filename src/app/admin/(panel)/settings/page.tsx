import { requireAdmin } from "@/lib/admin/auth";
import { getSiteSettings } from "@/lib/site-settings";
import { updateSiteSettings } from "@/app/admin/actions/settings";

export default async function AdminSettingsPage() {
  await requireAdmin();
  const s = await getSiteSettings();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-semibold">Site settings</h1>
      <form action={updateSiteSettings} encType="multipart/form-data" className="grid gap-4 rounded-2xl border border-border bg-card p-6">
        <h2 className="font-medium">Contact</h2>
        <Input label="WhatsApp" name="whatsapp" defaultValue={s.whatsapp ?? ""} />
        <Input label="Phone" name="phone" defaultValue={s.phone ?? ""} />
        <Input label="Email" name="email" defaultValue={s.email ?? ""} />
        <Input label="Telegram URL" name="telegram_url" defaultValue={s.telegram_url ?? ""} />
        <Input label="Notification email" name="notification_email" defaultValue={s.notification_email ?? ""} />
        <Input label="Address (EN)" name="address_en" defaultValue={s.address_en ?? ""} />

        <h2 className="pt-4 font-medium">Branding</h2>
        <Input label="Logo URL" name="logo_url" defaultValue={s.logo_url ?? ""} />
        <label className="grid gap-1 text-sm">
          <span>Upload logo</span>
          <input name="logo_file" type="file" accept="image/*" className="text-sm" />
        </label>
        <Input label="Primary color" name="primary_color" type="color" defaultValue={s.primary_color ?? "#0f766e"} />
        <Input label="Secondary color" name="secondary_color" type="color" defaultValue={s.secondary_color ?? "#134e4a"} />
        <Input label="Accent color" name="accent_color" type="color" defaultValue={s.accent_color ?? "#2dd4bf"} />

        <h2 className="pt-4 font-medium">Social media</h2>
        <Input label="TikTok" name="social_tiktok" defaultValue={s.social_tiktok ?? ""} />
        <Input label="Instagram" name="social_instagram" defaultValue={s.social_instagram ?? ""} />
        <Input label="Facebook" name="social_facebook" defaultValue={s.social_facebook ?? ""} />
        <Input label="X (Twitter)" name="social_x" defaultValue={s.social_x ?? ""} />
        <Input label="YouTube" name="social_youtube" defaultValue={s.social_youtube ?? ""} />
        <Input label="LinkedIn" name="social_linkedin" defaultValue={s.social_linkedin ?? ""} />

        <button type="submit" className="mt-4 w-fit rounded-full bg-primary px-6 py-2 text-sm text-primary-foreground">
          Save settings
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
