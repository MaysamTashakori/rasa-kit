// Rasa Kit · mathart.js — mathematical geometry drawn as SVG, deterministic and offline. MIT.
//
// Nine figures, each one a real construction, not a decoration:
//   goldenSpiral()      quarter arcs inside Fibonacci squares, the golden rectangle
//   phyllotaxis()       the sunflower: r = c√n, θ = n · 137.5077° (the golden angle)
//   spirograph()        a hypotrochoid, the curve of a circle rolling inside another
//   harmonograph()      two damped pendulums at right angles, a Lissajous figure
//   chladni()           nodal lines of a vibrating plate: cos(nπx)cos(mπy) − cos(mπx)cos(nπy)
//   epicycles()         a Fourier series summing rotating circles into a closed shape
//   sierpinski()        the triangle that contains three copies of itself
//   koch()              the snowflake, four segments per side at every level
//   ulam()              the prime spiral: integers on a square spiral, primes marked
//
// Every builder returns SVG markup in a 0..100 box and uses the .ma-* classes, so one
// figure works on night, paper or any palette.

const f = (n) => +Number(n).toFixed(3);
const TAU = Math.PI * 2;

const svg = (body, { w = 100, h = 100, label = "geometry", cls = "" } = {}) =>
  `<svg class="ma${cls ? " " + cls : ""}" viewBox="0 0 ${w} ${h}" style="display:block;width:100%;height:auto" role="img" aria-label="${label}">${body}</svg>`;

const path = (pts, close = false) =>
  pts.map(([x, y], i) => `${i ? "L" : "M"}${f(x)} ${f(y)}`).join(" ") + (close ? "Z" : "");

/* ─────────────────────────── 1 · the golden spiral ─────────────────────────── */
/** Fibonacci squares and the quarter arcs that turn them into a spiral */
export function goldenSpiral({ n = 9, size = 100 } = {}) {
  let a = 1, b = 1;
  const fib = [a, b];
  for (let i = 2; i < n; i++) { const c = a + b; fib.push(c); a = b; b = c; }
  const total = fib.reduce((s, v) => s + v, 0);
  const k = size / total;
  // walk the squares, turning right each time
  let x = 0, y = 0, dir = 0, W = fib[0] * k, H = fib[0] * k;
  const rects = [], arcs = [];
  let px = 0, py = 0;
  let side = fib[0] * k;
  for (let i = 0; i < fib.length; i++) {
    side = fib[i] * k;
    const r = i % 4;
    if (r === 0) { rects.push([px, py - side, side, side]); arcs.push([px, py, px + side, py, px + side, py - side, px, py - side]); py -= side; }
    if (r === 1) { rects.push([px, py, side, side]); arcs.push([px, py, px, py + side, px + side, py + side, px, py]); px += side; }
    if (r === 2) { rects.push([px - side, py, side, side]); arcs.push([px, py, px - side, py, px - side, py + side, px, py + side]); py += side; }
    if (r === 3) { rects.push([px - side, py - side, side, side]); arcs.push([px, py, px - side, py, px - side, py - side, px, py - side]); px -= side; }
  }
  const xs = rects.map((r) => r[0]), ys = rects.map((r) => r[1]);
  const minX = Math.min(...xs), minY = Math.min(...ys);
  const maxX = Math.max(...rects.map((r) => r[0] + r[2])), maxY = Math.max(...rects.map((r) => r[1] + r[3]));
  const offX = 50 - (minX + maxX) / 2, offY = 50 - (minY + maxY) / 2;
  const rectD = rects.map(([rx, ry, w, h]) => `M${f(rx + offX)} ${f(ry + offY)}h${f(w)}v${f(h)}h${f(-w)}Z`).join("");
  const spiralD = arcs.map(([x0, y0, cx, cy, x1, y1]) =>
    `M${f(x0 + offX)} ${f(y0 + offY)}A${f(Math.abs(x1 - x0) || Math.abs(y1 - y0))} ${f(Math.abs(y1 - y0) || Math.abs(x1 - x0))} 0 0 1 ${f(x1 + offX)} ${f(y1 + offY)}`).join("");
  return svg(`<path class="ma-grid" d="${rectD}"/><path class="ma-line" d="${spiralD}"/>`, { label: "spiral" });
}

/* ─────────────────────────── 2 · phyllotaxis ─────────────────────────── */
export function phyllotaxis({ n = 420, angle = 137.507764, size = 100 } = {}) {
  const c = 4.2, R = 46;
  const maxR = c * Math.sqrt(n);
  const k = R / maxR;
  const dots = [];
  for (let i = 0; i < n; i++) {
    const r = c * Math.sqrt(i) * k;
    const a = (i * angle * Math.PI) / 180;
    const x = 50 + Math.cos(a) * r, y = 50 + Math.sin(a) * r;
    const s = 0.55 + 1.25 * (1 - r / R);
    dots.push(`<circle class="ma-dot" cx="${f(x)}" cy="${f(y)}" r="${f(s)}" style="opacity:${f(0.35 + 0.55 * (1 - r / R))}"/>`);
  }
  return svg(dots.join(""), { w: 100, h: 100, label: "phyllotaxis" });
}

/* ─────────────────────────── 3 · spirograph ─────────────────────────── */
export function spirograph({ R = 5, r = 2, d = 3, turns = 14, size = 100 } = {}) {
  const pts = [], steps = 900;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * TAU * turns;
    const x = (R - r) * Math.cos(t) + d * Math.cos(((R - r) / r) * t);
    const y = (R - r) * Math.sin(t) - d * Math.sin(((R - r) / r) * t);
    pts.push([x, y]);
  }
  const m = Math.max(...pts.map((p) => Math.max(Math.abs(p[0]), Math.abs(p[1])))) || 1;
  const s = 46 / m;
  const P = pts.map(([x, y]) => [50 + x * s, 50 + y * s]);
  return svg(`<path class="ma-line" d="${path(P)}"/>`, { label: "spirograph" });
}

/* ─────────────────────────── 4 · harmonograph ─────────────────────────── */
export function harmonograph({ f1 = 2.01, f2 = 3, p1 = 0, p2 = Math.PI / 2, damp = 0.004, turns = 44, size = 100 } = {}) {
  const pts = [], steps = 1400;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * turns;
    const e = Math.exp(-damp * t);
    const x = Math.sin(f1 * t + p1) * e;
    const y = Math.sin(f2 * t + p2) * e;
    pts.push([50 + x * 46, 50 + y * 46]);
  }
  return svg(`<path class="ma-line" d="${path(pts)}"/>`, { label: "harmonograph" });
}

/* ─────────────────────────── 5 · chladni plate ─────────────────────────── */
export function chladni({ m = 3, n = 5, size = 100, res = 150 } = {}) {
  const hits = [];
  const step = 2 / res;
  for (let i = 0; i <= res; i++) {
    const x = -1 + i * step;
    for (let j = 0; j <= res; j++) {
      const y = -1 + j * step;
      const v = Math.cos(n * Math.PI * x) * Math.cos(m * Math.PI * y) - Math.cos(m * Math.PI * x) * Math.cos(n * Math.PI * y);
      if (Math.abs(v) < 0.045) hits.push([50 + x * 46, 50 + y * 46]);
    }
  }
  const dots = hits.map(([x, y]) => `<circle class="ma-dot" cx="${f(x)}" cy="${f(y)}" r=".42"/>`).join("");
  return svg(dots, { label: `chladni ${m}-${n}` });
}

/* ─────────────────────────── 6 · epicycles ─────────────────────────── */
/** a closed shape, then its Fourier terms summed back into the same shape */
export function epicycles({ shape = "star", terms = 24, circles = 4, size = 100 } = {}) {
  // sample the shape as a complex signal
  const N = 512, z = [];
  for (let i = 0; i < N; i++) {
    const t = (i / N) * TAU;
    let x, y;
    if (shape === "heart") { x = 16 * Math.sin(t) ** 3; y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)); }
    else if (shape === "star") { const r = 1 + 0.35 * Math.cos(5 * t); x = Math.cos(t) * r; y = Math.sin(t) * r; }
    else { x = Math.cos(t) * (1 + 0.3 * Math.cos(7 * t)); y = Math.sin(t) * (1 + 0.3 * Math.cos(7 * t)); }
    z.push([x, y]);
  }
  // discrete Fourier transform, kept to the strongest `terms`
  const coef = [];
  for (let k = -terms; k <= terms; k++) {
    let re = 0, im = 0;
    for (let i = 0; i < N; i++) {
      const a = (-TAU * k * i) / N;
      re += z[i][0] * Math.cos(a) - z[i][1] * Math.sin(a);
      im += z[i][0] * Math.sin(a) + z[i][1] * Math.cos(a);
    }
    coef.push({ k, re: re / N, im: im / N, amp: Math.hypot(re, im) / N });
  }
  coef.sort((a, b) => b.amp - a.amp);
  coef.length = Math.min(coef.length, terms * 2 + 1);
  // normalise into the 100 box
  const all = [];
  const T = 240;
  for (let s = 0; s <= T; s++) {
    const t = (s / T) * TAU;
    let x = 0, y = 0;
    for (const c of coef) {
      const a = c.k * t;
      x += c.re * Math.cos(a) - c.im * Math.sin(a);
      y += c.re * Math.sin(a) + c.im * Math.cos(a);
    }
    all.push([x, y]);
  }
  const m = Math.max(...all.map(([x, y]) => Math.max(Math.abs(x), Math.abs(y)))) || 1;
  const sc = 42 / m;
  const curve = all.map(([x, y]) => [50 + x * sc, 50 + y * sc]);
  // a few circles at t = 0, so the machine is visible
  let cx = 50, cy = 50, rings = "";
  for (let i = 0; i < Math.min(circles, coef.length); i++) {
    const c = coef[i], r = c.amp * sc * Math.max(1, 1);
    rings += `<circle class="ma-ring" cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}"/>`;
    cx += c.re * sc; cy += c.im * sc;
  }
  return svg(`${rings}<path class="ma-line" d="${path(curve)}"/>`, { label: "epicycles" });
}

/* ─────────────────────────── 7 · sierpinski ─────────────────────────── */
export function sierpinski({ depth = 5, size = 100 } = {}) {
  const tris = [];
  const rec = (ax, ay, bx, by, cx, cy, d) => {
    if (d === 0) { tris.push([ax, ay, bx, by, cx, cy]); return; }
    const ab = [(ax + bx) / 2, (ay + by) / 2], bc = [(bx + cx) / 2, (by + cy) / 2], ca = [(cx + ax) / 2, (cy + ay) / 2];
    rec(ax, ay, ab[0], ab[1], ca[0], ca[1], d - 1);
    rec(ab[0], ab[1], bx, by, bc[0], bc[1], d - 1);
    rec(ca[0], ca[1], bc[0], bc[1], cx, cy, d - 1);
  };
  rec(50, 6, 6, 94, 94, 94, depth);
  const d = tris.map(([ax, ay, bx, by, cx, cy]) => `M${f(ax)} ${f(ay)}L${f(bx)} ${f(by)}L${f(cx)} ${f(cy)}Z`).join("");
  return svg(`<path class="ma-fill" d="${d}"/>`, { label: "sierpinski" });
}

/* ─────────────────────────── 8 · koch snowflake ─────────────────────────── */
export function koch({ depth = 4, size = 100 } = {}) {
  let pts = Array.from({ length: 3 }, (_, i) => {
    const a = -Math.PI / 2 + (i * TAU) / 3;
    return [50 + Math.cos(a) * 44, 50 + Math.sin(a) * 44];
  });
  for (let d = 0; d < depth; d++) {
    const next = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      const dx = (b[0] - a[0]) / 3, dy = (b[1] - a[1]) / 3;
      const p1 = [a[0] + dx, a[1] + dy], p3 = [a[0] + 2 * dx, a[1] + 2 * dy];
      // the peak: rotate the middle third by -60°
      const ang = -Math.PI / 3;
      const mx = p3[0] - p1[0], my = p3[1] - p1[1];
      const p2 = [p1[0] + mx * Math.cos(ang) - my * Math.sin(ang), p1[1] + mx * Math.sin(ang) + my * Math.cos(ang)];
      next.push(a, p1, p2, p3);
    }
    pts = next;
  }
  return svg(`<path class="ma-line" d="${path(pts, true)}"/>`, { label: "koch" });
}

/* ─────────────────────────── 9 · the prime spiral ─────────────────────────── */
export function ulam({ n = 900, size = 100 } = {}) {
  const isPrime = (v) => {
    if (v < 2) return false;
    if (v % 2 === 0) return v === 2;
    for (let i = 3; i * i <= v; i += 2) if (v % i === 0) return false;
    return true;
  };
  const side = Math.ceil(Math.sqrt(n));
  const cells = [];
  let x = 0, y = 0, dx = 1, dy = 0, run = 1, count = 0, turned = 0;
  const at = new Map();
  for (let v = 1; v <= n; v++) {
    at.set(`${x},${y}`, v);
    if (count === run) {
      count = 0;
      const t = dx; dx = -dy; dy = t;
      if (++turned === 2) { turned = 0; run++; }
    }
    x += dx; y += dy; count++;
  }
  let minX = 0, maxX = 0, minY = 0, maxY = 0;
  for (const k of at.keys()) { const [a, b] = k.split(",").map(Number); minX = Math.min(minX, a); maxX = Math.max(maxX, a); minY = Math.min(minY, b); maxY = Math.max(maxY, b); }
  const span = Math.max(maxX - minX, maxY - minY) + 1;
  const s = 96 / span;
  for (const [k, v] of at) {
    if (!isPrime(v)) continue;
    const [a, b] = k.split(",").map(Number);
    cells.push(`<rect class="ma-dot" x="${f(2 + (a - minX) * s)}" y="${f(2 + (b - minY) * s)}" width="${f(s)}" height="${f(s)}"/>`);
  }
  return svg(cells.join(""), { label: "prime spiral" });
}

/* ─────────────────────────── a gallery helper ─────────────────────────── */
export const FIGURES = {
  golden: { fa: "مارپیچ طلایی", make: (o) => goldenSpiral(o) },
  phyllo: { fa: "گل‌آفتاب", make: (o) => phyllotaxis(o) },
  spiro: { fa: "اسپیروگراف", make: (o) => spirograph(o) },
  harmon: { fa: "هارمونوگراف", make: (o) => harmonograph(o) },
  chladni: { fa: "صفحهٔ چلادنی", make: (o) => chladni(o) },
  epic: { fa: "چرخ‌دندهٔ فوریه", make: (o) => epicycles(o) },
  sierp: { fa: "زیگپینسکی", make: (o) => sierpinski(o) },
  koch: { fa: "دانهٔ برف کخ", make: (o) => koch(o) },
  ulam: { fa: "مارپیچ اعداد اول", make: (o) => ulam(o) },
};
