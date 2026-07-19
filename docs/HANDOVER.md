# Shah Foladi Website — Handover

## Live URLs
- **Public site:** https://www.shahfoladi.com
- **Admin:** `/admin/login`

## Stack
Next.js 16 · TypeScript · Tailwind · Supabase · Vercel · GSAP (journey map)

## Admin access
See `docs/ADMIN_GUIDE.md`. Admin users must exist in `admin_users` (linked to Supabase Auth).

## Environment variables (Vercel)
| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL (`https://www.shahfoladi.com`) |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public API key |
| `RESEND_API_KEY` | Optional booking email alerts |
| `TELEGRAM_BOT_TOKEN` | Optional Telegram alerts |
| `TELEGRAM_CHAT_ID` | Optional Telegram chat |

## Key features
- Multilingual public site (EN / Dari / Pashto)
- PWA installable app
- Auto-confirmed bookings + admin inbox
- Legal agreements (visa + tour guide license)
- Branding controls (logo, colors, social)
- Scroll journey map on homepage
- Supabase Storage for gallery/logo uploads

## Tests
```bash
npm run test
npm run build
```

## Content management
All public content is editable from `/admin`. Journey route must be **Published** and **Active** with 2+ stops to appear on the homepage.
