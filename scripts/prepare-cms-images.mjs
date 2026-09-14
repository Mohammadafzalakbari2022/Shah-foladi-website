// One-shot: assemble province covers + destination-highlight photos for the CMS.
// Sources: local scrape archive (peace-hope-media/archive, filenames copied from the
// original WordPress media library) + a few free-licensed downloads from Wikimedia Commons.
//
// Outputs:
//   public/media/cms/provinces/<slug>.jpg
//   public/media/cms/highlights/<slug>-<sort>-<key>.jpg
//   scripts/cms-image-map.json            (target -> source provenance)
//   public/media/cms/ATTRIBUTION.md       (credits for Commons downloads)
//   supabase/migrations/20260915090000_fill_province_and_highlight_images.sql
import { readdirSync, writeFileSync } from "node:fs";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ARCHIVE = "peace-hope-media/archive";
const OUT_PROV = "public/media/cms/provinces";
const OUT_HIL = "public/media/cms/highlights";
const SLUG = (s) => s.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

// Wikimedia Commons files to download (subject confirmed via Commons description text).
const DOWNLOADS = {
  "jam-minaret": {
    file: "File:Minaret Jam ghor Afghanistan.jpg",
    key: "minaret-of-jam",
  },
  "herat-museum": {
    file: "File:Inside the Museum of Herat in 2011.jpg",
    key: "national-museum",
  },
  "kandahar-pomegranates": {
    file: "File:Afghan-grown pomegranates.jpg",
    key: "fruit-markets",
  },
  "jalalabad-aerial": {
    file: "File:Aerial view of Jalalabad in 2012.jpg",
    key: "gardens",
  },
  "kabul-river": {
    file: "File:Kabulriverinjaa1.jpg",
    key: "kabul-river",
  },
  "bamyan-cover": {
    file: "File:Bamyan.jpg",
    key: "bamyan",
  },
  "ghor-cover": {
    file: "File:Ghor Province during the summer.jpg",
    key: "ghor",
  },
  "helmand-cover": {
    file: "File:Marines, Afghans enjoy pace of Nawa district’s unique countryside 110920-M-YI942-018.jpg",
    key: "helmand",
  },
  "nuristan-cover": {
    file: "File:Chitraas, Wama, Nuristan, Afghanistan - panoramio.jpg",
    key: "nuristan",
  },
  "ghazni-cover": {
    file: "File:Citadel of Ghazni, seen from Tapa Sardar.jpg",
    key: "ghazni",
  },
  "herat-cover": {
    file: "File:Citadel in Herat in 2011.jpg",
    key: "herat",
  },
  "mazar-cover": {
    file: "File:Rowza Shrine Hazrat Ali Mazar-e Sharif Afghanistan.jpg",
    key: "mazar-e-sharif",
  },
};

const COMMONS_META_URL = (file) =>
  "https://commons.wikimedia.org/w/api.php?" +
  new URLSearchParams({
    action: "query",
    format: "json",
    titles: file,
    prop: "imageinfo",
    iiprop: "url|extmetadata|size",
    iiurlwidth: "1600",
  });

const COMMONS_THUMB_URL = (id) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(id)}?width=${1600}`;

async function fetchJson(url) {
  const res = await fetch(url, { headers: { "User-Agent": "shahfoladi-cms-prep/1.0" } });
  if (!res.ok) throw new Error("HTTP " + res.status + " " + url);
  return res.json();
}

async function downloadCommons(id, destPath, maxW) {
  const res = await fetch(COMMONS_THUMB_URL(id), { headers: { "User-Agent": "shahfoladi-cms-prep/1.0" } });
  if (!res.ok) throw new Error("download failed " + res.status);
  const buf = Buffer.from(await res.arrayBuffer());
  await mkdir(path.dirname(destPath), { recursive: true });
  await sharp(buf).rotate().resize({ width: maxW, withoutEnlargement: true }).jpeg({ quality: 84 }).toFile(destPath);
  const credit = await commonsCredit(id);
  return { credit, file: id };
}

async function commonsCredit(id) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const data = await fetchJson(COMMONS_META_URL(id));
      const page = Object.values(data.query.pages)[0];
      const info = page?.imageinfo?.[0];
      if (!info?.extmetadata) return null;
      const artist = info.extmetadata.Artist?.value?.replace(/<[^>]+>/g, "").trim() || "Unknown";
      const license = info.extmetadata.LicenseShortName?.value || info.extmetadata.License?.value || "Unknown";
      const desc = info.extmetadata.ImageDescription?.value?.replace(/<[^>]+>/g, "").slice(0, 200);
      return { artist, license, desc, pageUrl: `https://commons.wikimedia.org/wiki/${id.replace(/ /g, "_")}` };
    } catch {
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
  return null;
}

// target type: "province" | "highlight"
// For provinces: key = slug. For highlights: key = destination slug + sort + title key.
const PLAN = [
  // ---- province covers (published, empty image_url) ----
  { type: "province", slug: "bamyan", download: "bamyan-cover" },
  { type: "province", slug: "ghazni", download: "ghazni-cover" },
  { type: "province", slug: "ghor", download: "ghor-cover" },
  { type: "province", slug: "helmand", download: "helmand-cover" },
  { type: "province", slug: "herat", download: "herat-cover" },
  { type: "province", slug: "kandahar", src: "Things-to-Do-in-Kandahar-1024x683-1.jpg" },
  { type: "province", slug: "mazar-e-sharif", download: "mazar-cover" },
  { type: "province", slug: "nuristan", download: "nuristan-cover" },

  // ---- highlights (destination slug, sort_order, title_en, source) ----
  { type: "highlight", slug: "ghor", sort: 1, title: "Minaret of Jam", download: "jam-minaret" },
  { type: "highlight", slug: "ghor", sort: 2, title: "Valleys", src: "Ghor-NAture.jpg" },
  { type: "highlight", slug: "ghor", sort: 3, title: "Ancient Sites", src: "Ghor-Villiages.jpg" },
  { type: "highlight", slug: "kabul", sort: 2, title: "National Museum", src: "National-Mesume.jpg" },
  { type: "highlight", slug: "kabul", sort: 4, title: "Big Flag Hill", src: "DcXgzGNW4AATbLe.jpg" },
  { type: "highlight", slug: "ghazni", sort: 1, title: "Minarets", src: "Ghazni-Minarts.jpg" },
  { type: "highlight", slug: "ghazni", sort: 2, title: "Citadel", src: "Ghazni-Citadel.jpg" },
  { type: "highlight", slug: "ghazni", sort: 3, title: "Old Ruins", src: "Ghazni-Minerat.jpg" },
  { type: "highlight", slug: "bamyan", sort: 1, title: "Buddha Niches", src: "Buddah-Vally-1.avif" },
  { type: "highlight", slug: "bamyan", sort: 2, title: "Band-e-Amir", src: "Blue-Lakes.jpg" },
  { type: "highlight", slug: "bamyan", sort: 3, title: "Shahr-e Gholghola", src: "Shahr-e-Gholghola.jpg" },
  { type: "highlight", slug: "bamyan", sort: 4, title: "Red City (Zohak)", src: "Shahr-e-Zohak-Bamyan-Afghanistan-6.jpg" },
  { type: "highlight", slug: "nuristan", sort: 1, title: "Forests", src: "Nuristan-2.jpg" },
  { type: "highlight", slug: "nuristan", sort: 2, title: "Mountain Villages", src: "nouristan-afgh.jpg" },
  { type: "highlight", slug: "nuristan", sort: 3, title: "Pech Valley", src: "nuristan-afghanistan-v0-pnk4erqp506y.webp" },
  { type: "highlight", slug: "herat", sort: 1, title: "Herat Citadel", src: "Herat-CItadel.jpg" },
  { type: "highlight", slug: "herat", sort: 2, title: "Friday Mosque", src: "Herat-Great-Mosque.jpg" },
  { type: "highlight", slug: "herat", sort: 3, title: "Musalla Complex", src: "Mussalla-Complex.jpg" },
  { type: "highlight", slug: "herat", sort: 3, title: "Herat National Museum", download: "herat-museum" },
  { type: "highlight", slug: "helmand", sort: 1, title: "Helmand River", src: "Helmand-River.jpg" },
  { type: "highlight", slug: "helmand", sort: 2, title: "Bost Citadel", src: "Boost-Hlmand.jpg" },
  { type: "highlight", slug: "helmand", sort: 3, title: "Desert Views", src: "Helmand.jpg" },
  { type: "highlight", slug: "kandahar", sort: 1, title: "Khirqa Sharif", src: "Khirqa-Sharif.jpg" },
  { type: "highlight", slug: "kandahar", sort: 2, title: "Old City", src: "Things-to-Do-in-Kandahar-1024x683-1.jpg" },
  { type: "highlight", slug: "kandahar", sort: 3, title: "Fruit Markets", download: "kandahar-pomegranates" },
  { type: "highlight", slug: "jalalabad", sort: 1, title: "Gardens", download: "jalalabad-aerial" },
  { type: "highlight", slug: "jalalabad", sort: 2, title: "Kabul River", download: "kabul-river" },
  { type: "highlight", slug: "jalalabad", sort: 3, title: "Markets", src: "Jalal-Abad_city_Guide_bazaar.jpg" },
  { type: "highlight", slug: "mazar-e-sharif", sort: 1, title: "Blue Mosque", src: "Rawza-Sharif-MAzar.jpg" },
  { type: "highlight", slug: "mazar-e-sharif", sort: 2, title: "Bazaars", src: "Mazar-Sharif-Bazar.jpg" },
  { type: "highlight", slug: "mazar-e-sharif", sort: 3, title: "Balkh Ruins", src: "Balkh.jpg" },
];

const archiveFiles = new Set(readdirSync(ARCHIVE));

function outputName(item) {
  if (item.type === "province") return `${item.slug}.jpg`;
  return `${item.slug}-${item.sort}-${SLUG(item.title)}.jpg`;
}

let migrationLines = [];
const provenance = { plan: PLAN, downloads: {}, files: {} };
const attribution = [];

async function processItem(item, index) {
  const targetRel = item.type === "province"
    ? `${OUT_PROV}/${outputName(item)}`
    : `${OUT_HIL}/${outputName(item)}`;
  const pubUrl = "/" + targetRel.replace(/\\/g, "/").replace(/^public\//, "");
  const targetAbs = path.join(process.cwd(), targetRel);
  const maxW = item.type === "province" ? 1600 : 1200;

  if (item.download) {
    const dl = DOWNLOADS[item.download];
    if (!dl) throw new Error("unknown download key " + item.download);
    const credit = await downloadCommons(dl.file, targetAbs, maxW);
    provenance.downloads[dl.key] = { file: dl.file, target: pubUrl };
    if (credit?.credit) {
      attribution.push({ target: pubUrl, file: dl.file, ...credit.credit });
    } else {
      attribution.push({ target: pubUrl, file: dl.file, note: "credit lookup failed" });
    }
    provenance.files[item.download] = dl.file;
  } else {
    const src = item.src;
    if (!archiveFiles.has(src)) throw new Error("missing archive file: " + src);
    await mkdir(path.dirname(targetAbs), { recursive: true });
    // Copy to a temp then re-encode JPEG for format/size uniformity.
    const srcPath = path.join(ARCHIVE, src);
    const buf = await sharp(srcPath).rotate().resize({ width: maxW, withoutEnlargement: true }).jpeg({ quality: 84 }).toBuffer();
    await sharp(buf).toFile(targetAbs);
    provenance.files[src] = src;
  }

  const meta = await sharp(targetAbs).metadata();
  provenance.byTarget[pubUrl] = {
    width: meta.width,
    height: meta.height,
    bytes: (await (await import("node:fs/promises")).stat(targetAbs)).size,
  };

  if (item.type === "province") {
    migrationLines.push(
      `update public.destinations set image_url = '${pubUrl}' where slug = '${item.slug}';`
    );
  } else {
    migrationLines.push(
      `update public.destination_attractions set image_url = '${pubUrl}' where destination_id = (select id from public.destinations where slug = '${item.slug}' limit 1) and title_en = '${item.title.replace(/'/g, "''")}';`
    );
  }
  console.log(`${index + 1}/${PLAN.length} ${pubUrl}  <- ${item.download || item.src}`);
}

await mkdir(OUT_PROV, { recursive: true });
await mkdir(OUT_HIL, { recursive: true });
provenance.byTarget = {};

for (const [i, item] of PLAN.entries()) {
  await processItem(item, i);
}

// Remove any stale outputs not in the plan.
for (const dir of [OUT_PROV, OUT_HIL]) {
  const keep = new Set(PLAN.map((it) =>
    path.resolve(process.cwd(), dir, it.type === "province" ? `${it.slug}.jpg` : `${it.slug}-${it.sort}-${SLUG(it.title)}.jpg`)
  ));
  for (const f of readdirSync(dir)) {
    const p = path.resolve(dir, f);
    if (!keep.has(p)) await rm(p, { force: true });
  }
}

writeFileSync("scripts/cms-image-map.json", JSON.stringify(provenance, null, 2));

const attHead = `# CMS image credits

Images under public/media/cms/ sourced from Wikimedia Commons are free-licensed.
Local archive photos come from the Peace Hope website's own media library (scraped content import).

| Target | File | Author | License | Description |
|---|---|---|---|---|
`;
const attBody = attribution
  .map((a) => `| ${a.target} | [${a.file}](${a.pageUrl || "#"}) | ${a.artist || a.note || "n/a"} | ${a.license || ""} | ${a.desc || ""} |`)
  .join("\n");
writeFileSync("public/media/cms/ATTRIBUTION.md", attHead + attBody + "\n");

const migration = `-- File-relative CMS image URLs for provinces + destination highlights.
-- Images live in public/media/cms/ (deployed with the site). Run after deploying the code,
-- or apply with the Supabase CLI / dashboard SQL editor.

${migrationLines.join("\n")}
`;
writeFileSync("supabase/migrations/20260915090000_fill_province_and_highlight_images.sql", migration);

console.log("\nMigration statements:", migrationLines.length);
console.log("Attribution lines:", attribution.length);
console.log("done.");