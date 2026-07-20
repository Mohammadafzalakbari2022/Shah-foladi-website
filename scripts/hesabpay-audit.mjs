/**
 * HesabPay integration audit — run: node scripts/hesabpay-audit.mjs
 * Uses local .env.local via process env if already loaded by shell; otherwise reads keys from env.
 */
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";

function loadEnvLocal() {
  const p = resolve(process.cwd(), ".env.local");
  if (!existsSync(p)) return;
  for (const line of readFileSync(p, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvLocal();

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const LOCAL = process.env.HESAB_AUDIT_BASE ?? "http://localhost:3000";

const results = [];

function pass(name, detail) {
  results.push({ name, status: "PASS", detail });
  console.log(`✅ ${name}: ${detail}`);
}
function fail(name, detail) {
  results.push({ name, status: "FAIL", detail });
  console.log(`❌ ${name}: ${detail}`);
}
function warn(name, detail) {
  results.push({ name, status: "WARN", detail });
  console.log(`⚠️  ${name}: ${detail}`);
}
function info(name, detail) {
  results.push({ name, status: "INFO", detail });
  console.log(`ℹ️  ${name}: ${detail}`);
}

async function supabaseQuery(path, opts = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...opts,
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      "Content-Type": "application/json",
      ...(opts.headers ?? {}),
    },
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = text;
  }
  return { ok: res.ok, status: res.status, json };
}

async function main() {
  console.log("\n=== HesabPay Integration Audit ===\n");

  // 1. Env
  if (SERVICE_KEY) pass("SUPABASE_SERVICE_ROLE_KEY", "present");
  else fail("SUPABASE_SERVICE_ROLE_KEY", "missing — payment routes will fail");
  if (SUPABASE_URL) pass("NEXT_PUBLIC_SUPABASE_URL", "present");
  else fail("NEXT_PUBLIC_SUPABASE_URL", "missing");

  // 2. DB settings
  if (SUPABASE_URL && SERVICE_KEY) {
    const settings = await supabaseQuery("site_settings?select=hesabpay_enabled&id=eq.1");
    if (settings.ok) {
      const enabled = settings.json?.[0]?.hesabpay_enabled;
      if (enabled) pass("site_settings.hesabpay_enabled", "true");
      else warn("site_settings.hesabpay_enabled", "false — frontend panel hidden");
    } else fail("site_settings query", `HTTP ${settings.status}`);

    const hesab = await supabaseQuery(
      "hesabpay_settings?select=environment,sandbox_api_base_url,production_api_base_url,merchant_id,api_key,allowed_checkout_hosts&id=eq.1",
    );
    if (hesab.ok && hesab.json?.[0]) {
      const row = hesab.json[0];
      info("hesabpay_settings.environment", row.environment);
      info("hesabpay_settings.sandbox_url", row.sandbox_api_base_url);
      info("hesabpay_settings.production_url", row.production_api_base_url);
      if (row.api_key?.trim()) pass("hesabpay_settings.api_key", "configured");
      else fail("hesabpay_settings.api_key", "NOT SET — cannot create payment sessions");
      if (row.merchant_id?.trim()) pass("hesabpay_settings.merchant_id", "configured");
      else warn("hesabpay_settings.merchant_id", "not set (may be optional per account)");
    } else fail("hesabpay_settings query", `HTTP ${hesab.status}`);

    const booking = await supabaseQuery(
      "booking_requests?select=id,payment_access_token,quoted_amount_minor,quoted_currency,payment_status&quoted_amount_minor=not.is.null&order=created_at.desc&limit=1",
    );
    let testToken = null;
    if (booking.ok && booking.json?.[0]) {
      testToken = booking.json[0].payment_access_token;
      pass("test booking with quote", `$${(booking.json[0].quoted_amount_minor / 100).toFixed(2)} ${booking.json[0].quoted_currency}`);
    } else warn("test booking with quote", "none found");
  }

  // 3. Official API reachability
  for (const [label, url] of [
    ["Production create-session", "https://api.hesab.com/api/v1/payment/create-session"],
    ["Sandbox default (api-sandbox)", "https://api-sandbox.hesab.com/api/v1/payment/create-session"],
    ["Sandbox legacy (sandbox-api)", "https://sandbox-api.hesab.com/api/v1/payment/create-session"],
  ]) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
        signal: AbortSignal.timeout(15000),
      });
      if (res.status === 401 || res.status === 400 || res.status === 422) {
        pass(`${label} reachable`, `HTTP ${res.status} (endpoint exists, auth/body rejected as expected)`);
      } else if (res.ok) {
        warn(`${label} reachable`, `HTTP ${res.status} unexpected OK on empty body`);
      } else {
        warn(`${label} reachable`, `HTTP ${res.status}`);
      }
    } catch (e) {
      fail(`${label} reachable`, e instanceof Error ? e.message : String(e));
    }
  }

  // 4. Local API routes
  try {
    const webhook = await fetch(`${LOCAL}/api/payments/hesabpay/webhook`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ test: true }),
    });
    if (webhook.status === 503) pass("Local webhook route", "503 when not configured (expected)");
    else if (webhook.status === 401) pass("Local webhook route", "401 invalid signature path works");
    else warn("Local webhook route", `HTTP ${webhook.status}`);
  } catch (e) {
    fail("Local webhook route", `dev server not reachable at ${LOCAL}`);
  }

  const bookingRes = await supabaseQuery(
    "booking_requests?select=payment_access_token,quoted_amount_minor&quoted_amount_minor=not.is.null&order=created_at.desc&limit=1",
  );
  const token = bookingRes.json?.[0]?.payment_access_token;
  const amount = bookingRes.json?.[0]?.quoted_amount_minor;
  if (token) {
    try {
      const create = await fetch(`${LOCAL}/api/payments/hesabpay/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentAccessToken: token,
          locale: "en",
          payAmount: amount != null ? (amount / 100).toFixed(2) : "400.00",
          idempotencyKey: `audit-${Date.now()}`,
        }),
      });
      const body = await create.json();
      if (create.status === 503 && body.code === "not_configured") {
        pass("Local create route", "503 not_configured — route works, credentials missing");
      } else if (create.status === 200 && body.checkoutUrl) {
        pass("Local create route", `checkout URL returned (${body.checkoutUrl.slice(0, 60)}…)`);
      } else {
        warn("Local create route", `HTTP ${create.status} — ${JSON.stringify(body)}`);
      }
    } catch (e) {
      fail("Local create route", e instanceof Error ? e.message : String(e));
    }
  }

  // Summary
  const fails = results.filter((r) => r.status === "FAIL");
  const warns = results.filter((r) => r.status === "WARN");
  console.log("\n=== Summary ===");
  console.log(`Pass: ${results.filter((r) => r.status === "PASS").length}`);
  console.log(`Warn: ${warns.length}`);
  console.log(`Fail: ${fails.length}`);
  if (fails.length) {
    console.log("\nBlockers:");
    for (const f of fails) console.log(`  - ${f.name}: ${f.detail}`);
  }
  process.exit(fails.length ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
