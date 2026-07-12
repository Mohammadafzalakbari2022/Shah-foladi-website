import { slugify } from "@/lib/admin/notify";
import { MAP_GEO_BOUNDS, MAP_WIDTH } from "./afghanistan-outline";

export type ProvinceGeo = {
  name: string;
  slug: string;
  lat: number;
  lng: number;
};

/** Provincial capitals / major cities — accurate coordinates */
export const AFGHAN_PROVINCES: ProvinceGeo[] = [
  { name: "Kabul", slug: "kabul", lat: 34.5553, lng: 69.2075 },
  { name: "Bamiyan", slug: "bamiyan", lat: 34.8233, lng: 67.8233 },
  { name: "Herat", slug: "herat", lat: 34.3529, lng: 62.204 },
  { name: "Mazar-i-Sharif", slug: "mazar-i-sharif", lat: 36.709, lng: 67.1109 },
  { name: "Kandahar", slug: "kandahar", lat: 31.6289, lng: 65.7372 },
  { name: "Panjshir", slug: "panjshir", lat: 35.2676, lng: 69.5174 },
  { name: "Ghazni", slug: "ghazni", lat: 33.5458, lng: 68.4174 },
  { name: "Badakhshan", slug: "badakhshan", lat: 37.1167, lng: 70.5833 },
  { name: "Nangarhar", slug: "nangarhar", lat: 34.4344, lng: 70.4483 },
  { name: "Farah", slug: "farah", lat: 32.3745, lng: 62.1164 },
];

const BY_SLUG = new Map(AFGHAN_PROVINCES.map((p) => [p.slug, p]));
const BY_NAME = new Map(AFGHAN_PROVINCES.map((p) => [normalizeKey(p.name), p]));

function normalizeKey(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]/g, "");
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

export function computeViewBounds(
  points: Array<{ x: number; y: number }>,
  padding = 12,
): ViewBounds {
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const minX = Math.min(...xs) - padding;
  const minY = Math.min(...ys) - padding;
  const maxX = Math.max(...xs) + padding;
  const maxY = Math.max(...ys) + padding;
  return { minX, minY, width: maxX - minX, height: maxY - minY };
}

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
