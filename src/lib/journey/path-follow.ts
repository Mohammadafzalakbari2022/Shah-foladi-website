/** Angle in degrees from a movement vector (0 = east, 90 = south in SVG). */
export function rotationFromDelta(dx: number, dy: number): number {
  return (Math.atan2(dy, dx) * 180) / Math.PI;
}

/** Forward-looking tangent; near path end uses approach heading to avoid flip. */
export function pathTangentAngle(
  path: SVGPathElement,
  progress: number,
  lookAheadRatio = 0.008,
): number {
  const len = path.getTotalLength();
  if (len <= 0) return 0;

  const t = Math.max(0, Math.min(1, progress));
  const pos = t * len;
  const lookAhead = Math.max(len * lookAheadRatio, 0.5);

  const nearEnd = len - pos < lookAhead * 0.6;
  if (nearEnd && pos > 0.01) {
    const behind = Math.max(0, pos - lookAhead);
    const a = path.getPointAtLength(behind);
    const b = path.getPointAtLength(pos);
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    if (Math.hypot(dx, dy) >= 1e-6) return rotationFromDelta(dx, dy);
  }

  const a = path.getPointAtLength(pos);
  const b = path.getPointAtLength(Math.min(len, pos + lookAhead));
  const dx = b.x - a.x;
  const dy = b.y - a.y;

  if (Math.hypot(dx, dy) < 1e-6) return 0;
  return rotationFromDelta(dx, dy);
}

/** Keep rotation continuous — never spin 180° on sharp curves. */
export function shortestRotation(current: number, target: number): number {
  let delta = target - current;
  while (delta > 180) delta -= 360;
  while (delta < -180) delta += 360;
  return current + delta;
}

/** Rotation from actual movement between two path samples (most stable for scroll). */
export function rotationFromMovement(
  current: number,
  dx: number,
  dy: number,
  minDistance = 0.0005,
): number {
  if (Math.hypot(dx, dy) < minDistance) return current;
  return shortestRotation(current, rotationFromDelta(dx, dy));
}

export function pointOnPath(path: SVGPathElement, progress: number): { x: number; y: number } {
  const len = path.getTotalLength();
  const t = Math.max(0, Math.min(1, progress));
  return path.getPointAtLength(t * len);
}
