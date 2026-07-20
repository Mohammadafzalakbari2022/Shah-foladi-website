-- Booking payment forgery prevention, form insert lockdown, admin enumeration fix

-- booking_requests: block anon from setting payment/admin fields
drop policy if exists "Anyone can submit booking requests" on public.booking_requests;

alter table public.booking_requests
  drop constraint if exists booking_requests_payment_status_check,
  drop constraint if exists booking_requests_full_name_len,
  drop constraint if exists booking_requests_email_len,
  drop constraint if exists booking_requests_phone_len,
  drop constraint if exists booking_requests_message_len;

alter table public.booking_requests
  add constraint booking_requests_payment_status_check
    check (payment_status in ('unpaid', 'partial', 'paid')),
  add constraint booking_requests_full_name_len
    check (char_length(full_name) between 1 and 200),
  add constraint booking_requests_email_len
    check (char_length(email) between 3 and 254),
  add constraint booking_requests_phone_len
    check (char_length(phone) between 1 and 40),
  add constraint booking_requests_message_len
    check (message is null or char_length(message) <= 5000);

-- Public inserts go through the app service role only (prevents REST forgery)
revoke insert on public.booking_requests from anon, authenticated;

drop policy if exists "Anyone can submit contact forms" on public.contact_submissions;
revoke insert on public.contact_submissions from anon, authenticated;

drop policy if exists "Anyone can submit visitor reviews" on public.visitor_reviews;
revoke insert on public.visitor_reviews from anon, authenticated;

-- Admin email probe: server-only
revoke execute on function public.is_admin_email(text) from anon, authenticated;

-- Hide internal notification inbox from anon REST reads
revoke select on public.site_settings from anon;

grant select (
  id,
  whatsapp,
  phone,
  email,
  address_en,
  address_dari,
  address_pashto,
  logo_url,
  primary_color,
  secondary_color,
  accent_color,
  telegram_url,
  social_tiktok,
  social_instagram,
  social_facebook,
  social_x,
  social_youtube,
  social_linkedin,
  tripadvisor_url,
  google_reviews_url,
  about_teaser_en,
  about_teaser_dari,
  about_teaser_pashto,
  why_us,
  testimonials,
  glass_look_enabled,
  payment_bank_name,
  payment_account_name,
  payment_account_number,
  payment_iban,
  payment_swift,
  payment_currency,
  payment_instructions_en,
  payment_instructions_dari,
  payment_instructions_pashto,
  payment_whatsapp_note_en,
  hesabpay_enabled
) on public.site_settings to anon;
