/**
 * Generate favicon + PWA icons from brand logo.
 * Run: node scripts/generate-icons.mjs
 */
import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve("public");
const SOURCE = path.join(ROOT, "brand", "logo-source.png");

const SIZES = [
  { name: "favicon-16x16.png", size: 16 },
  { name: "favicon-32x32.png", size: 32 },
  { name: "apple-touch-icon.png", size: 180 },
  { name: "icons/icon-192.png", size: 192 },
  { name: "icons/icon-512.png", size: 512 },
  { name: "icons/icon-maskable-512.png", size: 512, maskable: true },
];

async function renderIcon(size, maskable = false) {
  const padding = maskable ? Math.round(size * 0.12) : 0;
  const inner = size - padding * 2;

  const logo = await sharp(SOURCE)
    .resize(inner, inner, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 1 } })
    .png()
    .toBuffer();

  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 1 },
    },
  })
    .composite([{ input: logo, gravity: "centre" }])
    .png()
    .toBuffer();
}

async function main() {
  await mkdir(path.join(ROOT, "icons"), { recursive: true });

  for (const { name, size, maskable } of SIZES) {
    const buf = await renderIcon(size, maskable);
    const out = path.join(ROOT, name);
    await writeFile(out, buf);
    console.log("wrote", out);
  }

  const fav32 = await renderIcon(32);
  const fav16 = await renderIcon(16);
  await writeFile(path.join(ROOT, "favicon.ico"), fav32);
  await writeFile(path.join(ROOT, "favicon-32x32.png"), fav32);
  await writeFile(path.join(ROOT, "favicon-16x16.png"), fav16);
  console.log("wrote favicon assets");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
