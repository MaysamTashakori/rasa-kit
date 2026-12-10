// Rasa Kit · brand.js — brand-book building blocks for any mark. MIT.
//   constructionSVG(opts) · clearspaceSVG(opts)      construction sheet and clear space over a knot
//   chips(el, colours)                                colour chips with HEX / RGB / CMYK, copy on click
//   <rasa-seal text="…" sub="…" preset="seal" stamp>  round seal: text on a circular path, a knot at the heart
//   <rasa-lockup layout="stack|row" name="…" sub="…">  mark + name, every text line one shared width
//   mockup(kind, brand)                               business card, letterhead, envelope, sign, app icon, stamp, tag
//   downloadSVG(el, name) · downloadPNG(el, name, px)  export any inline SVG mark with its colours resolved
//   wire(root)                                        enhances [data-rb-download] buttons and [data-rb-chips] blocks
import { knotSVG, knotPaths, drawKnot } from "./knot.js";
import { num } from "./i18n.js";
import { toast } from "./motion.js";

const f2 = (n) => +n.toFixed(2);
const TAU = Math.PI * 2;
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
let uid = 0;

// ---------- shared defs: gold foil, paper grain ----------
function ensureDefs() {
  if (document.getElementById("rb-defs")) return;
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.id = "rb-defs"; s.setAttribute("aria-hidden", "true"); s.setAttribute("width", "0"); s.setAttribute("height", "0");
  s.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
  // knot space is ±120, so one user-space gradient reads as one sheet of foil across every strand piece
  s.innerHTML = `<defs><linearGradient id="rb-foil" gradientUnits="userSpaceOnUse" x1="-120" y1="-120" x2="120" y2="120">
    <stop offset="0" stop-color="#8a6a24"/><stop offset=".3" stop-color="#e6cf8e"/><stop offset=".48" stop-color="#fff4d2"/>
    <stop offset=".66" stop-color="#c9a24c"/><stop offset="1" stop-color="#7c5d1f"/></linearGradient>
    <filter id="rb-ink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" result="d"/><feComponentTransfer in="n" result="m"><feFuncA type="table" tableValues="0 0 .9 1"/></feComponentTransfer>
    <feComposite in="d" in2="m" operator="in"/></filter></defs>`;
  document.body.prepend(s);
}

// ---------- construction + clear space ----------
const hair = 'style="stroke:var(--rb-guide,var(--hair,var(--accent)));fill:none"';
/** knot (faded) + grid, circles, symmetry axes and radii, drawn as gold hairlines */
export function constructionSVG(opts = {}) {
  const G = knotPaths(opts), { o } = G, [x, y, w] = G.viewBox, m = -x;
  let g = "";
  for (let v = -100; v <= 100; v += 20) g += `<path d="M${v} ${y}V${y + w}M${x} ${v}H${x + w}" ${hair} stroke-width=".3" opacity=".7"/>`;
  const L = o.twin ? o.n * 2 : o.n;
  for (let i = 0; i < L; i++) { const a = (TAU * i) / L; g += `<path d="M0 0L${f2(m * Math.sin(a))} ${f2(-m * Math.cos(a))}" ${hair} stroke-width=".45" stroke-dasharray="2 2"/>`; }
  const radii = [[100, "R"], [o.inner * 100, "r"], [G.free, "c"]];
  if (o.twin) radii.push([o.short * 100, "s"]);
  if (o.ring) radii.push([o.ring * 100, "o"]);
  radii.forEach(([r, k]) => { g += `<circle r="${f2(r)}" ${hair} stroke-width=".7"/><text x="${f2(r * 0.71 + 2)}" y="${f2(-r * 0.71 - 2)}" class="rb-cs-l">${k}</text>`; });
  g += G.crossings.map((c) => `<circle cx="${c.x}" cy="${c.y}" r="1.6" style="fill:var(--rb-guide,var(--accent))"/>`).join("");
  return `<svg class="rb-construction" viewBox="${x} ${y} ${w} ${w}" role="img" aria-label="construction" style="direction:ltr">` +
    `<g opacity=".22">${knotSVG(opts).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "")}</g>${g}</svg>`;
}
/** clear space: the unit x is the height of the knot's heart; keep 1x free on every side */
export function clearspaceSVG(opts = {}) {
  const G = knotPaths(opts), [vx, , w] = G.viewBox, X = f2(G.free * 2), m = -vx, M = m + X;
  const tick = (x1, y1, x2, y2, lx, ly) => `<path d="M${x1} ${y1}L${x2} ${y2}" ${hair} stroke-width=".6"/><text x="${lx}" y="${ly}" class="rb-cs-l" text-anchor="middle">x</text>`;
  return `<svg class="rb-clear" viewBox="${-M - 6} ${-M - 6} ${2 * M + 12} ${2 * M + 12}" role="img" aria-label="clear space" style="direction:ltr">` +
    `<rect x="${-M}" y="${-M}" width="${2 * M}" height="${2 * M}" ${hair} stroke-width=".6" stroke-dasharray="3 3"/>` +
    `<rect x="${-m}" y="${-m}" width="${2 * m}" height="${2 * m}" ${hair} stroke-width=".4" opacity=".6"/>` +
    tick(0, -M, 0, -m, 5, f2(-m - X / 2 + 2)) + tick(-M, 0, -m, 0, f2(-m - X / 2), -4) + tick(M, 0, m, 0, f2(m + X / 2), -4) + tick(0, M, 0, m, 5, f2(m + X / 2 + 2)) +
    knotSVG(opts).replace(/^<svg[^>]*viewBox="([^"]+)"[^>]*>/, (_, vb) => `<svg x="${vx}" y="${vx}" width="${w}" height="${w}" viewBox="${vb}">`) + "</svg>";
}

// ---------- colour chips ----------
const hexRgb = (h) => { h = h.replace("#", ""); if (h.length === 3) h = [...h].map((c) => c + c).join(""); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
/** naive (uncalibrated) CMYK, good enough for a brief to the printer */
export const rgbCmyk = ([r, g, b]) => {
  const k = 1 - Math.max(r, g, b) / 255;
  if (k >= 1) return [0, 0, 0, 100];
  return [r, g, b].map((v) => Math.round(((1 - v / 255 - k) / (1 - k)) * 100)).concat(Math.round(k * 100));
};
/** chips(el, [{name:"لاجورد", hex:"#1c3c96", share:30}]) */
export function chips(el, list) {
  el.classList.add("rb-chips");
  el.innerHTML = list.map((c) => {
    const rgb = hexRgb(c.hex), cmyk = rgbCmyk(rgb), dark = rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11 < 140;
    return `<button type="button" class="rb-chip" data-hex="${c.hex}" style="--c:${c.hex}">` +
      `<span class="sw${dark ? " dk" : ""}">${c.share ? `<b class="num">${num(c.share)}٪</b>` : ""}</span>` +
      `<span class="meta"><b>${esc(c.name)}</b><code>${c.hex.toUpperCase()}</code><small>RGB ${rgb.join(" ")}</small><small>CMYK ${cmyk.join(" ")}</small></span></button>`;
  }).join("");
  el.onclick = async (e) => {
    const b = e.target.closest(".rb-chip"); if (!b) return;
    try { await navigator.clipboard.writeText(b.dataset.hex.toUpperCase()); } catch { /* insecure context */ }
    b.classList.remove("copied"); void b.offsetWidth; b.classList.add("copied");
    toast(b.dataset.hex.toUpperCase());
  };
}

// ---------- seal ----------
/** round seal SVG. opts: text, sub, preset (knot), font, stamp */
export function sealSVG({ text = "", sub = "", preset = "seal", font = "", stamp = false, knot = {} } = {}) {
  const id = "rb-seal-" + ++uid, R1 = 190, R2 = 182, Rt = 158, Rb = 158, R3 = 128;
  const ink = "var(--seal-ink,var(--pri))";
  const star = (cx, cy, r) => "M" + Array.from({ length: 16 }, (_, i) => { const a = (Math.PI * i) / 8, rr = i % 2 ? r * 0.42 : r; return f2(cx + rr * Math.sin(a)) + " " + f2(cy - rr * Math.cos(a)); }).join("L") + "Z";
  const k = knotSVG({ preset, ...knot }).replace(/^<svg[^>]*viewBox="([^"]+)"[^>]*>/, (_, vb) => `<svg x="-116" y="-116" width="232" height="232" viewBox="${vb}">`);
  return `<svg class="rb-seal-svg" viewBox="-200 -200 400 400" role="img" aria-label="${esc(text)}" style="direction:ltr${font ? `;--seal-font:${esc(font)}` : ""}"${stamp ? ` filter="url(#rb-ink)"` : ""}>` +
    `<defs><path id="${id}-t" d="M${-Rt} 0A${Rt} ${Rt} 0 0 1 ${Rt} 0"/><path id="${id}-b" d="M${-Rb} 0A${Rb} ${Rb} 0 0 0 ${Rb} 0"/></defs>` +
    `<g style="fill:none;stroke:${ink}"><circle r="${R1}" stroke-width="3"/><circle r="${R2}" stroke-width="1"/><circle r="${R3}" stroke-width="1"/>` +
    `<circle r="${R3 - 7}" stroke-width="2" stroke-dasharray="0 7.9" stroke-linecap="round"/></g>` +
    `<g style="fill:${ink}"><path d="${star(-Rt - 4, 0, 9)}"/><path d="${star(Rt + 4, 0, 9)}"/>` +
    `<text class="rb-seal-t" text-anchor="middle" dominant-baseline="central"><textPath href="#${id}-t" startOffset="50%">${esc(text)}</textPath></text>` +
    (sub ? `<text class="rb-seal-s" text-anchor="middle" dominant-baseline="central"><textPath href="#${id}-b" startOffset="50%">${esc(sub)}</textPath></text>` : "") +
    `</g><g class="rb-seal-k">${k}</g></svg>`;
}
class RasaSeal extends HTMLElement {
  static get observedAttributes() { return ["text", "sub", "preset", "font", "stamp"]; }
  connectedCallback() { ensureDefs(); this.render(); }
  attributeChangedCallback() { if (this.isConnected) this.render(); }
  render() {
    this.innerHTML = sealSVG({ text: this.getAttribute("text") || "", sub: this.getAttribute("sub") || "", preset: this.getAttribute("preset") || "seal",
      font: this.getAttribute("font") || "", stamp: this.hasAttribute("stamp") });
  }
}

// ---------- lockup ----------
/** every text line takes the width of the name: the sub line is tracked out to match */
export function fitLockup(el) {
  const name = el.querySelector(".rb-name b"), sub = el.querySelector(".rb-name small");
  if (!name || !sub) return;
  sub.style.letterSpacing = "0px";
  const n = sub.textContent.length, gap = (name.getBoundingClientRect().width - sub.getBoundingClientRect().width) / Math.max(1, n - 1);
  sub.style.letterSpacing = Math.max(0, gap) + "px";
  sub.style.marginInlineEnd = -Math.max(0, gap) + "px"; // the last letter carries no trailing track
}
class RasaLockup extends HTMLElement {
  static get observedAttributes() { return ["layout", "name", "sub", "preset"]; }
  connectedCallback() { this.render(); document.fonts?.ready.then(() => fitLockup(this)); new ResizeObserver(() => fitLockup(this)).observe(this); }
  attributeChangedCallback() { if (this.isConnected) this.render(); }
  render() {
    const layout = this.getAttribute("layout") === "row" ? "row" : "stack";
    this.className = "rb-lockup " + layout;
    this.innerHTML = `<rasa-knot preset="${esc(this.getAttribute("preset") || "rasa")}" label="${esc(this.getAttribute("name") || "")}"></rasa-knot>` +
      (layout === "row" ? `<i class="rb-rule" aria-hidden="true"></i>` : "") +
      `<span class="rb-name"><b>${esc(this.getAttribute("name") || "")}</b><small>${esc(this.getAttribute("sub") || "")}</small></span>`;
    requestAnimationFrame(() => fitLockup(this));
  }
}

// ---------- mockups ----------
/** HTML for one mockup scene. kinds: card, card-back, letterhead, envelope, sign, app, stamp, tag
 *  brand: {name, sub, preset, line1, line2, web} */
export function mockup(kind, b = {}) {
  ensureDefs();
  const p = esc(b.preset || "rasa"), name = esc(b.name || ""), sub = esc(b.sub || "");
  const lock = (cls = "") => `<span class="rb-m-lock ${cls}"><rasa-knot preset="${p}"></rasa-knot><b>${name}</b><small>${sub}</small></span>`;
  const lines = (n) => `<span class="rb-m-lines">${"<i></i>".repeat(n)}</span>`;
  const S = {
    card: `<div class="rb-obj rb-card-f foil">${lock()}</div>`,
    "card-back": `<div class="rb-obj rb-card-b paper"><span class="rb-m-mark"><rasa-knot preset="${p}"></rasa-knot></span><span class="rb-m-info"><b>${esc(b.line1 || "")}</b><small>${esc(b.line2 || "")}</small><small class="latin">${esc(b.web || "")}</small></span></div>`,
    letterhead: `<div class="rb-obj rb-a4 paper">${lock("sm")}<i class="rb-m-hair"></i>${lines(9)}<i class="rb-m-hair foot"></i></div>`,
    envelope: `<div class="rb-obj rb-env paper"><i class="rb-env-flap"></i><span class="rb-m-mark"><rasa-knot preset="${p}"></rasa-knot></span>${lines(3)}</div>`,
    sign: `<div class="rb-obj rb-sign foil"><i class="sc"></i><i class="sc"></i><i class="sc"></i><i class="sc"></i>${lock()}</div>`,
    app: `<div class="rb-obj rb-phone"><span class="rb-apps">${"<i></i>".repeat(4)}<span class="rb-app foil"><rasa-knot preset="${p}"></rasa-knot></span>${"<i></i>".repeat(4)}</span><small class="rb-app-l">${name}</small></div>`,
    stamp: `<div class="rb-obj rb-stamp-paper paper">${lines(6)}<rasa-seal class="rb-stamp" stamp text="${name}" sub="${sub}" preset="${p}"></rasa-seal></div>`,
    tag: `<div class="rb-obj rb-tag paper"><svg class="rb-string" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path d="M50 60C46 34 70 20 92 -4M50 60C54 30 22 22 6 -4"/></svg><i class="rb-hole"></i><span class="rb-m-mark blind"><rasa-knot preset="${p}"></rasa-knot></span><b>${name}</b></div>`,
  };
  return `<div class="rb-scene ${kind}">${S[kind] || ""}</div>`;
}

// ---------- download ----------
const PAINT = ["fill", "stroke", "stop-color", "opacity", "fill-opacity", "stroke-opacity"];
/** a standalone copy of an inline SVG with every CSS variable resolved to a real colour */
export function standaloneSVG(svg) {
  const clone = svg.cloneNode(true), src = [svg, ...svg.querySelectorAll("*")], dst = [clone, ...clone.querySelectorAll("*")];
  src.forEach((el, i) => {
    const cs = getComputedStyle(el), d = dst[i];
    const props = el.tagName === "text" || el.tagName === "textPath" ? [...PAINT, "font-family", "font-size", "font-weight", "letter-spacing"] : PAINT;
    for (const p of props) { const v = cs.getPropertyValue(p); if (v) d.setAttribute(p, v); }
    d.removeAttribute("style"); d.removeAttribute("class");
  });
  // pull in any gradient/filter the mark points to (foil, ink)
  const refs = new Set((clone.outerHTML.match(/url\(["']?#([\w-]+)/g) || []).map((s) => s.replace(/url\(["']?#/, "")));
  let defs = "";
  refs.forEach((id) => { if (!clone.querySelector("#" + id)) { const n = document.getElementById(id); if (n) defs += n.outerHTML; } });
  if (defs) clone.insertAdjacentHTML("afterbegin", `<defs>${defs}</defs>`);
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  const vb = clone.getAttribute("viewBox")?.split(/[ ,]+/).map(Number);
  if (vb && !clone.getAttribute("width")) { clone.setAttribute("width", vb[2]); clone.setAttribute("height", vb[3]); }
  return '<?xml version="1.0" encoding="UTF-8"?>\n' + clone.outerHTML;
}
const save = (blob, name) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
const svgOf = (el) => (el.tagName?.toLowerCase() === "svg" ? el : el.querySelector("svg"));
/** save an inline SVG mark as a standalone .svg file, colours resolved */
export function downloadSVG(el, name = "mark") { save(new Blob([standaloneSVG(svgOf(el))], { type: "image/svg+xml" }), name + ".svg"); }
/** save an inline SVG mark as a PNG of `px` pixels, optional background */
export function downloadPNG(el, name = "mark", px = 1024, bg = "") {
  return new Promise((res) => {
    const img = new Image(), url = URL.createObjectURL(new Blob([standaloneSVG(svgOf(el))], { type: "image/svg+xml" }));
    img.onload = () => {
      const c = document.createElement("canvas"); c.width = c.height = px;
      const g = c.getContext("2d"); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, px, px); }
      g.drawImage(img, 0, 0, px, px); URL.revokeObjectURL(url);
      c.toBlob((b) => { save(b, name + ".png"); res(); }, "image/png");
    };
    img.src = url;
  });
}

/** <button data-rb-download="#target" data-format="svg|png" data-name="rasa-mark" data-px="1024"> */
export function wire(root = document) {
  ensureDefs();
  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-rb-download]"); if (!b) return;
    const t = document.querySelector(b.dataset.rbDownload); if (!t) return;
    const name = b.dataset.name || "mark";
    if (b.dataset.format === "png") downloadPNG(t, name, +b.dataset.px || 1024, b.dataset.bg || ""); else downloadSVG(t, name);
  });
  root.querySelectorAll("[data-rb-chips]").forEach((el) => { try { chips(el, JSON.parse(el.dataset.rbChips)); } catch { /* bad JSON */ } });
}

export { drawKnot };
if (!customElements.get("rasa-seal")) customElements.define("rasa-seal", RasaSeal);
if (!customElements.get("rasa-lockup")) customElements.define("rasa-lockup", RasaLockup);
