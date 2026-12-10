// Rasa Kit · diagram.js — flowcharts, function plots, molecules, lesson boards. MIT.
// Load diagram.css after kit.css. Every drawing is inline SVG scaled to the container,
// so nothing scrolls sideways and every one prints.
//
//   flowchart(el, { dir:"ttb|ltr", nodes:[{id,label,hint,kind,state}], edges:[{from,to,label}] })
//   fnPlot(el,   { xMin,xMax,yMin,yMax, fns:[{ f, label, tone, area:[a,b] }], point:{x} })
//   molecule(el, { preset:"benzene|water|methane|ethanol|co2", atoms?, bonds? })
//   lesson(el,   { eyebrow, title, body, formula, figure, steps, question:{ q, options, ok, why } })
//   periodic(el, { pick(name) })
import { register, t } from "./i18n.js";

register({
  fa: {
    dgPlay: "اجرا", dgStop: "توقف", dgReset: "بازنشانی", dgStep: "گام",
    dgYes: "بله", dgNo: "خیر", dgAnswer: "پاسخ درست", dgWrong: "دوباره فکر کن",
    dgNext: "جملهٔ بعد", dgOf: "از", dgCheck: "بگرد",
  },
  ar: {
    dgPlay: "تشغيل", dgStop: "إيقاف", dgReset: "إعادة", dgStep: "خطوة",
    dgYes: "نعم", dgNo: "لا", dgAnswer: "إجابة صحيحة", dgWrong: "أعد التفكير",
    dgNext: "التالي", dgOf: "من", dgCheck: "تحقّق",
  },
  en: {
    dgPlay: "Play", dgStop: "Stop", dgReset: "Reset", dgStep: "Step",
    dgYes: "Yes", dgNo: "No", dgAnswer: "Correct", dgWrong: "Try again",
    dgNext: "Next", dgOf: "of", dgCheck: "Check",
  },
});

const NS = "http://www.w3.org/2000/svg";
const svgEl = (n, a = {}) => {
  const e = document.createElementNS(NS, n);
  for (const [k, v] of Object.entries(a)) e.setAttribute(k, v);
  return e;
};
const text = (x, y, s, cls, anchor = "middle") => {
  const e = svgEl("text", { x, y, class: cls, "text-anchor": anchor });
  e.textContent = s;
  return e;
};
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

/* ════════════════════════════════════════════════════════════════════════════
   flowchart
   ════════════════════════════════════════════════════════════════════════════ */
const SHAPES = { start: "pill", end: "pill", step: "box", decision: "diamond", data: "slab", note: "note" };

export function flowchart(el, o = {}) {
  if (!el) return null;
  el.classList.add("rk-diagram", "rk-flow");
  const dir = o.dir === "ltr" ? "ltr" : "ttb";
  const nodes = o.nodes || [];
  if (!nodes.length) return null;

  const W = 230, H = 58, GAPX = 30, GAPY = 46, PAD = 16;
  const byId = new Map(nodes.map((n, i) => [n.id ?? String(i), { ...n, i }]));
  const edges = (o.edges || []).map((e) => ({ ...e, from: String(e.from), to: String(e.to) }));

  // On a phone a branching chart would shrink its own text below 11px. Below 560px
  // the chart becomes a single readable column instead of a miniature.
  const narrow = !o.wide && (host.clientWidth || 640) < 560;

  // layers: longest path from a source, so a branch converges properly
  const layer = new Map();
  const incoming = new Map(nodes.map((n, i) => [String(n.id ?? i), 0]));
  for (const e of edges) incoming.set(e.to, (incoming.get(e.to) || 0) + 1);
  for (const [id] of byId) if (!incoming.get(id)) layer.set(id, 0);
  for (let pass = 0; pass < byId.size + 2; pass++) {
    let changed = false;
    for (const e of edges) {
      if (!byId.has(e.from) || !byId.has(e.to)) continue;
      const l = (layer.has(e.from) ? layer.get(e.from) : 0) + 1;
      if (!layer.has(e.to) || layer.get(e.to) < l) { layer.set(e.to, l); changed = true; }
    }
    if (!changed) break;
  }
  for (const [id] of byId) if (!layer.has(id)) layer.set(id, 0);

  // narrow: one node per line, in the author's order
  if (narrow) nodes.forEach((n, i) => layer.set(String(n.id ?? i), i * 2));

  const groups = new Map();
  for (const [id, l] of layer) {
    if (!groups.has(l)) groups.set(l, []);
    groups.get(l).push(id);
  }
  for (const arr of groups.values()) arr.sort((a, b) => byId.get(a).i - byId.get(b).i);
  const keys = [...groups.keys()].sort((a, b) => a - b);
  const depth = keys.length;
  const across = Math.max(...[...groups.values()].map((g) => g.length));

  const innerW = across * W + (across - 1) * GAPX;
  const innerH = depth * H + (depth - 1) * GAPY;
  const vbW = dir === "ttb" ? innerW + PAD * 2 : innerH + PAD * 2;
  const vbH = dir === "ttb" ? innerH + PAD * 2 : innerW + PAD * 2;

  const pos = new Map();
  keys.forEach((l, li) => {
    const ids = groups.get(l);
    const rowW = ids.length * W + (ids.length - 1) * GAPX;
    ids.forEach((id, k) => {
      const a = PAD + (innerW - rowW) / 2 + k * (W + GAPX) + W / 2;
      const b = PAD + li * (H + GAPY) + H / 2;
      pos.set(id, dir === "ttb" ? { x: a, y: b } : { x: b, y: a });
    });
  });

  const svg = svgEl("svg", { viewBox: `0 0 ${vbW} ${vbH}`, role: "img", "aria-label": o.label || t("dgStep"),
    style: `max-width:${Math.round(vbW)}px` });
  const gEdge = svgEl("g"), gNode = svgEl("g");
  svg.append(gEdge, gNode);

  // edges first
  edges.forEach((e, k) => {
    const A = pos.get(e.from), B = pos.get(e.to);
    if (!A || !B) return;
    const a = byId.get(e.from), b = byId.get(e.to);
    const sha = SHAPES[a.kind] || "box", shb = SHAPES[b.kind] || "box";
    const d = dir === "ttb"
      ? `M${A.x} ${A.y + (sha === "diamond" ? H * 0.5 : H / 2)} C${A.x} ${A.y + (H + GAPY) / 2} ${B.x} ${B.y - (H + GAPY) / 2} ${B.x} ${B.y - (shb === "diamond" ? H * 0.5 : H / 2)}`
      : `M${A.x + (sha === "diamond" ? W * 0.42 : W / 2)} ${A.y} C${A.x + (W + GAPX) / 2} ${A.y} ${B.x - (W + GAPX) / 2} ${B.y} ${B.x - (shb === "diamond" ? W * 0.42 : W / 2)} ${B.y}`;
    gEdge.append(svgEl("path", { d, class: "f-edge", "data-e": k }));
    gEdge.append(svgEl("path", { d, class: `f-flow${k % 3 ? ` s${(k % 3) + 1}` : ""}`, style: `animation-delay:${(k * -0.6).toFixed(2)}s` }));
    if (e.label) {
      const mx = dir === "ttb" ? (A.x + B.x) / 2 : (A.x + B.x) / 2;
      const my = dir === "ttb" ? (A.y + H / 2 + B.y - H / 2) / 2 : (A.y + B.y) / 2;
      const w = Math.max(30, e.label.length * 7 + 14);
      gEdge.append(svgEl("rect", { x: mx - w / 2, y: my - 11, width: w, height: 22, rx: 11, class: "f-label-bg" }));
      gEdge.append(text(mx, my + 4, e.label, "f-label"));
    }
  });

  // nodes
  nodes.forEach((n, k) => {
    const id = String(n.id ?? k), P = pos.get(id), kind = SHAPES[n.kind] || "box";
    const g = svgEl("g", { class: `f-node${n.state ? " " + n.state : ""}`, "data-n": id, tabindex: "0", role: "button" });
    const w = kind === "diamond" ? W * 0.84 : W, h = kind === "diamond" ? H * 1.35 : H;
    const x = P.x - w / 2, y = P.y - h / 2;
    if (kind === "diamond") {
      g.append(svgEl("path", { class: "f-shape", d: `M${P.x} ${y} L${x + w} ${P.y} L${P.x} ${y + h} L${x} ${P.y} Z` }));
    } else if (kind === "pill") {
      g.append(svgEl("rect", { x, y, width: w, height: h, rx: h / 2, class: "f-shape" }));
    } else if (kind === "slab") {
      g.append(svgEl("path", { class: "f-shape", d: `M${x + 14} ${y} H${x + w} V${y + h} H${x + 14} L${x} ${y + h / 2} Z` }));
    } else if (kind === "note") {
      g.append(svgEl("rect", { x, y, width: w, height: h, rx: 6, class: "f-shape", "stroke-dasharray": "4 4" }));
    } else {
      g.append(svgEl("rect", { x, y, width: w, height: h, rx: 14, class: "f-shape" }));
    }
    const hasHint = Boolean(n.hint);
    if (hasHint) {
      g.append(text(P.x, P.y - 3, n.label, "f-b"));
      g.append(text(P.x, P.y + 17, n.hint, "f-h"));
    } else {
      g.append(text(P.x, P.y + 5, n.label, kind === "diamond" ? "" : "f-b"));
    }
    if (n.badge) {
      const bx = x + w - 12, by = y + 12;
      g.append(svgEl("circle", { cx: bx, cy: by, r: 10, class: "f-badge" }));
      g.append(text(bx, by + 4, n.badge, "f-badge-t"));
    }
    gNode.append(g);
  });

  el.replaceChildren(svg);
  if (o.caption) {
    const cap = document.createElement("figcaption");
    cap.className = "cap";
    cap.innerHTML = o.caption;
    el.append(cap);
  }

  return {
    el, svg,
    nodes: [...el.querySelectorAll(".f-node")],
    setState(id, state) {
      const n = el.querySelector(`[data-n="${id}"]`);
      if (!n) return;
      n.classList.remove("done", "now", "next");
      if (state) n.classList.add(state);
    },
    play(ms = 900, onStep) {
      let i = 0;
      const tick = () => {
        this.nodes.forEach((n) => n.classList.remove("now", "done"));
        this.nodes.forEach((n, k) => k < i && n.classList.add("done"));
        if (this.nodes[i]) this.nodes[i].classList.add("now");
        onStep?.(i);
        i = (i + 1) % (this.nodes.length + 1);
      };
      tick();
      const id = setInterval(tick, ms);
      return { stop: () => clearInterval(id) };
    },
  };
}

/* ════════════════════════════════════════════════════════════════════════════
   function plot
   ════════════════════════════════════════════════════════════════════════════ */
export function fnPlot(el, o = {}) {
  if (!el) return null;
  el.classList.add("rk-diagram", "rk-fn");
  const xMin = o.xMin ?? -5, xMax = o.xMax ?? 5, yMin = o.yMin ?? -4, yMax = o.yMax ?? 4;
  const W = 520, H = 360, PAD = 34;
  const sx = (x) => PAD + ((x - xMin) / (xMax - xMin)) * (W - PAD * 2);
  const sy = (y) => H - PAD - ((y - yMin) / (yMax - yMin)) * (H - PAD * 2);
  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": o.label || "graph" });

  // grid
  const grid = svgEl("g", { class: "fn-grid" });
  const stepX = niceStep((xMax - xMin) / 10), stepY = niceStep((yMax - yMin) / 8);
  for (let x = Math.ceil(xMin / stepX) * stepX; x <= xMax; x += stepX) grid.append(svgEl("line", { x1: sx(x), y1: sy(yMin), x2: sx(x), y2: sy(yMax) }));
  for (let y = Math.ceil(yMin / stepY) * stepY; y <= yMax; y += stepY) grid.append(svgEl("line", { x1: sx(xMin), y1: sy(y), x2: sx(xMax), y2: sy(y) }));
  svg.append(grid);

  // axes
  const gx = clamp(0, xMin, xMax), gy = clamp(0, yMin, yMax);
  const axis = svgEl("g", { class: "fn-axis" });
  axis.append(svgEl("line", { x1: sx(xMin), y1: sy(gy), x2: sx(xMax), y2: sy(gy) }));
  axis.append(svgEl("line", { x1: sx(gx), y1: sy(yMin), x2: sx(gx), y2: sy(yMax) }));
  svg.append(axis);

  // ticks
  for (let x = Math.ceil(xMin / stepX) * stepX; x <= xMax; x += stepX) {
    if (Math.abs(x) < 1e-9) continue;
    svg.append(text(sx(x), sy(gy) + 16, String(+x.toFixed(2)), "fn-tick"));
  }
  for (let y = Math.ceil(yMin / stepY) * stepY; y <= yMax; y += stepY) {
    if (Math.abs(y) < 1e-9) continue;
    svg.append(text(sx(gx) - 8, sy(y) + 4, String(+y.toFixed(2)), "fn-tick", "end"));
  }

  // curves
  (o.fns || []).forEach((fn, k) => {
    const N = 240;
    let d = "", started = false;
    const pts = [];
    for (let i = 0; i <= N; i++) {
      const x = xMin + ((xMax - xMin) * i) / N;
      const y = fn.f(x);
      if (!Number.isFinite(y) || y < yMin - (yMax - yMin) || y > yMax + (yMax - yMin)) { started = false; continue; }
      pts.push([x, y]);
      d += `${started ? "L" : "M"}${sx(x).toFixed(1)} ${sy(y).toFixed(1)} `;
      started = true;
    }
    if (fn.area) {
      const [a, b] = fn.area;
      const inside = pts.filter(([x]) => x >= a && x <= b);
      if (inside.length > 1) {
        const area = inside.map(([x, y], i) => `${i ? "L" : "M"}${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`).join(" ") +
          ` L${sx(b)} ${sy(gy)} L${sx(a)} ${sy(gy)} Z`;
        svg.append(svgEl("path", { d: area, class: "fn-area" }));
      }
    }
    const cls = `fn-curve${fn.tone ? " " + fn.tone : ""}`;
    svg.append(svgEl("path", { d, class: cls }));
    if (fn.label) {
      const last = pts[Math.floor(pts.length * 0.86)];
      if (last) svg.append(text(sx(last[0]) + 6, sy(last[1]) - 8, fn.label, "fn-lbl", "start"));
    }
  });

  // a point with a guide
  if (o.point && o.point.f) {
    const x = o.point.x ?? 0, y = o.point.f(x);
    if (Number.isFinite(y)) {
      svg.append(svgEl("line", { x1: sx(x), y1: sy(gy), x2: sx(x), y2: sy(y), class: "fn-guide" }));
      svg.append(svgEl("line", { x1: sx(gx), y1: sy(y), x2: sx(x), y2: sy(y), class: "fn-guide" }));
      svg.append(svgEl("circle", { cx: sx(x), cy: sy(y), r: 5.5, class: "fn-pt" }));
      svg.append(text(sx(x) + 10, sy(y) - 10, `(${+x.toFixed(2)}, ${+y.toFixed(2)})`, "fn-pt-t", "start"));
    }
  }

  el.replaceChildren(svg);
  if (o.fns?.length) {
    const lg = document.createElement("div");
    lg.className = "fn-legend";
    lg.innerHTML = o.fns.map((f, i) => `<span><i class="${f.tone || ""}"></i>${f.label || `ƒ${i + 1}`}</span>`).join("");
    el.append(lg);
  }
  return { el, svg, xToPx: sx, yToPx: sy };
}

const niceStep = (raw) => {
  const p = Math.pow(10, Math.floor(Math.log10(Math.max(raw, 1e-6))));
  const n = raw / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
};

/* ════════════════════════════════════════════════════════════════════════════
   molecules
   ════════════════════════════════════════════════════════════════════════════ */
const PRESETS = {
  water: { atoms: [{ x: 0, y: 0, e: "O" }, { x: -0.9, y: 0.6, e: "H" }, { x: 0.9, y: 0.6, e: "H" }], bonds: [[0, 1], [0, 2]] },
  co2: { atoms: [{ x: 0, y: 0, e: "C" }, { x: -1.2, y: 0, e: "O" }, { x: 1.2, y: 0, e: "O" }], bonds: [[0, 1, 2], [0, 2, 2]] },
  methane: { atoms: [{ x: 0, y: 0, e: "C" }, { x: -1, y: 0.75, e: "H" }, { x: 1, y: 0.75, e: "H" }, { x: -1, y: -0.75, e: "H" }, { x: 1, y: -0.75, e: "H" }], bonds: [[0, 1], [0, 2], [0, 3], [0, 4]] },
  ethanol: {
    atoms: [{ x: -1.6, y: 0, e: "C" }, { x: 0, y: 0, e: "C" }, { x: 1.1, y: 0.55, e: "O" }, { x: 2, y: 0, e: "H" }],
    bonds: [[0, 1], [1, 2], [2, 3]],
  },
  benzene: {
    atoms: Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i - Math.PI / 2;
      return { x: 1.25 * Math.cos(a), y: 1.25 * Math.sin(a), e: "C", ring: true };
    }),
    bonds: [[0, 1, 2], [1, 2, 1], [2, 3, 2], [3, 4, 1], [4, 5, 2], [5, 0, 1]],
    ring: true,
  },
};

export function molecule(el, o = {}) {
  if (!el) return null;
  const spec = o.atoms ? { atoms: o.atoms, bonds: o.bonds || [] } : PRESETS[o.preset] || PRESETS.water;
  el.classList.add("rk-diagram", "rk-mol");
  const S = 92, R = 17;
  const xs = spec.atoms.map((a) => a.x), ys = spec.atoms.map((a) => a.y);
  const pad = 46;
  const W = (Math.max(...xs) - Math.min(...xs)) * S + pad * 2 + 40;
  const H = (Math.max(...ys) - Math.min(...ys)) * S + pad * 2 + 20;
  const cx = W / 2, cy = H / 2;
  const minx = (Math.max(...xs) + Math.min(...xs)) / 2, miny = (Math.max(...ys) + Math.min(...ys)) / 2;
  const px = (x) => cx + (x - minx) * S;
  const py = (y) => cy + (y - miny) * S;

  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": o.label || spec.atoms.map((a) => a.e).join("") });
  const defs = svgEl("defs");
  defs.innerHTML = `<marker id="m-arrowhead" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
    <path d="M0 0 L10 5 L0 10 z" fill="var(--pri)"/></marker>`;
  svg.append(defs);

  if (spec.ring) {
    svg.append(svgEl("circle", { cx, cy, r: 1.25 * S * 0.78, class: "m-ring" }));
  }

  for (const [a, b, order = 1] of spec.bonds) {
    const A = spec.atoms[a], B = spec.atoms[b];
    if (!A || !B) continue;
    const x1 = px(A.x), y1 = py(A.y), x2 = px(B.x), y2 = py(B.y);
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const off = 4.5;
    if (order === 2) {
      for (const s of [-1, 1]) {
        svg.append(svgEl("line", {
          x1: x1 + Math.cos(ang + Math.PI / 2) * off * s, y1: y1 + Math.sin(ang + Math.PI / 2) * off * s,
          x2: x2 + Math.cos(ang + Math.PI / 2) * off * s, y2: y2 + Math.sin(ang + Math.PI / 2) * off * s,
          class: "m-bond dbl",
        }));
      }
    } else {
      svg.append(svgEl("line", { x1, y1, x2, y2, class: "m-bond" }));
    }
  }

  spec.atoms.forEach((a, i) => {
    const isC = a.e === "C";
    const cls = a.e === "O" ? "o" : a.e === "N" ? "n" : a.e === "S" ? "s" : isC ? "c" : "";
    const r = a.r || (isC ? R * 0.92 : R);
    svg.append(svgEl("circle", { cx: px(a.x), cy: py(a.y), r, class: `m-atom ${cls}${a.pulse ? " pulse" : ""}`.trim(), style: a.pulse ? `animation-delay:${i * -0.4}s` : "" }));
    if (!isC || a.showC) svg.append(text(px(a.x), py(a.y) + 5, a.e, "m-t"));
    if (a.charge) svg.append(text(px(a.x) + r * 0.72, py(a.y) - r * 0.72, a.charge, "m-charge"));
  });

  el.replaceChildren(svg);
  if (o.caption) {
    const cap = document.createElement("figcaption");
    cap.className = "cap";
    cap.innerHTML = o.caption;
    el.append(cap);
  }
  return { el, svg, presets: Object.keys(PRESETS) };
}

/* ════════════════════════════════════════════════════════════════════════════
   lesson board
   ════════════════════════════════════════════════════════════════════════════ */
export function lesson(el, o = {}) {
  if (!el) return null;
  el.classList.add("rk-lesson");
  const steps = (o.steps || []).map((s) => `<li>${s}</li>`).join("");
  const opts = (o.question?.options || []).map((opt, i) =>
    `<button type="button" class="opt" data-i="${i}"><i>${i + 1}</i><span>${opt}</span></button>`).join("");
  el.innerHTML = `
    <div class="rk-lesson-head">
      <span class="eyebrow"><i></i>${o.eyebrow || ""}</span>
      ${o.time ? `<span class="rk-tag plain">${o.time}</span>` : ""}
    </div>
    <h3>${o.title || ""}</h3>
    <div class="rk-lesson-body${o.flip ? " flip" : ""}">
      <div class="rk-lesson-copy">
        ${o.body || ""}
        ${steps ? `<ol class="rk-lesson-steps">${steps}</ol>` : ""}
      </div>
      <div class="fig">${o.figure || ""}</div>
    </div>
    ${o.formula ? `<div class="formula">${o.formula}</div>` : ""}
    ${o.question ? `<div class="rk-lesson-check">
        <div class="q">${o.question.q}</div>
        <div class="opts">${opts}</div>
        <div class="fb" role="status"></div>
      </div>` : ""}`;

  const fb = el.querySelector(".fb");
  el.querySelectorAll(".opt").forEach((b) => {
    b.addEventListener("click", () => {
      const i = Number(b.dataset.i);
      const ok = i === o.question.ok;
      b.dataset.ok = String(ok);
      if (!ok) {
        setTimeout(() => delete b.dataset.ok, 1400);
        if (fb) fb.innerHTML = `<b>${t("dgWrong")}</b>` + (o.question.hint ? " · " + o.question.hint : "");
        if (fb) fb.classList.add("bad");
      } else {
        el.querySelectorAll(".opt").forEach((x) => x.disabled = true);
        if (fb) { fb.innerHTML = `<b>${t("dgAnswer")}</b> · ${o.question.why || ""}`; fb.classList.remove("bad"); }
        el.dispatchEvent(new CustomEvent("lesson:answer", { detail: { ok: true } }));
      }
    });
  });

  return { el };
}

/* ════════════════════════════════════════════════════════════════════════════
   periodic table (compact, the 18 columns Iran teaches)
   ════════════════════════════════════════════════════════════════════════════ */
const ELEMENTS = [
  [1, "H", "هیدروژن", 1, 1, "nonmetal"], [2, "He", "هلیم", 18, 1, "noble"],
  [3, "Li", "لیتیم", 1, 2, "metal"], [4, "Be", "بریلیم", 2, 2, "metal"], [5, "B", "بور", 13, 2, "metalloid"],
  [6, "C", "کربن", 14, 2, "nonmetal"], [7, "N", "نیتروژن", 15, 2, "nonmetal"], [8, "O", "اکسیژن", 16, 2, "nonmetal"],
  [9, "F", "فلوئور", 17, 2, "nonmetal"], [10, "Ne", "نئون", 18, 2, "noble"],
  [11, "Na", "سدیم", 1, 3, "metal"], [12, "Mg", "منیزیم", 2, 3, "metal"], [13, "Al", "آلومینیم", 13, 3, "metal"],
  [14, "Si", "سیلیسیم", 14, 3, "metalloid"], [15, "P", "فسفر", 15, 3, "nonmetal"], [16, "S", "گوگرد", 16, 3, "nonmetal"],
  [17, "Cl", "کلر", 17, 3, "nonmetal"], [18, "Ar", "آرگون", 18, 3, "noble"],
  [19, "K", "پتاسیم", 1, 4, "metal"], [20, "Ca", "کلسیم", 2, 4, "metal"], [26, "Fe", "آهن", 8, 4, "metal"],
  [29, "Cu", "مس", 11, 4, "metal"], [30, "Zn", "روی", 12, 4, "metal"], [35, "Br", "برم", 17, 4, "nonmetal"],
  [47, "Ag", "نقره", 11, 5, "metal"], [53, "I", "ید", 17, 5, "nonmetal"], [79, "Au", "طلا", 11, 6, "metal"],
  [80, "Hg", "جیوه", 12, 6, "metal"], [82, "Pb", "سرب", 14, 6, "metal"],
];

export function periodic(el, o = {}) {
  if (!el) return null;
  el.classList.add("rk-periodic");
  el.innerHTML = ELEMENTS.map(([z, sym, name, col, row, cat]) =>
    `<button type="button" class="rk-cell" data-cat="${cat}" data-z="${z}" style="grid-column:${col};grid-row:${row}"
      title="${name}" aria-label="${name} ${sym}"><span class="z">${z}</span><span class="sym">${sym}</span><span class="nm">${name}</span></button>`
  ).join("");
  el.addEventListener("click", (e) => {
    const c = e.target.closest(".rk-cell");
    if (!c) return;
    const hit = ELEMENTS.find((x) => x[0] === Number(c.dataset.z));
    o.pick?.({ z: hit[0], sym: hit[1], name: hit[2], cat: hit[5] });
  });
  return { el, count: ELEMENTS.length };
}
