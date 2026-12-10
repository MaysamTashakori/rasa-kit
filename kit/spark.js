// Rasa Kit · spark.js — tiny sparkline and meter markup, no chart library. MIT.
// sparkSVG([3,5,4,8,7], { w:120, h:34 }) → SVG string (area + line + last point)
// meter(0.62) → HTML for a thin ratio track

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/** sparkline SVG for a small series; the last point carries one dot */
export function sparkSVG(vals, { w = 120, h = 34, color = "currentColor", fill = true, stroke = 2 } = {}) {
  const v = (vals || []).map(Number).filter((n) => Number.isFinite(n));
  if (v.length < 2) return `<svg class="rk-spark" width="${w}" height="${h}" aria-hidden="true"></svg>`;
  const min = Math.min(...v), max = Math.max(...v), span = max - min || 1;
  const x = (i) => (i / (v.length - 1)) * (w - 3) + 1.5;
  const y = (n) => h - 2 - ((n - min) / span) * (h - 5);
  const pts = v.map((n, i) => `${x(i).toFixed(1)},${y(n).toFixed(1)}`);
  const line = `M${pts.join("L")}`;
  const area = `${line}L${x(v.length - 1).toFixed(1)},${h - 1}L1.5,${h - 1}Z`;
  return `<svg class="rk-spark" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="none" aria-hidden="true">
    ${fill ? `<path d="${area}" fill="${color}" opacity=".12"/>` : ""}
    <path d="${line}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="${x(v.length - 1).toFixed(1)}" cy="${y(v.at(-1)).toFixed(1)}" r="2.4" fill="${color}"/>
  </svg>`;
}

/** thin ratio track; pct is 0..1 (or 0..100) */
export function meter(pct, label = "") {
  const p = pct > 1 ? pct : pct * 100;
  return `<span class="rk-meter" ${label ? `aria-label="${esc(label)}"` : 'aria-hidden="true"'}><i style="--v:${Math.max(0, Math.min(100, p)).toFixed(1)}%"></i></span>`;
}
