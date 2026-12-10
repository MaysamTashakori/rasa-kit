// Rasa Kit · girih.js — the five girih tiles and the strapwork they carry. MIT.
//
// Sources, so this is geometry and not invention:
//   · The five tiles and their angles: Wikipedia, "Girih tile" (Tabl 144 degrees, Shesh Band
//     2x[72,144,144], Sormeh Dan 2x[72,72,216], Torange 2x[72,108], Pange 108; every edge
//     equal, every angle a multiple of 36). Lu & Steinhardt, Science 315 (2007).
//   · The straps: E. H. Hankin (1925), "polygons in contact", formalised by C. S. Kaplan
//     (2005). From the middle of each edge two rays enter the tile at the contact angle,
//     one leaning toward each end, and each stops on the line from the shared corner to
//     the centre. Ported, with thanks, from the MIT implementation in
//     evoluteur/islamic-patterns (js/girih.js), which states the same method and the same
//     tiling cells. Our changes: a walker that builds the five tiles from their angles,
//     token classes, and Persian labels.
//
//   tilePoints("tabl", 1)               polygon of one tile, edge length 1
//   tileSVG("tabl", { size, angle })    one tile with its strapwork
//   girihSVG("4.8.8", { edge, angle })  a repeating pattern from a documented tiling
//   TILES · TILINGS · TILING_NAMES

const D2R = Math.PI / 180;
const S3 = Math.sqrt(3);
const f = (n) => +Number(n).toFixed(3);

const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const cross2 = (ax, ay, bx, by) => ax * by - ay * bx;
const unit = (v) => {
  const l = Math.hypot(v[0], v[1]) || 1;
  return [v[0] / l, v[1] / l];
};

/** where the line through p along u meets the line through q along w */
function meet(p, u, q, w) {
  const d = cross2(u[0], u[1], w[0], w[1]);
  if (Math.abs(d) < 1e-12) return null;
  const t = cross2(q[0] - p[0], q[1] - p[1], w[0], w[1]) / d;
  return [p[0] + t * u[0], p[1] + t * u[1]];
}

/* ------------------------------------------------------------------ the tiles */

/** walk equal edges, turning by each exterior angle: the tile is exact by construction */
function walk(turns, edge = 1) {
  const pts = [[0, 0]];
  let a = -90 * D2R;
  for (const t of turns) {
    const [x, y] = pts[pts.length - 1];
    pts.push([x + Math.cos(a) * edge, y + Math.sin(a) * edge]);
    a += t * D2R;
  }
  const [x0, y0] = pts[0];
  const [xn, yn] = pts[pts.length - 1];
  if (Math.hypot(xn - x0, yn - y0) < 1e-9) pts.pop();
  const n = pts.length;
  const cx = pts.reduce((s, p) => s + p[0], 0) / n;
  const cy = pts.reduce((s, p) => s + p[1], 0) / n;
  return pts.map(([x, y]) => [x - cx, y - cy]);
}

export const TILES = {
  tabl: { fa: "طبل", en: "Tabl", turns: Array(10).fill(36), interior: 144 },
  shesh: { fa: "شش‌بند", en: "Shesh Band", turns: [108, 36, 36, 108, 36, 36], interior: 144 },
  sormeh: { fa: "سرمه‌دان", en: "Sormeh Dan", turns: [108, 108, -36, 108, 108, -36], interior: 72 },
  torange: { fa: "ترنج", en: "Torange", turns: [108, 72, 108, 72], interior: 72 },
  pange: { fa: "پنج", en: "Pange", turns: [72, 72, 72, 72, 72], interior: 108 },
};

export function tilePoints(kind, edge = 1) {
  const t = TILES[kind] || TILES.tabl;
  return walk(t.turns, edge);
}

/* ------------------------------------------------------------- Hankin's rays */

/**
 * The strap of one tile: from the middle of each edge two rays enter at `angle` to the
 * edge, one leaning toward each end. Each ray meets the next one on the line from the
 * shared corner to the centre, so two rays can never run parallel.
 */
export function straps(v, angle = 54, gap = 0) {
  const n = v.length;
  const c = [
    v.reduce((s, p) => s + p[0], 0) / n,
    v.reduce((s, p) => s + p[1], 0) / n,
  ];
  const th = angle * D2R;
  const ct = Math.cos(th);
  const st = Math.sin(th);
  const edges = [];

  for (let k = 0; k < n; k++) {
    const a = v[k];
    const b = v[(k + 1) % n];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const e = unit(sub(b, a));
    let nr = [-e[1], e[0]];
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if ((c[0] - m[0]) * nr[0] + (c[1] - m[1]) * nr[1] < 0) nr = [-nr[0], -nr[1]];
    const h = (gap * len) / 2;
    edges.push({
      m,
      toB: {
        p: [m[0] - e[0] * h, m[1] - e[1] * h],
        d: [e[0] * ct + nr[0] * st, e[1] * ct + nr[1] * st],
      },
      toA: {
        p: [m[0] + e[0] * h, m[1] + e[1] * h],
        d: [-e[0] * ct + nr[0] * st, -e[1] * ct + nr[1] * st],
      },
    });
  }

  const segs = [];
  const star = [];
  for (let k = 0; k < n; k++) {
    const r1 = edges[k].toB;
    const r2 = edges[(k + 1) % n].toA;
    const w = v[(k + 1) % n];
    const P = meet(r1.p, r1.d, w, [c[0] - w[0], c[1] - w[1]]) || c;
    segs.push([r1.p, P], [P, r2.p]);
    star.push(edges[k].m, P);
  }
  return { segs, star, mids: edges.map((e) => e.m) };
}

/* ------------------------------------------------------------- drawing a tile */

const pathOf = (pts, close = true) =>
  pts.map(([x, y], i) => `${i ? "L" : "M"}${f(x)} ${f(y)}`).join("") + (close ? "Z" : "");

export function tileSVG(kind, { size = 120, angle = 54, cls = "g-line", fill = "g-fill", label = "" } = {}) {
  const poly = tilePoints(kind, 1);
  const xs = poly.map((p) => p[0]);
  const ys = poly.map((p) => p[1]);
  const k = size / Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  const P = poly.map(([x, y]) => [x * k, y * k]);
  const m = straps(P, angle);
  const segs = m.segs.map(([a, b]) => pathOf([a, b], false)).join("");
  return `<g class="g-tile" data-tile="${kind}">
    <path class="${fill}" d="${pathOf(P)}"/>
    <path class="g-star ${fill}" d="${pathOf(m.star)}"/>
    <path class="g-star ${cls}" d="${pathOf(m.star)}"/>
    <path class="${cls}" d="${pathOf(P)}"/>
    <path class="${cls}" d="${segs}"/>
    ${label ? `<text class="g-label" y="${f(Math.max(...ys) * k + 13)}" text-anchor="middle">${label}</text>` : ""}
  </g>`;
}

export function fiveTilesSVG({ size = 104, angle = 54, labels = true } = {}) {
  const kinds = Object.keys(TILES);
  const gap = size * 1.42;
  const w = gap * kinds.length;
  return `<svg class="rk-motif" viewBox="${f(-w / 2)} ${f(-size * 0.62)} ${f(w)} ${f(size * 1.52)}" style="display:block;width:100%;height:auto" role="img" aria-label="پنج کاشی گره">
    ${kinds
      .map((k, i) =>
        `<g transform="translate(${f((i - (kinds.length - 1) / 2) * gap)} ${f(-size * 0.04)})">${tileSVG(k, { size, angle, label: labels ? TILES[k].fa : "" })}</g>`)
      .join("")}
  </svg>`;
}

/* ------------------------------------------------------------------ tilings */

// One cell as [cx, cy, sides, angle of the first vertex], plus two lattice vectors.
// Every edge is 1, so the cells join exactly.
const IN12 = (2 + S3) / 2;
const W8 = 1 + Math.SQRT2;

export const TILINGS = {
  "4.8.8": { fa: "هشت‌ضلعی و مربع", a: [W8, 0], b: [0, W8], polys: [[0, 0, 8, 22.5], [W8 / 2, W8 / 2, 4, 0]] },
  "4.4.4.4": { fa: "مربع", a: [1, 0], b: [0, 1], polys: [[0, 0, 4, 45]] },
  "6.6.6": { fa: "شش‌ضلعی", a: [S3, 0], b: [S3 / 2, 1.5], polys: [[0, 0, 6, 30]] },
  "4.6.12": {
    fa: "دوازده‌ضلعی، شش‌ضلعی و مربع",
    a: [2 * IN12 + 1, 0],
    b: [(2 * IN12 + 1) / 2, ((2 * IN12 + 1) * S3) / 2],
    polys: [
      [0, 0, 12, 15],
      [IN12 + 0.5, 0, 4, 45],
      [IN12 + 0.5 * Math.cos(60 * D2R), IN12 + 0.5 * Math.sin(60 * D2R), 4, 105],
      [-(IN12 + 0.5) / 2, (IN12 + 0.5) * (S3 / 4), 4, 165],
    ],
  },
  "3.12.12": {
    fa: "دوازده‌ضلعی و مثلث",
    a: [2 * IN12, 0],
    b: [IN12, S3 * IN12],
    polys: [[0, 0, 12, 15], [IN12, IN12 / S3, 3, 30], [IN12, -IN12 / S3, 3, -30]],
  },
};
export const TILING_NAMES = Object.keys(TILINGS);

/** every polygon of a tiling that touches the given rectangle */
function tilesIn(tiling, x0, y0, x1, y1) {
  const T = TILINGS[tiling] || TILINGS["4.8.8"];
  const [ax, ay] = T.a;
  const [bx, by] = T.b;
  const det = ax * by - ay * bx;
  const cell = (x, y) => [(x * by - y * bx) / det, (ax * y - ay * x) / det];
  const cs = [cell(x0, y0), cell(x1, y0), cell(x0, y1), cell(x1, y1)];
  const i0 = Math.floor(Math.min(...cs.map((c) => c[0]))) - 2;
  const i1 = Math.ceil(Math.max(...cs.map((c) => c[0]))) + 2;
  const j0 = Math.floor(Math.min(...cs.map((c) => c[1]))) - 2;
  const j1 = Math.ceil(Math.max(...cs.map((c) => c[1]))) + 2;
  const out = [];
  for (let i = i0; i <= i1; i++) {
    for (let j = j0; j <= j1; j++) {
      for (const [cx0, cy0, n, a0] of T.polys) {
        const cx = cx0 + i * ax + j * bx;
        const cy = cy0 + i * ay + j * by;
        const R = 1 / (2 * Math.sin(Math.PI / n));
        if (cx + R < x0 || cx - R > x1 || cy + R < y0 || cy - R > y1) continue;
        const v = [];
        for (let k = 0; k < n; k++) {
          const a = (a0 + (360 * k) / n) * D2R;
          v.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]);
        }
        out.push({ n, c: [cx, cy], v });
      }
    }
  }
  return out;
}

/**
 * A repeating girih pattern. `edge` is the length of one tile edge in viewBox units, so
 * the same edge gives the same pattern at any size. The box is 100 units square.
 */
export function girihSVG(tiling = "4.8.8", { edge = 14, angle = 54, cls = "g-line", fill = "g-fill", showTiles = false, box = 100 } = {}) {
  const W = box;
  const H = box;
  const k = edge;
  const cx = W / 2;
  const cy = H / 2;
  const tiles = tilesIn(tiling, -(cx / k) - 1, -(cy / k) - 1, W - cx + 1, H - cy + 1);
  const tx = (p) => [cx + p[0] * k, cy + p[1] * k];
  let segs = "";
  const stars = [];
  const seen = new Set();
  for (const t of tiles) {
    const m = straps(t.v, angle);
    for (const [a, b] of m.segs) {
      const A = tx(a);
      const B = tx(b);
      const id = `${f(A[0])},${f(A[1])}|${f(B[0])},${f(B[1])}`;
      const rev = `${f(B[0])},${f(B[1])}|${f(A[0])},${f(A[1])}`;
      if (seen.has(id) || seen.has(rev)) continue;
      seen.add(id);
      segs += pathOf([A, B], false);
    }
    stars.push(pathOf(m.star.map(tx)));
  }
  const starD = fill ? `<path class="${fill}" d="${stars.join("")}"/>` : "";
  const tileD = showTiles ? `<path class="g-tiles" d="${tiles.map((t) => pathOf(t.v.map(tx))).join("")}"/>` : "";
  return `<svg class="rk-motif girih" viewBox="0 0 ${W} ${H}" style="display:block;width:100%;height:auto" preserveAspectRatio="xMidYMid slice" role="img" aria-label="گره ${tiling}">
    ${starD}${tileD}<path class="${cls}" d="${segs}"/>
  </svg>`;
}
