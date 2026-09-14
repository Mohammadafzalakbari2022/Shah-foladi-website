/**
 * CMS content gap check — reads the live database (public client, no writes) and
 * reports data that would not fully show on the public site:
 *   - published destinations without a cover image
 *   - destinations with no highlights
 *   - highlights whose uploaded photo is missing or unusable
 *   - highlights sharing the same sort_order (unstable display order)
 *
 * Usage: npm run content:check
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

function usableImage(url) {
  const value = String(url ?? "").trim();
  if (!value) return false;
  if (value.startsWith("blob:") || value.startsWith("data:")) return false;
  return true;
}

loadEnvLocal();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !key) {
  console.error("Need NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY");
  process.exit(1);
}

const supabase = createClient(url, key);

const { data: destinations, error: destError } = await supabase
  .from("destinations")
  .select("id, slug, title_en, image_url")
  .eq("is_published", true)
  .order("title_en");

if (destError) {
  console.error("Failed to read destinations:", destError.message);
  process.exit(1);
}
const { data: attractions, error: attError } = await supabase
  .from("destination_attractions")
  .select("id, destination_id, title_en, image_url, sort_order");

if (attError) {
  console.error("Failed to read destination_attractions:", attError.message);
  process.exit(1);
}

const byDestination = new Map();
for (const a of attractions ?? []) {
  const list = byDestination.get(a.destination_id) ?? [];
  list.push(a);
  byDestination.set(a.destination_id, list);
}

const missingCovers = [];
const noHighlights = [];
const missingHighlightImages = [];
const duplicateOrder = [];

for (const dest of destinations) {
  if (!usableImage(dest.image_url)) missingCovers.push(dest);

  const rows = byDestination.get(dest.id) ?? [];
  if (rows.length === 0) {
    noHighlights.push(dest);
    continue;
  }

  for (const a of rows) {
    if (!usableImage(a.image_url)) missingHighlightImages.push({ dest: dest.title_en, attraction: a.title_en });
  }

  const seen = new Map();
  for (const a of rows) {
    const key = String(a.sort_order ?? 0);
    if (seen.has(key)) {
      duplicateOrder.push({ dest: dest.title_en, sort_order: key, first: seen.get(key), second: a.title_en });
    } else {
      seen.set(key, a.title_en);
    }
  }
}

console.log(`Published destinations: ${destinations.length}`);
console.log(`Total highlights: ${attractions?.length ?? 0}\n`);

if (missingCovers.length) {
  console.log("Missing cover image (upload one in Admin → Destinations → edit → Save image):");
  for (const d of missingCovers) console.log(`  - ${d.title_en} (${d.slug})`);
} else {
  console.log("Cover images: all published destinations have one.");
}
console.log();

if (noHighlights.length) {
  console.log("No highlights yet:");
  for (const d of noHighlights) console.log(`  - ${d.title_en} (${d.slug})`);
} else {
  console.log("Highlights: every destination has at least one.");
}
console.log();

if (missingHighlightImages.length) {
  console.log("Highlights missing a photo (add one in Admin → Destinations → edit → highlight → Save image):");
  for (const h of missingHighlightImages) console.log(`  - ${h.dest}: ${h.attraction}`);
} else {
  console.log("Highlight photos: every highlight has one.");
}
console.log();

if (duplicateOrder.length) {
  console.log("Highlights sharing the same sort order (reorder them in the admin to fix):");
  for (const d of duplicateOrder)
    console.log(`  - ${d.dest} (${d.sort_order}): "${d.first}" and "${d.second}"`);
} else {
  console.log("Sort order: no duplicates.");
}

console.log("\nContent check complete.");