# Shah Foladi Website

Multilingual travel agency and tour guide website for **Shah Foladi**, built with Next.js, TypeScript, Tailwind CSS, and Supabase.

## Features

- Public website in English, Dari, and Pashto (proper CMS translations via next-intl)
- Installable PWA
- Booking requests with optional HesabPay online payments
- Contact and visitor review forms
- Admin dashboard for CMS content, bookings, and submissions
- Supabase PostgreSQL backend with RLS

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Copy environment variables:

```bash
cp .env.example .env.local
```

3. Add your Supabase keys from the project dashboard:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server/admin only)

4. Apply the database migration in Supabase SQL editor or with Supabase CLI:

```bash
supabase link --project-ref tvazkvptzmnfxnrnuscs
supabase db push
```

5. Start development:

```bash
npm run dev
```

## Vercel deployment

Vercel automatically loads `.env.production` from the repo on deploy. These public variables are already committed:

- `NEXT_PUBLIC_SITE_URL` (`https://www.shahfoladi.com`)
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

You can import the GitHub repo and deploy without manually adding env vars for the public site. Still set `NEXT_PUBLIC_SITE_URL` in the Vercel project dashboard so production always uses the canonical domain even if env files change.

For server-only features (admin account tools, payments, email), add these in the Vercel dashboard (never commit them):

- `SUPABASE_SERVICE_ROLE_KEY`
- `HESABPAY_*` (if not stored in site settings)
- `RESEND_API_KEY`, `TELEGRAM_BOT_TOKEN`, etc.

## Supabase MCP (Cursor)

Project MCP config lives in `.cursor/mcp.json` (gitignored). It uses your personal access token and project ref `tvazkvptzmnfxnrnuscs`.

## Admin access

1. Create an admin user in Supabase Auth
2. Insert the user into `admin_users`:

```sql
insert into admin_users (user_id, email)
values ('AUTH_USER_UUID', 'admin@example.com');
```

3. Sign in at `/admin/login`

## Project agreement scope

This build follows the Shah Foladi Website Development and Maintenance Agreement:

- Booking requests with admin review (HesabPay online payments when enabled)
- Single administrator dashboard
- Three launch languages (English, Dari, Pashto)
- CMS-managed content with dev-only demo placeholders
