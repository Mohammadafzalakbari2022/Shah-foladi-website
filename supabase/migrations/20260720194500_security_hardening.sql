-- Security hardening: tighten payment RLS, form field limits, review spam checks

-- payment_attempts: remove broken policy that exposed all attempts to anon
drop policy if exists "Guest read own payment attempt by booking token" on public.payment_attempts;

revoke select on public.payment_attempts from anon;

-- contact_submissions: length limits
alter table public.contact_submissions
  drop constraint if exists contact_submissions_full_name_len,
  drop constraint if exists contact_submissions_email_len,
  drop constraint if exists contact_submissions_message_len;

alter table public.contact_submissions
  add constraint contact_submissions_full_name_len check (char_length(full_name) between 1 and 200),
  add constraint contact_submissions_email_len check (char_length(email) between 3 and 254),
  add constraint contact_submissions_message_len check (char_length(message) between 1 and 5000);

alter table public.contact_submissions
  drop constraint if exists contact_submissions_phone_len,
  drop constraint if exists contact_submissions_subject_len;

alter table public.contact_submissions
  add constraint contact_submissions_phone_len check (phone is null or char_length(phone) <= 40),
  add constraint contact_submissions_subject_len check (subject is null or char_length(subject) <= 200);

-- visitor_reviews: length limits (tighten insert policy)
alter table public.visitor_reviews
  drop constraint if exists visitor_reviews_full_name_len,
  drop constraint if exists visitor_reviews_review_text_len,
  drop constraint if exists visitor_reviews_country_len;

alter table public.visitor_reviews
  add constraint visitor_reviews_full_name_len check (char_length(full_name) between 1 and 120),
  add constraint visitor_reviews_review_text_len check (char_length(review_text) between 1 and 2000),
  add constraint visitor_reviews_country_len check (country is null or char_length(country) <= 80);

drop policy if exists "Anyone can submit visitor reviews" on public.visitor_reviews;

create policy "Anyone can submit visitor reviews"
  on public.visitor_reviews for insert to anon, authenticated
  with check (
    rating >= 1 and rating <= 5
    and length(trim(full_name)) between 1 and 120
    and length(trim(review_text)) between 1 and 2000
    and (country is null or length(trim(country)) <= 80)
    and is_published = false
  );
