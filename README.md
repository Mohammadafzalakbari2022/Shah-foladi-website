# Shah Foladi Website

Multilingual travel agency and tour guide website for **Shah Foladi**, built with Next.js, TypeScript, Tailwind CSS, and Supabase.

## Features

- Public website in English, Dari, and Pashto
- Light and dark themes
- Installable PWA
- Booking request and contact forms
- Admin dashboard for reviewing submissions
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

Set the same environment variables in Vercel, connect the GitHub repo, and deploy.

Required env vars:

- `NEXT_PUBLIC_SUPABASE_URL=https://tvazkvptzmnfxnrnuscs.supabase.co`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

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

- Booking requests only (no online payments)
- Single administrator dashboard
- Three launch languages
- Placeholder content and branding for review
