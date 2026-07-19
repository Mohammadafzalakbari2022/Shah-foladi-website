# Shah Foladi — SEO Guide (Google & beyond)

Use this file when you are ready to connect the live website to Google.  
Technical SEO is already built into the Next.js app. Your work is mostly **domain setup**, **Search Console**, and **good content**.

---

## Table of contents

1. [What is already done in the project](#1-what-is-already-done-in-the-project)
2. [Before you start — checklist](#2-before-you-start--checklist)
3. [Step A — Set the public site URL](#3-step-a--set-the-public-site-url)
4. [Step B — Google Search Console](#4-step-b--google-search-console)
5. [Step C — Submit the sitemap](#5-step-c--submit-the-sitemap)
6. [Step D — Request indexing for key pages](#6-step-d--request-indexing-for-key-pages)
7. [Optional — Bing, Maps, social previews](#7-optional--bing-maps-social-previews)
8. [Day-to-day SEO (admin / content)](#8-day-to-day-seo-admin--content)
9. [How to edit SEO text in the code](#9-how-to-edit-seo-text-in-the-code)
10. [How to verify everything works](#10-how-to-verify-everything-works)
11. [Common problems](#11-common-problems)
12. [What you do not need](#12-what-you-do-not-need)

---

## 1. What is already done in the project

| Feature | Purpose | Location |
|--------|---------|----------|
| `NEXT_PUBLIC_SITE_URL` | Canonical URLs, sitemap, Open Graph | Vercel env + `.env.example` |
| Per-page titles & descriptions | Better Google snippets (EN / Dari / Pashto) | `generateMetadata` + `messages/*/seo` |
| Canonical + hreflang | Tells Google which language URL is which | `src/lib/seo.ts` |
| `sitemap.xml` | List of pages Google should crawl | `https://YOUR-DOMAIN/sitemap.xml` |
| `robots.txt` | Allows public pages; blocks `/admin` | `https://YOUR-DOMAIN/robots.txt` |
| Open Graph / Twitter cards | Nice previews when links are shared | Root + page metadata |
| JSON-LD structured data | TravelAgency, WebSite, tours, articles, FAQ | Layout + key pages |
| Admin `noindex` | Dashboard should not appear in Google | `src/app/admin/layout.tsx` |

Languages:

- English → `/en/...` (hreflang `en`, also `x-default`)
- Dari → `/dari/...` (hreflang `fa-AF`)
- Pashto → `/ps/...` (hreflang `ps-AF`)
- Default for unknown locales → English (`x-default`)

---

## 2. Before you start — checklist

- [ ] Website is deployed on Vercel (or your host) and opens publicly
- [ ] You know the **final domain** (example: `https://www.shahfoladi.com`)
- [ ] You can log into the Google account that should own Search Console
- [ ] DNS for your domain already points to Vercel (if using a custom domain)

Pick **one** preferred domain shape and stick to it:

- Prefer: `https://www.example.com` **or** `https://example.com`
- In Vercel, redirect the other to the preferred one (Domain settings)

---

## 3. Step A — Set the public site URL

1. Open **Vercel → your project → Settings → Environment Variables**
2. Add or update:

```txt
NEXT_PUBLIC_SITE_URL=https://www.shahfoladi.com
```

Use your real domain (no trailing slash).

3. Apply to **Production** (and Preview if you want).
4. **Redeploy** the project (Deployments → … → Redeploy).

5. After deploy, open these in a browser (must work):

- `https://www.your-real-domain.com/robots.txt`
- `https://www.your-real-domain.com/sitemap.xml`

If sitemap/robots still show the old Vercel URL, the env var was not applied or redeploy did not run.

---

## 4. Step B — Google Search Console

### B1. Create the property

1. Go to [Google Search Console](https://search.google.com/search-console)
2. **Add property**
3. Choose **URL prefix**
4. Enter exactly: `https://www.your-real-domain.com`  
   (same scheme/host as `NEXT_PUBLIC_SITE_URL`)

### B2. Verify ownership

#### Option A — HTML meta tag (recommended for this project)

1. In Search Console verification, choose **HTML tag**
2. You will see something like:

```html
<meta name="google-site-verification" content="ABC123_LONG_CODE" />
```

3. Copy **only** the content value (`ABC123_LONG_CODE`)
4. In Vercel Environment Variables add:

```txt
NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=ABC123_LONG_CODE
```

5. Redeploy
6. Back in Search Console → **Verify**

The app already reads this env var in `src/app/layout.tsx` and outputs the meta tag.

#### Option B — DNS TXT (no code change)

1. Choose **Domain name provider** / DNS verification in Search Console  
2. Add the TXT record at your DNS host (Cloudflare, Namecheap, etc.)  
3. Wait for DNS propagation, then Verify  

Use this if you prefer not to touch env vars.

---

## 5. Step C — Submit the sitemap

After verification:

1. Search Console → left menu → **Sitemaps**
2. Enter: `sitemap.xml`  
   (or the full URL `https://www.your-real-domain.com/sitemap.xml`)
3. Click **Submit**

Status may say “Success” or “Couldn’t fetch” for a short time — wait and refresh.  
If it fails for more than a day, re-check `NEXT_PUBLIC_SITE_URL` and that `/sitemap.xml` loads publicly.

---

## 6. Step D — Request indexing for key pages

Google will discover pages from the sitemap, but you can speed up important URLs:

1. Search Console → **URL inspection**
2. Paste a URL, for example:
   - `https://www.your-real-domain.com/en`
   - `https://www.your-real-domain.com/en/packages`
   - One real package URL
3. Click **Request indexing**

Do this for a few main pages only (not every URL).

**Note:** Ranking takes time (days to weeks). Search Console is monitoring + discovery, not an instant “rank #1” button.

---

## 7. Optional — Bing, Maps, social previews

### Bing Webmaster Tools

1. [Bing Webmaster](https://www.bing.com/webmasters)
2. Add site (you can import from Google Search Console)
3. Submit the same sitemap URL

### Google Business Profile (local / office)

If you have a real office or want Maps presence:

- [Google Business Profile](https://business.google.com/)

This is separate from Search Console.

### Social link previews

After deploy / after changing share images:

- Facebook: [Sharing Debugger](https://developers.facebook.com/tools/debug/)
- LinkedIn: [Post Inspector](https://www.linkedin.com/post-inspector/)
- X/Twitter: paste the link into a draft post to preview

Use **Scrape Again** / clear cache if an old logo still shows.

---

## 8. Day-to-day SEO (admin / content)

You improve SEO mainly from the **admin dashboard**, not from plugins.

1. **Packages** — clear title, strong summary, real photo  
   → becomes page title, description, and social image  
2. **Destinations** — same idea  
3. **FAQ** — answer real traveler questions (visa, safety, seasons, money)  
   → FAQ structured data is generated automatically  
4. **Blog** — useful guides with unique titles  
5. **Internal links** — from home/articles to packages and destinations  
6. **One topic per page** — avoid copying the same paragraph everywhere  

Also keep contact details, WhatsApp, and social URLs correct in **Admin → Settings** (helps Knowledge Graph / trust signals via Organization JSON-LD).

---

## 9. How to edit SEO text in the code

Default titles/descriptions for list pages live in:

- `messages/en.json` → `"seo"`
- `messages/dari.json` → `"seo"`
- `messages/ps.json` → `"seo"`

Example keys: `homeTitle`, `homeDescription`, `packagesTitle`, `bookDescription`, etc.

Shared SEO helpers: `src/lib/seo.ts`  
Sitemap: `src/app/sitemap.ts`  
Robots: `src/app/robots.ts`

---

## 10. How to verify everything works

### On the live site

1. Open homepage → View Page Source  
2. Confirm you see:
   - `<title>...`
   - `<meta name="description" ...>`
   - `<link rel="canonical" ...>`
   - `hreflang` alternates (`en`, `fa-AF`, `ps-AF`, `x-default`)
3. Open `/sitemap.xml` and `/robots.txt`
4. Run [Rich Results Test](https://search.google.com/test/rich-results) on:
   - Home
   - One package page
   - FAQ page

### In Search Console (after a few days)

- **Pages** / Indexing — look for indexed URLs  
- **Sitemaps** — discovered URL count  
- **Experience** / enhancements if available  

---

## 11. Common problems

| Problem | Likely cause | Fix |
|--------|--------------|-----|
| Sitemap shows vercel.app URL | Wrong / missing `NEXT_PUBLIC_SITE_URL` | Set env → redeploy |
| Verification fails | Env not redeployed or wrong domain | Match URL exactly; redeploy |
| Duplicate www / non-www | Both serve without redirect | Prefer one host in Vercel Domains |
| Admin pages in Google | Unusual, robots already block | Confirm `/robots.txt` disallows `/admin` |
| Old social image | Cache | Use Facebook debugger “Scrape Again” |
| Dari/Pashto not grouped | Missing hreflang | Already implemented — check page source |

---

## 12. What you do **not** need

- An SEO WordPress plugin (this is Next.js)
- Paying Google to “register” the site (Search Console is free)
- Manually submitting every package URL (sitemap covers discovery)
- Google Ads for SEO to work (Ads are optional paid advertising, separate from organic SEO)

---

## Quick copy-paste env template

```txt
NEXT_PUBLIC_SITE_URL=https://www.shahfoladi.com
NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=paste_from_search_console
```

After both are set → **Redeploy** → verify Search Console → submit `sitemap.xml`.

---

*Last updated for the Shah Foladi Next.js site SEO foundation. When your custom domain is ready, follow Steps A–D above.*
