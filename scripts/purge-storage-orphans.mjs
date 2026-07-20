/**
 * One-shot orphan scan/purge using SUPABASE_SERVICE_ROLE_KEY from .env.local
 * Usage: node scripts/purge-storage-orphans.mjs [--purge]
 */
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";

function loadEnvLocal() {
  const path = resolve(process.cwd(), ".env.local");
  if (!existsSync(path)) throw new Error("Missing .env.local");
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([^#=]+)=(.*)$/);
    if (!m) continue;
    const key = m[1].trim();
    let val = m[2].trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    process.env[key] = val;
  }
}

loadEnvLocal();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Need NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const doPurge = process.argv.includes("--purge");
const supabase = createClient(url, key);
const BUCKETS = ["gallery", "brand", "journey"];
const TABLES = [
  "packages",
  "destinations",
  "blog_posts",
  "services",
  "team_members",
  "tour_departures",
  "gallery_images",
  "hero_slides",
  "destination_attractions",
];
const MARKER = "/storage/v1/object/public/";

function parseUrl(raw) {
  const value = String(raw ?? "").trim();
  if (!value || value.startsWith("/")) return null;
  try {
    const parsed = new URL(value);
    const idx = parsed.pathname.indexOf(MARKER);
    if (idx === -1) return null;
    const rest = decodeURIComponent(parsed.pathname.slice(idx + MARKER.length));
    const slash = rest.indexOf("/");
    if (slash <= 0) return null;
    const bucket = rest.slice(0, slash);
    const path = rest.slice(slash + 1);
    if (!BUCKETS.includes(bucket) || !path) return null;
    return { bucket, path, key: `${bucket}/${path}` };
  } catch {
    return null;
  }
}

async function listPaths(bucket, prefix = "") {
  const paths = [];
  const { data, error } = await supabase.storage.from(bucket).list(prefix, { limit: 1000 });
  if (error || !data) return paths;
  for (const item of data) {
    if (!item.name || item.name === ".emptyFolderPlaceholder") continue;
    const full = prefix ? `${prefix}/${item.name}` : item.name;
    if (item.id === null) paths.push(...(await listPaths(bucket, full)));
    else paths.push(full);
  }
  return paths;
}

const referenced = new Set();
for (const table of TABLES) {
  const { data } = await supabase.from(table).select("image_url");
  for (const row of data ?? []) {
    const ref = parseUrl(row.image_url);
    if (ref) referenced.add(ref.key);
  }
}
const { data: settings } = await supabase.from("site_settings").select("logo_url").eq("id", 1).maybeSingle();
{
  const ref = parseUrl(settings?.logo_url);
  if (ref) referenced.add(ref.key);
}

const orphans = [];
let scanned = 0;
for (const bucket of BUCKETS) {
  const paths = await listPaths(bucket);
  for (const path of paths) {
    scanned += 1;
    const key = `${bucket}/${path}`;
    if (!referenced.has(key)) orphans.push({ bucket, path, key });
  }
}

console.log(`scanned=${scanned} referenced=${referenced.size} orphans=${orphans.length}`);
for (const o of orphans) console.log(`  - ${o.key}`);

if (!doPurge) {
  console.log("\nDry run. Pass --purge to delete orphans.");
  process.exit(0);
}

if (!orphans.length) {
  console.log("Nothing to purge.");
  process.exit(0);
}

let removed = 0;
let failed = 0;
const byBucket = new Map();
for (const o of orphans) {
  const list = byBucket.get(o.bucket) ?? [];
  list.push(o.path);
  byBucket.set(o.bucket, list);
}
for (const [bucket, paths] of byBucket) {
  for (let i = 0; i < paths.length; i += 100) {
    const chunk = paths.slice(i, i + 100);
    const { error } = await supabase.storage.from(bucket).remove(chunk);
    if (error) {
      console.error(bucket, error.message);
      failed += chunk.length;
    } else {
      removed += chunk.length;
    }
  }
}
console.log(`purged removed=${removed} failed=${failed}`);
