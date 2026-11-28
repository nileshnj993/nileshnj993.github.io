// Build-time GPX helpers: read a track, measure it, and turn it into SVG paths
// for a route map and an elevation profile. No map tiles, no third-party scripts.
import { readFileSync } from "node:fs";
import { join } from "node:path";

export interface TrackPoint { lat: number; lon: number; ele: number; dist: number } // dist in metres from start

const R = 6371000;
const toRad = (d: number) => (d * Math.PI) / 180;
function haversine(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const dLat = toRad(b.lat - a.lat), dLon = toRad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function readTrack(file: string): TrackPoint[] {
  // resolved from the project root so it works both in dev and in the bundled build
  const xml = readFileSync(join(process.cwd(), "src/data/gpx", file), "utf8");
  const re = /<trkpt[^>]*lat="([-\d.]+)"[^>]*lon="([-\d.]+)"[^>]*>\s*(?:<ele>([-\d.]+)<\/ele>)?/g;
  const pts: TrackPoint[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(xml))) {
    const p = { lat: +m[1], lon: +m[2], ele: m[3] ? +m[3] : 0, dist: 0 };
    const prev = pts[pts.length - 1];
    if (prev && prev.lat === p.lat && prev.lon === p.lon) continue; // drop duplicate fixes
    p.dist = prev ? prev.dist + haversine(prev, p) : 0;
    pts.push(p);
  }
  return pts;
}

/** Route drawn in a W×H box, north up, equal scale on both axes. */
export function routeSvg(pts: TrackPoint[], W = 600, H = 420, pad = 28) {
  const lat0 = pts.reduce((s, p) => s + p.lat, 0) / pts.length;
  const kx = Math.cos(toRad(lat0));
  const xs = pts.map((p) => p.lon * kx), ys = pts.map((p) => -p.lat);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const spanX = maxX - minX || 1e-9, spanY = maxY - minY || 1e-9;
  const s = Math.min((W - 2 * pad) / spanX, (H - 2 * pad) / spanY);
  const ox = (W - spanX * s) / 2, oy = (H - spanY * s) / 2;
  const P = pts.map((_, i) => [ox + (xs[i] - minX) * s, oy + (ys[i] - minY) * s] as const);
  const d = "M" + P.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join("L");
  // scale bar: metres per SVG unit, rounded to a tidy length
  const metresPerUnit = (toRad(1) * R) / s; // one unit of (deg-lon*kx) ≈ toRad(1)*R metres
  const target = metresPerUnit * (W * 0.22);
  const nice = [100, 200, 250, 500, 1000, 2000, 2500, 5000].reduce((a, b) => (Math.abs(b - target) < Math.abs(a - target) ? b : a));
  const scale = { px: nice / metresPerUnit, label: nice >= 1000 ? `${nice / 1000} km` : `${nice} m` };
  const loop = haversine(pts[0], pts[pts.length - 1]) < 150;
  return { d, start: P[0], end: P[P.length - 1], scale, loop, W, H };
}

/** Elevation profile: area + line paths in a W×H box, with min/max labels. */
export function profileSvg(pts: TrackPoint[], W = 600, H = 140, padX = 34, padY = 14) {
  // light smoothing so GPS noise doesn't read as hills
  const ele = pts.map((_, i) => {
    const w = pts.slice(Math.max(0, i - 2), i + 3);
    return w.reduce((s, p) => s + p.ele, 0) / w.length;
  });
  const total = pts[pts.length - 1].dist;
  let lo = Math.min(...ele), hi = Math.max(...ele);
  if (hi - lo < 20) { const mid = (hi + lo) / 2; lo = mid - 10; hi = mid + 10; } // keep flat walks looking flat
  const x = (dd: number) => padX + (dd / total) * (W - 2 * padX);
  const y = (e: number) => padY + (1 - (e - lo) / (hi - lo)) * (H - 2 * padY);
  const line = "M" + pts.map((p, i) => `${x(p.dist).toFixed(1)},${y(ele[i]).toFixed(1)}`).join("L");
  const area = `${line}L${x(total).toFixed(1)},${H - padY}L${padX},${H - padY}Z`;
  return { line, area, W, H, lo: Math.round(Math.min(...ele)), hi: Math.round(Math.max(...ele)), totalKm: total / 1000, padX, padY };
}
