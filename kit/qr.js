// Rasa Kit · qr.js — a real, scannable QR encoder (byte mode, ECC M, versions 1–10). MIT.
// No dependency, no network. Persian (UTF-8) text works in any modern scanner.
//
// qrMatrix("https://rasa-kit.ir") → { size, version, mask, rows: Uint8Array[] }   (1 = dark)
// qrSVG(text, { size: 132, margin: 3, dark: "currentColor", light: "transparent", label }) → SVG string
// <rasa-qr text="K7Q-M4X" size="132"> (ui.js) calls qrSVG, so the element is scannable too.

// [dataCodewords, ecCodewordsPerBlock, [[blockCount, dataLenPerBlock], …]] for ECC level M
const BLOCKS = {
  1: [16, 10, [[1, 16]]],
  2: [28, 16, [[1, 28]]],
  3: [44, 26, [[1, 44]]],
  4: [64, 18, [[2, 32]]],
  5: [86, 24, [[2, 43]]],
  6: [108, 16, [[4, 27]]],
  7: [124, 18, [[4, 31]]],
  8: [154, 22, [[2, 38], [2, 39]]],
  9: [182, 22, [[3, 36], [2, 37]]],
  10: [216, 26, [[4, 43], [1, 44]]],
};
const ALIGN = { 1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34], 7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50] };
const REMAINDER = { 1: 0, 2: 7, 3: 7, 4: 7, 5: 7, 6: 7, 7: 0, 8: 0, 9: 0, 10: 0 };

// ---------- GF(256) ----------
const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
})();
const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);

/** Reed–Solomon generator polynomial of the given degree, highest term first */
function genPoly(n) {
  let p = [1];
  for (let i = 0; i < n; i++) {
    const q = [...p, 0];
    for (let j = 0; j < p.length; j++) q[j + 1] ^= mul(p[j], EXP[i]);
    p = q;
  }
  return p;
}

/** error-correction codewords for one block of data */
function rs(data, n) {
  const gen = genPoly(n), out = new Uint8Array(n);
  for (const byte of data) {
    const f = byte ^ out[0];
    out.copyWithin(0, 1); out[n - 1] = 0;
    if (f) for (let i = 0; i < n; i++) out[i] ^= mul(gen[i + 1], f);
  }
  return out;
}

// ---------- payload ----------
/** bits for one version: mode 0100 + length + bytes, terminator, padding */
function payload(version, bytes) {
  const [dataTotal] = BLOCKS[version], cap = dataTotal * 8, bits = [];
  const push = (v, len) => { for (let i = len - 1; i >= 0; i--) bits.push((v >> i) & 1); };
  push(4, 4); push(bytes.length, version < 10 ? 8 : 16);
  for (const b of bytes) push(b, 8);
  for (let i = 0; i < 4 && bits.length < cap; i++) bits.push(0);
  while (bits.length % 8) bits.push(0);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
    data.push(b);
  }
  for (let k = 0; data.length < dataTotal; k++) data.push(k % 2 ? 0x11 : 0xec);
  return data;
}

/** split into blocks, add ECC, interleave codewords and trailing zero bits */
function codewords(version, data) {
  const [, ecLen, groups] = BLOCKS[version];
  const blocks = [];
  let off = 0;
  for (const [count, len] of groups) {
    for (let i = 0; i < count; i++) {
      const d = data.slice(off, off + len); off += len;
      blocks.push({ d, e: rs(d, ecLen) });
    }
  }
  const out = [];
  const longest = Math.max(...blocks.map((b) => b.d.length));
  for (let i = 0; i < longest; i++) for (const b of blocks) if (i < b.d.length) out.push(b.d[i]);
  for (let i = 0; i < ecLen; i++) for (const b of blocks) out.push(b.e[i]);
  const bits = [];
  for (const b of out) for (let i = 7; i >= 0; i--) bits.push((b >> i) & 1);
  for (let i = 0; i < REMAINDER[version]; i++) bits.push(0);
  return bits;
}

// ---------- matrix ----------
const MASKS = [
  (y, x) => (y + x) % 2 === 0,
  (y) => y % 2 === 0,
  (y, x) => x % 3 === 0,
  (y, x) => (y + x) % 3 === 0,
  (y, x) => (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0,
  (y, x) => ((y * x) % 2) + ((y * x) % 3) === 0,
  (y, x) => (((y * x) % 2) + ((y * x) % 3)) % 2 === 0,
  (y, x) => (((y + x) % 2) + ((y * x) % 3)) % 2 === 0,
];

const clone = (m) => m.map((row) => row.slice());

/** draw one finder with its separator; (cx,cy) is the centre */
function finder(mod, fn, N, cx, cy) {
  for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
    const x = cx + dx, y = cy + dy;
    if (x < 0 || y < 0 || x >= N || y >= N) continue;
    const d = Math.max(Math.abs(dx), Math.abs(dy));
    mod[y][x] = d !== 2 && d !== 4 ? 1 : 0; fn[y][x] = 1;
  }
}

/** format information (ECC M + mask), both copies and the dark module */
function formatBits(mod, N, mask) {
  const data = (0 << 3) | mask; // ECC level M = 00
  let rem = data;
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  const bits = ((data << 10) | rem) ^ 0x5412;
  const bit = (i) => (bits >> i) & 1;
  for (let i = 0; i <= 5; i++) mod[i][8] = bit(i);
  mod[7][8] = bit(6); mod[8][8] = bit(7); mod[8][7] = bit(8);
  for (let i = 9; i < 15; i++) mod[8][14 - i] = bit(i);
  for (let i = 0; i < 8; i++) mod[8][N - 1 - i] = bit(i);
  for (let i = 8; i < 15; i++) mod[N - 15 + i][8] = bit(i);
  mod[N - 8][8] = 1; // dark module
}

/** reserve every function area so data never lands there */
function functionMap(version) {
  const N = version * 4 + 17;
  const mod = Array.from({ length: N }, () => new Uint8Array(N));
  const fn = Array.from({ length: N }, () => new Uint8Array(N));
  for (let i = 0; i < N; i++) { mod[6][i] = i % 2 === 0 ? 1 : 0; mod[i][6] = i % 2 === 0 ? 1 : 0; }
  for (let i = 0; i < N; i++) { fn[6][i] = 1; fn[i][6] = 1; }
  finder(mod, fn, N, 3, 3); finder(mod, fn, N, N - 4, 3); finder(mod, fn, N, 3, N - 4);
  const al = ALIGN[version];
  for (const ax of al) for (const ay of al) {
    // only the three finder corners are skipped; patterns on the timing lines are drawn
    if ((ax === 6 && ay === 6) || (ax === N - 7 && ay === 6) || (ax === 6 && ay === N - 7)) continue;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const x = ax + dx, y = ay + dy;
      mod[y][x] = Math.max(Math.abs(dx), Math.abs(dy)) !== 1 ? 1 : 0; fn[y][x] = 1;
    }
  }
  if (version >= 7) {
    let rem = version;
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    const bits = (version << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const b = (bits >> i) & 1, a = N - 11 + (i % 3), c = Math.floor(i / 3);
      mod[c][a] = b; fn[c][a] = 1; mod[a][c] = b; fn[a][c] = 1;
    }
  }
  formatBits(mod, N, 0);
  // reserve the format strips (formatBits already wrote them; mark them)
  for (let i = 0; i <= 5; i++) fn[i][8] = 1;
  fn[7][8] = fn[8][8] = fn[8][7] = 1;
  for (let i = 9; i < 15; i++) fn[8][14 - i] = 1;
  for (let i = 0; i < 8; i++) fn[8][N - 1 - i] = 1;
  for (let i = 8; i < 15; i++) fn[N - 15 + i][8] = 1;
  fn[N - 8][8] = 1;
  return { mod, fn, N };
}

/** zigzag data placement, two columns at a time, alternate up/down */
function placeData(mod, fn, N, bits) {
  let at = 0, up = true;
  for (let right = N - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < N; vert++) {
      const y = up ? N - 1 - vert : vert;
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        if (fn[y][x]) continue;
        mod[y][x] = at < bits.length ? bits[at++] : 0;
      }
    }
    up = !up;
  }
}

/** penalty: long runs, 2×2 blocks, finder-like patterns, dark ratio */
function penalty(m) {
  const N = m.length;
  let p = 0;
  for (let y = 0; y < N; y++) {
    let run = 1;
    for (let x = 1; x < N; x++) {
      if (m[y][x] === m[y][x - 1]) run++;
      else { if (run >= 5) p += 3 + run - 5; run = 1; }
    }
    if (run >= 5) p += 3 + run - 5;
  }
  for (let x = 0; x < N; x++) {
    let run = 1;
    for (let y = 1; y < N; y++) {
      if (m[y][x] === m[y - 1][x]) run++;
      else { if (run >= 5) p += 3 + run - 5; run = 1; }
    }
    if (run >= 5) p += 3 + run - 5;
  }
  for (let y = 0; y < N - 1; y++) for (let x = 0; x < N - 1; x++) {
    const c = m[y][x];
    if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) p += 3;
  }
  const pat = [1, 0, 1, 1, 1, 0, 1];
  const scan = (get) => {
    for (let i = 0; i <= N - 7; i++) {
      let ok = true;
      for (let k = 0; k < 7; k++) if (get(i + k) !== pat[k]) { ok = false; break; }
      if (!ok) continue;
      let before = 0, after = 0;
      for (let k = i - 1; k >= 0 && before < 4; k--) { if (get(k) === 0) before++; else break; }
      for (let k = i + 7; k < N && after < 4; k++) { if (get(k) === 0) after++; else break; }
      if (before === 4 || after === 4) p += 40;
    }
  };
  for (let y = 0; y < N; y++) scan((x) => m[y][x]);
  for (let x = 0; x < N; x++) scan((y) => m[y][x]);
  let dark = 0;
  for (const row of m) for (const v of row) dark += v;
  p += Math.floor(Math.abs((dark * 100) / (N * N) - 50) / 5) * 10;
  return p;
}

/** encode text into a QR module matrix (throws when longer than version 10-M); mask is auto-picked unless given */
export function qrMatrix(text, { mask: only } = {}) {
  const bytes = new TextEncoder().encode(String(text ?? ""));
  let version = 0;
  for (let v = 1; v <= 10; v++) {
    const [dataTotal] = BLOCKS[v];
    // one byte-mode character costs 8 bits, plus the 4-bit mode and the count field
    if (4 + (v < 10 ? 8 : 16) + bytes.length * 8 <= dataTotal * 8) { version = v; break; }
  }
  if (!version) throw new Error("QR: text is longer than version 10 (ECC M) allows");
  const { mod, fn, N } = functionMap(version);
  placeData(mod, fn, N, codewords(version, payload(version, bytes)));
  let best = null, bestMask = 0, bestScore = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    if (only != null && mask !== only) continue;
    const m = clone(mod);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (!fn[y][x] && MASKS[mask](y, x)) m[y][x] ^= 1;
    }
    formatBits(m, N, mask);
    const score = penalty(m);
    if (score < bestScore) { bestScore = score; best = m; bestMask = mask; }
  }
  return { size: N, version, mask: bestMask, rows: best };
}

/** SVG string for a scannable code; quiet zone defaults to 3 modules */
export function qrSVG(text, { size = 132, margin = 3, dark = "currentColor", light = "transparent", label = "" } = {}) {
  const { size: N, rows } = qrMatrix(text);
  const box = N + margin * 2;
  let d = "";
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (rows[y][x]) d += `M${x + margin} ${y + margin}h1v1h-1z`;
  const title = label ? ` role="img" aria-label="${String(label).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])}"` : ' aria-hidden="true"';
  const bg = light === "transparent" ? "" : `<rect width="${box}" height="${box}" fill="${light}"/>`;
  return `<svg viewBox="0 0 ${box} ${box}" width="${size}" height="${size}"${title} shape-rendering="crispEdges">${bg}<path fill="${dark}" d="${d}"/></svg>`;
}
