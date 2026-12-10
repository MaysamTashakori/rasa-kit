// Rasa Kit · knot.js — interlaced knot marks (گره) from one circle and n-fold symmetry, original geometry. MIT.
//
//   knotSVG(opts)   → a full <svg> string (colours from CSS: --k-ink, --k-core, --k-ring, falling back to --motif-1/--accent)
//   knotPaths(opts) → the geometry: strands, crossings (who is over), centre radius, viewBox; for construction sheets
//   <rasa-knot preset="rasa" n="4" loops="3" width="10" ring centre="star" tips="pointed" draw spin label="…">
//
// How it is built: L lobes (n, or 2n with `twin`) sit on one circle. One strand winds `loops` times around the centre
// and visits every lobe, so neighbouring lobes cross. Every crossing is found numerically and the over/under order is
// solved so each strand alternates over, under, over… A gap is cut into the under strand, parallel to the strand that
// passes over it, so the knot reads as woven on any background (no background colour needed).

const TAU = Math.PI * 2;
const f2 = (n) => +n.toFixed(2);
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const XY = (r, a) => [r * Math.sin(a), -r * Math.cos(a)]; // a = 0 points up, clockwise
let uid = 0;

/** Original presets. Units: the outer lobe tips sit on a circle of radius 100. */
export const PRESETS = {
  // the kit's own mark: four long and four short almond lobes, woven three times round, held by one ring
  rasa: { n: 4, twin: true, loops: 3, form: "petal", tips: "pointed", short: 0.72, inner: 0.38, width: 10, ring: 0.88, centre: "star" },
  // eight-point khatam star from one straight strand, rounded joints
  lattice: { n: 8, twin: false, loops: 3, form: "star", tips: "round", inner: 0.3, width: 9, ring: false, centre: "star" },
  // eight rounded petals woven three times round: a flower for soft brands
  bloom: { n: 8, twin: false, loops: 3, form: "petal", tips: "round", inner: 0.34, width: 9, ring: false, centre: "star" },
  // the rasa weave inside a double ring with a sun at its heart: for stamps and seals
  seal: { n: 4, twin: true, loops: 3, form: "petal", tips: "pointed", short: 0.72, inner: 0.38, width: 9, ring: 0.88, ring2: true, centre: "shamseh" },
  // twelve almond lobes, six long and six short, woven five times round
  sun: { n: 6, twin: true, loops: 5, form: "petal", tips: "pointed", short: 0.78, inner: 0.36, width: 8, ring: false, centre: "star" },
  // a four-point compass star from one straight strand: the quietest, reads at favicon size
  compass: { n: 4, twin: true, loops: 3, form: "star", tips: "round", short: 0.72, inner: 0.3, width: 11, ring: false, centre: "star" },
};
const DEF = { preset: "rasa", style: "solid", line: 2.2, gap: 3.2, draw: false, label: "", small: false, colors: null };

/** merge preset + overrides; attribute strings are accepted */
export function knotOptions(opts = {}) {
  const base = PRESETS[opts.preset || DEF.preset] || PRESETS.rasa;
  const o = { ...DEF, ...base };
  for (const k in opts) if (opts[k] !== undefined && opts[k] !== null && opts[k] !== "") o[k] = opts[k];
  o.n = Math.max(3, Math.min(12, +o.n | 0));
  o.loops = Math.max(1, +o.loops | 0);
  o.width = Math.max(2, Math.min(24, +o.width));
  o.inner = Math.max(0.08, Math.min(0.6, +o.inner));
  o.short = Math.max(0.5, Math.min(1, +o.short || 1));
  if (o.ring === true || o.ring === "" || o.ring === "true" || o.ring === "on") o.ring = base.ring || 0.64;
  if (o.ring === "false" || o.ring === "off" || o.ring === "0") o.ring = false;
  if (o.ring) o.ring = Math.max(0.3, Math.min(0.95, +o.ring));
  o.twin = o.twin === true || o.twin === "" || o.twin === "true";
  o.ring2 = o.ring2 === true || o.ring2 === "" || o.ring2 === "true";
  { // a star strand needs at least three points; {4/2} or {6/3} would collapse into lines through the centre
    const L = o.twin ? o.n * 2 : o.n;
    o.loops = Math.min(o.loops, L - 1);
    while (o.form === "star" && o.loops > 1 && L / gcd(L, o.loops) < 3) o.loops--;
  }
  if (o.small) o.width *= 1.45; // small-size cut: bolder strands so the weave survives 32 px
  return o;
}

// ---------- strands ----------
/** densify a polyline so every segment is ≤ step (gaps are cut by arc length) */
function dense(pts, closed, step = 1.1) {
  const out = [];
  const n = pts.length, last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const a = pts[i], b = pts[(i + 1) % n], k = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let j = 0; j < k; j++) out.push([a[0] + ((b[0] - a[0]) * j) / k, a[1] + ((b[1] - a[1]) * j) / k]);
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}
/** closed polygon with its corners filleted (quadratic), radius rad */
function fillet(V, rad) {
  const out = [], n = V.length;
  for (let i = 0; i < n; i++) {
    const p = V[i], a = V[(i - 1 + n) % n], b = V[(i + 1) % n];
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const d = Math.min(rad, la * 0.42, lb * 0.42);
    if (d < 0.05) { out.push(p); continue; }
    const p1 = [p[0] + ((a[0] - p[0]) * d) / la, p[1] + ((a[1] - p[1]) * d) / la];
    const p2 = [p[0] + ((b[0] - p[0]) * d) / lb, p[1] + ((b[1] - p[1]) * d) / lb];
    for (let k = 0; k <= 12; k++) {
      const t = k / 12, u = 1 - t;
      out.push([u * u * p1[0] + 2 * u * t * p[0] + t * t * p2[0], u * u * p1[1] + 2 * u * t * p[1] + t * t * p2[1]]);
    }
  }
  return out;
}

function buildStrands(o) {
  const L = o.twin ? o.n * 2 : o.n;
  const w = Math.min(o.loops, L - 1), g = gcd(L, w), per = L / g;
  const rin = o.inner * 100, q = o.tips === "round" ? 2 : 1; // lobe profile: 2 = round, 1 = pointed tip
  const Rj = (j) => (o.twin && j % 2 ? o.short * 100 : 100);
  const S = [];
  for (let c = 0; c < g; c++) {
    let pts;
    if (o.form === "star") {
      // star polygon {L/w}: straight chords between the lobe tips
      const V = [];
      for (let k = 0; k < per; k++) { const j = (c + k * w) % L; V.push(XY(Rj(j), (TAU * (c + k * w)) / L)); }
      pts = fillet(V, o.tips === "round" ? 16 : 2.2);
    } else {
      // petal: r(t) between rin and the tip radius, θ = t, w turns for L/g lobes
      const M = 120, N = per * M, span = (TAU * w) / g;
      pts = [];
      for (let i = 0; i < N; i++) {
        const t = (span * i) / N, u = (L * t) / w, m = Math.round(u / TAU), du = u - m * TAU;
        const j = (((m * w + c) % L) + L) % L;
        const r = rin + (Rj(j) - rin) * (1 - Math.pow(Math.abs(Math.sin(du / 2)), q));
        pts.push(XY(r, t + (TAU * c) / L));
      }
    }
    S.push({ kind: "knot", closed: true, pts: dense(pts, true) });
  }
  if (o.ring) {
    const ring = (r) => S.push({ kind: "ring", closed: true, r, pts: dense(Array.from({ length: 360 }, (_, i) => XY(r, (TAU * i) / 360)), true) });
    ring(o.ring * 100);
    if (o.ring2) ring(o.ring * 100 + o.width * 1.9);
  }
  for (const s of S) {
    s.cum = [0];
    const p = s.pts;
    for (let i = 1; i <= p.length; i++) { const a = p[i - 1], b = p[i % p.length]; s.cum.push(s.cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    s.len = s.cum[p.length];
  }
  return S;
}

// ---------- crossings + alternating over/under ----------
function findCrossings(S) {
  const X = [];
  const seg = (s, i) => [s.pts[i], s.pts[(i + 1) % s.pts.length]];
  // bucket segments on a grid so this stays fast
  const cell = 6, grid = new Map();
  S.forEach((s, si) => s.pts.forEach((_, i) => {
    const [a, b] = seg(s, i);
    const x0 = Math.floor(Math.min(a[0], b[0]) / cell), x1 = Math.floor(Math.max(a[0], b[0]) / cell);
    const y0 = Math.floor(Math.min(a[1], b[1]) / cell), y1 = Math.floor(Math.max(a[1], b[1]) / cell);
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) { const k = x + "," + y; (grid.get(k) || grid.set(k, []).get(k)).push([si, i]); }
  }));
  const seen = new Set();
  for (const list of grid.values()) {
    for (let p = 0; p < list.length; p++) for (let r = p + 1; r < list.length; r++) {
      let [sa, i] = list[p], [sb, j] = list[r];
      if (sa > sb || (sa === sb && i > j)) [sa, i, sb, j] = [sb, j, sa, i];
      const key = sa + ":" + i + ":" + sb + ":" + j;
      if (seen.has(key)) continue; seen.add(key);
      const A = S[sa], B = S[sb];
      if (sa === sb) { const d = Math.abs(i - j); if (d < 3 || A.pts.length - d < 3) continue; }
      const [a, b] = seg(A, i), [c, d] = seg(B, j);
      const rx = b[0] - a[0], ry = b[1] - a[1], sx = d[0] - c[0], sy = d[1] - c[1];
      const den = rx * sy - ry * sx;
      if (Math.abs(den) < 1e-9) continue;
      const t = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / den, u = ((c[0] - a[0]) * ry - (c[1] - a[1]) * rx) / den;
      if (t < 0 || t >= 1 || u < 0 || u >= 1) continue;
      const P = [a[0] + rx * t, a[1] + ry * t];
      if (X.some((x) => Math.hypot(x.p[0] - P[0], x.p[1] - P[1]) < 0.6)) continue;
      const sin = Math.abs(den) / (Math.hypot(rx, ry) * Math.hypot(sx, sy));
      X.push({ p: P, a: sa, b: sb, sa: A.cum[i] + t * (A.cum[i + 1] - A.cum[i]), sb: B.cum[j] + u * (B.cum[j + 1] - B.cum[j]), sin, aOver: null });
    }
  }
  // alternation: along every strand, consecutive crossings flip over/under. Solve as a 2-colouring.
  const occ = S.map(() => []);
  X.forEach((x, n) => { occ[x.a].push({ n, s: x.sa, side: 0 }); occ[x.b].push({ n, s: x.sb, side: 1 }); });
  const adj = X.map(() => []);
  occ.forEach((list, si) => {
    list.sort((p, q) => p.s - q.s);
    for (let k = 0; k < list.length; k++) {
      if (k === list.length - 1 && (list.length % 2 || !S[si].closed)) break;
      const e = list[k], f = list[(k + 1) % list.length];
      // over(e) != over(f); over(e) = side==0 ? x : !x  →  x_e xor x_f = 1 xor side_e xor side_f
      const par = 1 ^ e.side ^ f.side;
      adj[e.n].push([f.n, par]); adj[f.n].push([e.n, par]);
    }
  });
  // the ring goes under the knot at its first crossing; knot strands start over
  X.forEach((x, n) => {
    if (x.aOver !== null) return;
    x.aOver = S[x.a].kind === "ring" ? 0 : 1;
    const queue = [n];
    while (queue.length) {
      const m = queue.shift();
      for (const [k, par] of adj[m]) if (X[k].aOver === null) { X[k].aOver = X[m].aOver ^ par; queue.push(k); }
    }
  });
  occ.forEach((list) => list.forEach((e) => (e.over = (e.side === 0) === !!X[e.n].aOver)));
  return { X, occ };
}

/** sub-polyline of a strand between arc lengths s0..s1 (wraps on closed strands) */
function slice(s, s0, s1) {
  const out = [], L = s.len, at = (v) => {
    v = ((v % L) + L) % L;
    let lo = 0, hi = s.pts.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (s.cum[mid] <= v) lo = mid; else hi = mid - 1; }
    const a = s.pts[lo], b = s.pts[(lo + 1) % s.pts.length], seg = s.cum[lo + 1] - s.cum[lo] || 1, t = (v - s.cum[lo]) / seg;
    return { i: lo, p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] };
  };
  const A = at(s0), B = at(s1);
  out.push(A.p);
  let i = A.i, guard = 0;
  while (i !== B.i && guard++ < s.pts.length) { i = (i + 1) % s.pts.length; out.push(s.pts[i]); }
  out.push(B.p);
  return out;
}
const dPath = (pts, close) => "M" + pts.map((p) => f2(p[0]) + " " + f2(p[1])).join("L") + (close ? "Z" : "");

/** geometry for drawing or for construction sheets */
export function knotPaths(opts = {}) {
  const o = knotOptions(opts), W = o.width, eps = o.gap;
  const S = buildStrands(o);
  const { X, occ } = findCrossings(S);
  // the over strand gets a short overlay piece at each crossing; the under strand is masked by a wider copy of it
  const over = [];
  X.forEach((x, n) => {
    const si = x.aOver ? x.a : x.b, s = S[si], at = x.aOver ? x.sa : x.sb;
    const list = occ[si], k = list.findIndex((e) => e.n === n && e.over);
    const prev = list[(k - 1 + list.length) % list.length], next = list[(k + 1) % list.length];
    const dist = (v) => { const d = Math.abs(v - at); return Math.min(d, s.len - d) || s.len; };
    const room = Math.min(dist(prev.s), dist(next.s)) * 0.5;
    const need = (W / 2 + eps) / Math.max(x.sin, 0.3) + 1; // along the over strand, enough to clear the under band
    const half = Math.min(room, need + W * 0.4), cut = Math.min(need, half - Math.min(1.6, half * 0.2));
    // the cut is a hair shorter than the overlay, so no seam shows where they meet
    over.push({ strand: si, under: x.aOver ? x.b : x.a, kind: s.kind, s0: at - half, s1: at + half, len: 2 * half, p: x.p,
      d: dPath(slice(s, at - half, at + half)), cut: dPath(slice(s, at - cut, at + cut)) });
  });
  let rmin = Infinity, rmax = 0;
  for (const s of S) for (const p of s.pts) { const r = Math.hypot(p[0], p[1]); if (s.kind === "knot") rmin = Math.min(rmin, r); rmax = Math.max(rmax, r); }
  const free = Math.max(4, rmin - W / 2 - eps * 1.4);
  const m = Math.ceil(rmax + W * (o.tips === "pointed" ? 1.1 : 0.6) + 2);
  return {
    o, W, eps, free, rmax, viewBox: [-m, -m, 2 * m, 2 * m],
    strands: S.map((s) => ({ kind: s.kind, r: s.r, len: s.len, d: dPath(s.pts, true) })),
    over, crossings: X.map((x) => ({ x: f2(x.p[0]), y: f2(x.p[1]), over: x.aOver ? x.a : x.b, under: x.aOver ? x.b : x.a, sOver: f2(x.aOver ? x.sa : x.sb), sUnder: f2(x.aOver ? x.sb : x.sa) })),
  };
}

// ---------- centre ----------
function centreSVG(o, R) {
  const k = o.centre;
  if (!k || k === "none") return "";
  const st = 'style="fill:var(--k-core,var(--accent,var(--motif-1,#c9a24c)))"';
  const P = 2 * Math.max(4, o.n);
  const star = (pts, R1, r1, rot = 0) => "M" + Array.from({ length: pts * 2 }, (_, i) => XY(i % 2 ? r1 : R1, rot + (Math.PI * i) / pts).map(f2).join(" ")).join("L") + "Z";
  if (k === "dot") return `<g class="k-core"><circle r="${f2(R * 0.62)}" ${st}/></g>`;
  if (k === "shamseh") {
    // rays + star + eye: a small sun
    const rays = star(P * 2, R, R * 0.7, Math.PI / (P * 2));
    return `<g class="k-core"><path d="${rays}" ${st} fill-rule="evenodd"/>` +
      `<circle r="${f2(R * 0.5)}" style="fill:none;stroke:var(--k-core-ink,var(--k-bg,transparent));stroke-width:${f2(R * 0.08)}"/>` +
      `<path d="${star(P, R * 0.4, R * 0.24)}" style="fill:var(--k-core-ink,var(--k-bg,transparent))"/></g>`;
  }
  // khatam star: P points with a pierced eye
  return `<g class="k-core"><path d="${star(P, R, R * 0.66)} M0 ${f2(-R * 0.26)}A${f2(R * 0.26)} ${f2(R * 0.26)} 0 1 0 0.01 ${f2(-R * 0.26)}Z" ${st} fill-rule="evenodd"/></g>`;
}

// ---------- svg ----------
const ink = (kind) => (kind === "ring" ? "var(--k-ring,var(--k-ink,var(--motif-1,#c9a24c)))" : "var(--k-ink,var(--motif-1,#c9a24c))");
/** full SVG string. opts: preset, n, loops, width, ring, centre, tips, form, twin, style "solid"|"line", colors {ink,ring,core}, label, size */
export function knotSVG(opts = {}) {
  const G = knotPaths(opts), { o, W } = G, id = "rk-knot-" + ++uid;
  const [x, y, w, h] = G.viewBox, box = `x="${x}" y="${y}" width="${w}" height="${h}"`;
  // one mask per strand: it only cuts that strand where it passes under, so nearby strands are never clipped
  const cut = G.strands.map((_, i) => {
    const mine = G.over.filter((p) => p.under === i);
    return mine.length ? `<mask id="${id}-x${i}" maskUnits="userSpaceOnUse" ${box}><rect ${box} fill="#fff"/>` +
      mine.map((p) => `<path d="${p.cut}" fill="none" stroke="#000" stroke-width="${f2(W + 2 * G.eps)}" stroke-linecap="butt"/>`).join("") + "</mask>" : "";
  }).join("");
  const layer = (sw, paint) =>
    G.strands.map((s, i) => `<path class="k-a k-s" data-i="${i}" d="${s.d}" ${paint(s.kind)} stroke-width="${f2(sw)}"${cut.includes(`${id}-x${i}"`) ? ` mask="url(#${id}-x${i})"` : ""}/>`).join("") +
    G.over.map((p) => `<path class="k-a k-o" data-i="${p.strand}" data-s0="${f2(p.s0 / G.strands[p.strand].len)}" data-s1="${f2(p.s1 / G.strands[p.strand].len)}" d="${p.d}" ${paint(p.kind)} stroke-width="${f2(sw)}" stroke-linecap="butt"/>`).join("");
  const join = o.tips === "pointed" ? 'stroke-linejoin="miter" stroke-miterlimit="12"' : 'stroke-linejoin="round"';
  let body;
  if (o.style === "line") {
    const t = Math.min(o.line, W / 3);
    body = `<mask id="${id}-l" maskUnits="userSpaceOnUse" ${box}><g fill="none" ${join}>${layer(W, () => 'stroke="#fff"')}${layer(W - 2 * t, () => 'stroke="#000"')}</g></mask>` +
      `<rect class="k-line" ${box} mask="url(#${id}-l)" style="fill:${ink("knot")}"/>`;
  } else {
    body = `<g class="k-weave" fill="none" ${join}>${layer(W, (k) => `style="stroke:${ink(k)}"`)}</g>`;
  }
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" class="rk-knot" viewBox="${x} ${y} ${w} ${h}"${opts.size ? ` width="${opts.size}" height="${opts.size}"` : ""} role="img" aria-label="${(o.label || "knot").replace(/"/g, "")}">` +
    `<defs>${cut}</defs>${body}${centreSVG(o, G.free)}</svg>`;
  if (o.colors) {
    const c = o.colors;
    svg = svg.replace(/var\(--k-ring,var\(--k-ink,var\(--motif-1,#c9a24c\)\)\)/g, c.ring || c.ink || "#c9a24c")
      .replace(/var\(--k-ink,var\(--motif-1,#c9a24c\)\)/g, c.ink || "#c9a24c")
      .replace(/var\(--k-core,var\(--accent,var\(--motif-1,#c9a24c\)\)\)/g, c.core || c.ink || "#c9a24c")
      .replace(/var\(--k-core-ink,var\(--k-bg,transparent\)\)/g, c.bg || "transparent");
  }
  return svg;
}

// ---------- animation ----------
const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** draw the strands like a pen (the over pieces follow their strand), then grow the centre. Returns a Promise. */
export function drawKnot(root, { duration = 2600 } = {}) {
  if (reduce()) return Promise.resolve();
  const easing = "linear", anims = [];
  root.querySelectorAll(".k-a").forEach((el) => {
    el.setAttribute("pathLength", "1");
    el.style.strokeDasharray = "1 1";
    let delay = 0, dur = duration;
    if (el.classList.contains("k-o")) {
      let s0 = +el.dataset.s0, s1 = +el.dataset.s1;
      if (s0 < 0) { s0 += 1; s1 += 1; }
      delay = s0 * duration; dur = Math.max(1, (s1 - s0) * duration);
      if (s1 > 1) { delay = 0; dur = (s1 - 1) * duration; } // wraps the seam: draw with the end of the strand
    }
    anims.push(el.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: dur, delay, easing, fill: "backwards" }).finished
      .then(() => { el.style.strokeDasharray = ""; el.removeAttribute("pathLength"); }));
  });
  root.querySelectorAll(".k-core").forEach((el) => anims.push(el.animate([{ opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1 }],
    { duration: 900, delay: duration * 0.7, easing: "cubic-bezier(.23,1,.32,1)", fill: "backwards" }).finished));
  return Promise.all(anims);
}

// ---------- <rasa-knot> ----------
const ATTRS = ["preset", "n", "loops", "width", "ring", "centre", "tips", "form", "twin", "short", "inner", "outline", "label", "ring2"];
if (typeof document !== "undefined" && !document.getElementById("rk-knot-css")) {
  const css = document.createElement("style");
  css.id = "rk-knot-css";
  css.textContent = "rasa-knot{display:block;aspect-ratio:1;color:var(--k-ink,var(--motif-1))}rasa-knot>svg,.rk-knot{display:block;width:100%;height:100%;overflow:visible}" +
    "rasa-knot[spin] .k-core{transform-box:fill-box;transform-origin:center;animation:rk-knot-spin 120s linear infinite}" +
    "@keyframes rk-knot-spin{to{rotate:360deg}}@media (prefers-reduced-motion:reduce){rasa-knot[spin] .k-core{animation:none}}";
  document.head.append(css);
}
const Base = typeof HTMLElement === "undefined" ? class {} : HTMLElement; // importable in Node for builds and tests
class RasaKnot extends Base {
  static get observedAttributes() { return ATTRS; }
  connectedCallback() {
    this.render();
    if (this.hasAttribute("draw")) {
      const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { io.disconnect(); this.redraw(); } }, { threshold: 0.2 });
      io.observe(this);
    }
    // small-size cut: below 56 px the strands get bolder and the second ring goes
    this._ro = new ResizeObserver(() => { const s = this.clientWidth < 56; if (s !== this._small) { this._small = s; this.render(); } });
    this._ro.observe(this);
  }
  disconnectedCallback() { this._ro?.disconnect(); }
  attributeChangedCallback() { // batch several attribute changes into one render
    if (!this.isConnected || this._queued) return;
    this._queued = true;
    queueMicrotask(() => { if (this._queued) this.render(); });
  }
  get options() {
    const o = {};
    for (const a of ATTRS) if (this.hasAttribute(a)) o[a] = this.getAttribute(a);
    if (this.hasAttribute("ring") && this.getAttribute("ring") === "") o.ring = true;
    if (this.hasAttribute("twin") && this.getAttribute("twin") === "") o.twin = true;
    if (this.hasAttribute("no-ring")) o.ring = false;
    if (this.hasAttribute("outline")) { o.style = "line"; delete o.outline; }
    if (this._small) { o.small = true; o.ring2 = false; o.style = "solid"; }
    o.label = o.label || this.getAttribute("aria-label") || "";
    return o;
  }
  render() { this._queued = false; this.innerHTML = knotSVG(this.options); }
  redraw() { if (this._queued) this.render(); return drawKnot(this); }
}
if (typeof customElements !== "undefined" && !customElements.get("rasa-knot")) customElements.define("rasa-knot", RasaKnot);
