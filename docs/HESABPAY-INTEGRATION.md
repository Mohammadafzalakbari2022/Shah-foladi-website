# HesabPay Integration — Shah Foladi Travel

**Documentation basis:** [Integrate HesabPay for WooCommerce](https://wordpress.org/plugins/integrate-hesabpay-for-woocommerce/) plugin disclosure (HesabPay official partner), HesabPay Developer Portal at [developers.hesab.com](https://developers.hesab.com).  
**Last updated:** 2026-07-20

> **Not production-ready until** sandbox payment, webhook verification, and duplicate-delivery tests pass with real merchant credentials.

---

## Architecture

```mermaid
sequenceDiagram
    participant C as Customer
    participant W as Website
    participant D as Supabase
    participant H as HesabPay

    C->>W: Submit booking
    W->>D: Insert booking + payment_access_token
    C->>W: Open /book/pay/{token}
    Note over W,D: Admin sets quoted_amount + currency
    C->>W: Pay with HesabPay
    W->>D: Create payment_attempt (pending)
    W->>H: POST /api/v1/payment/create-session
    H-->>W: Checkout URL
    W-->>C: Redirect to HesabPay
    C->>H: Complete payment
    H->>W: Webhook POST /api/payments/hesabpay/webhook
    W->>H: POST /api/v1/hesab/webhooks/verify-signature
    W->>D: apply_payment_success (atomic)
    W-->>C: Verified result page (polls status)
```

---

## Payment rules

| Rule | Implementation |
|------|----------------|
| Payable amount | **Catalog price** in Admin → Packages / Upcoming Tours; copied to booking as **total due**. Override per booking only when needed. |
| Package price | Same as catalog price — one source of truth in the dashboard (not hardcoded) |
| Partial payments | `amount_paid_minor` accumulates; `payment_status` = `partial` until quote met, then `paid` |
| When guest can pay | Immediately after booking submit, once admin amount is set |
| Booking ID exposure | Opaque `payment_access_token` for guest URLs; `public_reference` on payment attempts |
| Offline payment | Unchanged — bank details + WhatsApp remain available |
| Admin toggle | `site_settings.hesabpay_enabled` |
| API credentials | `hesabpay_settings` table — admin dashboard only, never public cache |

---

## Environment variables

Add to `.env.local` / Vercel (optional overrides; dashboard is primary):

```env
NEXT_PUBLIC_SITE_URL=https://www.shahfoladi.com
SUPABASE_SERVICE_ROLE_KEY=          # Required for payment routes

# Optional HesabPay overrides (dashboard preferred)
HESABPAY_ENV=sandbox
HESABPAY_SANDBOX_API_BASE_URL=
HESABPAY_PRODUCTION_API_BASE_URL=
HESABPAY_API_KEY=
HESABPAY_MERCHANT_ID=
HESABPAY_MERCHANT_PIN=
HESABPAY_WEBHOOK_SECRET=
HESABPAY_ALLOWED_CHECKOUT_HOSTS=
```

| Vercel environment | Use |
|--------------------|-----|
| Development / Preview | Sandbox credentials only |
| Production | Production credentials only |

Preview deployments force sandbox mode even if dashboard says production.

---

## Supabase migration

Apply:

```bash
supabase db push
# or run supabase/migrations/20260720140000_hesabpay_payments.sql
```

---

## Admin setup

1. **Settings → Enable HesabPay** — toggle online payments.
2. **Settings → HesabPay merchant & API** — enter sandbox/production URLs, API key, merchant ID, optional PIN/webhook secret.
3. Copy **webhook URL** shown in settings: `https://www.shahfoladi.com/api/payments/hesabpay/webhook`
4. Register webhook in [HesabPay Developer Portal](https://developers.hesab.com).
5. On each booking, set **Payable amount** (USD or AFN).

---

## API routes

| Route | Method | Purpose |
|-------|--------|---------|
| `/api/payments/hesabpay/create` | POST | Start payment (server price) |
| `/api/payments/hesabpay/webhook` | POST | Provider webhook |
| `/api/payments/hesabpay/status/[publicReference]` | GET | Safe status poll |
| `/api/payments/hesabpay/return` | GET/POST | Browser return redirect |

Guest pages:

- `/[locale]/book/pay/[token]` — payment page
- `/[locale]/book/payment/[publicReference]` — result / confirmation

---

## HesabPay endpoints (documented)

| Environment | Create session | Verify webhook |
|-------------|----------------|----------------|
| Production | `POST https://api.hesab.com/api/v1/payment/create-session` | `POST https://api.hesab.com/api/v1/hesab/webhooks/verify-signature` |
| Sandbox | Configurable (default `https://sandbox-api.hesab.com`) | Same path on sandbox base |

Authorization: API key in request headers (`apikey`, `api-key`, `Authorization: Bearer`).

---

## Security model

- Browser return URLs **never** mark bookings paid.
- Webhook verified via HesabPay verify-signature API (+ optional shared secret fallback).
- Amount/currency matched against `payment_attempts` row.
- Duplicate webhooks deduped via `payment_events` unique constraint.
- `apply_payment_success()` PostgreSQL function — atomic booking + attempt update.
- Checkout redirect hostnames allowlisted.

---

## Reconciliation

For pending payments stuck after successful HesabPay charge:

```typescript
import { reconcilePendingPayment } from "@/lib/payments/hesabpay/webhook";
await reconcilePendingPayment("<payment_attempt_uuid>");
```

Run manually from an admin script or future cron (not enabled by default).

---

## Sandbox testing

1. Apply migration + set `SUPABASE_SERVICE_ROLE_KEY`.
2. Configure sandbox API key in admin dashboard.
3. Enable HesabPay toggle.
4. Submit test booking → set quoted amount in admin.
5. Pay via sandbox checkout.
6. Confirm webhook received and booking `payment_status = paid`.

---

## Production activation checklist

- [ ] Production API key in dashboard (production env only on Vercel)
- [ ] Webhook URL registered in HesabPay portal
- [ ] Sandbox end-to-end test completed
- [ ] Webhook signature verification tested
- [ ] Duplicate webhook test
- [ ] Amount mismatch rejection tested
- [ ] Dari/Pashto copy reviewed by native speaker

---

## Known limitations / open questions

1. Exact create-session JSON schema should be confirmed against your HesabPay Developer Portal docs (fields may differ from WooCommerce plugin summary).
2. Sandbox base URL may need adjustment per HesabPay account — set in dashboard.
3. Header name for API key: client sends multiple common headers; confirm with HesabPay support if requests fail with 401.
4. Status inquiry endpoint not documented — reconciliation uses verify-signature with transaction metadata.

---

## Disable / rollback

1. Turn off **Enable HesabPay** in admin settings.
2. Offline bank + WhatsApp flow continues unchanged.
3. Pending attempts remain in DB for audit; no new sessions created.
