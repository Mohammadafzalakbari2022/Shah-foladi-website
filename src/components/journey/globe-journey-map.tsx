"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/i18n/config";
import { localizedField } from "@/lib/content";
import { lookupProvince, provinceSlug } from "@/lib/journey/province-geo";
import { AFGHANISTAN_OUTLINE_PATH, MAP_GEO_BOUNDS, MAP_WIDTH } from "@/lib/journey/afghanistan-outline";

type Stop = {
  id: string;
  province_name: string;
  title_en: string;
  title_dari?: string | null;
  title_pashto?: string | null;
  description_en: string | null;
  description_dari?: string | null;
  description_pashto?: string | null;
  image_url: string | null;
  map_x: number;
  map_y: number;
  sort_order: number;
};

/* ── constants ─────────────────────────────────────────────── */

const EARTH_TEX = "//unpkg.com/three-globe/example/img/earth-blue-marble.jpg";
const BUMP_TEX = "//unpkg.com/three-globe/example/img/earth-topology.png";
const BG_TEX = "//unpkg.com/three-globe/example/img/night-sky.png";

const FLIGHT_CITIES = [
  { name: "New York", lat: 40.7128, lng: -74.006 },
  { name: "London", lat: 51.5074, lng: -0.1278 },
  { name: "Paris", lat: 48.8566, lng: 2.3522 },
  { name: "Berlin", lat: 52.52, lng: 13.405 },
  { name: "Istanbul", lat: 41.0082, lng: 28.9784 },
  { name: "Dubai", lat: 25.2048, lng: 55.2708 },
  { name: "Delhi", lat: 28.7041, lng: 77.1025 },
  { name: "Tokyo", lat: 35.6762, lng: 139.6503 },
  { name: "Beijing", lat: 39.9042, lng: 116.4074 },
  { name: "Nairobi", lat: -1.2921, lng: 36.8219 },
  { name: "São Paulo", lat: -23.5505, lng: -46.6333 },
  { name: "Sydney", lat: -33.8688, lng: 151.2093 },
];

const KABUL = { lat: 34.5553, lng: 69.2075 };

const GLOBE_FLIGHT_DURATION_MS = 3000;
const ZOOM_DURATION_MS = 1200;
const MAP_TRAVEL_DURATION_MS = 10000;

/* ── svg path → three.js shape helper ──────────────────────── */

function parseSvgPath(d: string): { x: number; y: number }[] {
  const pts: { x: number; y: number }[] = [];
  for (const token of d.split(/[MLZ\s]+/i)) {
    if (!token) continue;
    const pair = token.split(",");
    if (pair.length === 2) {
      const x = parseFloat(pair[0]);
      const y = parseFloat(pair[1]);
      if (!isNaN(x) && !isNaN(y)) pts.push({ x, y });
    }
  }
  return pts;
}

/* ── lat/lng → 3-D map coords (centred at origin) ──────────── */

function latLngTo3D(lat: number, lng: number, scale = 0.06) {
  const { lngMin, lngMax, latMin, latMax } = MAP_GEO_BOUNDS;
  const nx = ((lng - lngMin) / (lngMax - lngMin)) * MAP_WIDTH;
  const ny = ((latMax - lat) / (latMax - latMin)) * 100;
  return { x: (nx - MAP_WIDTH / 2) * scale, z: (ny - 50) * scale };
}

/* ── easing ─────────────────────────────────────────────────── */

function easeInOut(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/* ══════════════════════════════════════════════════════════════
   PHASE 1 — 3-D Globe with flight arcs + planes
   ══════════════════════════════════════════════════════════════ */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function GlobeFlights({ onPhaseComplete }: { onPhaseComplete: () => void }) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const globeRef = useRef<any>(null);
  const [GlobeComp, setGlobeComp] = useState<React.ComponentType<Record<string, unknown>> | null>(null);
  const [planeLats, setPlaneLats] = useState<number[]>(FLIGHT_CITIES.map((c) => c.lat));
  const [planeLngs, setPlaneLngs] = useState<number[]>(FLIGHT_CITIES.map((c) => c.lng));
  const [planeVis, setPlaneVis] = useState<boolean[]>(FLIGHT_CITIES.map(() => false));
  const [arcs, setArcs] = useState<Array<{
    startLat: number; startLng: number; endLat: number; endLng: number;
    color: string[]; dashLen: number; dashGap: number;
  }>>([]);
  const rafRef = useRef(0);
  const startRef = useRef(0);
  const onPhaseCompleteRef = useRef(onPhaseComplete);
  onPhaseCompleteRef.current = onPhaseComplete;

  const [isGlobeReady, setIsGlobeReady] = useState(false);

  // dynamic import
  useEffect(() => {
    import("react-globe.gl").then((m) => setGlobeComp(() => (m.default ?? m) as React.ComponentType<Record<string, unknown>>)).catch((err) => {
      console.error("[GlobeFlights] react-globe.gl import failed:", err);
    });
  }, []);

  const onGlobeReady = useCallback(() => {
    setIsGlobeReady(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const g = globeRef.current as any;
    if (g) {
      g.pointOfView({ lat: 15, lng: 30, altitude: 2.2 }, 0);
    }
  }, []);

  // start flights once globe is ready
  useEffect(() => {
    if (!isGlobeReady) return;
    startRef.current = performance.now();

    // stagger arc appearances
    FLIGHT_CITIES.forEach((_, i) => {
      setTimeout(() => {
        setArcs((prev) => [
          ...prev,
          {
            startLat: FLIGHT_CITIES[i].lat, startLng: FLIGHT_CITIES[i].lng,
            endLat: KABUL.lat, endLng: KABUL.lng,
            color: ["#2dd4bf", "#fbbf24"],
            dashLen: 0.4, dashGap: 0.15,
          },
        ]);
        setPlaneVis((prev) => { const n = [...prev]; n[i] = true; return n; });
      }, i * 100);
    });

    function tick() {
      const elapsed = performance.now() - startRef.current;
      const t = Math.min(elapsed / GLOBE_FLIGHT_DURATION_MS, 1);

      const newLats: number[] = [];
      const newLngs: number[] = [];
      FLIGHT_CITIES.forEach((city, i) => {
        const delay = i * 0.04;
        const ct = Math.max(0, Math.min(1, (t - delay) / (1 - delay)));
        const e = easeInOut(ct);
        newLats.push(city.lat + (KABUL.lat - city.lat) * e);
        newLngs.push(city.lng + (KABUL.lng - city.lng) * e);
      });
      setPlaneLats(newLats);
      setPlaneLngs(newLngs);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const g = globeRef.current as any;
      if (g) {
        const camLat = 15 + (KABUL.lat - 15) * easeInOut(Math.min(t * 1.2, 1));
        const camLng = 30 + (KABUL.lng - 30) * easeInOut(Math.min(t * 1.2, 1));
        const alt = 2.2 - 1.0 * easeInOut(Math.min(t * 1.5, 1));
        g.pointOfView({ lat: camLat, lng: camLng, altitude: alt }, 0);
      }

      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setTimeout(() => onPhaseCompleteRef.current(), 400);
      }
    }
    rafRef.current = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isGlobeReady]);

  if (!GlobeComp) return null;

  const planeData = FLIGHT_CITIES.map((c, i) => ({
    lat: planeLats[i], lng: planeLngs[i], visible: planeVis[i], idx: i,
  }));

  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <GlobeComp
      ref={globeRef}
      globeImageUrl={EARTH_TEX}
      bumpImageUrl={BUMP_TEX}
      backgroundImageUrl={BG_TEX}
      showAtmosphere={true}
      atmosphereColor="#2dd4bf"
      atmosphereAltitude={0.25}
      backgroundColor="rgba(0,0,0,0)"
      animateIn={true}
      waitForGlobeReady={true}
      onGlobeReady={onGlobeReady}
      enablePointerInteraction={false}
      arcsData={arcs}
      arcStartLat="startLat"
      arcStartLng="startLng"
      arcEndLat="endLat"
      arcEndLng="endLng"
      arcColor="color"
      arcDashLength="dashLen"
      arcDashGap="dashGap"
      arcDashAnimateTime={2500}
      arcAltitudeAutoScale={0.35}
      arcStroke={0.2}
      arcCurveResolution={64}
      arcsTransitionDuration={300}
      htmlElementsData={planeData.filter((p) => p.visible)}
      htmlLat="lat"
      htmlLng="lng"
      htmlElement={() => {
        const el = document.createElement("div");
        el.innerHTML = `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 00-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" fill="#fbbf24" stroke="#fff" stroke-width="0.5"/>
        </svg>`;
        el.style.cssText = "filter: drop-shadow(0 0 8px rgba(251,191,36,0.9)); pointer-events: none;";
        return el;
      }}
      pointsData={arcs.map((a) => ({ lat: a.endLat, lng: a.endLng }))}
      pointLat="lat"
      pointLng="lng"
      pointColor={() => "#2dd4bf"}
      pointAltitude={0.01}
      pointRadius={0.25}
      pointsTransitionDuration={0}
    />
  );
}

/* ══════════════════════════════════════════════════════════════
   PHASE 2 — 3-D Afghanistan Map + Van
   ══════════════════════════════════════════════════════════════ */

function AfghanistanMap3D({
  geoStops,
  activeIdx,
  onActiveChange,
  onDone,
}: {
  geoStops: Array<Stop & { lat: number; lng: number }>;
  activeIdx: number;
  onActiveChange: (i: number) => void;
  onDone: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sceneRef = useRef<any>(null);
  const rafRef = useRef(0);
  const startRef = useRef(0);
  const lastNotifiedRef = useRef(-1);
  const resizeCleanupRef = useRef<(() => void) | null>(null);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;
  const onActiveChangeRef = useRef(onActiveChange);
  onActiveChangeRef.current = onActiveChange;

  useEffect(() => {
    if (!containerRef.current || geoStops.length < 2) {
      console.log("[AfghanistanMap3D] skipped — container:", !!containerRef.current, "stops:", geoStops.length);
      return;
    }
    const container = containerRef.current;
    console.log("[AfghanistanMap3D] mounting — container:", container.clientWidth, "x", container.clientHeight);

    let disposed = false;

    import("three").then((THREE) => {
      if (disposed) return;

      const w = container.clientWidth || 400;
      const h = container.clientHeight || 300;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x0c1220);

      const camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 100);
      camera.position.set(0, 6, 5);
      camera.lookAt(0, 0, 0);

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      container.appendChild(renderer.domElement);

      // lights
      scene.add(new THREE.AmbientLight(0xffffff, 0.6));
      const dir = new THREE.DirectionalLight(0xffffff, 0.8);
      dir.position.set(5, 8, 3);
      scene.add(dir);

      // ── Afghanistan terrain ──
      const outlinePts = parseSvgPath(AFGHANISTAN_OUTLINE_PATH);
      const shape = new THREE.Shape();
      const sc = 0.06;
      shape.moveTo((outlinePts[0].x - MAP_WIDTH / 2) * sc, (outlinePts[0].y - 50) * sc);
      for (let i = 1; i < outlinePts.length; i++) {
        shape.lineTo((outlinePts[i].x - MAP_WIDTH / 2) * sc, (outlinePts[i].y - 50) * sc);
      }
      shape.closePath();

      const terrainGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.15, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 });
      const terrainMat = new THREE.MeshStandardMaterial({ color: 0x1a5c3a, roughness: 0.85, metalness: 0.05 });
      const terrain = new THREE.Mesh(terrainGeo, terrainMat);
      terrain.rotation.x = -Math.PI / 2;
      terrain.position.y = -0.08;
      scene.add(terrain);

      // border outline
      const borderPts = outlinePts.map((p) => new THREE.Vector3((p.x - MAP_WIDTH / 2) * sc, 0.08, (p.y - 50) * sc));
      borderPts.push(borderPts[0].clone());
      const borderGeo = new THREE.BufferGeometry().setFromPoints(borderPts);
      const borderLine = new THREE.Line(borderGeo, new THREE.LineBasicMaterial({ color: 0x5eead4, linewidth: 1 }));
      scene.add(borderLine);

      // ── route ──
      const routePoints = geoStops.map((s) => latLngTo3D(s.lat, s.lng, sc));
      if (routePoints.length >= 2) {
        const curve = new THREE.CatmullRomCurve3(
          routePoints.map((p) => new THREE.Vector3(p.x, 0.16, p.z)),
          false, "centripetal", 0.5,
        );
        const tubeGeo = new THREE.TubeGeometry(curve, 128, 0.03, 8, false);
        const tubeMat = new THREE.MeshStandardMaterial({ color: 0x2dd4bf, emissive: 0x2dd4bf, emissiveIntensity: 0.3, roughness: 0.4 });
        scene.add(new THREE.Mesh(tubeGeo, tubeMat));
      }

      // ── province markers ──
      const markers: ReturnType<typeof createMarker>[] = [];
      function createMarker(pos: { x: number; z: number }, color: number) {
        const geo = new THREE.ConeGeometry(0.08, 0.25, 12);
        const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.5, roughness: 0.3 });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(pos.x, 0.25, pos.z);
        scene.add(mesh);

        // glow ring
        const ringGeo = new THREE.RingGeometry(0.1, 0.16, 32);
        const ringMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.4, side: THREE.DoubleSide });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(pos.x, 0.09, pos.z);
        scene.add(ring);

        return { mesh, ring };
      }

      routePoints.forEach((p, i) => {
        markers.push(createMarker(p, i === 0 ? 0x22c55e : i === routePoints.length - 1 ? 0xef4444 : 0xfbbf24));
      });

      // ── van ──
      const vanGroup = new THREE.Group();
      const bodyGeo = new THREE.BoxGeometry(0.18, 0.1, 0.1);
      const bodyMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.3, metalness: 0.4 });
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.position.y = 0.12;
      vanGroup.add(body);

      const cabinGeo = new THREE.BoxGeometry(0.1, 0.07, 0.09);
      const cabinMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.2, metalness: 0.3 });
      const cabin = new THREE.Mesh(cabinGeo, cabinMat);
      cabin.position.set(-0.02, 0.2, 0);
      vanGroup.add(cabin);

      // wheels
      const wheelGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.02, 12);
      const wheelMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
      [[-0.05, 0, 0.06], [-0.05, 0, -0.06], [0.05, 0, 0.06], [0.05, 0, -0.06]].forEach(([x, y, z]) => {
        const w = new THREE.Mesh(wheelGeo, wheelMat);
        w.rotation.x = Math.PI / 2;
        w.position.set(x, y + 0.04, z);
        vanGroup.add(w);
      });

      // headlight
      const lightGeo = new THREE.SphereGeometry(0.015, 8, 8);
      const lightMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
      const hl = new THREE.Mesh(lightGeo, lightMat);
      hl.position.set(0.1, 0.12, 0);
      vanGroup.add(hl);

      vanGroup.position.set(routePoints[0].x, 0.16, routePoints[0].z);
      scene.add(vanGroup);

      sceneRef.current = { THREE, scene, camera, renderer, vanGroup, routePoints, markers };
      startRef.current = performance.now();
      console.log("[AfghanistanMap3D] scene created, starting animation");

      // ── animation loop ──
      function animate() {
        const ctx = sceneRef.current;
        if (!ctx) return;
        const elapsed = performance.now() - startRef.current;
        const t = Math.min(elapsed / MAP_TRAVEL_DURATION_MS, 1);

        // move van along route
        const totalSegments = ctx.routePoints.length - 1;
        const rawIdx = t * totalSegments;
        const segIdx = Math.min(Math.floor(rawIdx), totalSegments - 1);
        const segT = rawIdx - segIdx;

        const from = ctx.routePoints[segIdx];
        const to = ctx.routePoints[Math.min(segIdx + 1, ctx.routePoints.length - 1)];
        const vx = from.x + (to.x - from.x) * segT;
        const vz = from.z + (to.z - from.z) * segT;
        ctx.vanGroup.position.set(vx, 0.16, vz);

        // face direction
        const angle = Math.atan2(to.z - from.z, to.x - from.x);
        ctx.vanGroup.rotation.y = -angle + Math.PI / 2;

        // bounce
        ctx.vanGroup.position.y = 0.16 + Math.sin(performance.now() * 0.008) * 0.008;

        // camera follow
        ctx.camera.position.set(vx * 0.7, 5 + Math.sin(t * Math.PI) * 0.5, vz * 0.7 + 4.5);
        ctx.camera.lookAt(vx, 0, vz);

        // pulse active marker
        ctx.markers.forEach((m: { ring: { material: { opacity: number } }; mesh: { scale: { setScalar: (s: number) => void } } }, i: number) => {
          const isActive = i === segIdx;
          m.ring.material.opacity = isActive ? 0.8 : 0.3;
          m.mesh.scale.setScalar(isActive ? 1.3 + Math.sin(performance.now() * 0.005) * 0.15 : 1);
        });

        // notify active stop only when it changes
        if (segIdx !== lastNotifiedRef.current) {
          lastNotifiedRef.current = segIdx;
          onActiveChangeRef.current(segIdx);
        }

        ctx.renderer.render(ctx.scene, ctx.camera);
        rafRef.current = requestAnimationFrame(animate);
      }
      rafRef.current = requestAnimationFrame(animate);

      // resize handler — attach here so cleanup in useEffect return works
      function onResize() {
        const c = sceneRef.current;
        if (!c || !container.clientWidth) return;
        const w2 = container.clientWidth;
        const h2 = container.clientHeight;
        c.camera.aspect = w2 / h2;
        c.camera.updateProjectionMatrix();
        c.renderer.setSize(w2, h2);
      }
      window.addEventListener("resize", onResize);

      // store cleanup for useEffect return
      resizeCleanupRef.current = () => window.removeEventListener("resize", onResize);
    }).catch((err) => {
      console.error("[AfghanistanMap3D] Three.js import failed:", err);
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(rafRef.current);
      resizeCleanupRef.current?.();
      const ctx = sceneRef.current;
      if (ctx) {
        ctx.renderer.dispose();
        ctx.renderer.domElement.remove();
        sceneRef.current = null;
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geoStops.length]);

  // trigger done when animation completes
  useEffect(() => {
    if (activeIdx >= geoStops.length - 1) {
      const t = setTimeout(() => onDoneRef.current(), 1200);
      return () => clearTimeout(t);
    }
  }, [activeIdx, geoStops.length]);

  return <div ref={containerRef} className="h-full w-full" />;
}

/* ══════════════════════════════════════════════════════════════
   MAIN ORCHESTRATOR
   ══════════════════════════════════════════════════════════════ */

export function GlobeJourneyMap({ stops }: { stops: Stop[] }) {
  const t = useTranslations("journey");
  const locale = useLocale() as Locale;
  const sectionRef = useRef<HTMLDivElement>(null);
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const [phase, setPhase] = useState<"idle" | "globe" | "zoom" | "map" | "done">("idle");
  const [activeIdx, setActiveIdx] = useState(-1);
  const [showCelebration, setShowCelebration] = useState(false);

  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const sorted = useMemo(() => [...stops].sort((a, b) => a.sort_order - b.sort_order), [stops]);
  const stopsKey = sorted.map((s) => s.id).join(",");

  const geoStops = useMemo(() => {
    return sorted.map((stop) => {
      const geo = lookupProvince(stop.province_name);
      return { ...stop, lat: geo?.lat ?? KABUL.lat, lng: geo?.lng ?? KABUL.lng };
    });
  }, [sorted]);

  const active = activeIdx >= 0 ? sorted[activeIdx] : null;

  const stopTitle = (stop: Stop) => localizedField(stop, locale, "title");
  const stopDescription = (stop: Stop) => localizedField(stop, locale, "description") || null;

  const clearAllTimeouts = useCallback(() => {
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
  }, []);

  const handleGlobeComplete = useCallback(() => {
    console.log("[Journey] globe flights complete → zoom");
    setPhase("zoom");
    const t1 = setTimeout(() => {
      console.log("[Journey] zoom complete → map");
      setPhase("map");
    }, ZOOM_DURATION_MS);
    timeoutsRef.current.push(t1);
  }, []);

  const handleMapDone = useCallback(() => {
    setShowCelebration(true);
    setPhase("done");
  }, []);

  const handleMapActive = useCallback((i: number) => {
    setActiveIdx(i);
  }, []);

  // start on scroll — use low threshold so section barely visible triggers start
  useEffect(() => {
    if (!sectionRef.current || sorted.length < 2) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const cur = phaseRef.current;
        if (entry.isIntersecting && cur === "idle") {
          setPhase("globe");
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stopsKey, sorted.length]);

  // restart when scrolled far away (only when fully out of view)
  useEffect(() => {
    if (!sectionRef.current || sorted.length < 2) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const cur = phaseRef.current;
        if (!entry.isIntersecting && cur !== "idle" && cur !== "globe" && cur !== "zoom" && cur !== "map") {
          clearAllTimeouts();
          setPhase("idle");
          setActiveIdx(-1);
          setShowCelebration(false);
        }
      },
      { threshold: 0 },
    );
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stopsKey, sorted.length]);

  useEffect(() => {
    return () => clearAllTimeouts();
  }, [clearAllTimeouts]);

  if (sorted.length < 2) return null;

  return (
    <section ref={sectionRef} className="relative w-full">
      <div className="relative w-full overflow-hidden bg-slate-950" style={{ height: "min(85vh, 700px)" }}>

        {/* ── background image (fades in during map phase) ── */}
        <div className="absolute inset-0">
          {active && active.image_url && (phase === "map" || phase === "done") ? (
            <div key={active.id} className="absolute inset-0 journey-ken-burns overflow-hidden transition-opacity duration-1000">
              <Image src={active.image_url} alt="" fill className="object-cover" sizes="100vw" priority />
            </div>
          ) : null}
          <div className="absolute inset-0 bg-black/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />
        </div>

        {/* ── celebration confetti ── */}
        {showCelebration && (
          <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden" aria-hidden>
            {Array.from({ length: 24 }).map((_, i) => (
              <span
                key={i}
                className="journey-confetti absolute block h-2 w-2 rounded-sm"
                style={{
                  left: `${(i * 17) % 100}%`,
                  top: "-5%",
                  backgroundColor: ["#fbbf24", "#2dd4bf", "#f472b6", "#60a5fa", "#a78bfa", "#34d399"][i % 6],
                  animationDuration: `${1.8 + (i % 5) * 0.3}s`,
                  animationDelay: `${(i % 10) * 0.12}s`,
                }}
              />
            ))}
            <div className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-center">
              <p className="journey-celebrate-pulse rounded-full border border-amber-300/40 bg-amber-400/20 px-6 py-2 text-sm font-semibold tracking-wide text-amber-100 backdrop-blur-sm sm:text-base">
                {t("complete")}
              </p>
            </div>
          </div>
        )}

        {/* ── content overlay ── */}
        <div className="relative z-10 flex h-full w-full flex-col items-center justify-center px-3 py-3 sm:px-6 sm:py-4">
          {/* header */}
          <div className="mb-2 flex w-full max-w-[min(100%,42rem)] shrink-0 flex-col items-start lg:max-w-4xl">
            <p className="w-full text-center text-[10px] uppercase tracking-[0.35em] text-teal-300/90 sm:text-xs">{t("mapLabel")}</p>
            <h2 className="mt-1 w-full text-center text-base font-semibold text-white drop-shadow-lg sm:text-2xl lg:text-3xl">
              {t("title")}
            </h2>

            {active ? (
              <Link
                key={activeIdx}
                href={`/provinces/${provinceSlug(active.province_name)}`}
                className="journey-stop-reveal mt-3 flex max-w-[220px] items-center gap-2 rounded-xl border border-white/25 bg-black/50 p-2 backdrop-blur-md transition hover:border-teal-300/70 hover:bg-black/65 sm:max-w-[240px] sm:p-2.5"
              >
                {active.image_url && (
                  <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-teal-300/70 sm:h-11 sm:w-11">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={active.image_url} alt={active.province_name} className="h-full w-full object-cover" />
                  </div>
                )}
                <div className="min-w-0 text-start">
                  <p className="text-[8px] uppercase tracking-widest text-teal-300 sm:text-[9px]">{t("nowVisiting")}</p>
                  <p className="truncate text-xs font-semibold text-white sm:text-sm">{active.province_name}</p>
                  <p className="text-[8px] text-white/55 sm:text-[9px]">{t("tapDetails")}</p>
                </div>
              </Link>
            ) : (
              <p className="mt-3 max-w-[220px] text-start text-[10px] text-white/50 sm:text-xs">{t("scrollHint")}</p>
            )}
          </div>

          {/* ── 3D canvas area ── */}
          <div
            className="relative mx-auto w-full shrink-0 max-w-[min(100%,42rem)] lg:max-w-4xl"
            style={{ height: "min(60vh, 480px)", width: "100%" }}
          >
            {/* globe phase */}
            {(phase === "globe" || phase === "zoom") && (
              <div
                className="absolute inset-0 transition-opacity duration-1000"
                style={{ opacity: phase === "zoom" ? 0 : 1 }}
              >
                <GlobeFlights onPhaseComplete={handleGlobeComplete} />
              </div>
            )}

            {/* map phase */}
            {(phase === "map" || phase === "done") && (
              <div className="absolute inset-0 transition-opacity duration-1000" style={{ opacity: 1 }}>
                <AfghanistanMap3D
                  geoStops={geoStops}
                  activeIdx={activeIdx}
                  onActiveChange={handleMapActive}
                  onDone={handleMapDone}
                />
              </div>
            )}
          </div>

          {/* ── stop info ── */}
          <div className="mt-2 max-w-lg shrink-0 px-2 text-center sm:mt-3">
            {active && (phase === "map" || phase === "done") ? (
              <div key={activeIdx} className="journey-stop-reveal transition-opacity duration-500">
                <h3 className="text-base font-semibold text-white drop-shadow-md sm:text-xl">{stopTitle(active)}</h3>
                {stopDescription(active) && (
                  <p className="mt-1.5 text-xs leading-relaxed text-white/85 sm:mt-2 sm:text-sm">{stopDescription(active)}</p>
                )}
                <Link
                  href={`/provinces/${provinceSlug(active.province_name)}`}
                  className="mt-3 inline-flex rounded-full border border-white/30 bg-white/10 px-4 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition hover:bg-white/20 sm:text-sm"
                >
                  {t("explore", { province: active.province_name })}
                </Link>
              </div>
            ) : phase === "globe" ? (
              <p className="text-xs text-white/60 sm:text-sm">{t("scrollHint")}</p>
            ) : null}
          </div>

          <p className="mt-3 text-[10px] text-white/45 sm:text-xs">{t("meta", { count: sorted.length })}</p>
        </div>
      </div>
    </section>
  );
}
