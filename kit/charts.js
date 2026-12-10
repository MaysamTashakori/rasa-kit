// Rasa Kit · charts.js — Apache ECharts with RTL, Persian digits and the kit's tokens (MIT).
// Needs window.echarts (vendor/echarts.min.js). Every chart re-themes itself when data-theme / data-palette changes.
import { nf } from "./fa.js";

const css = (v, el = document.documentElement) => getComputedStyle(el).getPropertyValue(v).trim();
const live = new Set();
/** hex colour with alpha (expands #abc) */
export const alpha = (hex, a) => { let h = hex.replace("#", ""); if (h.length === 3) h = [...h].map((c) => c + c).join(""); return "#" + h.slice(0, 6) + Math.round(a * 255).toString(16).padStart(2, "0"); };

export function tokens() {
  return {
    ink: css("--ink"), mute: css("--mute"), line: css("--line"), card: css("--card"), bg: css("--bg-2"),
    pri: css("--pri"), pri2: css("--pri-2"), l1: css("--live-1"), l2: css("--live-2"), l3: css("--live-3"),
    m1: css("--motif-1"), m2: css("--motif-2"), m3: css("--motif-3"), accent: css("--accent"), onLive: css("--on-live"),
    font: css("--font") || "Vazirmatn",
  };
}
/** a series palette built from the brand: never red/amber (those mean problems) */
export const seriesColors = (t = tokens()) => [t.pri, t.m2, t.l1, t.m1, t.l3, t.pri2];

const base = (t) => ({
  textStyle: { fontFamily: t.font, color: t.ink },
  animationDuration: 900, animationEasing: "cubicOut",
  tooltip: { backgroundColor: t.card, borderColor: t.line, textStyle: { color: t.ink, fontFamily: t.font }, valueFormatter: (v) => nf(v) },
  color: seriesColors(t),
});
const axisCat = (t, data) => ({ type: "category", inverse: true, data, axisLine: { lineStyle: { color: t.line } }, axisTick: { show: false }, axisLabel: { color: t.mute, fontSize: 11 } });
const axisVal = (t) => ({ type: "value", position: "right", splitLine: { lineStyle: { color: t.line, type: "dashed" } }, axisLabel: { color: t.mute, formatter: (v) => nf(v) } });

/** mount a chart; `build(tokens)` returns the ECharts option. Returns {chart, update(build)} */
export function chart(el, build) {
  const entry = { el, build, chart: null };
  const draw = () => {
    entry.chart?.dispose();
    entry.chart = echarts.init(el, null, { renderer: "svg" });
    const t = tokens();
    entry.chart.setOption({ ...base(t), ...entry.build(t) });
  };
  draw(); live.add(entry);
  new ResizeObserver(() => entry.chart?.resize()).observe(el);
  entry.redraw = draw;
  entry.update = (b) => { entry.build = b; draw(); };
  return entry;
}
new MutationObserver(() => requestAnimationFrame(() => live.forEach((e) => e.redraw())))
  .observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-palette"] });

// ---------- presets ----------
/** bars with a gradient + optional dashed comparison line */
export const bars = (el, labels, values, compare) => chart(el, (t) => ({
  grid: { left: 8, right: 44, top: 24, bottom: 28 },
  tooltip: { trigger: "axis", ...base(t).tooltip },
  xAxis: axisCat(t, labels), yAxis: axisVal(t),
  series: [
    { type: "bar", data: values, barWidth: "42%", itemStyle: { borderRadius: [6, 6, 2, 2], color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: t.l1 }, { offset: 1, color: t.l3 }]) },
      label: { show: true, position: "top", color: t.mute, fontSize: 10, formatter: (p) => nf(p.value) }, animationDelay: (i) => i * 60 },
    ...(compare ? [{ type: "line", data: compare, smooth: true, symbol: "none", lineStyle: { width: 2, type: "dashed", color: t.m1 } }] : []),
  ],
}));
/** smooth area line */
export const area = (el, labels, values) => chart(el, (t) => ({
  grid: { left: 8, right: 44, top: 20, bottom: 28 }, tooltip: { trigger: "axis", ...base(t).tooltip },
  xAxis: { ...axisCat(t, labels), boundaryGap: false }, yAxis: axisVal(t),
  series: [{ type: "line", data: values, smooth: true, symbol: "circle", symbolSize: 6, lineStyle: { width: 3, color: t.pri },
    itemStyle: { color: t.pri }, areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: alpha(t.pri, .35) }, { offset: 1, color: alpha(t.pri, 0) }]) } }],
}));
/** radial bars: each category is a ring (creative replacement for a bar list) */
export const radialBars = (el, items, max) => chart(el, (t) => ({
  angleAxis: { max: max || Math.max(...items.map((i) => i.value)) * 1.15, startAngle: 90, clockwise: false, show: false },
  radiusAxis: { type: "category", data: items.map((i) => i.name), axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: t.mute, fontSize: 11, interval: 0 }, z: 10 },
  polar: { radius: ["18%", "88%"] },
  tooltip: base(t).tooltip,
  series: [{ type: "bar", coordinateSystem: "polar", roundCap: true, barWidth: 10, data: items.map((i) => i.value),
    showBackground: true, backgroundStyle: { color: t.line },
    itemStyle: { color: (p) => seriesColors(t)[p.dataIndex % 6] }, animationDelay: (i) => i * 90 }],
}));
/** nightingale rose (گل): shares as petals, the Persian-garden chart */
export const rose = (el, items) => chart(el, (t) => ({
  tooltip: { trigger: "item", ...base(t).tooltip, formatter: (p) => `${p.name}: ${nf(p.value)} (${nf(p.percent, 0)}٪)` },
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
    detail: { offsetCenter: [0, "-4%"], formatter: (v) => nf(v) + (max === 100 ? "٪" : ""), color: c, fontSize: 24, fontWeight: 900, fontFamily: t.font },
    data: [{ value, name: label }] }] };
});
/** flow (sankey): where customers come from and go to */
export const flow = (el, nodes, links) => chart(el, (t) => ({
  tooltip: { trigger: "item", ...base(t).tooltip },
  series: [{ type: "sankey", orient: "horizontal", nodeAlign: "justify", left: 8, right: 8, top: 10, bottom: 10, nodeWidth: 12, nodeGap: 12,
    data: nodes.map((n, i) => ({ name: n, itemStyle: { color: seriesColors(t)[i % 6], borderWidth: 0 } })), links,
    lineStyle: { color: "gradient", opacity: 0.35, curveness: 0.5 }, label: { color: t.ink, fontSize: 11 } }],
}));
/** hour × weekday heat (Saturday first) */
export const heatGrid = (el, rows, cols, data) => chart(el, (t) => ({
  grid: { left: 8, right: 48, top: 8, bottom: 24 },
  tooltip: { ...base(t).tooltip, formatter: (p) => `${rows[p.value[1]]} · ${cols[p.value[0]]}: ${nf(p.value[2])}` },
  xAxis: { type: "category", inverse: true, data: cols, axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: t.mute, fontSize: 10 }, splitArea: { show: false } },
  yAxis: { type: "category", position: "right", data: rows, axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: t.mute, fontSize: 11 } },
  visualMap: { show: false, min: 0, max: Math.max(...data.map((d) => d[2])), inRange: { color: [t.bg, alpha(t.pri, .5), t.pri] } },
  series: [{ type: "heatmap", data, itemStyle: { borderColor: t.card, borderWidth: 3, borderRadius: 4 } }],
}));
