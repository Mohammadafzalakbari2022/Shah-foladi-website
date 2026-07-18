import { slugify } from "@/lib/admin/notify";
import { MAP_GEO_BOUNDS, MAP_WIDTH } from "./afghanistan-outline";

export type ProvinceGeo = {
  name: string;
  slug: string;
  lat: number;
  lng: number;
  aliases?: string[];
};

/** Provincial capitals / major cities — accurate coordinates */
export const AFGHAN_PROVINCES: ProvinceGeo[] = [
  { name: "Kabul", slug: "kabul", lat: 34.5553, lng: 69.2075 },
  {
    name: "Bamiyan",
    slug: "bamiyan",
    lat: 34.8233,
    lng: 67.8233,
    aliases: ["Bamyan"],
  },
  { name: "Herat", slug: "herat", lat: 34.3529, lng: 62.204 },
  {
    name: "Mazar-i-Sharif",
    slug: "mazar-i-sharif",
    lat: 36.709,
    lng: 67.1109,
    aliases: ["Mazar-e-Sharif", "Mazari Sharif", "Balkh"],
  },
  { name: "Kandahar", slug: "kandahar", lat: 31.6289, lng: 65.7372 },
  { name: "Panjshir", slug: "panjshir", lat: 35.2676, lng: 69.5174 },
  { name: "Ghazni", slug: "ghazni", lat: 33.5458, lng: 68.4174 },
  { name: "Badakhshan", slug: "badakhshan", lat: 37.1167, lng: 70.5833 },
  { name: "Nangarhar", slug: "nangarhar", lat: 34.4344, lng: 70.4483 },
  { name: "Farah", slug: "farah", lat: 32.3745, lng: 62.1164 },
  { name: "Badghis", slug: "badghis", lat: 34.98, lng: 63.13 },
  { name: "Baghlan", slug: "baghlan", lat: 35.97, lng: 68.77 },
  { name: "Balkh", slug: "balkh", lat: 36.709, lng: 67.1109, aliases: ["Mazar-i-Sharif", "Mazar-e-Sharif"] },
  { name: "Daikundi", slug: "daikundi", lat: 33.97, lng: 66.14, aliases: ["Daykundi"] },
  { name: "Faryab", slug: "faryab", lat: 35.97, lng: 65.75 },
  { name: "Ghor", slug: "ghor", lat: 34.32, lng: 65.97 },
  { name: "Helmand", slug: "helmand", lat: 31.58, lng: 64.35 },
  { name: "Jowzjan", slug: "jowzjan", lat: 36.73, lng: 65.75, aliases: ["Jawzjan"] },
  { name: "Kapisa", slug: "kapisa", lat: 34.98, lng: 69.62 },
  { name: "Khost", slug: "khost", lat: 33.33, lng: 69.93 },
  { name: "Kunar", slug: "kunar", lat: 34.85, lng: 71.15 },
  { name: "Kunduz", slug: "kunduz", lat: 36.73, lng: 68.87 },
  { name: "Laghman", slug: "laghman", lat: 34.68, lng: 70.18 },
  { name: "Logar", slug: "logar", lat: 33.99, lng: 69.02 },
  { name: "Nimruz", slug: "nimruz", lat: 30.96, lng: 61.86 },
  { name: "Nuristan", slug: "nuristan", lat: 35.32, lng: 70.9 },
  { name: "Paktia", slug: "paktia", lat: 33.58, lng: 69.32 },
  { name: "Paktika", slug: "paktika", lat: 32.3, lng: 68.52 },
  { name: "Parwan", slug: "parwan", lat: 35.03, lng: 68.75 },
  { name: "Samangan", slug: "samangan", lat: 36.32, lng: 67.97 },
  {
    name: "Sar-e Pol",
    slug: "sar-e-pol",
    lat: 36.22,
    lng: 65.93,
    aliases: ["Sar-e-Pul", "Saripul"],
  },
  { name: "Takhar", slug: "takhar", lat: 36.73, lng: 69.53 },
  { name: "Uruzgan", slug: "uruzgan", lat: 32.93, lng: 66.63, aliases: ["Oruzgan"] },
  { name: "Wardak", slug: "wardak", lat: 34.27, lng: 68.42, aliases: ["Maidan Wardak"] },
  { name: "Zabul", slug: "zabul", lat: 32.1, lng: 67.18 },
];

const BY_SLUG = new Map(AFGHAN_PROVINCES.map((p) => [p.slug, p]));
const BY_NAME = new Map<string, ProvinceGeo>();

function normalizeKey(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]/g, "");
}

for (const province of AFGHAN_PROVINCES) {
  BY_NAME.set(normalizeKey(province.name), province);
  for (const alias of province.aliases ?? []) {
    BY_NAME.set(normalizeKey(alias), province);
  }
}

/** Equirectangular projection with correct Afghanistan aspect ratio */
export function latLngToMapCoords(lat: number, lng: number): { x: number; y: number } {
  const { lngMin, lngMax, latMin, latMax } = MAP_GEO_BOUNDS;
  const x = ((lng - lngMin) / (lngMax - lngMin)) * MAP_WIDTH;
  const y = ((latMax - lat) / (latMax - latMin)) * 100;
  return { x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100 };
}

export function lookupProvince(provinceName: string): ProvinceGeo | null {
  const slug = slugify(provinceName);
  if (BY_SLUG.has(slug)) return BY_SLUG.get(slug)!;

  const key = normalizeKey(provinceName);
  if (BY_NAME.has(key)) return BY_NAME.get(key)!;

  const partial = AFGHAN_PROVINCES.find(
    (p) => key.includes(normalizeKey(p.name)) || normalizeKey(p.name).includes(key),
  );
  return partial ?? null;
}

export function provinceSlug(provinceName: string): string {
  return lookupProvince(provinceName)?.slug ?? slugify(provinceName);
}

export function provinceMapPosition(provinceName: string): { x: number; y: number } {
  const p = lookupProvince(provinceName);
  if (!p) return { x: MAP_WIDTH / 2, y: 50 };
  return latLngToMapCoords(p.lat, p.lng);
}

export type ViewBounds = {
  minX: number;
  minY: number;
  width: number;
  height: number;
};

export function toViewBox(bounds: ViewBounds): string {
  return `${bounds.minX} ${bounds.minY} ${bounds.width} ${bounds.height}`;
}

export function pointToPercent(
  point: { x: number; y: number },
  bounds: ViewBounds,
): { left: string; top: string } {
  return {
    left: `${((point.x - bounds.minX) / bounds.width) * 100}%`,
    top: `${((point.y - bounds.minY) / bounds.height) * 100}%`,
  };
}
