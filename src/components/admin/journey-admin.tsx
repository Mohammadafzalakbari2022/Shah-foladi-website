"use client";

import { useRouter } from "next/navigation";
import { saveJourneyRoute, saveJourneyStop, deleteJourneyStop } from "@/app/admin/actions/content";
import { SCROLL_VH_PER_LEG } from "@/lib/journey/build-path";
import { AFGHAN_PROVINCES } from "@/lib/journey/province-geo";

export function JourneyAdminClient({
  route,
  stops,
}: {
  route: { id: string; title_en: string; is_published: boolean; is_active: boolean } | null;
  stops: Array<{
    id: string;
    sort_order: number;
    province_name: string;
    title_en: string;
    image_url: string | null;
    map_x: number;
    map_y: number;
  }>;
}) {
  const router = useRouter();
  const scrollEstimate = Math.max(stops.length - 1, 1) * SCROLL_VH_PER_LEG;

  return (
    <div className="space-y-8">
      <form
        action={async (fd) => {
          await saveJourneyRoute(fd);
          router.refresh();
        }}
        className="grid gap-3 rounded-2xl border border-border bg-card p-6"
      >
        <h2 className="font-medium">Active journey route</h2>
        <input type="hidden" name="route_id" value={route?.id ?? ""} />
        <input name="title_en" defaultValue={route?.title_en ?? "Afghanistan Tour"} className="rounded-lg border border-border px-3 py-2" />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="is_published" defaultChecked={route?.is_published ?? false} /> Published on homepage
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="is_active" defaultChecked={route?.is_active ?? false} /> Active route
        </label>
        <p className="text-sm text-muted-foreground">
          {stops.length} provinces · ~{scrollEstimate}vh scroll ({SCROLL_VH_PER_LEG}vh per leg, sorted by order)
        </p>
        <button type="submit" className="w-fit rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground">
          Save route
        </button>
      </form>

      {route && (
        <form
          action={async (fd) => {
            fd.set("route_id", route.id);
            await saveJourneyStop(fd);
            router.refresh();
          }}
          className="grid gap-3 rounded-2xl border border-border bg-card p-6 sm:grid-cols-2"
        >
          <h2 className="font-medium sm:col-span-2">Add province stop</h2>
          <input name="province_name" placeholder="Province (e.g. Kabul)" required list="afghan-provinces" className="rounded-lg border border-border px-3 py-2" />
          <datalist id="afghan-provinces">
            {AFGHAN_PROVINCES.map((p) => (
              <option key={p.slug} value={p.name} />
            ))}
          </datalist>
          <input name="title_en" placeholder="Display title EN" required className="rounded-lg border border-border px-3 py-2" />
          <input name="image_url" placeholder="Province image URL (shown when car arrives)" className="rounded-lg border border-border px-3 py-2 sm:col-span-2" />
          <input name="sort_order" type="number" placeholder="Order" defaultValue={stops.length + 1} className="rounded-lg border border-border px-3 py-2" />
          <input name="map_x" type="number" placeholder="Mobile offset (left/right %)" defaultValue={50} min={28} max={72} className="rounded-lg border border-border px-3 py-2" />
          <input name="map_y" type="number" placeholder="Desktop offset (up/down %)" defaultValue={50} min={28} max={72} className="rounded-lg border border-border px-3 py-2" />
          <p className="text-xs text-muted-foreground sm:col-span-2">
            Route follows real province geography (~70% accurate). Set <strong>sort order</strong> for A→B→C travel sequence.
            Use known province names for correct map placement.
          </p>
          <button type="submit" className="rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground sm:col-span-2 sm:w-fit">
            Add stop
          </button>
        </form>
      )}

      <div className="space-y-3">
        {stops.map((s) => (
          <div key={s.id} className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium">{s.sort_order}. {s.province_name} — {s.title_en}</p>
              <p className="text-xs text-muted-foreground">Offset mobile {s.map_x}% · desktop {s.map_y}%</p>
            </div>
            <button
              type="button"
              className="text-sm text-red-600"
              onClick={async () => {
                if (confirm("Delete stop?")) {
                  await deleteJourneyStop(s.id);
                  router.refresh();
                }
              }}
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
