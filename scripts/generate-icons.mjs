/**
 * Install favicon + PWA icons from the root Exact Logo Web Icons pack.
 * Run: npm run icons
 *
 * Never overwrite favicon.ico with PNG bytes — always copy the pack’s real ICO.
 */
import { mkdir, copyFile, access } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(".");
const PACK = path.join(ROOT, "Shah-Foladi-Exact-Logo-Web-Icons");
const PUBLIC = path.join(ROOT, "public");
const ICONS = path.join(PUBLIC, "icons");
const APP = path.join(ROOT, "src", "app");

const PACK_ICONS = [
  "favicon-16x16.png",
  "favicon-32x32.png",
  "apple-touch-icon.png",
  "pwa-192x192.png",
  "pwa-512x512.png",
  "maskable-192x192.png",
  "maskable-512x512.png",
  "icon-16x16.png",
  "icon-32x32.png",
  "icon-48x48.png",
  "icon-72x72.png",
  "icon-96x96.png",
  "icon-128x128.png",
  "icon-144x144.png",
  "icon-152x152.png",
  "icon-180x180.png",
  "icon-192x192.png",
  "icon-384x384.png",
  "icon-512x512.png",
];

async function mustExist(file) {
  try {
    await access(file);
  } catch {
    throw new Error(`Missing icon pack file: ${file}`);
  }
}

async function main() {
  await mustExist(path.join(PACK, "favicon.ico"));
  await mkdir(ICONS, { recursive: true });
  await mkdir(APP, { recursive: true });

  // Real multi-size ICO (required for Chrome / Edge / Safari tab icons)
  await copyFile(path.join(PACK, "favicon.ico"), path.join(PUBLIC, "favicon.ico"));
  await copyFile(path.join(PACK, "favicon.ico"), path.join(APP, "favicon.ico"));

  for (const file of PACK_ICONS) {
    const src = path.join(PACK, "icons", file);
    await mustExist(src);
    await copyFile(src, path.join(ICONS, file));
  }

  // Root aliases some browsers request directly
  await copyFile(path.join(PACK, "icons", "favicon-16x16.png"), path.join(PUBLIC, "favicon-16x16.png"));
  await copyFile(path.join(PACK, "icons", "favicon-32x32.png"), path.join(PUBLIC, "favicon-32x32.png"));

  // Convenience aliases used by older metadata / PWA code
  await copyFile(path.join(PACK, "icons", "icon-192x192.png"), path.join(ICONS, "icon-192x192.png"));
  await copyFile(path.join(PACK, "icons", "icon-512x512.png"), path.join(ICONS, "icon-512x512.png"));

  console.log("Installed Exact Logo Web Icons pack → public/ + src/app/favicon.ico");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
