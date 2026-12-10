// Rasa Kit · charts.js — Apache ECharts with RTL, Persian digits and the kit's tokens. MIT.
// Needs window.echarts (vendor/echarts.min.js). Every chart re-themes itself when data-theme / data-palette changes,
// and names itself for screen readers (role="img", aria-label from the card heading and the first values).
//   chart(el, (tokens) => option) → {chart, update, redraw}     the base every preset uses
//   bars(el, labels, values, compare?) · area(el, labels, values) · radialBars(el, items, max) · rose(el, items)
//   ring(el, value, label, {max, onLive}) · flow(el, nodes, links) · heatGrid(el, rows, cols, data)
//   tokens() · seriesColors(tokens) · alpha(hex, a)
import { num as nf, conf, lang, t as tr, register } from "./i18n.js";

register({
  fa: { chOpen: "باز", chClose: "بسته", chLow: "کمترین", chHigh: "بیشترین", chVol: "حجم" },
  ar: { chOpen: "الافتتاح", chClose: "الإغلاق", chLow: "الأدنى", chHigh: "الأعلى", chVol: "الحجم" },
  en: { chOpen: "Open", chClose: "Close", chLow: "Low", chHigh: "High", chVol: "Volume" },
});
/** labels may be arrays or functions (re-read on every redraw, e.g. after a language switch) */
const L = (x) => (typeof x === "function" ? x() : x);
const pc = () => (lang() === "en" ? "%" : "٪");

// resolve any token (hex, oklch, color-mix) to a plain rgb()/hex string ECharts understands
let probe;
const css = (v) => {
  if (v === "--font") return getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  if (!probe) { probe = document.createElement("i"); probe.style.cssText = "position:absolute;width:0;height:0;visibility:hidden"; document.documentElement.appendChild(probe); }
  probe.style.color = `var(${v})`;
  const c = getComputedStyle(probe).color, m = c.match(/^rgba?\(([^)]+)\)/);
  if (!m) { // oklch()/color() in newer engines: paint once on a canvas to get rgb
    const g = (css.cv ||= document.createElement("canvas").getContext("2d")); g.fillStyle = "#000"; g.fillStyle = c; return g.fillStyle;
  }
  const [r, gg, b, a = 1] = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
  return a < 1 ? `rgba(${r},${gg},${b},${a})` : "#" + [r, gg, b].map((x) => Math.round(x).toString(16).padStart(2, "0")).join("");
};
const live = new Set();
/** hex colour with alpha (expands #abc) */
export const alpha = (hex, a) => { if (!hex.startsWith("#")) return hex; let h = hex.replace("#", ""); if (h.length === 3) h = [...h].map((c) => c + c).join(""); return "#" + h.slice(0, 6) + Math.round(a * 255).toString(16).padStart(2, "0"); };

/** the current theme tokens as plain colours ECharts understands */
export function tokens() {
  return {
    ink: css("--ink"), mute: css("--mute"), line: css("--line"), card: css("--card"), bg: css("--bg-2"),
    pri: css("--pri"), pri2: css("--pri-2"), l1: css("--live-1"), l2: css("--live-2"), l3: css("--live-3"),
    m1: css("--motif-1"), m2: css("--motif-2"), m3: css("--motif-3"), accent: css("--accent"), onLive: css("--on-live"),
    ok: css("--ok"), bad: css("--bad"), warn: css("--warn"),
    font: css("--font") || "Vazirmatn",
  };
}
/** a series palette built from the brand: never red/amber (those mean problems) */
export const seriesColors = (t = tokens()) => [t.pri, t.m2, t.l1, t.m1, t.l3, t.pri2];

const base = (t) => ({
  textStyle: { fontFamily: t.font, color: t.ink },
  animation: !matchMedia("(prefers-reduced-motion: reduce)").matches, animationDuration: 900, animationEasing: "cubicOut",
  tooltip: { backgroundColor: t.card, borderColor: t.line, textStyle: { color: t.ink, fontFamily: t.font }, valueFormatter: (v) => nf(v), extraCssText: `direction:${conf().dir}` },
  color: seriesColors(t),
});
const rtl = () => conf().dir === "rtl";
const axisCat = (t, data) => ({ type: "category", inverse: rtl(), data, axisLine: { lineStyle: { color: t.line } }, axisTick: { show: false }, axisLabel: { color: t.mute, fontSize: 11 } });
const axisVal = (t) => ({ type: "value", position: rtl() ? "right" : "left", splitLine: { lineStyle: { color: t.line, type: "dashed" } }, axisLabel: { color: t.mute, formatter: (v) => nf(v) } });

/** a chart is a picture to assistive tech: role="img" and a name built from the card's heading and the first values.
 *  An aria-label the author wrote wins; data-label="…" on the container replaces the heading. */
function describe(el, opt) {
  if (el.hasAttribute("aria-label") && !el.dataset.rkAuto) return;
  el.dataset.rkAuto = "1";
  const sep = lang() === "en" ? ", " : "، ", v = (x) => (typeof x === "number" ? nf(x) : x);
  const head = el.dataset.label || opt.title?.text || el.closest(".rk-card,.rk-cell,figure,section")?.querySelector("h1,h2,h3,h4,figcaption,.rk-cell-head b,.t b")?.textContent.trim() || "";
  const ax = (k) => [].concat(opt[k] || []).find((a) => a?.data)?.data || [];
  const cats = [].concat(opt.xAxis || [], opt.yAxis || [], opt.angleAxis || [], opt.radiusAxis || []).find((a) => a?.data)?.data || [];
  const series = [].concat(opt.series || []).slice(0, 3).map((s) => {
    if (s.links?.length) return s.links.slice(0, 8).map((k) => `${k.source} → ${k.target} ${v(k.value)}`).join(sep);
    const pts = (s.data || []).slice(0, 12).map((d, i) => {
      if (Array.isArray(d)) return null; // [x, y, value] grids: summarised below by their peak
      const val = d && typeof d === "object" ? d.value : d, name = d && typeof d === "object" && d.name != null ? d.name : cats[i];
      if (val == null || typeof val === "object") return null;
      return `${name != null ? (typeof name === "object" ? name.value : name) + " " : ""}${v(val)}`;
    }).filter(Boolean);
    if (!pts.length && Array.isArray(s.data?.[0]) && s.data[0].length >= 3) { // heat grid: name the peak cell
      const top = s.data.reduce((a, b) => (+b[2] > +a[2] ? b : a)), xs = ax("xAxis"), ys = ax("yAxis");
      const lab = (x) => (x && typeof x === "object" ? x.value : x);
      return `▲ ${[lab(ys[top[1]]), lab(xs[top[0]])].filter((x) => x != null).join(" ")} ${v(+top[2])}`;
    }
    return pts.length ? `${s.name ? s.name + ": " : ""}${pts.join(sep)}` : "";
  }).filter(Boolean);
  el.setAttribute("role", "img");
  el.setAttribute("aria-label", [head, ...series].filter(Boolean).join(" · ").slice(0, 700));
}

/** mount a chart; `build(tokens)` returns the ECharts option. Returns {chart, update(build)} */
export function chart(el, build) {
  const entry = { el, build, chart: null };
  const draw = () => {
    entry.chart?.dispose();
    el.style.direction = "ltr"; // ECharts computes anchors for LTR; Persian/Arabic text still shapes correctly
    entry.chart = echarts.init(el, null, { renderer: "svg" });
    const t = tokens(), opt = entry.build(t);
    entry.chart.setOption({ ...base(t), ...opt });
    describe(el, opt);
  };
  draw(); live.add(entry);
  new ResizeObserver(() => entry.chart?.resize()).observe(el);
  entry.redraw = draw;
  entry.update = (b) => { entry.build = b; draw(); };
  return entry;
}
document.addEventListener("rk:lang", () => requestAnimationFrame(() => live.forEach((e) => e.redraw())));
new MutationObserver(() => requestAnimationFrame(() => live.forEach((e) => e.redraw())))
  .observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-palette"] });

// ---------- presets ----------
/** bars with a gradient + optional dashed comparison line */
export const bars = (el, labels, values, compare) => chart(el, (t) => ({
  grid: rtl() ? { left: 8, right: 44, top: 24, bottom: 28 } : { left: 44, right: 8, top: 24, bottom: 28 },
  tooltip: { trigger: "axis", ...base(t).tooltip },
  xAxis: axisCat(t, L(labels)), yAxis: axisVal(t),
  series: [
    { type: "bar", data: L(values), barWidth: "42%", itemStyle: { borderRadius: [6, 6, 2, 2], color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: t.l1 }, { offset: 1, color: t.l3 }]) },
      label: { show: true, position: "top", color: t.mute, fontSize: 10, formatter: (p) => nf(p.value) }, animationDelay: (i) => i * 60 },
    ...(compare ? [{ type: "line", data: compare, smooth: true, symbol: "none", lineStyle: { width: 2, type: "dashed", color: t.m1 } }] : []).map((x) => ({ ...x, data: L(x.data) })),
  ],
}));

/** candlestick + volume + moving averages; bars = [{o,h,l,c,v}], labels are Jalali or Gregorian */
export function candleOption(t, cats, B, { ma = [5, 20], volume = true, start = 55 } = {}) {
  const side = rtl() ? { l: 8, r: 52 } : { l: 52, r: 8 };
  const avg = (n) => B.map((_, i) => (i < n - 1 ? null : +(B.slice(i - n + 1, i + 1).reduce((s, b) => s + b.c, 0) / n).toFixed(2)));
  const grid = volume
    ? [{ left: side.l, right: side.r, top: 16, height: "58%" }, { left: side.l, right: side.r, top: "77%", height: "15%" }]
    : [{ left: side.l, right: side.r, top: 16, bottom: 30 }];
  const x = [0, 1].slice(0, volume ? 2 : 1).map((i) => ({
    ...axisCat(t, cats), gridIndex: i, axisLabel: { show: i === (volume ? 1 : 0), color: t.mute, fontSize: 10, hideOverlap: true }, axisPointer: { label: { show: i === 1 } },
  }));
  const y = [0, 1].slice(0, volume ? 2 : 1).map((i) => ({
    ...axisVal(t), gridIndex: i, scale: true,
    ...(i ? { splitNumber: 2, axisLabel: { show: false }, splitLine: { show: false } } : {}),
  }));
  return {
    grid, xAxis: x, yAxis: y,
    axisPointer: { link: [{ xAxisIndex: "all" }], lineStyle: { color: t.line } },
    tooltip: {
      trigger: "axis", axisPointer: { type: "cross" }, ...base(t).tooltip,
      formatter: (ps) => {
        const i = ps[0]?.dataIndex, b = B[i];
        if (!b) return "";
        return `<b>${cats[i]}</b><br>${tr("chOpen")} ${nf(b.o)} · ${tr("chClose")} ${nf(b.c)}<br>${tr("chLow")} ${nf(b.l)} · ${tr("chHigh")} ${nf(b.h)}` +
          (volume ? `<br>${tr("chVol")} ${nf(b.v)}` : "");
      },
    },
    dataZoom: [{ type: "inside", xAxisIndex: [0, 1].slice(0, volume ? 2 : 1), start, end: 100, zoomOnMouseWheel: "shift", moveOnMouseWheel: false }],
    series: [
      {
        name: tr("chClose"), type: "candlestick", data: B.map((b) => [b.o, b.c, b.l, b.h]), barMaxWidth: 12,
        itemStyle: { color: t.ok, color0: t.bad, borderColor: t.ok, borderColor0: t.bad, borderWidth: 1 },
      },
      ...ma.map((n, k) => ({
        name: `MA${n}`, type: "line", data: avg(n), smooth: true, symbol: "none", z: 3,
        lineStyle: { width: 1.6, color: k === 0 ? t.m1 : t.pri2, opacity: 0.95 }, tooltip: { show: false },
      })),
      ...(volume ? [{
        name: tr("chVol"), type: "bar", xAxisIndex: 1, yAxisIndex: 1, barMaxWidth: 12, z: 2,
        data: B.map((b) => ({ value: b.v, itemStyle: { color: b.c >= b.o ? alpha(t.ok, 0.45) : alpha(t.bad, 0.45) } })),
      }] : []),
    ],
  };
}

/** mount a candlestick chart; returns the chart entry (use entry.update to change the data) */
export const candles = (el, labels, bars, opts) => chart(el, (t) => candleOption(t, L(labels), L(bars), opts));
/** smooth area line */
export const area = (el, labels, values) => chart(el, (t) => ({
  grid: rtl() ? { left: 8, right: 44, top: 20, bottom: 28 } : { left: 44, right: 8, top: 20, bottom: 28 }, tooltip: { trigger: "axis", ...base(t).tooltip },
  xAxis: { ...axisCat(t, L(labels)), boundaryGap: false }, yAxis: axisVal(t),
  series: [{ type: "line", data: L(values), smooth: true, symbol: "circle", symbolSize: 6, lineStyle: { width: 3, color: t.pri },
    itemStyle: { color: t.pri }, areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: alpha(t.pri, .35) }, { offset: 1, color: alpha(t.pri, 0) }]) } }],
}));
/** radial bars: each category is a ring (creative replacement for a bar list) */
export const radialBars = (el, items, max) => chart(el, (t) => {
  const it = L(items), M = max || Math.max(...it.map((i) => i.value));
  // rings span 3/4 of the circle; the last quarter stays open for the labels
  return {
    angleAxis: { max: M / 0.75, startAngle: 90, clockwise: !rtl(), show: false },
    radiusAxis: { type: "category", data: it.map((i) => i.name), axisLine: { show: false }, axisTick: { show: false }, axisLabel: { show: false } },
    polar: { radius: ["18%", "88%"] },
    tooltip: base(t).tooltip,
    series: [
      { type: "bar", coordinateSystem: "polar", roundCap: true, barWidth: 10, data: it.map(() => M), silent: true, itemStyle: { color: t.line }, tooltip: { show: false }, z: 1 },
      { type: "bar", coordinateSystem: "polar", roundCap: true, barWidth: 10, barGap: "-100%", data: it.map((i) => i.value), z: 2,
        label: { show: true, position: "start", distance: 10, offset: [rtl() ? 14 : -14, 0], align: rtl() ? "left" : "right", color: t.mute, fontSize: 11,
          // SVG text runs LTR here, so in RTL the number goes first logically to land on the far side of the name
          formatter: (p) => (rtl() ? `${nf(p.value)} ${it[p.dataIndex].name}` : `${it[p.dataIndex].name} ${nf(p.value)}`) },
        itemStyle: { color: (p) => seriesColors(t)[p.dataIndex % 6] }, animationDelay: (i) => i * 90 },
    ],
  };
});
/** nightingale rose (گل): shares as petals, the Persian-garden chart */
export const rose = (el, items) => chart(el, (t) => ({
  tooltip: { trigger: "item", ...base(t).tooltip, formatter: (p) => `${p.name}: ${nf(p.value)} (${nf(p.percent, 0)}${pc()})` },
  series: [{ type: "pie", roseType: "area", radius: ["14%", "86%"], center: ["50%", "52%"], padAngle: 2,
    itemStyle: { borderRadius: 6, borderColor: t.card, borderWidth: 2 },
    label: { color: t.mute, fontSize: 11, formatter: (p) => `${p.name}\n${nf(p.percent, 0)}٪` }, labelLine: { lineStyle: { color: t.line } },
    data: items }],
}));
/** progress ring with a big centred number (symmetric KPI) */
export const ring = (el, value, label = "", { max = 100, onLive = false } = {}) => chart(el, (t) => {
  const c = onLive ? t.onLive : t.pri;
  return { series: [{ type: "gauge", startAngle: 90, endAngle: -270, radius: "92%", min: 0, max, pointer: { show: false },
    progress: { show: true, roundCap: true, width: 10, itemStyle: { color: c } }, axisLine: { lineStyle: { width: 10, color: [[1, onLive ? alpha(t.onLive, .2) : t.line]] } },
    axisTick: { show: false }, splitLine: { show: false }, axisLabel: { show: false },
    title: { show: !!label, offsetCenter: [0, "34%"], color: onLive ? t.onLive : t.mute, fontSize: 11 },
    detail: { offsetCenter: [0, "-4%"], formatter: (v) => nf(v) + (max === 100 ? pc() : ""), color: c, fontSize: 24, fontWeight: 900, fontFamily: t.font },
    data: [{ value: L(value), name: L(label) }] }] };
});
/** flow (sankey): where customers come from and go to */
export const flow = (el, nodes, links) => chart(el, (t) => ({
  tooltip: { trigger: "item", ...base(t).tooltip },
  series: [{ type: "sankey", orient: "horizontal", nodeAlign: "justify", left: rtl() ? 92 : 8, right: rtl() ? 8 : 92, top: 10, bottom: 10, nodeWidth: 12, nodeGap: 12,
    data: L(nodes).map((n, i) => ({ name: n, itemStyle: { color: seriesColors(t)[i % 6], borderWidth: 0 } })), links,
    lineStyle: { color: "gradient", opacity: 0.35, curveness: 0.5 }, label: { color: t.ink, fontSize: 11, position: rtl() ? "left" : "right" } }],
}));
/** hour × weekday heat (Saturday first) */
export const heatGrid = (el, rowsIn, colsIn, data) => chart(el, (t) => { const rows = L(rowsIn), cols = L(colsIn); return {
  grid: rtl() ? { left: 8, right: 48, top: 8, bottom: 24 } : { left: 48, right: 8, top: 8, bottom: 24 },
  tooltip: { ...base(t).tooltip, formatter: (p) => `${rows[p.value[1]]} · ${cols[p.value[0]]}: ${nf(p.value[2])}` },
  xAxis: { type: "category", inverse: rtl(), data: cols, axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: t.mute, fontSize: 10 }, splitArea: { show: false } },
  yAxis: { type: "category", position: rtl() ? "right" : "left", data: rows, axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: t.mute, fontSize: 11 } },
  visualMap: { show: false, min: 0, max: Math.max(...data.map((d) => d[2])), inRange: { color: [t.bg, alpha(t.pri, .5), t.pri] } },
  series: [{ type: "heatmap", data, itemStyle: { borderColor: t.card, borderWidth: 3, borderRadius: 4 } }],
}; });

/** comparison radar: indicators=[{name,max}], series=[{name,values}] */
export const radar = (el, indicatorsIn, seriesIn) => chart(el, (t) => {
  const ind = L(indicatorsIn), ss = L(seriesIn), pal = seriesColors(t);
  return {
    tooltip: { trigger: "item", ...base(t).tooltip },
    radar: {
      indicator: ind.map((i) => ({ name: i.name, max: i.max ?? 100, min: i.min ?? 0 })),
      center: ["50%", "52%"], radius: "66%", splitNumber: 4, shape: "polygon",
      axisName: { color: t.mute, fontSize: 11, fontWeight: 600 },
      axisLine: { lineStyle: { color: t.line } },
      splitLine: { lineStyle: { color: t.line, type: "dashed" } },
      splitArea: { show: true, areaStyle: { color: [alpha(t.pri, .045), "transparent"] } },
    },
    series: [{
      type: "radar", symbol: "circle", symbolSize: 5, animationDuration: 1100, animationEasing: "cubicOut",
      emphasis: { lineStyle: { width: 3 }, areaStyle: { opacity: 0.34 } },
      data: ss.map((s, i) => ({
        name: s.name, value: s.values,
        lineStyle: { width: 2, color: pal[i % 6], shadowBlur: 10, shadowColor: alpha(pal[i % 6], .25) },
        itemStyle: { color: pal[i % 6], borderColor: t.card, borderWidth: 1.5 },
        areaStyle: { color: alpha(pal[i % 6], i === 0 ? 0.2 : 0.1) },
      })),
    }],
  };
});

/** treemap / market map: items=[{name, value, meta?}] */
export const treemap = (el, itemsIn) => chart(el, (t) => {
  const items = L(itemsIn), pal = seriesColors(t);
  return {
    tooltip: { ...base(t).tooltip, formatter: (p) => `${p.name}: ${nf(p.value)}${p.data?.meta ? ` · ${p.data.meta}` : ""}` },
    series: [{
      type: "treemap", roam: false, nodeClick: false, breadcrumb: { show: false },
      left: 2, right: 2, top: 2, bottom: 2, width: "100%", height: "100%",
      itemStyle: { borderColor: t.card, borderWidth: 2, gapWidth: 2, borderRadius: 5 },
      label: { color: "#fff", fontSize: 11, fontWeight: 700, overflow: "truncate", textBorderColor: "rgba(0,0,0,.5)", textBorderWidth: 2 },
      data: items.map((x, i) => ({ name: x.name, value: x.value, meta: x.meta, itemStyle: { color: x.color || pal[i % 6] } })),
    }],
  };
});

/** risk / return bubble chart: points=[{x, y, r, name}] */
export const scatter = (el, pointsIn, { xName = "", yName = "" } = {}) => chart(el, (t) => {
  const pts = L(pointsIn);
  return {
    grid: rtl() ? { left: 8, right: 48, top: 24, bottom: 34 } : { left: 48, right: 8, top: 24, bottom: 34 },
    tooltip: { ...base(t).tooltip, formatter: (p) => `${p.value[3] ? p.value[3] + " · " : ""}${nf(p.value[0])} × ${nf(p.value[1])}` },
    xAxis: { ...axisVal(t), name: xName, nameTextStyle: { color: t.mute, fontSize: 10 }, nameGap: 22 },
    yAxis: { ...axisVal(t), name: yName, nameTextStyle: { color: t.mute, fontSize: 10 }, nameGap: 14 },
    series: [{
      type: "scatter", data: pts.map((p) => ({ value: [p.x, p.y, p.r, p.name] })),
      symbolSize: (v) => Math.max(9, Math.min(48, Math.sqrt(Math.max(1, v[2] || 1)) * 2.4)),
      itemStyle: { color: alpha(t.pri, 0.5), borderColor: t.pri, borderWidth: 1.5 },
      emphasis: { itemStyle: { color: alpha(t.m1, 0.75), borderColor: t.m1 } },
    }],
  };
});

/** bridge chart: deltas build to a total; positive steps green, negative red, the total in brand */
export const waterfall = (el, labelsIn, valuesIn, { money = false } = {}) => chart(el, (t) => {
  const cats = L(labelsIn), vals = L(valuesIn);
  const bases = [], ups = [], downs = [];
  let acc = 0;
  for (const v of vals) {
    if (v >= 0) { bases.push(acc); ups.push(v); downs.push(0); acc += v; }
    else { bases.push(acc + v); ups.push(0); downs.push(-v); acc += v; }
  }
  return {
    grid: rtl() ? { left: 8, right: 48, top: 20, bottom: 34 } : { left: 48, right: 8, top: 20, bottom: 34 },
    tooltip: { trigger: "axis", ...base(t).tooltip, formatter: (ps) => `${ps[0].name}: ${nf(vals[ps[0].dataIndex])}`, axisPointer: { type: "shadow" } },
    xAxis: { ...axisCat(t, cats), axisLabel: { color: t.mute, fontSize: 10, interval: 0, hideOverlap: true } },
    yAxis: axisVal(t),
    series: [
      { type: "bar", stack: "w", silent: true, itemStyle: { color: "transparent" }, data: bases, tooltip: { show: false } },
      { type: "bar", stack: "w", barWidth: "46%", data: ups, itemStyle: { color: t.ok, borderRadius: [4, 4, 0, 0] },
        label: { show: true, position: "top", color: t.ok, fontSize: 10, formatter: (p) => (p.value ? nf(p.value) : "") } },
      { type: "bar", stack: "w", barWidth: "46%", data: downs, itemStyle: { color: t.bad, borderRadius: [0, 0, 4, 4] },
        label: { show: true, position: "bottom", color: t.bad, fontSize: 10, formatter: (p) => (p.value ? nf(-p.value) : "") } },
    ],
    // money labels use the same digits; spreading money only changes tick density
    ...(money ? {} : {}),
  };
});
