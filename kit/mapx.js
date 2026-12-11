// Rasa Kit · mapx.js — the map component: real geometry, drill-down, real routing. MIT.
//
//   const m = await mapx(el, { center: [32.4, 53.7], zoom: 5 });
//   m.setGeo(featureCollection, { style, tooltip, onPick });
//   m.fit(feature);  m.flyTo([lat,lng], z);  m.points([{lat,lng,label,cls}]);  m.clearPoints();
//   const r = await m.route([35.69,51.38], [32.65,51.66]);   // OSRM, real road geometry
//   const hoods = await mapx.neighbourhoods(35.69, 51.38, 0.09);  // OSM Overpass, cached
//
// Everything is optional: if a network service is unreachable the component keeps the
// local geometry and returns an estimate, clearly labelled. No key, no tracking.
const OSM = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
const OVER = "https://overpass-api.de/api/interpreter";
const OSRM = "https://router.project-osrm.org/route/v1/driving";

let leafletP;
/** load the vendored Leaflet once (no CDN at runtime) */
export function loadLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  if (leafletP) return leafletP;
  leafletP = new Promise((ok, fail) => {
    const css = new URL("../vendor/leaflet/leaflet.css", import.meta.url).href;
    const js = new URL("../vendor/leaflet/leaflet.js", import.meta.url).href;
    if (!document.querySelector(`link[href="${css}"]`)) {
      const l = document.createElement("link"); l.rel = "stylesheet"; l.href = css; document.head.append(l);
    }
    const s = document.createElement("script");
    s.src = js; s.onload = () => (window.L ? ok(window.L) : fail(new Error("leaflet"))); s.onerror = fail;
    document.head.append(s);
  });
  return leafletP;
}

/* ------------------------------------------------------------------ helpers */
const cacheKey = (k) => "rkmx:" + k;
const readCache = (k, ttl = 864e5) => {
  try { const v = JSON.parse(localStorage.getItem(cacheKey(k)) || "null"); if (v && Date.now() - v.at < ttl) return v.d; } catch {}
  return null;
};
const writeCache = (k, d) => { try { localStorage.setItem(cacheKey(k), JSON.stringify({ at: Date.now(), d })); } catch {} };

/** haversine km — the honest fallback when OSRM is unreachable */
export function km(a, b) {
  const R = 6371, r = Math.PI / 180;
  const dLat = (b[0] - a[0]) * r, dLon = (b[1] - a[1]) * r;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

/** OSM Overpass: neighbourhoods / suburbs / admin_level 10 around a point, as GeoJSON */
export async function neighbourhoods(lat, lng, d = 0.08) {
  const key = `hood:${lat.toFixed(3)},${lng.toFixed(3)},${d}`;
  const hit = readCache(key, 7 * 864e5);
  if (hit) return hit;
  const bbox = `${lat - d},${lng - d},${lat + d},${lng + d}`;
  const q = `[out:json][timeout:25];
    (
      node["place"~"^(neighbourhood|suburb|quarter)$"](${bbox});
      way["place"~"^(neighbourhood|suburb|quarter)$"](${bbox});
      relation["place"~"^(neighbourhood|suburb|quarter)$"](${bbox});
      relation["boundary"="administrative"]["admin_level"="10"](${bbox});
    );
    out geom;`;
  const res = await fetch(OVER, { method: "POST", body: "data=" + encodeURIComponent(q), headers: { "content-type": "application/x-www-form-urlencoded" } });
  if (!res.ok) throw new Error("overpass " + res.status);
  const json = await res.json();
  const feats = [];
  for (const e of json.elements || []) {
    const name = e.tags?.name || e.tags?.["name:fa"] || e.tags?.["name:en"];
    if (!name) continue;
    let coords = null;
    if (e.type === "way" && e.geometry?.length > 2) coords = e.geometry.map((p) => [p.lon, p.lat]);
    if (e.type === "relation" && e.members) {
      const outer = e.members.filter((m) => m.role === "outer" && m.geometry?.length > 2);
      if (outer.length === 1) coords = outer[0].geometry.map((p) => [p.lon, p.lat]);
    }
    if (coords) {
      if (coords[0][0] !== coords.at(-1)[0] || coords[0][1] !== coords.at(-1)[1]) coords.push(coords[0]);
      feats.push({ type: "Feature", properties: { name }, geometry: { type: "Polygon", coordinates: [coords] } });
    } else if (e.lat && e.lon) {
      feats.push({ type: "Feature", properties: { name }, geometry: { type: "Point", coordinates: [e.lon, e.lat] } });
    } else if (e.center) {
      feats.push({ type: "Feature", properties: { name }, geometry: { type: "Point", coordinates: [e.center.lon, e.center.lat] } });
    }
  }
  const fc = { type: "FeatureCollection", features: feats };
  if (feats.length) writeCache(key, fc);
  return fc;
}

/** OSRM: the real road route between two points */
export async function roadRoute(a, b) {
  const key = `route:${a.map((x) => x.toFixed(3)).join(",")}:${b.map((x) => x.toFixed(3)).join(",")}`;
  const hit = readCache(key, 30 * 864e5);
  if (hit) return hit;
  const url = `${OSRM}/${a[1]},${a[0]};${b[1]},${b[0]}?overview=full&geometries=geojson`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("osrm " + res.status);
  const j = await res.json();
  const r = j.routes?.[0];
  if (!r) throw new Error("osrm empty");
  const out = { km: Math.round(r.distance / 1000), min: Math.round(r.duration / 60), geometry: r.geometry, real: true };
  writeCache(key, out);
  return out;
}

/* ------------------------------------------------------------------ animations
   Ideas taken from Power BI's map visuals: drill transitions, flow arcs, pulse,
   spotlight, and a time axis that replays the data. All CSS/SVG, no dependency. */
const MX_CSS = `
.rkmx-pin{display:grid;place-items:center;min-width:24px;height:24px;padding-inline:4px;border-radius:999px;background:var(--pri,#2a53bd);
  color:#fff;font-size:10px;font-weight:900;border:2px solid #fff;box-shadow:0 4px 14px -4px #0009;white-space:nowrap}
.rkmx-pin.hood{background:#e7a33e;color:#1b1306;height:20px;min-width:20px;font-size:9px}
.rkmx-pin.pulse{animation:rkmxPulse 2.4s ease-out infinite}
@keyframes rkmxPulse{0%{box-shadow:0 0 0 0 #e7a33e88}70%{box-shadow:0 0 0 14px #e7a33e00}100%{box-shadow:0 0 0 0 #e7a33e00}}
.leaflet-overlay-pane svg path{transition:fill .55s cubic-bezier(.23,1,.32,1),fill-opacity .55s,stroke-width .2s}
.rkmx-arc{fill:none;stroke:#e7a33e;stroke-width:2.2;stroke-linecap:round;stroke-dasharray:6 7;animation:rkmxFlow 1.4s linear infinite;opacity:.9}
@keyframes rkmxFlow{to{stroke-dashoffset:-26}}
.rkmx-flowdot{fill:#e7a33e;filter:drop-shadow(0 0 5px #e7a33e)}
.rkmx-ring{fill:none;stroke:#e7a33e;stroke-width:2;transform-origin:center;animation:rkmxRing 2.6s ease-out infinite}
@keyframes rkmxRing{0%{opacity:.9;transform:scale(.3)}80%{opacity:0;transform:scale(2.6)}100%{opacity:0}}
@media (prefers-reduced-motion:reduce){.rkmx-pin.pulse,.rkmx-arc,.rkmx-ring{animation:none!important}}
`;
const ensureCss = () => {
  if (document.getElementById("rkmx-css")) return;
  const s = document.createElement("style"); s.id = "rkmx-css"; s.textContent = MX_CSS; document.head.append(s);
};

/* ------------------------------------------------------------------ the component */
export async function mapx(el, o = {}) {
  ensureCss();
  const L = await loadLeaflet();
  const map = L.map(el, {
    zoomControl: o.zoomControl !== false, attributionControl: true, scrollWheelZoom: true,
    minZoom: o.minZoom ?? 4, maxZoom: o.maxZoom ?? 18, preferCanvas: true,
  }).setView(o.center || [32.4, 53.7], o.zoom ?? 5);
  if (o.tiles !== false) {
    L.tileLayer(o.tilesUrl || OSM, { maxZoom: 19, attribution: "© OpenStreetMap · ODbL", crossOrigin: true }).addTo(map);
  }
  L.control.scale({ imperial: false, position: "bottomleft" }).addTo(map);

  let geoLayer = null, pointLayer = L.layerGroup().addTo(map), routeLayer = null;
  const api = { map, L, points: [], route: null };

  api.setGeo = (fc, opt = {}) => {
    if (geoLayer) map.removeLayer(geoLayer);
    geoLayer = L.geoJSON(fc, {
      style: (f) => (opt.style ? opt.style(f) : { color: "#0b1220", weight: 1, fillColor: "#4f7cff", fillOpacity: 0.55 }),
      pointToLayer: (f, latlng) => L.circleMarker(latlng, { radius: 6, weight: 2, color: "#fff", fillColor: "#e7a33e", fillOpacity: 1 }),
      onEachFeature: (f, l) => {
        if (opt.tooltip) l.bindTooltip(opt.tooltip(f), { direction: "top", sticky: true });
        if (opt.onPick) l.on("click", () => opt.onPick(f, l));
        l.on("mouseover", () => l.setStyle && l.setStyle({ weight: 2.4, color: "#fff", fillOpacity: 0.85 }));
        l.on("mouseout", () => l.setStyle && l.setStyle(opt.style ? opt.style(f) : {}));
      },
    }).addTo(map);
    return geoLayer;
  };
  api.fit = (feature) => {
    if (!geoLayer) return;
    const l = L.geoJSON(feature);
    const b = l.getBounds();
    if (b.isValid()) map.fitBounds(b, { padding: [26, 26], maxZoom: 13 });
  };
  api.flyTo = (latlng, z) => map.flyTo(latlng, z ?? map.getZoom(), { duration: 0.6 });
  api.points = (list) => {
    pointLayer.clearLayers(); api.points = list;
    for (const p of list) {
      const icon = L.divIcon({ className: "", html: `<span class="rkmx-pin ${p.cls || ""}">${p.label ?? ""}</span>`, iconSize: [24, 24], iconAnchor: [12, 12] });
      const m = L.marker([p.lat, p.lng], { icon }).addTo(pointLayer);
      if (p.sub) m.bindTooltip(p.sub, { direction: "top" });
      if (p.onClick) m.on("click", p.onClick);
    }
  };
  api.clearPoints = () => pointLayer.clearLayers();
  api.route = async (a, b) => {
    if (routeLayer) map.removeLayer(routeLayer);
    let r;
    try { r = await roadRoute(a, b); } catch { r = { km: Math.round(km(a, b) * 1.18), min: Math.round((km(a, b) * 1.18 / 82) * 60 + 10), real: false }; }
    const line = r.geometry ? L.geoJSON(r.geometry, { style: { color: "#e7a33e", weight: 5, opacity: 0.95 } })
      : L.polyline([a, b], { color: "#e7a33e", weight: 5, opacity: 0.95, dashArray: "10 8" });
    routeLayer = line.addTo(map);
    map.fitBounds(routeLayer.getBounds(), { padding: [40, 40] });
    api.route = r;
    return r;
  };
  api.clearRoute = () => { if (routeLayer) { map.removeLayer(routeLayer); routeLayer = null; } };
  api.resize = () => map.invalidateSize();
  api.destroy = () => map.remove();

  /* ---------- Power-BI-style motion ---------- */
  const svgRenderer = L.svg({ padding: 0.6 });
  let arcsLayer = L.layerGroup().addTo(map);

  /** a pulsing point, like a live alert on a Power BI map */
  api.pulse = (latlng, label = "") => {
    const m = L.circleMarker(latlng, { radius: 6, color: "#fff", weight: 2, fillColor: "#e7a33e", fillOpacity: 1 }).addTo(map);
    if (label) m.bindTooltip(label, { direction: "top" });
    const ring = L.circleMarker(latlng, { radius: 6, color: "#e7a33e", weight: 2, fillOpacity: 0, renderer: svgRenderer }).addTo(map);
    setTimeout(() => { ring.getElement()?.classList.add("rkmx-ring"); }, 30);
    api.points.push({ marker: m, ring });
    return m;
  };

  /** curved flow arcs between places: the "flow map" idea, with moving dots */
  api.arcs = (pairs = []) => {
    arcsLayer.clearLayers();
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    const svg = map.getPanes().overlayPane.querySelector("svg");
    if (!svg) return;
    svg.append(g);
    const draw = () => {
      g.innerHTML = "";
      for (const [a, b, weight = 1] of pairs) {
        const p1 = map.latLngToLayerPoint(a), p2 = map.latLngToLayerPoint(b);
        const mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2;
        const dx = p2.x - p1.x, dy = p2.y - p1.y, len = Math.hypot(dx, dy) || 1;
        const cx = mx - (dy / len) * len * 0.22, cy = my + (dx / len) * len * 0.22;
        const d = `M${p1.x},${p1.y} Q${cx},${cy} ${p2.x},${p2.y}`;
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", d); path.setAttribute("class", "rkmx-arc");
        path.setAttribute("stroke-width", String(1.2 + weight * 1.1));
        g.append(path);
        const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        dot.setAttribute("r", "3"); dot.setAttribute("class", "rkmx-flowdot");
        const anim = document.createElementNS("http://www.w3.org/2000/svg", "animateMotion");
        anim.setAttribute("dur", `${2.2 + (1 - Math.min(1, weight)) * 1.6}s`);
        anim.setAttribute("repeatCount", "indefinite");
        anim.setAttribute("path", d);
        dot.append(anim); g.append(dot);
      }
    };
    draw();
    map.on("zoomend moveend", draw);
    api._arcRedraw = draw;
    return arcsLayer;
  };
  api.clearArcs = () => { if (api._arcRedraw) map.off("zoomend moveend", api._arcRedraw); arcsLayer.clearLayers(); };

  /** spotlight: dim every polygon except the picked one */
  api.spotlight = (key, keyOf = (f) => f.properties.k) => {
    if (!geoLayer) return;
    geoLayer.eachLayer((l) => {
      const f = l.feature;
      const on = key == null || keyOf(f) === key;
      l.setStyle({ fillOpacity: on ? 0.82 : 0.12, opacity: on ? 1 : 0.25, weight: on ? 1.6 : 0.6 });
      if (on) l.bringToFront?.();
    });
  };

  /** a time axis: replay frames, Power BI style */
  api.timeline = ({ frames = [], interval = 900, onFrame, loop = true } = {}) => {
    let i = 0, timer = null;
    const step = () => {
      if (!frames.length) return;
      onFrame?.(frames[i], i, frames.length);
      i++;
      if (i >= frames.length) { if (loop) i = 0; else { stop(); return; } }
    };
    const play = () => { if (timer) return; step(); timer = setInterval(step, interval); };
    const pause = () => { if (timer) { clearInterval(timer); timer = null; } };
    const stop = () => { pause(); i = 0; };
    const seek = (n) => { i = Math.max(0, Math.min(frames.length - 1, n)); onFrame?.(frames[i], i, frames.length); };
    return { play, pause, stop, seek, get i() { return i; }, get playing() { return !!timer; } };
  };

  return api;
}

export default mapx;
