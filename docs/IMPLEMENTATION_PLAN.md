# Shah Foladi Website — Province → Destination Mega Menu + Admin Gap Fixes

## Implementation Plan

**Date:** 2026-07-16
**Status:** In Progress

---

## 1. Database Schema Changes

### Migration: `20260716120000_package_destinations.sql`

- [ ] Add `province_slug` text column to `packages` table
- [ ] Create `package_destinations` junction table (package_id, destination_id, days, sort_order)
- [ ] Add UNIQUE constraint on (package_id, destination_id)
- [ ] Add CASCADE DELETE from packages → package_destinations
- [ ] Add CASCADE DELETE from destinations → package_destinations
- [ ] Enable RLS on package_destinations
- [ ] Add public read policy
- [ ] Add admin manage policy
- [ ] Add `admin_seen` boolean column to `contact_submissions` (for gap fix)

---

## 2. Admin CRUD — Server Actions

### New: `src/app/admin/actions/package-destinations.ts`
- [ ] `getPackageDestinations(packageId)` — fetch links with destination details
- [ ] `setPackageDestinations(packageId, entries)` — atomic replace all links
- [ ] `deleteAllPackageDestinations(packageId)` — remove all links + revalidate

### Modify: `src/app/admin/actions/content.ts`
- [ ] Add `province_slug` to `upsertContent` base object
- [ ] Parse `package_destinations_json` from FormData for packages
- [ ] Call `setPackageDestinations` after package insert/update
- [ ] Add revalidation paths for packages

### Modify: `src/app/admin/actions/bookings.ts`
- [ ] `updateBookingStatus(id, status)` — change booking status
- [ ] `deleteContactSubmission(id)` — delete contact + revalidate
- [ ] `markContactSeen(id)` — mark contact as seen + revalidate

---

## 3. Admin CRUD — UI Components

### New: `src/components/admin/package-destinations-manager.tsx`
- [ ] Client component with destination links table
- [ ] Each row: destination name, days input, sort order input, remove button
- [ ] "Add destination" button with select dropdown
- [ ] Hidden input `package_destinations_json` for form submission
- [ ] Empty state message

### Modify: `src/components/admin/content-edit-form.tsx`
- [ ] Add `"province"` extra field option (select dropdown)
- [ ] Add Dari/Pashto summary fields (extraField option or always shown)
- [ ] Add Dari/Pashto description fields

### Modify: `src/components/admin/content-edit-wrapper.tsx`
- [ ] When table === "packages" && id exists: fetch package_destinations
- [ ] Fetch all published destinations for dropdown
- [ ] Render PackageDestinationsManager

---

## 4. Admin Gap Fixes

### Gap 1: Contacts — Detail view, delete, mark-as-read
- [ ] New: `src/app/admin/(panel)/contacts/[id]/page.tsx` — detail page
- [ ] Modify: contacts/page.tsx — add delete button, seen indicator
- [ ] Server actions: deleteContactSubmission, markContactSeen

### Gap 2: Bookings — Status change
- [ ] Modify: bookings/[id]/page.tsx — add status dropdown + save
- [ ] Server action: updateBookingStatus

### Gap 3: Gallery — Edit capability
- [ ] Modify: gallery-admin.tsx — add edit mode with pre-filled form

### Gap 4: Journey — Stop editing, Dari/Pashto fields
- [ ] Modify: journey-admin.tsx — add edit mode for stops
- [ ] Expose title_dari, title_pashto, description_en fields

### Gap 5: Content edit — Dari/Pashto fields
- [ ] Modify: content-edit-form.tsx — show summary_dari/pashto, description_dari/pashto

### Gap 6: Overview — Missing stats
- [ ] Modify: admin/(panel)/page.tsx — add counts for hotels, guides, itineraries, blog, gallery, package_destinations

---

## 5. Frontend — Data Fetching

### New: `src/lib/package-groups.ts`
- [ ] `ProvinceGroup` type export
- [ ] `groupPackagesByProvince()` function
- [ ] Group by province_slug, deduplicate destinations, sort

### Modify: `src/app/[locale]/layout.tsx`
- [ ] Nested Supabase query with package_destinations + destinations
- [ ] Group by province using `groupPackagesByProvince`
- [ ] Pass groups to SiteHeader

---

## 6. Frontend — Mega Menu

### Rewrite: `src/components/package-dropdown.tsx`
- [ ] Desktop: province sidebar + destination grid
- [ ] Mobile: accordion under "Packages"
- [ ] Hover behavior with delays
- [ ] Escape, click outside, scroll to close
- [ ] RTL support

### Modify: `src/components/site-header.tsx`
- [ ] Accept `groups: ProvinceGroup[]` prop
- [ ] Pass to PackageDropdown
- [ ] Mobile accordion toggle for Packages

---

## 7. Translations

### Modify: messages/en.json, dari.json, ps.json
- [ ] `nav.viewAllPackages`
- [ ] `nav.noDestinations`
- [ ] `common.daysCount`, `common.day`
- [ ] `admin.content.province`, `admin.content.packageDestinations`, `admin.content.addDestination`, `admin.content.days`, `admin.content.noPackageDestinations`
- [ ] `admin.content.summaryDari`, `admin.content.summaryPashto`, `admin.content.descriptionDari`, `admin.content.descriptionPashto`
- [ ] `admin.contacts.delete`, `admin.contacts.confirmDelete`, `admin.contacts.viewDetails`
- [ ] `admin.bookings.updateStatus`, `admin.bookings.statusUpdated`

---

## 8. Tests

### New: `src/lib/package-groups.test.ts`
- [ ] Basic grouping by province
- [ ] Packages with no province excluded
- [ ] Deduplication across packages
- [ ] Shortest days for duplicates
- [ ] Empty input returns empty array
- [ ] Province name mapping
- [ ] Sort order within province
- [ ] Province ordering

### Extend: `src/lib/content.test.ts`
- [ ] Empty object returns empty string
- [ ] Null fallback works

### New: `src/app/admin/actions/package-destinations.test.ts`
- [ ] Empty result for no links
- [ ] Returns sorted destinations
- [ ] Replace all entries
- [ ] Empty array removes all

### New: `src/components/package-dropdown.test.ts`
- [ ] Data validation
- [ ] Province name resolution
- [ ] Days formatting

---

## 9. Verification Checklist

### Database
- [ ] Migration applied successfully
- [ ] RLS policies correct
- [ ] Cascade delete works

### Admin CRUD
- [ ] Create package with province
- [ ] Edit package: add/remove/reorder destinations
- [ ] Edit package: change days per destination
- [ ] Delete package cascades

### Admin Gap Fixes
- [ ] Contacts: detail/delete/mark-as-read
- [ ] Bookings: status change
- [ ] Gallery: edit
- [ ] Journey: edit stops, Dari/Pashto fields
- [ ] Content edit: Dari/Pashto fields
- [ ] Overview: all stats

### Frontend
- [ ] Desktop mega menu works
- [ ] Mobile accordion works
- [ ] RTL works
- [ ] Empty state graceful

### Quality
- [ ] `npx tsc --noEmit` passes
- [ ] `npm run lint` passes
- [ ] `npm run test` passes
- [ ] `npm run build` succeeds
- [ ] Push to GitHub triggers deploy

---

## File Manifest

| # | File | Action |
|---|------|--------|
| 1 | `supabase/migrations/20260716120000_package_destinations.sql` | Create |
| 2 | `src/app/admin/actions/package-destinations.ts` | Create |
| 3 | `src/components/admin/package-destinations-manager.tsx` | Create |
| 4 | `src/lib/package-groups.ts` | Create |
| 5 | `src/lib/package-groups.test.ts` | Create |
| 6 | `src/app/admin/actions/package-destinations.test.ts` | Create |
| 7 | `src/components/package-dropdown.test.ts` | Create |
| 8 | `src/app/admin/(panel)/contacts/[id]/page.tsx` | Create |
| 9 | `src/components/admin/content-edit-form.tsx` | Edit |
| 10 | `src/components/admin/content-edit-wrapper.tsx` | Edit |
| 11 | `src/app/admin/actions/content.ts` | Edit |
| 12 | `src/app/admin/actions/bookings.ts` | Edit |
| 13 | `src/app/admin/(panel)/packages/[id]/page.tsx` | Edit |
| 14 | `src/app/admin/(panel)/packages/new/page.tsx` | Edit |
| 15 | `src/app/admin/(panel)/page.tsx` | Edit |
| 16 | `src/app/admin/(panel)/contacts/page.tsx` | Edit |
| 17 | `src/app/admin/(panel)/bookings/[id]/page.tsx` | Edit |
| 18 | `src/components/admin/gallery-admin.tsx` | Edit |
| 19 | `src/components/admin/journey-admin.tsx` | Edit |
| 20 | `src/app/[locale]/layout.tsx` | Edit |
| 21 | `src/components/package-dropdown.tsx` | Rewrite |
| 22 | `src/components/site-header.tsx` | Edit |
| 23 | `messages/en.json` | Edit |
| 24 | `messages/dari.json` | Edit |
| 25 | `messages/ps.json` | Edit |
