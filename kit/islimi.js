// Rasa Kit · islimi.js — Iranian motifs drawn in code (original geometry, MIT).
// شمسه، ترنج فرش، گل شاه‌عباسی، بته‌جقه، برگ اسلیمی، گل ختایی، گره‌چینی خاتم، حاشیه‌ی فرش، ساقه‌ی اسلیمی.
// Every builder returns SVG markup in a 0,0-centred space. Colours come from CSS tokens:
//   .m-line (stroke --motif-1) · .m-f1/.m-f2/.m-f3 (fills --motif-1/2/3) · .m-soft (faint fill)
// Use <rasa-motif kind="toranj" draw spin> or call the builders and drawOn() yourself.

const f = (n) => +n.toFixed(2);
const P = (r, a) => [r * Math.sin(a), -r * Math.cos(a)]; // a=0 points up, clockwise
const pts = (arr) => arr.map(([x, y]) => `${f(x)},${f(y)}`).join(" ");
const ring = (n, fn, off = 0) =>
  Array.from({ length: n }, (_, i) => `<g transform="rotate(${f(off + (360 * i) / n)})">${fn(i)}</g>`).join("");
/** a filled shape under its own outline, so drawOn() can draw the line then fade the fill */
const shape = (d, fill = "m-soft", extra = "") =>
  `<path class="${fill} m-fade" d="${d}" ${extra}/><path class="m-line" d="${d}" ${extra}/>`;
const line = (d, extra = "") => `<path class="m-line" d="${d}" ${extra}/>`;
const dot = (x, y, r, cls = "m-f1") => `<circle class="${cls} m-fade" cx="${f(x)}" cy="${f(y)}" r="${f(r)}"/>`;
let uid = 0;

// ---------- primitives ----------
/** almond petal from (0,-y0) up to (0,-y0-L), half-width w */
export const petal = (L, w, y0 = 0) => {
  const b = -y0, t = -y0 - L;
  return `M0,${f(b)} C${f(w)},${f(b - L * 0.3)} ${f(w * 0.6)},${f(b - L * 0.8)} 0,${f(t)} C${f(-w * 0.6)},${f(b - L * 0.8)} ${f(-w)},${f(b - L * 0.3)} 0,${f(b)}Z`;
};
/** star polygon with n points, outer R, inner r */
export const starPath = (n, R, r, rot = 0) =>
  "M" + pts(Array.from({ length: n * 2 }, (_, i) => P(i % 2 ? r : R, rot + (Math.PI * i) / n))) + "Z";
/** islimi split leaf (dahan-e azhdar): base at 0,0, two tips pointing up, length s */
export const leafPath = (s) =>
  `M0,0 C${f(0.35 * s)},${f(-0.2 * s)} ${f(0.62 * s)},${f(-0.55 * s)} ${f(0.42 * s)},${f(-s)} ` +
  `C${f(0.34 * s)},${f(-0.72 * s)} ${f(0.16 * s)},${f(-0.6 * s)} 0,${f(-0.56 * s)} ` +
  `C${f(-0.16 * s)},${f(-0.6 * s)} ${f(-0.34 * s)},${f(-0.72 * s)} ${f(-0.42 * s)},${f(-s)} ` +
  `C${f(-0.62 * s)},${f(-0.55 * s)} ${f(-0.35 * s)},${f(-0.2 * s)} 0,0Z`;

// ---------- motifs ----------
/** برگ اسلیمی */
export const leaf = (s = 60) =>
  shape(leafPath(s), "m-f2") + line(`M0,0 L0,${f(-0.5 * s)}`) + line(leafPath(s * 0.62), `transform="translate(0,${f(-0.12 * s)})"`);

/** گل ختایی: five-petal blossom of radius s */
export const khataei = (s = 20) =>
  ring(5, () => shape(petal(s, s * 0.42, s * 0.18), "m-f2")) +
  ring(5, () => shape(petal(s * 0.55, s * 0.22, s * 0.12), "m-f1"), 36) +
  `<circle class="m-f3 m-fade" r="${f(s * 0.2)}"/><circle class="m-line" r="${f(s * 0.2)}"/>`;

/** شمسه: n-point sunburst rosette of radius R */
export const shamseh = (R = 100, n = 16) =>
  ring(n, () => shape(petal(R * 0.2, R * 0.055, R * 1.02), "m-f1"), 180 / n) +
  shape(starPath(n, R, R * 0.74), "m-soft") +
  shape(starPath(n / 2, R * 0.66, R * 0.42, Math.PI / n), "m-f2") +
  ring(n / 2, () => shape(petal(R * 0.26, R * 0.07, R * 0.12), "m-f1")) +
  `<circle class="m-f3 m-fade" r="${f(R * 0.14)}"/><circle class="m-line" r="${f(R * 0.14)}"/>` +
  `<circle class="m-line" r="${f(R * 0.86)}" stroke-dasharray="1 ${f(R * 0.05)}"/>`;

/** گل شاه‌عباسی (palmette), base at 0,0 growing up to -s */
export const shahAbbasi = (s = 100) => {
  let g = "";
  for (let k = -4; k <= 4; k++) g += `<g transform="rotate(${k * 19})">${shape(petal(s * (0.98 - Math.abs(k) * 0.07), s * 0.15, s * 0.06), "m-soft")}</g>`;
  for (let k = -2; k <= 2; k++) g += `<g transform="rotate(${k * 22})">${shape(petal(s * 0.66, s * 0.12, s * 0.08), "m-f2")}</g>`;
  for (let k = -1; k <= 1; k++) g += `<g transform="rotate(${k * 20})">${shape(petal(s * 0.42, s * 0.08, s * 0.1), "m-f1")}</g>`;
  // the cup: two curling sepals, mirrored (symmetry is the rule)
  const cup = `M0,${f(0.08 * s)} C${f(-0.3 * s)},${f(0.14 * s)} ${f(-0.52 * s)},${f(-0.04 * s)} ${f(-0.44 * s)},${f(-0.22 * s)} C${f(-0.38 * s)},${f(-0.34 * s)} ${f(-0.24 * s)},${f(-0.28 * s)} ${f(-0.27 * s)},${f(-0.18 * s)}`;
  g += line(cup) + line(cup, `transform="scale(-1,1)"`);
  g += `<circle class="m-f3 m-fade" cy="${f(-0.12 * s)}" r="${f(0.13 * s)}"/><circle class="m-line" cy="${f(-0.12 * s)}" r="${f(0.13 * s)}"/>`;
  for (let k = 0; k < 7; k++) { const [x, y] = P(s * 0.88, ((k - 3) * 19 * Math.PI) / 180); g += dot(x, y, s * 0.022); }
  return g;
};

/** بته‌جقه (boteh), centred, height ≈ 1.3·s */
export const boteh = (s = 100) => {
  const k = s / 100;
  const d = `M0,50 C-38,50 -50,12 -36,-18 C-24,-44 4,-56 18,-82 C24,-62 44,-42 44,-2 C44,30 28,50 0,50Z`;
  let g = `<g transform="scale(${f(k)})">`;
  g += shape(d, "m-soft");
  g += `<g transform="translate(3,7) scale(.72)">${shape(d, "m-f2")}</g>`;
  g += `<g transform="translate(5,13) scale(.44)">${shape(d, "m-f1")}</g>`;
  g += `<g transform="translate(4,18)">${khataei(9)}</g>`;
  // pearl chain around the outline
  for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; g += dot(2 + Math.sin(a) * 52, 6 - Math.cos(a) * 58, 1.6); }
  return g + "</g>";
};

/** ترنج فرش: lobed, vertically stretched carpet medallion with pendants */
export const toranj = (R = 200) => {
  const lobes = (r, amp, n = 16) =>
    "M" + pts(Array.from({ length: 160 }, (_, i) => { const a = (i / 160) * Math.PI * 2; const rr = r * (1 + amp * Math.cos(n * a)); return [rr * Math.sin(a), -rr * Math.cos(a)]; })) + "Z";
  let g = `<g transform="scale(1,1.22)">`;
  g += shape(lobes(R, 0.045), "m-soft");
  g += line(lobes(R * 0.93, 0.045));
  g += ring(32, () => dot(0, -R * 0.965, R * 0.011));
  g += ring(16, () => shape(petal(R * 0.3, R * 0.06, R * 0.55), "m-soft"), 11.25);
  g += ring(8, () => `<g transform="translate(0,${f(-R * 0.5)}) rotate(180)">${leaf(R * 0.2)}</g>`);
  g += ring(8, () => `<g transform="translate(0,${f(-R * 0.75)})">${khataei(R * 0.055)}</g>`, 22.5);
  g += `</g>`;
  g += `<g class="m-spin">${shamseh(R * 0.36, 16)}</g>`;
  // سرترنج: pendants top and bottom (mirror)
  g += `<g transform="translate(0,${f(-R * 1.2)})">${shahAbbasi(R * 0.3)}</g>`;
  g += `<g transform="translate(0,${f(R * 1.2)}) rotate(180)">${shahAbbasi(R * 0.3)}</g>`;
  return g;
};

/** ساقه‌ی اسلیمی: a wave stem with spiral scrolls, leaves and blossoms, from x=0 to width */
export const vine = (width = 600, A = 40, period = 200) => {
  let stem = "M0,0";
  for (let x = 4; x <= width; x += 4) stem += ` L${x},${f(A * Math.sin((2 * Math.PI * x) / period))}`;
  let g = line(stem);
  const r0 = A * 0.9;
  for (let i = 0, x = period / 4; x < width - period / 8; i++, x += period / 2) {
    const up = i % 2 === 0, py = up ? -A : A;
    const cx = x, cy = py + (up ? -r0 : r0), th0 = up ? Math.PI / 2 : -Math.PI / 2, dir = up ? 1 : -1;
    let s = "";
    for (let t = 0; t <= 1.0001; t += 0.02) {
      const th = th0 + dir * t * 2.3 * Math.PI, r = r0 * (1 - 0.78 * t);
      s += (t ? " L" : "M") + f(cx + r * Math.cos(th)) + "," + f(cy + r * Math.sin(th));
    }
    g += line(s);
    g += `<g transform="translate(${f(cx)},${f(cy)})">${khataei(A * 0.18)}</g>`;
    g += `<g transform="translate(${f(x - period / 4)},0) rotate(${up ? 135 : 45})">${leaf(A * 0.75)}</g>`;
  }
  return g;
};

// ---------- patterns (fill any area) ----------
/** گره‌چینی خاتم: 8-point stars and crosses. Returns {defs, id}. */
export const girihPattern = (s = 80) => {
  const id = "rk-girih-" + ++uid, R = s * 0.36, c = s / 2;
  const st = (x, y) => `<path class="m-line" transform="translate(${x},${y})" d="${starPath(8, R, R * 0.7654, Math.PI / 8)}"/>` +
    `<path class="m-line" transform="translate(${x},${y})" d="${starPath(8, R * 0.52, R * 0.4, Math.PI / 8)}"/>`;
  let body = st(c, c);
  for (const [x, y] of [[0, 0], [s, 0], [0, s], [s, s]]) body += st(x, y);
  body += `<path class="m-line" d="M${c},0 L${c},${f(c - R)} M${c},${s} L${c},${f(c + R)} M0,${c} L${f(c - R)},${c} M${s},${c} L${f(c + R)},${c}"/>`;
  return { id, defs: `<pattern id="${id}" width="${s}" height="${s}" patternUnits="userSpaceOnUse">${body}</pattern>` };
};
/** حاشیه‌ی فرش: a repeating band of boteh and blossoms. Returns {defs, id, h}. */
export const borderPattern = (h = 48) => {
  const id = "rk-border-" + ++uid, w = h * 1.5;
  const body = `<g transform="translate(${f(w * 0.32)},${f(h / 2)}) rotate(90) scale(${f(h / 150)})">${boteh(100)}</g>` +
    `<g transform="translate(${f(w * 0.82)},${f(h / 2)})">${khataei(h * 0.17)}</g>`;
  return { id, h, defs: `<pattern id="${id}" width="${f(w)}" height="${h}" patternUnits="userSpaceOnUse">${body}</pattern>` };
};

// ---------- render + animate ----------
const VIEW = {
  shamseh: [-125, -125, 250, 250, () => shamseh(100)],
  toranj: [-260, -330, 520, 660, () => toranj(200)],
  "shah-abbasi": [-110, -115, 220, 150, () => shahAbbasi(100)],
  boteh: [-70, -100, 140, 170, () => boteh(100)],
  leaf: [-40, -66, 80, 72, () => leaf(60)],
  khataei: [-26, -26, 52, 52, () => khataei(20)],
  vine: [-10, -100, 620, 200, () => vine(600, 40, 200)],
};
/** full <svg> for a motif kind */
export function motifSVG(kind = "shamseh", { label = "", tiles = 3 } = {}) {
  if (kind === "girih" || kind === "border") {
    const p = kind === "girih" ? girihPattern(80) : borderPattern(48);
    const G = 80 * tiles, H = kind === "girih" ? G : 64;
    const band = kind === "border" ? `<path class="m-line" d="M0,4 H2000 M0,${H - 4} H2000"/>` : "";
    if (kind === "border") p.defs = p.defs.replace("<pattern ", '<pattern y="8" ');
    const rect = kind === "border" ? `<rect x="0" y="8" width="100%" height="${H - 16}" fill="url(#${p.id})"/>` : `<rect width="100%" height="100%" fill="url(#${p.id})"/>`;
    return `<svg class="rk-motif" viewBox="0 0 ${kind === "girih" ? G : 2000} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label || kind}"><defs>${p.defs}</defs>${rect}${band}</svg>`;
  }
  const [x, y, w, h, fn] = VIEW[kind] || VIEW.shamseh;
  return `<svg class="rk-motif" viewBox="${x} ${y} ${w} ${h}" role="img" aria-label="${label || kind}">${fn()}</svg>`;
}

const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** draw every .m-line like a pen, then fade the fills in. Returns a Promise. */
export function drawOn(root, { duration = 2400, stagger = 6, maxDelay = 1400 } = {}) {
  const lines = [...root.querySelectorAll(".m-line")];
  const fills = [...root.querySelectorAll(".m-fade")];
  if (reduce()) return Promise.resolve();
  const anims = [];
  lines.forEach((el, i) => {
    let L = 0;
    try { L = el.getTotalLength(); } catch { /* not a geometry */ }
    if (!L) return;
    el.style.strokeDasharray = `${L} ${L}`;
    anims.push(el.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }],
      { duration, delay: Math.min(i * stagger, maxDelay), easing: "cubic-bezier(.65,0,.35,1)", fill: "backwards" }).finished
      .then(() => { el.style.strokeDasharray = ""; }));
  });
  fills.forEach((el, i) => anims.push(el.animate([{ opacity: 0 }, { opacity: 1 }],
    { duration: 900, delay: duration * 0.55 + Math.min(i * 4, maxDelay), easing: "ease-out", fill: "backwards" }).finished));
  return Promise.all(anims);
}

/** <rasa-motif kind="toranj|shamseh|shah-abbasi|boteh|leaf|khataei|vine|girih|border" draw spin tiles="3"> */
class RasaMotif extends HTMLElement {
  static get observedAttributes() { return ["kind"]; }
  connectedCallback() { this.render(); }
  attributeChangedCallback() { if (this.isConnected) this.render(); }
  render() {
    this.innerHTML = motifSVG(this.getAttribute("kind") || "shamseh", { label: this.getAttribute("label") || "", tiles: +this.getAttribute("tiles") || 3 });
    if (this.hasAttribute("spin")) this.classList.add("rk-spin");
    if (this.hasAttribute("draw")) {
      const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { io.disconnect(); drawOn(this); } }, { threshold: 0.2 });
      io.observe(this);
    }
  }
  redraw() { drawOn(this); }
}
if (!customElements.get("rasa-motif")) customElements.define("rasa-motif", RasaMotif);
