/**
 * Generate favicon + PWA icons from the transparent brand logo.
 * Run: npm run icons
 */
import sharp from "sharp";
import { mkdir, writeFile, copyFile } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve("public");
const SOURCE = path.join(ROOT, "brand", "logo-transparent.png");
const ICONS = path.join(ROOT, "icons");

const SIZES = [
  { file: "favicon-16x16.png", size: 16, pad: 0.08 },
  { file: "favicon-32x32.png", size: 32, pad: 0.08 },
  { file: "apple-touch-icon.png", size: 180, pad: 0.1, solidBg: true },
  { file: "pwa-192x192.png", size: 192, pad: 0.1 },
  { file: "pwa-512x512.png", size: 512, pad: 0.1 },
  { file: "maskable-192x192.png", size: 192, pad: 0.18, solidBg: true },
  { file: "maskable-512x512.png", size: 512, pad: 0.18, solidBg: true },
  { file: "icon-192x192.png", size: 192, pad: 0.1 },
  { file: "icon-512x512.png", size: 512, pad: 0.1 },
];

async function renderIcon(size, padRatio, solidBg = false) {
  const padding = Math.round(size * padRatio);
  const inner = Math.max(size - padding * 2, 1);
  const bg = solidBg
    ? { r: 224, g: 215, b: 201, alpha: 1 } // brand accent cream — readable on home screens
    : { r: 0, g: 0, b: 0, alpha: 0 };

  const logo = await sharp(SOURCE)
    .resize(inner, inner, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();

  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: bg,
    },
  })
    .composite([{ input: logo, gravity: "centre" }])
    .png()
    .toBuffer();
}

async function main() {
  await mkdir(ICONS, { recursive: true });

  for (const { file, size, pad, solidBg } of SIZES) {
    const buf = await renderIcon(size, pad, solidBg);
    const out = path.join(ICONS, file);
    await writeFile(out, buf);
    console.log("wrote", out);
  }

  // Root favicon aliases used by Next metadata / browsers
  const fav16 = await renderIcon(16, 0.08);
  const fav32 = await renderIcon(32, 0.08);
  await writeFile(path.join(ROOT, "favicon-16x16.png"), fav16);
  await writeFile(path.join(ROOT, "favicon-32x32.png"), fav32);
  await writeFile(path.join(ICONS, "favicon-16x16.png"), fav16);
  await writeFile(path.join(ICONS, "favicon-32x32.png"), fav32);
  // Browsers accept PNG bytes named .ico for modern Chrome/Edge/Safari
  await writeFile(path.join(ROOT, "favicon.ico"), fav32);
  // Keep a direct brand mark reference for link tags
  await copyFile(SOURCE, path.join(ICONS, "brand-favicon.png"));
  console.log("wrote favicon.ico + brand-favicon.png from logo-transparent.png");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
