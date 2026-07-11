/** Forward-looking tangent angle in degrees (0 = east, 90 = south in SVG coords). */
export function pathTangentAngle(
  path: SVGPathElement,
  progress: number,
  lookAheadRatio = 0.006,
): number {
  const len = path.getTotalLength();
  if (len <= 0) return 0;

  const t = Math.max(0, Math.min(1, progress));
  const pos = t * len;
  const lookAhead = Math.max(len * lookAheadRatio, 0.35);

  const a = path.getPointAtLength(pos);
  const b = path.getPointAtLength(Math.min(len, pos + lookAhead));
  const dx = b.x - a.x;
  const dy = b.y - a.y;

  if (Math.hypot(dx, dy) < 1e-6) return 0;
  return (Math.atan2(dy, dx) * 180) / Math.PI;
}

/** Keep rotation continuous — never spin 180° on sharp curves. */
export function shortestRotation(current: number, target: number): number {
  let delta = target - current;
  while (delta > 180) delta -= 360;
  while (delta < -180) delta += 360;
  return current + delta;
}

export function pointOnPath(path: SVGPathElement, progress: number): { x: number; y: number } {
  const len = path.getTotalLength();
  const t = Math.max(0, Math.min(1, progress));
  return path.getPointAtLength(t * len);
}
