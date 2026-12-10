// Rasa Kit · map.js — the interactive Iran map: provinces, cities, districts. MIT.
// Load map.css after kit.css.
//
//   const map = await iranMap(el, {
//     provinces: "data/iran-provinces.json",     // shapes (geoBoundaries, ODbL)
//     divisions: "data/iran-divisions.json",     // names, ISO codes, capitals, cities
//     value: (p) => p.visits,                    // optional: choropleth
//     pins: true,                                // city dots
//     onPick(province)                           // { k, fa, iso, capital, cities }
//   });
//   map.select("Tehran") · map.zoomTo("Isfahan") · map.reset() · map.setValues(fn)
//
// Provinces are real <path> shapes with a role="button" and a title, so the map is
// usable by keyboard and readable by a screen reader. No external map library.
import { register, t, num } from "./i18n.js";

register({
  fa: { mpProvince: "استان", mpCapital: "مرکز", mpCity: "شهر", mpCode: "کد", mpPick: "یک استان را انتخاب کن",
    mpZoom: "بزرگ‌نمایی", mpReset: "نمای کامل", mpCities: "شهرها", mpCount: "استان", mpSearch: "جست‌وجوی استان یا شهر",
    mpNone: "چیزی پیدا نشد", mpValue: "مقدار", mpAttrib: "شکل‌ها: OpenStreetMap · ODbL" },
  ar: { mpProvince: "المحافظة", mpCapital: "المركز", mpCity: "مدينة", mpCode: "الرمز", mpPick: "اختر محافظة",
    mpZoom: "تكبير", mpReset: "عرض كامل", mpCities: "المدن", mpCount: "محافظة", mpSearch: "ابحث عن محافظة أو مدينة",
    mpNone: "لا نتيجة", mpValue: "القيمة", mpAttrib: "الأشكال: OpenStreetMap · ODbL" },
  en: { mpProvince: "Province", mpCapital: "Capital", mpCity: "City", mpCode: "Code", mpPick: "Pick a province",
    mpZoom: "Zoom", mpReset: "Whole country", mpCities: "Cities", mpCount: "provinces", mpSearch: "Search a province or city",
    mpNone: "Nothing found", mpValue: "Value", mpAttrib: "Shapes: OpenStreetMap · ODbL" },
});

const NS = "http://www.w3.org/2000/svg";
const el = (n, a = {}) => {
  const e = document.createElementNS(NS, n);
  for (const [k, v] of Object.entries(a)) e.setAttribute(k, v);
  return e;
};
const cache = new Map();
const loadJSON = async (url) => {
  if (cache.has(url)) return cache.get(url);
  const p = fetch(url).then((r) => {
    if (!r.ok) throw new Error(`${url} → ${r.status}`);
    return r.json();
  });
  cache.set(url, p);
  return p;
};

/** bounding box of a province's polygons, in lon/lat */
function bbox(polys) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const ring of polys) for (const [x, y] of ring) {
    if (x < x0) x0 = x; if (y < y0) y0 = y;
    if (x > x1) x1 = x; if (y > y1) y1 = y;
  }
  return { x0, y0, x1, y1 };
}

const pathOf = (polys) => polys.map((ring) => ring.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(3)} ${y.toFixed(3)}`).join(" ") + "Z").join(" ");

export async function iranMap(host, o = {}) {
  if (!host) return null;
  host.classList.add("rk-map");
  const shapesUrl = o.provinces || "data/iran-provinces.json";
  const divUrl = o.divisions || "data/iran-divisions.json";
  const [shapes, divisions] = await Promise.all([loadJSON(shapesUrl), loadJSON(divUrl).catch(() => ({ provinces: [] }))]);
  const meta = new Map((divisions.provinces || []).map((p) => [p.k, p]));

  // one viewBox over every province, latitude flipped
  let X0 = 1e9, Y0 = 1e9, X1 = -1e9, Y1 = -1e9;
  const boxes = new Map();
  for (const s of shapes) {
    const b = bbox(s.polys);
    boxes.set(s.k, b);
    X0 = Math.min(X0, b.x0); Y0 = Math.min(Y0, b.y0);
    X1 = Math.max(X1, b.x1); Y1 = Math.max(Y1, b.y1);
  }
  const PAD = 0.35;
  const W = 1000;
  const scale = (W - PAD * 2 * 10) / (X1 - X0);
  const H = Math.round((Y1 - Y0) * scale + PAD * 2 * 10);
  const px = (lon) => ((lon - X0) * scale + PAD * 10).toFixed(2);
  const py = (lat) => ((Y1 - lat) * scale + PAD * 10).toFixed(2);

  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "group", "aria-label": o.label || t("mpProvince") });
  const gShapes = el("g", { class: "g-shapes" });
  const gPins = el("g", { class: "g-pins" });
  const gLabel = el("g", { class: "g-labels" });

  const state = { selected: null, values: o.value || null, showPins: o.pins !== false, cityFilter: null };

  const ramp = (v, min, max) => {
    const p = max > min ? (v - min) / (max - min) : 0.5;
    // five steps of brand tint, never a rainbow
    const step = Math.min(4, Math.max(0, Math.round(p * 4)));
    return `color-mix(in oklch, var(--pri) ${[8, 22, 38, 56, 74][step]}%, var(--card))`;
  };

  const valueList = () => {
    if (typeof state.values !== "function") return [];
    return shapes.map((s) => Number(state.values({ ...s, ...(meta.get(s.k) || {}), k: s.k })) || 0).filter(Number.isFinite);
  };

  function paint() {
    const vals = valueList();
    const min = vals.length ? Math.min(...vals) : 0, max = vals.length ? Math.max(...vals) : 1;
    gShapes.querySelectorAll(".rk-mp").forEach((p) => {
      const k = p.dataset.k;
      if (vals.length) {
        const v = Number(state.values({ ...(shapes.find((s) => s.k === k) || {}), ...(meta.get(k) || {}), k })) || 0;
        p.style.fill = ramp(v, min, max);
        p.dataset.v = String(v);
      }
      p.classList.toggle("on", state.selected === k);
      p.classList.toggle("off", Boolean(state.selected) && state.selected !== k);
    });
  }

  for (const s of shapes) {
    const m = meta.get(s.k) || {};
    const p = el("path", {
      d: pathOf(s.polys),
      class: "rk-mp",
      "data-k": s.k,
      tabindex: "0",
      role: "button",
      "aria-label": `${m.fa || s.fa || s.k}`,
    });
    const title = el("title");
    title.textContent = `${m.fa || s.fa || s.k}${m.iso ? " · " + m.iso : ""}`;
    p.append(title);
    gShapes.append(p);

    // label at the shape's centre when there is room
    const b = boxes.get(s.k);
    const label = el("text", {
      x: px((b.x0 + b.x1) / 2), y: py((b.y0 + b.y1) / 2),
      class: "rk-ml" + ((b.x1 - b.x0) > 4.5 ? " big" : ""),
      "data-k": s.k,
    });
    label.textContent = m.fa || s.fa || s.k;
    gLabel.append(label);
  }

  function pinsFor(keys) {
    gPins.replaceChildren();
    if (!state.showPins) return;
    const list = keys
      ? keys.map((k) => meta.get(k)).filter(Boolean).flatMap((m) => (m.cities || []).map((c) => ({ ...c, province: m.k, cap: c.fa === m.capital?.fa })))
      : (divisions.provinces || []).flatMap((m) => (m.capital ? [{ ...m.capital, province: m.k, cap: true }] : []));
    for (const c of list) {
      if (!Number.isFinite(c.lat) || !Number.isFinite(c.lon)) continue;
      const g = el("g", { class: "rk-pin" + (c.cap ? " cap" : ""), "data-p": c.province, "data-c": c.fa, tabindex: "0", role: "button" });
      const cx = px(c.lon), cy = py(c.lat);
      if (c.cap) g.append(el("circle", { cx, cy, r: 5, class: "halo" }));
      g.append(el("circle", { cx, cy, r: c.cap ? 5.5 : 4 }));
      const tx = el("text", { x: cx, y: Number(cy) - 10 });
      tx.textContent = c.fa;
      g.append(tx);
      const ti = el("title");
      ti.textContent = `${c.fa} · ${meta.get(c.province)?.fa || ""}`;
      g.append(ti);
      gPins.append(g);
    }
  }

  const tip = document.createElement("div");
  tip.className = "rk-map-tip";
  const stage = document.createElement("div");
  stage.className = "rk-map-stage";
  stage.append(svg, tip);
  svg.append(gShapes, gPins, gLabel);
  host.prepend(stage);

  // tools
  const tools = document.createElement("div");
  tools.className = "rk-map-tools";
  tools.innerHTML = `
    <button type="button" data-z="in" aria-label="${t("mpZoom")}">+</button>
    <button type="button" data-z="out" aria-label="${t("mpReset")}">−</button>
    <button type="button" data-z="all" aria-label="${t("mpReset")}">⌂</button>`;
  stage.append(tools);

  const attrib = document.createElement("div");
  attrib.className = "pcb-silk";
  attrib.textContent = "IRAN · ADM1";
  stage.append(attrib);

  let zoom = 1, tx = 0, ty = 0;
  const applyZoom = () => {
    svg.style.transform = `translate(${tx}px,${ty}px) scale(${zoom})`;
    svg.classList.toggle("zoomed", zoom !== 1 || tx !== 0 || ty !== 0);
  };
  tools.addEventListener("click", (e) => {
    const z = e.target.closest("[data-z]")?.dataset.z;
    if (!z) return;
    if (z === "in") zoom = Math.min(6, zoom * 1.5);
    if (z === "out") zoom = Math.max(1, zoom / 1.5);
    if (z === "all") { zoom = 1; tx = 0; ty = 0; }
    applyZoom();
  });

  function showTip(evt, html) {
    const r = stage.getBoundingClientRect();
    tip.innerHTML = html;
    tip.classList.add("on");
    const x = (evt.clientX ?? r.left + r.width / 2) - r.left;
    const y = (evt.clientY ?? r.top + r.height / 2) - r.top;
    tip.style.insetInlineStart = `${Math.max(6, Math.min(r.width - 150, x + 12))}px`;
    tip.style.insetBlockStart = `${Math.max(6, y - 44)}px`;
  }
  const hideTip = () => tip.classList.remove("on");

  gShapes.addEventListener("pointermove", (e) => {
    const p = e.target.closest(".rk-mp");
    if (!p) return;
    const m = meta.get(p.dataset.k) || {};
    const v = p.dataset.v;
    showTip(e, `<b>${m.fa || p.dataset.k}</b><small>${t("mpCapital")}: ${m.capital?.fa || "…"}${m.iso ? ` · ${m.iso}` : ""}${v ? ` · ${t("mpValue")}: ${num(Number(v))}` : ""}</small>`);
  });
  gShapes.addEventListener("pointerleave", hideTip);

  gPins.addEventListener("pointermove", (e) => {
    const p = e.target.closest(".rk-pin");
    if (!p) return;
    showTip(e, `<b>${p.dataset.c}</b><small>${meta.get(p.dataset.p)?.fa || ""}</small>`);
  });
  gPins.addEventListener("pointerleave", hideTip);

  function select(k) {
    state.selected = k;
    paint();
    pinsFor(k ? [k] : null);
    const m = meta.get(k);
    host.dispatchEvent(new CustomEvent("map:pick", { detail: m || { k } }));
    if (o.onPick) o.onPick(m || { k });
  }

  gShapes.addEventListener("click", (e) => {
    const p = e.target.closest(".rk-mp");
    if (p) select(p.dataset.k === state.selected ? null : p.dataset.k);
  });
  gShapes.addEventListener("keydown", (e) => {
    const p = e.target.closest(".rk-mp");
    if (!p) return;
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(p.dataset.k); }
  });
  gPins.addEventListener("click", (e) => {
    const p = e.target.closest(".rk-pin");
    if (p) select(p.dataset.p);
  });

  pinsFor(null);
  paint();

  return {
    el: host, svg, stage,
    provinces: shapes,
    meta,
    select,
    zoomTo(k) {
      const b = boxes.get(k);
      if (!b) return;
      const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2;
      zoom = Math.min(6, Math.max(1.5, 7 / Math.max(b.x1 - b.x0, b.y1 - b.y0)));
      tx = (W / 2 - Number(px(cx))) * zoom;
      ty = (H / 2 - Number(py(cy))) * zoom;
      applyZoom();
      select(k);
    },
    reset() { zoom = 1; tx = 0; ty = 0; applyZoom(); },
    setValues(fn) { state.values = fn; paint(); },
    setPins(on) { state.showPins = Boolean(on); pinsFor(state.selected ? [state.selected] : null); },
    get selected() { return state.selected; },
  };
}

/* ── a breadcrumb for country › province › city › district ── */
export function crumbs(host, trail, onGo) {
  if (!host) return null;
  host.classList.add("rk-crumbs");
  const sep = '<span class="sep">›</span>';
  host.innerHTML = trail.map((c, i) =>
    `<button type="button" data-i="${i}"${i === trail.length - 1 ? ' aria-current="page"' : ""}>${c.label}</button>`
  ).join(sep);
  host.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-i]");
    if (b) onGo?.(Number(b.dataset.i));
  });
  return { el: host };
}

/* ── neighbourhood / district tiles ── */
export function districts(host, list, o = {}) {
  if (!host) return null;
  host.classList.add("rk-districts");
  host.innerHTML = list.map((d) =>
    `<button type="button" class="rk-dist" aria-pressed="${Boolean(d.on)}" data-id="${d.id ?? d.name}">
       <b>${d.name}</b><small>${d.note ?? (d.code ? `${t("mpCode")} ${d.code}` : "")}</small>
     </button>`).join("");
  host.addEventListener("click", (e) => {
    const b = e.target.closest(".rk-dist");
    if (!b) return;
    const item = list.find((d) => String(d.id ?? d.name) === b.dataset.id);
    host.querySelectorAll(".rk-dist").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    o.pick?.(item);
  });
  return { el: host, list };
}

/* ── a province / city search box that drives a map ── */
export function mapSearch(host, { provinces = [], onPick: pick }) {
  if (!host) return null;
  host.classList.add("rk-map-search");
  host.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
      <circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
    <input type="search" placeholder="${t("mpSearch")}" aria-label="${t("mpSearch")}">
    <div class="rk-map-hits" role="listbox"></div>`;
  const input = host.querySelector("input");
  const hits = host.querySelector(".rk-map-hits");
  const all = [];
  for (const p of provinces) {
    all.push({ k: p.k, label: p.fa || p.k, sub: p.iso || "", kind: "p" });
    for (const c of p.cities || []) all.push({ k: p.k, label: c.fa, sub: p.fa, kind: "c" });
  }
  const norm = (s) => String(s || "").replace(/[ىي]/g, "ی").replace(/ك/g, "ک").replace(/\u200c/g, " ").toLowerCase();

  function render(q) {
    const nq = norm(q);
    const list = (!nq ? all.filter((x) => x.kind === "p") : all.filter((x) => norm(x.label).includes(nq))).slice(0, 14);
    hits.innerHTML = list.length
      ? list.map((x) => `<button type="button" role="option" data-k="${x.k}">${x.label}<small>${x.sub}</small></button>`).join("")
      : `<div class="rk-dist" style="cursor:default"><small>${t("mpNone")}</small></div>`;
  }
  input.addEventListener("input", () => render(input.value));
  hits.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-k]");
    if (b) { pick?.(b.dataset.k, b.textContent.trim().split("\n")[0]); input.value = ""; render(""); }
  });
  render("");
  return { el: host, input };
}
