// Generates public/contours.svg: faint topographic lines from a sum of gaussian "hills".
import { contours } from "d3-contour";
import { writeFileSync } from "node:fs";
const T = 120, P = 6, W = T + 2 * P, H = T + 2 * P, S = 10; // pad the grid so edge artefacts fall outside the tile // grid -> 1200px tile
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const hills = Array.from({ length: 9 }, () => ({ x: rnd() * T, y: rnd() * T, r: 12 + rnd() * 28, h: 0.5 + rnd() }));
const v = new Float64Array(W * H);
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
  let s = 0;
  for (const k of hills) for (const dx of [-T, 0, T]) for (const dy of [-T, 0, T]) {
    const d2 = (i - P - k.x - dx) ** 2 + (j - P - k.y - dy) ** 2; s += k.h * Math.exp(-d2 / (2 * k.r * k.r));
  }
  v[j * W + i] = s;
}
const max = Math.max(...v), min = Math.min(...v);
const thresholds = Array.from({ length: 16 }, (_, n) => min + ((n + 1) * (max - min)) / 17);
const paths = contours().size([W, H]).smooth(true).thresholds(thresholds)(Array.from(v));
const d = paths.map(p => p.coordinates.map(poly => poly.map(ring =>
  "M" + ring.map(([x, y]) => `${(x * S).toFixed(0)},${(y * S).toFixed(0)}`).join("L") + "Z").join("")).join("")).join("");
writeFileSync("public/contours.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" width="${T*S}" height="${T*S}" viewBox="${P*S} ${P*S} ${T*S} ${T*S}"><path d="${d}" fill="none" stroke="#000" stroke-width="1.1"/></svg>`);
console.log("contours.svg", d.length, "chars");
