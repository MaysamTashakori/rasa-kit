// Rasa Kit · three/iran-map.js — a 3D map of Iran's 31 provinces on Three.js. MIT (code).
// Province shapes: data/iran-provinces.json, © OpenStreetMap contributors, ODbL 1.0, via geoBoundaries (see data/NOTICE.md).
// Show that attribution wherever the map is shown.
//
// API (stable, other pages depend on it):
//   const map = iranMap(container, { values, labels, onPick, onHover, top });   // returns at once, draws when data arrives
//   await map.ready;                       // optional: resolves to the same object once the provinces are built
//   map.setValues({ Tehran: 13.3, … });    // re-raise the provinces (e.g. on a period switch); animated
//   map.pulse("Fars") → key               // live event: flash + ring; no key = random, value-weighted
//   map.focus(key)                         // lift and pulse one province (same as a click)
//   map.setSpin(bool) · map.setSpeed(n)   // gentle sway on/off, time scale
//   map.setView("front" | "angle" | "top")  // camera preset
//   map.name(key, lang?) → string          // Persian (data), Arabic (NAMES_AR) or English (the key)
//   map.provinces → string[] · map.values → {…} · map.stats() → {fps, tris}
//   map.dispose()                          // stops the loop, frees GPU memory, removes the canvas
// values  {provinceKey: number}: height and colour (keys = English names, see CAPITALS)
// labels  {provinceKey: string}: overrides the shown name
// onHover(info | null), onPick(info): info = {k, name, value, x, y}; x/y are px inside the container
// The canvas fills the container (give it a height; with no height it falls back to 4:3).
// Colours follow CSS tokens (--pri, --motif-1/2/3, --night-*) and re-read on data-palette / data-theme / rk:lang.
// Drag rotates, wheel or pinch zooms, off-screen it sleeps, prefers-reduced-motion stops the ambient motion.
import * as THREE from "three";
import { stage, cssColor, glowTexture, ribbonMaterial } from "./scenes.js";
import { lang, num } from "../i18n.js";

/** Arabic names (Persian comes from the data, English is the key) */
export const NAMES_AR = {
  "Tehran": "طهران", "Razavi Khorasan": "خراسان رضوي", "Isfahan": "أصفهان", "Fars": "فارس", "Khuzestan": "خوزستان",
  "East Azerbaijan": "أذربيجان الشرقية", "West Azerbaijan": "أذربيجان الغربية", "Mazandaran": "مازندران", "Kerman": "كرمان",
  "Sistan and Baluchestan": "سيستان وبلوشستان", "Alborz": "البرز", "Gilan": "جيلان", "Kermanshah": "كرمانشاه", "Golestan": "كلستان",
  "Lorestan": "لرستان", "Hamadan": "همدان", "Hormozgan": "هرمزكان", "Kurdistan": "كردستان", "Markazi": "المركزية", "Ardabil": "أردبيل",
  "Qazvin": "قزوين", "Qom": "قم", "Yazd": "يزد", "Zanjan": "زنجان", "Bushehr": "بوشهر", "Chaharmahal and Bakhtiari": "جهارمحال وبختياري",
  "North Khorasan": "خراسان الشمالية", "South Khorasan": "خراسان الجنوبية", "Kohgiluyeh and Boyer-Ahmad": "كهكيلويه وبوير أحمد",
  "Semnan": "سمنان", "Ilam": "إيلام",
};
/** provincial capitals [lon, lat]: pillars, arcs and pulses start here */
export const CAPITALS = {
  "Tehran": [51.39, 35.69], "Razavi Khorasan": [59.6, 36.3], "Isfahan": [51.67, 32.65], "Fars": [52.53, 29.59], "Khuzestan": [48.67, 31.32],
  "East Azerbaijan": [46.29, 38.08], "West Azerbaijan": [45.07, 37.55], "Mazandaran": [53.06, 36.56], "Kerman": [57.08, 30.28],
  "Sistan and Baluchestan": [60.86, 29.5], "Alborz": [50.99, 35.83], "Gilan": [49.58, 37.28], "Kermanshah": [47.07, 34.31],
  "Golestan": [54.43, 36.84], "Lorestan": [48.36, 33.49], "Hamadan": [48.51, 34.8], "Hormozgan": [56.27, 27.18], "Kurdistan": [47.0, 35.31],
  "Markazi": [49.69, 34.09], "Ardabil": [48.29, 38.25], "Qazvin": [50.0, 36.27], "Qom": [50.88, 34.64], "Yazd": [54.36, 31.9],
  "Zanjan": [48.48, 36.67], "Bushehr": [50.84, 28.97], "Chaharmahal and Bakhtiari": [50.86, 32.33], "North Khorasan": [57.33, 37.47],
  "South Khorasan": [59.22, 32.87], "Kohgiluyeh and Boyer-Ahmad": [51.59, 30.67], "Semnan": [53.39, 35.58], "Ilam": [46.42, 33.64],
};
const PROJ = (lon, lat) => [(lon - 53.6) * 0.84, lat - 32.4];
const DATA_URL = new URL("../../data/iran-provinces.json", import.meta.url);
let cache = null;
/** the province shapes [{k, fa, polys}] (fetched once) */
export const loadProvinces = (url = DATA_URL) => (cache ||= fetch(url).then((r) => r.json()));

/** see the API at the top. opts.top = pillars on the top N provinces (arcs fly from Tehran), opts.data = array or URL */
export function iranMap(container, opts = {}) {
  let inner = null, dead = false;
  const q = { values: null, pulses: [], focus: null, spin: null, speed: null };
  const api = {
    provinces: [],
    get values() { return inner ? inner.values : { ...(q.values || opts.values || {}) }; },
    name: (k, l = lang()) => inner ? inner.name(k, l) : (opts.labels?.[k] || (l === "ar" ? NAMES_AR[k] : k) || k),
    setValues(v) { inner ? inner.setValues(v) : (q.values = v); },
    pulse(k) { if (inner) return inner.pulse(k); q.pulses.push(k); return k; },
    focus(k) { inner ? inner.focus(k) : (q.focus = k); },
    setSpin(v) { inner ? inner.setSpin(v) : (q.spin = v); },
    setSpeed(v) { inner ? inner.setSpeed(v) : (q.speed = v); },
    setView(v) { inner ? inner.setView(v) : (q.view = v); },
    stats: () => (inner ? inner.stats() : { fps: 0, tris: 0 }),
    dispose() { dead = true; inner?.dispose(); document.removeEventListener("rk:lang", describe); },
  };
  const canvas = document.createElement("canvas");
  canvas.className = "rk-map3d"; canvas.style.cssText = "display:block;width:100%;height:100%;aspect-ratio:4/3";
  canvas.setAttribute("role", "img");
  // text alternative: the map's title and its five highest provinces, re-read after setValues and a language switch
  const describe = () => {
    const l = lang(), sep = l === "en" ? ", " : "، ";
    const top5 = Object.entries(api.values).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => `${api.name(k, l)} ${num(v)}`);
    canvas.setAttribute("aria-label", [{ fa: "نقشهٔ سه‌بعدی استان‌های ایران", ar: "خريطة ثلاثية الأبعاد لمحافظات إيران", en: "3D map of Iran's provinces" }[l] || "3D map", top5.join(sep)].filter(Boolean).join(": "));
  };
  const set = api.setValues; api.setValues = (v) => { set(v); describe(); };
  document.addEventListener("rk:lang", describe);
  describe();
  container.append(canvas);
  api.ready = (Array.isArray(opts.data) ? Promise.resolve(opts.data) : loadProvinces(opts.data)).then((provinces) => {
    if (dead) { canvas.remove(); return api; }
    inner = build(container, canvas, provinces, opts);
    api.provinces = inner.provinces;
    if (q.values) inner.setValues(q.values);
    if (q.spin != null) inner.setSpin(q.spin);
    if (q.speed != null) inner.setSpeed(q.speed);
    if (q.view) inner.setView(q.view);
    if (q.focus) inner.focus(q.focus);
    q.pulses.forEach((k) => inner.pulse(k));
    describe();
    return api;
  });
  return api;
}

function build(container, canvas, provinces, { values = {}, labels = {}, onHover, onPick, top = 6 } = {}) {
  const S = stage(canvas, { fov: 30, zoom: [0.6, 1.6], pitch: [-0.3, 0.5] });
  const { scene, cam, st } = S;
  const small = innerWidth < 640;

  const hemi = new THREE.HemisphereLight(0xffffff, 0x000000, 1.05);
  const sun = new THREE.DirectionalLight(0xffffff, 1.5); sun.position.set(-6, 14, 9);
  const warm = new THREE.PointLight(0xffffff, 26, 30); warm.position.set(0, 6, 3);
  scene.add(hemi, sun, warm);
  const pivot = new THREE.Group(), world = new THREE.Group(); world.rotation.x = -Math.PI / 2; pivot.add(world); scene.add(pivot);

  // provinces: one group each, extruded at depth 1 and scaled on z (height animates without new geometry)
  const lineMat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
  const prov = {}, pick = [];
  for (const p of provinces) {
    const topM = new THREE.MeshStandardMaterial({ roughness: 0.42, metalness: 0.18, emissiveIntensity: 0.12 });
    const sideM = new THREE.MeshStandardMaterial({ roughness: 0.7, metalness: 0.08, emissiveIntensity: 0.04 });
    const g = new THREE.Group();
    let sx = 0, sy = 0, sn = 0;
    for (const ring of p.polys) {
      const pts = ring.map(([lo, la]) => new THREE.Vector2(...PROJ(lo, la)));
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: 1, bevelEnabled: false, curveSegments: 1 }), [topM, sideM]);
      m.userData.k = p.k; g.add(m); pick.push(m);
      g.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts.map((v) => new THREE.Vector3(v.x, v.y, 1.004))), lineMat));
      if (pts.length > sn) { sn = pts.length; sx = pts.reduce((s, v) => s + v.x, 0) / sn; sy = pts.reduce((s, v) => s + v.y, 0) / sn; }
    }
    world.add(g);
    const cap = CAPITALS[p.k] ? PROJ(...CAPITALS[p.k]) : [sx, sy];
    prov[p.k] = { k: p.k, fa: p.fa, g, topM, sideM, h: 0.05, hT: 0.2, norm: 0, lift: 0, liftT: 0, flash: 0, x: cap[0], y: cap[1] };
  }
  const keys = Object.keys(prov);

  // a faint brand-coloured glow under the country
  const glow = glowTexture();
  const floorMat = new THREE.MeshBasicMaterial({ map: glow, transparent: true, depthWrite: false, opacity: 0.22 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(26, 24), floorMat); floor.position.z = -0.02; world.add(floor);

  // light pillars + one slow beacon ring each, arcs from Tehran with a single travelling light
  const beamMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uColor: { value: new THREE.Color() } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "varying vec2 vUv; uniform vec3 uColor; void main(){ gl_FragColor = vec4(uColor, pow(1.0 - vUv.y, 1.7) * 0.8); }",
  });
  const beamGeo = new THREE.CylinderGeometry(0.035, 0.075, 1, 12, 1, true); beamGeo.rotateX(Math.PI / 2); beamGeo.translate(0, 0, 0.5);
  const ringGeo = new THREE.RingGeometry(0.13, 0.18, 40);
  const fx = new THREE.Group(); world.add(fx);
  let pillars = [], arcs = [];
  function buildFx() {
    for (const o of [...pillars, ...arcs]) o.dispose();
    pillars = []; arcs = [];
    const ranked = keys.filter((k) => prov[k].norm > 0).sort((a, b) => prov[b].norm - prov[a].norm).slice(0, top);
    const hub = prov.Tehran ? "Tehran" : ranked[0];
    for (const k of ranked) {
      const o = prov[k], len = 0.8 + o.norm * 2.6;
      const beam = new THREE.Mesh(beamGeo, beamMat); beam.scale.z = len;
      const rm = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0 });
      const ring = new THREE.Mesh(ringGeo, rm);
      const dot = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      dot.scale.setScalar(0.5);
      fx.add(beam, ring, dot);
      pillars.push({ k, beam, ring, rm, dot, off: Math.random(), dispose() { fx.remove(beam, ring, dot); rm.dispose(); dot.material.dispose(); } });
    }
    if (hub) for (const k of ranked) {
      if (k === hub) continue;
      const A = new THREE.Vector3(prov[hub].x, prov[hub].y, prov[hub].hT + 0.05), B = new THREE.Vector3(prov[k].x, prov[k].y, prov[k].hT + 0.05);
      const mid = A.clone().add(B).multiplyScalar(0.5); mid.z += 1 + A.distanceTo(B) * 0.3;
      const curve = new THREE.QuadraticBezierCurve3(A, mid, B), lm = ribbonMaterial({ base: 0.14, speed: 0.1 + Math.random() * 0.05, offset: Math.random(), len: 0.25, tube: true });
      const line = new THREE.Mesh(new THREE.TubeGeometry(curve, small ? 40 : 72, 0.022, 5), lm); fx.add(line);
      arcs.push({ line, lm, dispose() { fx.remove(line); line.geometry.dispose(); lm.dispose(); } });
    }
    recolor();
  }

  // colours: a ramp from deep brand to gold, all from tokens
  let ramp = [];
  const rampAt = (t) => { const x = Math.min(0.999, Math.max(0, t)) * (ramp.length - 1), i = Math.floor(x); return ramp[i].clone().lerp(ramp[i + 1], x - i); };
  function recolor() {
    const dark = root().dataset.theme === "dark";
    const n1 = cssColor("--night-2"), p = cssColor("--pri"), m2 = cssColor("--motif-2"), m1 = cssColor("--motif-1");
    ramp = [n1.clone().lerp(p, 0.12), n1.clone().lerp(p, 0.55), p, p.clone().lerp(m2, 0.7)];
    const night = cssColor("--night-0");
    for (const k of keys) {
      const o = prov[k], c = o.norm === 1 ? m1.clone() : rampAt(o.rank || 0); // gold only for the top one
      o.topM.color.copy(c); o.topM.emissive.copy(c);
      o.sideM.color.copy(c).lerp(night, 0.55); o.sideM.emissive.copy(c).multiplyScalar(0.5);
    }
    lineMat.color.copy(m1); floorMat.color.copy(p);
    hemi.groundColor.copy(cssColor("--night-0")); warm.color.copy(m1);
    beamMat.uniforms.uColor.value.copy(m1);
    for (const o of pillars) { o.rm.color.copy(m1); o.dot.material.color.copy(m1).lerp(new THREE.Color(0xffffff), 0.5); }
    for (const a of arcs) { a.lm.uniforms.uA.value.copy(m2); a.lm.uniforms.uB.value.copy(m1); }
  }
  const root = () => document.documentElement;

  let vals = {};
  function setValues(v = {}) {
    vals = { ...v };
    const mx = Math.max(0, ...keys.map((k) => +vals[k] || 0)) || 1;
    for (const k of keys) { const o = prov[k]; o.norm = (+vals[k] || 0) / mx; o.hT = 0.1 + Math.pow(o.norm, 0.8) * 1.5; }
    // colour by rank, so small differences still read; height keeps the true value
    keys.slice().sort((a, b) => prov[a].norm - prov[b].norm).forEach((k, i, arr) => (prov[k].rank = prov[k].norm ? i / Math.max(1, arr.length - 1) : 0));
    buildFx(); S.kick();
  }
  S.onTheme(recolor);
  setValues(values);

  S.onResize(() => {
    const t = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    cam.userData.d = Math.max(8.2 / t, 9.8 / (t * cam.aspect));
  });

  // names in the page language
  const name = (k, l = lang()) => labels[k] || (l === "fa" ? prov[k]?.fa : l === "ar" ? NAMES_AR[k] : k) || k;
  const info = (k) => ({ k, name: name(k), value: vals[k], x: st.px, y: st.py });

  // hover + pick
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let hovered = null, picked = null;
  const hit = () => { ndc.set(st.nx, st.ny); ray.setFromCamera(ndc, cam); return ray.intersectObjects(pick, false)[0]?.object.userData.k || null; };
  const setHover = (k) => {
    if (k === hovered) return;
    if (hovered && hovered !== picked) prov[hovered].liftT = 0;
    hovered = k; if (k) prov[k].liftT = 1;
    canvas.style.cursor = k ? "pointer" : "";
  };
  S.onPointer((s) => { const k = s.inside && !s.dragging ? hit() : null; setHover(k); onHover?.(k ? info(k) : null); });
  S.onTap(() => { const k = hit(); if (k) { focus(k); onPick?.(info(k)); } });

  function focus(k) {
    if (picked && prov[picked]) prov[picked].liftT = 0;
    picked = prov[k] ? k : null; if (picked) { prov[picked].liftT = 1; pulse(picked); }
    S.kick();
  }
  const pulses = [];
  /** a live event: the province flashes and a ring spreads from its capital (random, value-weighted if no key) */
  function pulse(k) {
    if (!prov[k]) { let r = Math.random() * keys.reduce((s, x) => s + prov[x].norm + 0.05, 0); k = keys.find((x) => (r -= prov[x].norm + 0.05) < 0) || keys[0]; }
    const o = prov[k]; o.flash = 1;
    const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: cssColor("--motif-1"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    m.position.set(o.x, o.y, o.h * (1 + o.lift * 0.3) + 0.03); fx.add(m); pulses.push({ m, t: 0 });
    S.kick(); return k;
  }

  // loop
  S.onFrame((t, dt, real) => {
    const k = st.reduce ? 1 : 1 - Math.pow(0.003, real);
    let busy = false;
    for (const key of keys) {
      const o = prov[key];
      o.h += (o.hT - o.h) * k; o.lift += (o.liftT - o.lift) * k; o.flash = Math.max(0, o.flash - real * 0.9);
      if (Math.abs(o.hT - o.h) > 0.002 || Math.abs(o.liftT - o.lift) > 0.002 || o.flash > 0) busy = true;
      o.g.scale.z = o.h * (1 + o.lift * 0.3);
      o.topM.emissiveIntensity = 0.12 + o.lift * 0.45 + o.flash * 0.8;
    }
    for (const p of pillars) {
      const o = prov[p.k], z = o.h * (1 + o.lift * 0.3) + 0.01;
      p.beam.position.set(o.x, o.y, z); p.ring.position.set(o.x, o.y, z + 0.01); p.dot.position.set(o.x, o.y, z + 0.06);
      const s = st.reduce ? 0.5 : (t * 0.33 + p.off) % 1;
      p.ring.scale.setScalar(1 + s * 3); p.rm.opacity = (1 - s) * 0.45;
    }
    for (const a of arcs) a.lm.uniforms.uTime.value = st.reduce ? 0.5 : t;
    for (let i = pulses.length - 1; i >= 0; i--) {
      const p = pulses[i]; p.t += real * (st.reduce ? 2.5 : 0.75);
      p.m.scale.setScalar(1 + p.t * 8); p.m.material.opacity = Math.max(0, 1 - p.t);
      if (p.t >= 1) { fx.remove(p.m); p.m.material.dispose(); pulses.splice(i, 1); } else busy = true;
    }
    pivot.rotation.y = st.yaw + (st.spin && !st.reduce ? Math.sin(t * 0.16) * 0.12 : 0);
    const d = (cam.userData.d || 30) * st.zoom, el = 0.92 + st.pitch;
    cam.position.set(0, d * Math.sin(el), d * Math.cos(el)); cam.lookAt(0, 0.4, 0);
    return busy;
  });

  return {
    ...S.api,
    provinces: keys,
    name,
    pulse, focus, setValues,
    get values() { return { ...vals }; },
    dispose() { S.dispose(); canvas.remove(); },
  };
}
