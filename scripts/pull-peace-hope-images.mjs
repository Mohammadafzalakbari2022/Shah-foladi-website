import fs from "node:fs/promises";
import path from "node:path";
import { createWriteStream } from "node:fs";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";

const ROOT = process.cwd();
const MEDIA_ROOT = path.join(ROOT, "peace-hope-media");
const PUBLIC_MEDIA = path.join(ROOT, "public", "media", "peace-hope");

const PAGES = [
  "https://peacehope-af.com/",
  "https://peacehope-af.com/afghanistan-destinations/",
  "https://peacehope-af.com/afghanistan-tours-packages/",
  "https://peacehope-af.com/kabul-bamyan-5-day-tour/",
  "https://peacehope-af.com/central-northern-afghanistan-7-day-tour/",
  "https://peacehope-af.com/central-afghanistan-9-day-tour/",
  "https://peacehope-af.com/10-day-central-western-afghanistan-expedition/",
  "https://peacehope-af.com/wakhan-pamir-afghanistan-tour/",
  "https://peacehope-af.com/15-day-afghanistan-journey/",
  "https://peacehope-af.com/afghanistan-tour-gallery/",
  "https://peacehope-af.com/galleries/",
  "https://peacehope-af.com/afghanistan-expedition-june-2026/",
  "https://peacehope-af.com/afghanistan-tour-july-2026-discount/",
  "https://peacehope-af.com/afghanistan-tour-august-2026/",
  "https://peacehope-af.com/uzbekistan-afghanistan-tour-september-2026/",
  "https://peacehope-af.com/afghanistan-tour-october-2026-14-days/",
];

/** Map local friendly filenames → Peace Hope source URL (best hero/feature image). */
const MAPPED = {
  // Destinations (province cover)
  "destinations/kabul.jpg":
    "https://peacehope-af.com/wp-content/uploads/2026/04/Babur-Garden-1.webp",
  "destinations/bamyan.jpg":
    "https://peacehope-af.com/wp-content/uploads/2026/04/Blue-Lakes.jpg",
  "destinations/bamiyan.jpg":
    "https://peacehope-af.com/wp-content/uploads/2026/04/Buddah-Vally-1.avif",
  "destinations/herat.jpg":
    "https://peacehope-af.com/wp-content/uploads/2026/04/Herat-Great-Mosque.jpg",
  "destinations/kandahar.jpg":
    "https://peacehope-af.com/wp-content/uploads/2026/04/Things-to-Do-in-Kandahar-1024x683-1.jpg",
  "destinations/panjshir.jpg":
    "https://peacehope-af.com/wp-content/uploads/2026/04/Panjshir.jpg",
  "destinations/mazar-e-sharif.jpg":
    "https://peacehope-af.com/wp-content/uploads/2026/04/Rawza-Sharif-MAzar-1.jpg",
  "destinations/wakhan.jpg":
    "https://peacehope-af.com/wp-content/uploads/2026/04/Wakhan-Corridor.jpg",
  "destinations/ghazni.jpg":
    "https://peacehope-af.com/wp-content/uploads/2026/04/Ghazni-Minerat.jpg",
  "destinations/ghor.jpg":
    "https://peacehope-af.com/wp-content/uploads/2026/04/Ghor.jpg",
  "destinations/badakhshan.jpg":
    "https://peacehope-af.com/wp-content/uploads/2026/04/Badakhshan.jpg",
  "destinations/nuristan.jpg":
    "https://peacehope-af.com/wp-content/uploads/2026/04/Nuristan.jpg",
  "destinations/jalalabad.jpg":
    "https://peacehope-af.com/wp-content/uploads/2026/04/Jalalabad.jpg",
  "destinations/helmand.jpg":
    "https://peacehope-af.com/wp-content/uploads/2026/04/Helmand.jpg",
  // Packages
  "packages/kabul-bamyan-5-day.jpg":
    "https://peacehope-af.com/wp-content/uploads/2026/04/Blue-Lakes.jpg",
  "packages/central-northern-7-day.jpg":
    "https://peacehope-af.com/wp-content/uploads/2026/04/Rawza-Sharif-MAzar-1.jpg",
  "packages/central-afghanistan-9-day.jpg":
    "https://peacehope-af.com/wp-content/uploads/2026/04/Ghor.jpg",
  "packages/central-western-10-day.jpg":
    "https://peacehope-af.com/wp-content/uploads/2026/04/Herat-CItadel.jpg",
  "packages/wakhan-pamir-14-day.jpg":
    "https://peacehope-af.com/wp-content/uploads/2026/04/Wakhan-Wild-Naturee.jpg",
  "packages/complete-afghanistan-15-day.jpg":
    "https://peacehope-af.com/wp-content/uploads/2026/04/Buddah-Vally-1.avif",
  // Hero slides
  "hero/bamyan-highlands.jpg":
    "https://peacehope-af.com/wp-content/uploads/2026/04/Blue-Lakes.jpg",
  "hero/hospitality.jpg":
    "https://peacehope-af.com/wp-content/uploads/2026/04/Babur-Garden-1.webp",
  "hero/wonders.jpg":
    "https://peacehope-af.com/wp-content/uploads/2026/04/Wakhan-Corridor.jpg",
  // Upcoming tours (reuse strong destination shots)
  "upcoming/june-2026-10-day.jpg":
    "https://peacehope-af.com/wp-content/uploads/2026/04/Blue-Lakes.jpg",
  "upcoming/july-2026-7-day.jpg":
    "https://peacehope-af.com/wp-content/uploads/2026/04/Rawza-Sharif-MAzar-1.jpg",
  "upcoming/august-2026-10-day.jpg":
    "https://peacehope-af.com/wp-content/uploads/2026/04/Herat-Great-Mosque.jpg",
  "upcoming/september-2026-cross-border.jpg":
    "https://peacehope-af.com/wp-content/uploads/2026/04/Panjshir.jpg",
  "upcoming/october-2026-14-day.jpg":
    "https://peacehope-af.com/wp-content/uploads/2026/04/Wakhan-Corridor.jpg",
};

function sanitizeName(url) {
  const base = path.basename(new URL(url).pathname);
  return base.replace(/[^a-zA-Z0-9._-]/g, "-");
}

function stripSizeSuffix(url) {
  return url.replace(/-\d+x\d+(?=\.[a-z0-9]+$)/i, "");
}

async function fetchHtml(url) {
  const res = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; ShahFoladiBot/1.0)" },
  });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.text();
}

function extractUrls(html) {
  const re = /https?:\/\/peacehope-af\.com\/wp-content\/uploads\/[^"'\\\s)]+/gi;
  const found = html.match(re) || [];
  return found.map((u) => stripSizeSuffix(u.replace(/&amp;/g, "&").split("?")[0]));
}

async function download(url, dest) {
  await fs.mkdir(path.dirname(dest), { recursive: true });
  try {
    await fs.access(dest);
    return { url, dest, skipped: true };
  } catch {
    // continue
  }
  const res = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; ShahFoladiBot/1.0)" },
  });
  if (!res.ok || !res.body) throw new Error(`download ${res.status} ${url}`);
  await pipeline(Readable.fromWeb(res.body), createWriteStream(dest));
  return { url, dest, skipped: false };
}

async function main() {
  await fs.mkdir(MEDIA_ROOT, { recursive: true });
  await fs.mkdir(PUBLIC_MEDIA, { recursive: true });

  const all = new Set();
  for (const page of PAGES) {
    try {
      const html = await fetchHtml(page);
      const urls = extractUrls(html);
      urls.forEach((u) => all.add(u));
      console.log(`OK ${page} (${urls.length} urls)`);
    } catch (err) {
      console.warn(`SKIP ${page}: ${err.message}`);
    }
  }

  // Ensure mapped URLs are included
  Object.values(MAPPED).forEach((u) => all.add(u));

  const list = [...all].filter((u) => /\.(jpe?g|png|webp|avif)$/i.test(u));
  await fs.writeFile(path.join(MEDIA_ROOT, "source-urls.json"), JSON.stringify(list, null, 2));
  console.log(`Found ${list.length} unique images`);

  const archiveDir = path.join(MEDIA_ROOT, "archive");
  let ok = 0;
  let fail = 0;
  for (const url of list) {
    const dest = path.join(archiveDir, sanitizeName(url));
    try {
      const r = await download(url, dest);
      ok += 1;
      if (!r.skipped) console.log(`saved ${path.basename(dest)}`);
    } catch (err) {
      fail += 1;
      console.warn(`FAIL ${url}: ${err.message}`);
    }
  }

  // Copy curated mapped set into public + peace-hope-media curated folders
  const mappingLog = {};
  for (const [rel, url] of Object.entries(MAPPED)) {
    const archiveFile = path.join(archiveDir, sanitizeName(url));
    const rootDest = path.join(MEDIA_ROOT, rel.replace(/\.(jpg|webp|avif)$/i, path.extname(url)));
    // Keep requested relative path extension aligned with actual file
    const actualRel = rel.replace(/\.(jpg|webp|avif)$/i, path.extname(url).toLowerCase());
    const publicDest = path.join(PUBLIC_MEDIA, actualRel);
    const curatedDest = path.join(MEDIA_ROOT, actualRel);
    try {
      await fs.mkdir(path.dirname(publicDest), { recursive: true });
      await fs.mkdir(path.dirname(curatedDest), { recursive: true });
      // Ensure archive has file
      try {
        await fs.access(archiveFile);
      } catch {
        await download(url, archiveFile);
      }
      await fs.copyFile(archiveFile, publicDest);
      await fs.copyFile(archiveFile, curatedDest);
      mappingLog[actualRel] = `/media/peace-hope/${actualRel.replace(/\\/g, "/")}`;
      console.log(`mapped ${actualRel}`);
    } catch (err) {
      console.warn(`MAP FAIL ${rel}: ${err.message}`);
    }
  }

  await fs.writeFile(
    path.join(MEDIA_ROOT, "mapping.json"),
    JSON.stringify({ downloaded: ok, failed: fail, publicPaths: mappingLog }, null, 2),
  );
  console.log(`Done. ok=${ok} fail=${fail}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
