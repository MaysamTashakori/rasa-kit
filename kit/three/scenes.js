// Rasa Kit · three/scenes.js — 3D scenes on Three.js, every colour from CSS tokens. MIT.
// Needs an import map entry for "three" (vendor/three.module.min.js). Lazy-load it: it is heavy.
//   const s = shamsehDome(canvas); s.pulse(); s.setSpin(false); s.setSpeed(2); s.dispose();
// Scenes: shamsehDome, girihWall, carpetWave, dataTowers, lightRibbons (+ tileCourt re-exported from ../scene3d.js).
// Every scene: fn(canvas, opts) → {dispose, pulse, setSpin, setSpeed, setView, stats}. All pause off-screen,
// re-read tokens on data-palette / data-theme / rk:lang, respect prefers-reduced-motion and cap the pixel ratio at 1.75.
import * as THREE from "three";
import { toranj, girihPattern, borderPattern } from "../islimi.js";
import { num, lang } from "../i18n.js";
export { tileCourt } from "../scene3d.js";

const root = document.documentElement;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** true on phone-width screens (lighter geometry) */
export const isSmall = () => innerWidth < 640;

// ---------- tokens → colours ----------
let probe;
/** a CSS custom property (hex, rgb, oklch, color-mix…) as a THREE.Color */
export function cssColor(name, fallback = "#888888") {
  // resolve through the DOM first, so var() inside color-mix() is computed
  const el = (cssColor.el ||= Object.assign(document.createElement("i"), { style: "position:absolute;width:0;height:0;visibility:hidden" }));
  if (!el.isConnected) root.appendChild(el);
  el.style.color = ""; el.style.color = `var(${name}, ${fallback})`;
  const raw = getComputedStyle(el).color || fallback;
  const c = new THREE.Color();
  if (/^(#[0-9a-f]{3,8}|rgba?\(|hsla?\()/i.test(raw)) { try { return c.setStyle(raw); } catch { /* fall through */ } }
  probe ||= Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  probe.clearRect(0, 0, 1, 1); probe.fillStyle = fallback; probe.fillStyle = raw; probe.fillRect(0, 0, 1, 1);
  const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
  return c.setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
}
/** the same token as "#rrggbb" (for SVG / canvas drawing) */
export const cssHex = (name, fallback) => "#" + cssColor(name, fallback).getHexString();

// ---------- shapes ----------
/** n-point star shape, outer R, inner r; optional round hole */
export function starShape(n, R, r, rot = 0, hole = 0) {
  const s = new THREE.Shape();
  for (let k = 0; k < n * 2; k++) {
    const rr = k % 2 ? r : R, a = rot + (k * Math.PI) / n, x = Math.cos(a) * rr, y = Math.sin(a) * rr;
    k ? s.lineTo(x, y) : s.moveTo(x, y);
  }
  if (hole) { const h = new THREE.Path(); h.absarc(0, 0, hole, 0, Math.PI * 2, true); s.holes.push(h); }
  return s;
}
const extrude = (shape, depth, bevel = 0.02) =>
  new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, curveSegments: 4 });

/** soft round sprite texture (white, tint it with the material colour) */
export function glowTexture() {
  const c = Object.assign(document.createElement("canvas"), { width: 64, height: 64 }), g = c.getContext("2d");
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,255,255,.45)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/** a thin star outline (filigree): star of radius R/r with the same star cut out, w wide */
export function starOutline(n, R, r, w, rot = 0) {
  const s = starShape(n, R, r, rot), k = (R - w) / R, h = new THREE.Path();
  for (let i = n * 2 - 1; i >= 0; i--) {
    const rr = (i % 2 ? r : R) * k, a = rot + (i * Math.PI) / n, x = Math.cos(a) * rr, y = Math.sin(a) * rr;
    i === n * 2 - 1 ? h.moveTo(x, y) : h.lineTo(x, y);
  }
  s.holes.push(h); return s;
}

/**
 * Light ribbon material: a faint band with a soft light that travels along it (uv.x = length, uv.y = across).
 * Update `mat.uniforms.uTime.value` every frame. Colours: uA → uB along the length.
 */
export function ribbonMaterial({ base = 0.16, speed = 0.12, offset = 0, len = 0.22, tube = false, swap = false } = {}) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() },
      uBase: { value: base }, uSpeed: { value: speed }, uOff: { value: offset }, uLen: { value: len }, uBoost: { value: 0 }, uEdge: { value: tube ? 0 : 1 }, uSwap: { value: swap ? 1 : 0 } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec2 vUv; uniform float uTime, uBase, uSpeed, uOff, uLen, uBoost, uEdge, uSwap; uniform vec3 uA, uB;
      void main(){
        vec2 q = uSwap > 0.5 ? vUv.yx : vUv;
        float head = fract(uTime * uSpeed + uOff);
        float d = q.x - head; d = d > 0.5 ? d - 1.0 : (d < -0.5 ? d + 1.0 : d);
        float flow = d < 0.0 ? exp(d / uLen * 3.0) : exp(-d * 60.0);
        float edge = mix(1.0, 1.0 - pow(abs(q.y * 2.0 - 1.0), 2.0), uEdge);
        float ends = uSwap > 0.5 ? 1.0 : smoothstep(0.0, 0.04, q.x) * smoothstep(1.0, 0.96, q.x);
        float a = (uBase + flow * 0.85 + uBoost) * edge * ends;
        gl_FragColor = vec4(mix(uA, uB, q.x) * (1.0 + flow * 0.6), clamp(a, 0.0, 1.0));
      }`,
  });
}
/** a flat ribbon (نوار) along a curve: width w, twisting `twist` turns over its length */
export function ribbonGeometry(curve, { w = 0.12, seg = 200, twist = 0, up = new THREE.Vector3(0, 1, 0) } = {}) {
  const pos = [], uv = [], idx = [], P = new THREE.Vector3(), T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) {
    const u = i / seg; curve.getPointAt(u, P); curve.getTangentAt(u, T);
    N.crossVectors(T, up); if (N.lengthSq() < 1e-6) N.set(1, 0, 0); N.normalize();
    B.crossVectors(N, T).normalize();
    const a = u * twist * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    const dx = (N.x * c + B.x * s) * w / 2, dy = (N.y * c + B.y * s) * w / 2, dz = (N.z * c + B.z * s) * w / 2;
    pos.push(P.x - dx, P.y - dy, P.z - dz, P.x + dx, P.y + dy, P.z + dz); uv.push(u, 0, u, 1);
    if (i < seg) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}

// ---------- stage: renderer, loop, pause, tokens, drag / zoom ----------
/**
 * The shared engine every scene runs on.
 * opts: fov, drag (rotate with pointer), zoom [min,max] (wheel + pinch), pitch [min,max]
 * Returns {renderer, scene, cam, st, kick, onFrame, onTheme, onPointer, onTap, dispose, api}
 * st: {t, spin, speed, yaw, pitch, zoom, w, h, nx, ny, px, py, inside, reduce, fps}
 */
export function stage(canvas, { fov = 40, drag = true, zoom = [0.7, 1.5], pitch = [-0.3, 0.5] } = {}) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!canvas.hasAttribute("aria-label")) { // a canvas is a picture to assistive tech: give it a role and a name
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", { fa: "صحنهٔ سه‌بعدی", ar: "مشهد ثلاثي الأبعاد", en: "3D scene" }[lang()] || "3D scene");
  }
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(fov, 1, 0.1, 400);
  const st = { t: 0, spin: true, speed: 1, yaw: 0, yawT: 0, pitch: 0, pitchT: 0, zoom: 1, zoomT: 1, w: 1, h: 1,
    nx: 0, ny: 0, px: 0, py: 0, inside: false, reduce, fps: 0, dragging: false };
  let frameFn = null, raf = 0, last = 0, visible = true, dead = false, onResize = null;
  const themeFns = [], ptrFns = [], tapFns = [];
  const running = () => visible && !document.hidden && !dead;
  const kick = () => { if (!raf && running()) { last = performance.now(); raf = requestAnimationFrame(loop); } };

  function loop(now) {
    raf = 0;
    const real = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
    if (real > 0) st.fps += (1 / real - st.fps) * 0.08;
    const dt = reduce || !st.spin ? 0 : real * st.speed;
    if (!reduce) st.t += real * st.speed; // time runs; scenes use st.spin for rotation
    const k = 1 - Math.pow(0.0008, real);
    st.yaw += (st.yawT - st.yaw) * k; st.pitch += (st.pitchT - st.pitch) * k; st.zoom += (st.zoomT - st.zoom) * k;
    let busy = Math.abs(st.yawT - st.yaw) + Math.abs(st.pitchT - st.pitch) + Math.abs(st.zoomT - st.zoom) > 1e-4;
    if (frameFn && frameFn(st.t, dt, real)) busy = true;
    renderer.render(scene, cam);
    if ((!reduce || busy) && running()) raf = requestAnimationFrame(loop);
  }

  const resize = () => {
    const r = canvas.getBoundingClientRect(); if (!r.width || !r.height) return;
    st.w = r.width; st.h = r.height; renderer.setSize(r.width, r.height, false);
    cam.aspect = r.width / r.height; onResize?.(st); cam.updateProjectionMatrix(); kick();
  };
  const ro = new ResizeObserver(resize); ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }, { threshold: 0 }); io.observe(canvas);
  const onVis = () => kick(); document.addEventListener("visibilitychange", onVis);
  const retheme = () => { themeFns.forEach((f) => f()); kick(); };
  const mo = new MutationObserver(retheme); mo.observe(root, { attributes: true, attributeFilter: ["data-palette", "data-theme"] });
  document.addEventListener("rk:lang", retheme);

  // pointer: drag to rotate, wheel / pinch to zoom, tap to pick
  const ptrs = new Map(); let d0 = null, pinch0 = 0, zoom0 = 1, moved = 0;
  canvas.style.touchAction = "pan-y";
  const setPtr = (e) => {
    const r = canvas.getBoundingClientRect();
    st.px = e.clientX - r.left; st.py = e.clientY - r.top;
    st.nx = (st.px / r.width) * 2 - 1; st.ny = -(st.py / r.height) * 2 + 1;
  };
  const dist = () => { const [a, b] = [...ptrs.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
  const down = (e) => {
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); setPtr(e); st.inside = true;
    if (ptrs.size === 1) { moved = 0; d0 = { x: e.clientX, y: e.clientY, yaw: st.yawT, pitch: st.pitchT }; }
    if (ptrs.size === 2) { pinch0 = dist(); zoom0 = st.zoomT; }
    if (e.pointerType === "mouse") canvas.setPointerCapture?.(e.pointerId);
  };
  const move = (e) => {
    setPtr(e); st.inside = true;
    if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size === 2 && zoom) { st.zoomT = clamp(zoom0 * (pinch0 / dist()), zoom[0], zoom[1]); moved = 99; }
    else if (d0 && drag) {
      const dx = e.clientX - d0.x, dy = e.clientY - d0.y; moved = Math.max(moved, Math.hypot(dx, dy));
      if (moved > 4) { st.dragging = true; canvas.style.cursor = "grabbing"; }
      st.yawT = d0.yaw + dx * 0.006; st.pitchT = clamp(d0.pitch + dy * 0.003, pitch[0], pitch[1]);
    }
    ptrFns.forEach((f) => f(st, e)); kick();
  };
  const up = (e) => {
    const was = ptrs.has(e.pointerId); ptrs.delete(e.pointerId);
    if (ptrs.size === 0) { if (was && moved < 6 && e.type === "pointerup") { setPtr(e); tapFns.forEach((f) => f(st, e)); } d0 = null; st.dragging = false; canvas.style.cursor = ""; }
    kick();
  };
  const leave = (e) => { if (e.pointerType === "mouse") { st.inside = false; ptrFns.forEach((f) => f(st, e)); kick(); } };
  const wheel = (e) => {
    if (!zoom) return;
    const z = clamp(st.zoomT * (1 + e.deltaY * 0.0012), zoom[0], zoom[1]);
    if (Math.abs(z - st.zoomT) > 1e-4) { e.preventDefault(); st.zoomT = z; kick(); } // at a limit: let the page scroll
  };
  canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up); canvas.addEventListener("pointerleave", leave);
  canvas.addEventListener("wheel", wheel, { passive: false });

  function dispose() {
    dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); mo.disconnect();
    document.removeEventListener("visibilitychange", onVis); document.removeEventListener("rk:lang", retheme);
    canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", move);
    canvas.removeEventListener("pointerup", up); canvas.removeEventListener("pointercancel", up);
    canvas.removeEventListener("pointerleave", leave); canvas.removeEventListener("wheel", wheel);
    scene.traverse((o) => {
      o.geometry?.dispose();
      for (const m of [].concat(o.material || [])) { for (const v of Object.values(m)) if (v?.isTexture) v.dispose(); m.dispose(); }
    });
    renderer.dispose(); renderer.forceContextLoss();
  }
  const api = {
    setSpin(v) { st.spin = !!v; kick(); },
    setSpeed(v) { st.speed = clamp(+v || 1, 0.1, 4); kick(); },
    stats: () => ({ fps: Math.round(st.fps), tris: renderer.info.render.triangles, w: st.w, h: st.h }),
    /** camera preset: "front" | "angle" | "top" (resets the drag rotation) */
    setView(v) { st.yawT = 0; st.pitchT = v === "top" ? pitch[1] : v === "front" ? pitch[0] : 0; kick(); },
    dispose,
  };
  return {
    renderer, scene, cam, st, kick, dispose, api,
    onFrame(fn) { frameFn = fn; kick(); },
    onResize(fn) { onResize = fn; resize(); },
    onTheme(fn) { themeFns.push(fn); fn(); },
    onPointer(fn) { ptrFns.push(fn); },
    onTap(fn) { tapFns.push(fn); },
  };
}

/** standard lights: sky/ground + key + a warm point light tinted by --motif-1 */
function lights(S, { key = 1.6, warm = 18, warmPos = [0, 6, 4] } = {}) {
  const hemi = new THREE.HemisphereLight(0xffffff, 0x101010, 1.0);
  const sun = new THREE.DirectionalLight(0xffffff, key); sun.position.set(-6, 12, 9);
  const pt = new THREE.PointLight(0xffffff, warm, 30); pt.position.set(...warmPos);
  S.scene.add(hemi, sun, pt);
  S.onTheme(() => { hemi.groundColor.copy(cssColor("--night-0")); pt.color.copy(cssColor("--motif-1")); });
  return { hemi, sun, pt };
}
/** camera distance that keeps a width × height object in view at any aspect */
const fitDist = (cam, w, h) => {
  const t = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
  return Math.max(h / 2 / t, w / 2 / (t * cam.aspect));
};

// =====================================================================
// شمسه: a filigree dome: rings of thin star outlines rising to a golden shamseh, light runs up its meridians
// =====================================================================
/** a shamseh dome of thin gold rings and light ribbons */
export function shamsehDome(canvas, { rings } = {}) {
  const S = stage(canvas, { fov: 36 });
  const { scene, cam, st } = S;
  lights(S, { key: 1.5, warm: 34, warmPos: [0, 9, 5] });
  const small = isSmall(), N = rings || (small ? 5 : 7), R = 6, CY = -R * 0.42, TH = 1.32, C = new THREE.Vector3(0, CY, 0);
  const dome = new THREE.Group(); scene.add(dome);

  const starGeo = extrude(starOutline(8, 0.5, 0.5 * 0.7654, 0.075, Math.PI / 8), 0.035, 0.008);
  const kiteGeo = extrude(starShape(4, 0.17, 0.05), 0.03, 0.006);
  const metal = () => new THREE.MeshStandardMaterial({ metalness: 0.75, roughness: 0.25, emissiveIntensity: 0.45 });
  const goldM = metal(), tqM = metal(), kM = metal();
  const lists = [[], [], []];
  for (let i = 1; i <= N; i++) {
    const th = (i / N) * TH, n = 8 * i, size = Math.min(R * TH / N, (2 * Math.PI * R * Math.sin(th)) / n) * 0.92;
    for (let j = 0; j < n; j++) {
      lists[i % 2 ? 0 : 1].push({ i, th, phi: (j / n) * Math.PI * 2, s: size, lift: 0 });
      lists[2].push({ i, th, phi: ((j + 0.5) / n) * Math.PI * 2, s: size, lift: 0.02 });
    }
  }
  const meshes = [new THREE.InstancedMesh(starGeo, goldM, lists[0].length), new THREE.InstancedMesh(starGeo, tqM, lists[1].length), new THREE.InstancedMesh(kiteGeo, kM, lists[2].length)];
  dome.add(...meshes);

  // crown: shamseh outline around a small solid star
  const gold = new THREE.MeshStandardMaterial({ metalness: 0.7, roughness: 0.22, emissiveIntensity: 0.6 });
  const crown = new THREE.Group(); crown.rotation.x = -Math.PI / 2; crown.position.y = CY + R + 0.05; dome.add(crown);
  crown.add(new THREE.Mesh(extrude(starOutline(16, 1.05, 0.74, 0.09), 0.05, 0.01), gold), new THREE.Mesh(extrude(starShape(8, 0.36, 0.26, Math.PI / 8), 0.08, 0.015), gold));

  // light ribbons: meridians carry light from the base to the crown, two rings hold the base
  const rib = [];
  const M = small ? 8 : 12;
  for (let m = 0; m < M; m++) {
    const phi = (m / M) * Math.PI * 2 + Math.PI / M, pts = [];
    for (let k = 0; k <= 40; k++) { const th = TH * (1 - k / 40) + 0.02; pts.push(new THREE.Vector3(Math.sin(th) * Math.cos(phi), Math.cos(th), Math.sin(th) * Math.sin(phi)).multiplyScalar(R + 0.1).add(C)); }
    const mat = ribbonMaterial({ base: 0.1, speed: 0.16, offset: m / M, tube: true });
    dome.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.014, 5), mat)); rib.push(mat);
  }
  for (const [th, w] of [[TH + 0.05, 0.1], [TH * 0.5, 0.05]]) {
    const pts = []; for (let k = 0; k < 96; k++) { const a = (k / 96) * Math.PI * 2; pts.push(new THREE.Vector3(Math.sin(th) * Math.cos(a), Math.cos(th), Math.sin(th) * Math.sin(a)).multiplyScalar(R + 0.12).add(C)); }
    const mat = ribbonMaterial({ base: 0.22, speed: 0.05, len: 0.4 });
    dome.add(new THREE.Mesh(ribbonGeometry(new THREE.CatmullRomCurve3(pts, true), { w, seg: 240 }), mat)); rib.push(mat);
  }

  S.onTheme(() => {
    const g = cssColor("--motif-1"), tq = cssColor("--motif-2"), p = cssColor("--pri");
    goldM.color.copy(g); goldM.emissive.copy(g).multiplyScalar(0.35);
    tqM.color.copy(tq); tqM.emissive.copy(tq).multiplyScalar(0.35);
    kM.color.copy(p); kM.emissive.copy(p).multiplyScalar(0.5);
    gold.color.copy(g); gold.emissive.copy(g).multiplyScalar(0.45);
    rib.forEach((m) => { m.uniforms.uA.value.copy(tq); m.uniforms.uB.value.copy(g); });
  });
  S.onResize(() => { cam.userData.d = fitDist(cam, 14.5, 9.5) * 1.05; });

  const dummy = new THREE.Object3D(), n3 = new THREE.Vector3(), aim = new THREE.Vector3();
  let spinA = 0, pulseAt = -9, pt = 0;
  const place = (mesh, list, t) => {
    list.forEach((o, k) => {
      const phi = o.phi + spinA * (o.i % 2 ? 1 : -1) * (0.6 + 0.4 / o.i);
      const wave = 0.04 * Math.max(0, Math.sin(t * 1.1 - o.i * 0.7)) + 0.45 * Math.exp(-(((pt - pulseAt) * 7 - o.i) ** 2));
      n3.set(Math.sin(o.th) * Math.cos(phi), Math.cos(o.th), Math.sin(o.th) * Math.sin(phi));
      dummy.position.copy(n3).multiplyScalar(R + wave + o.lift).add(C);
      dummy.lookAt(aim.copy(n3).multiplyScalar(R + 5).add(C));
      dummy.rotateZ(phi); dummy.scale.setScalar(o.s);
      dummy.updateMatrix(); mesh.setMatrixAt(k, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  };
  S.onFrame((t, dt, real) => {
    pt += real; spinA += dt * 0.12;
    const tt = st.reduce ? 0 : t;
    meshes.forEach((m, i) => place(m, lists[i], tt));
    const boost = 0.6 * Math.exp(-(pt - pulseAt) * 1.5);
    rib.forEach((m) => { m.uniforms.uTime.value = st.reduce ? 0.35 : t; m.uniforms.uBoost.value = boost; });
    crown.rotation.z = -spinA * 1.5;
    dome.rotation.y = st.yaw + (st.spin ? spinA * 0.4 : 0);
    const d = (cam.userData.d || 16) * st.zoom, el = 0.36 + st.pitch;
    cam.position.set(0, 0.9 + d * Math.sin(el), d * Math.cos(el)); cam.lookAt(0, 0.9, 0);
    return pt - pulseAt < 2.5;
  });
  return { ...S.api, pulse() { pulseAt = pt; S.kick(); }, count: lists[0].length + lists[1].length, rings: N };
}

// =====================================================================
// گره‌چینی: a khatam wall inlaid with thin metal star and cross outlines; a point light follows the pointer
// =====================================================================
const crossShape = (a, w, hole = 0) => {
  const P = (a, w) => [[w, w], [w, a], [-w, a], [-w, w], [-a, w], [-a, -w], [-w, -w], [-w, -a], [w, -a], [w, -w], [a, -w], [a, w]];
  const s = new THREE.Shape(P(a, w).map(([x, y]) => new THREE.Vector2(x, y)));
  if (hole) s.holes.push(new THREE.Path(P(a - hole, w - hole).reverse().map(([x, y]) => new THREE.Vector2(x, y))));
  return s;
};
/** a girih tile wall lit by the pointer */
export function girihWall(canvas, { cols, rows } = {}) {
  const S = stage(canvas, { fov: 34, drag: false, zoom: [0.75, 1.35] });
  const { scene, cam, st } = S;
  const small = isSmall(), C = cols || (small ? 9 : 15), Rw = rows || (small ? 11 : 9);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x000000, 0.3);
  const fill = new THREE.DirectionalLight(0xffffff, 0.3); fill.position.set(3, 4, 8);
  const lamp = new THREE.PointLight(0xffffff, 26, 8, 1.5); lamp.position.set(0, 0, 1.6);
  scene.add(hemi, fill, lamp);
  const wall = new THREE.Group(); scene.add(wall);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(C + 1, Rw + 1), new THREE.MeshStandardMaterial({ roughness: 0.75, metalness: 0.2 }));
  back.position.z = -0.02; wall.add(back);

  const starGeo = extrude(starOutline(8, 0.36, 0.36 * 0.7654, 0.04, Math.PI / 8), 0.05, 0.01);
  const crossGeo = extrude(crossShape(0.3, 0.085, 0.03), 0.04, 0.008);
  const gemGeo = extrude(starShape(8, 0.1, 0.075, Math.PI / 8), 0.03, 0.008);
  const sMat = new THREE.MeshStandardMaterial({ metalness: 0.85, roughness: 0.22 });
  const cMat = new THREE.MeshStandardMaterial({ metalness: 0.7, roughness: 0.28 });
  const gMat = new THREE.MeshStandardMaterial({ metalness: 0.4, roughness: 0.3, emissiveIntensity: 0.6 });
  const stars = [], crosses = [];
  for (let i = 0; i <= C; i++) for (let j = 0; j <= Rw; j++) stars.push([i - C / 2, j - Rw / 2]);
  for (let i = 0; i < C; i++) for (let j = 0; j < Rw; j++) crosses.push([i - C / 2 + 0.5, j - Rw / 2 + 0.5]);
  const sMesh = new THREE.InstancedMesh(starGeo, sMat, stars.length);
  const cMesh = new THREE.InstancedMesh(crossGeo, cMat, crosses.length);
  const gMesh = new THREE.InstancedMesh(gemGeo, gMat, stars.length);
  wall.add(sMesh, cMesh, gMesh);
  S.onTheme(() => {
    back.material.color.copy(cssColor("--night-1")).lerp(cssColor("--night-0"), 0.4);
    sMat.color.copy(cssColor("--motif-1")); cMat.color.copy(cssColor("--motif-2"));
    gMat.color.copy(cssColor("--pri")); gMat.emissive.copy(cssColor("--pri")).multiplyScalar(0.3);
    lamp.color.copy(cssColor("--motif-1")).lerp(new THREE.Color(0xffffff), 0.5); hemi.groundColor.copy(cssColor("--night-0"));
  });
  S.onResize(() => { cam.userData.d = fitDist(cam, C * 0.9, Rw * 0.9); });

  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit = new THREE.Vector3(), ndc = new THREE.Vector2();
  const L = new THREE.Vector2(0, 0), Lt = new THREE.Vector2(0, 0), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  let pulse = null, pt = 0;
  const lift = (x, y) => {
    let z = 0.1 * Math.exp(-((x - L.x) ** 2 + (y - L.y) ** 2) / 2.2);
    if (pulse) { const dd = Math.hypot(x - pulse.x, y - pulse.y), age = pt - pulse.t; z += 0.25 * Math.max(0, 1 - Math.abs(dd - age * 6) / 1.2) * Math.exp(-age * 1.2); }
    return z;
  };
  const setAll = (mesh, list, base) => {
    list.forEach(([x, y], k) => { m4.compose(v.set(x, y, base + lift(x, y)), q, one); mesh.setMatrixAt(k, m4); });
    mesh.instanceMatrix.needsUpdate = true;
  };
  S.onFrame((t, dt, real) => {
    pt += real;
    const d = (cam.userData.d || 14) * st.zoom;
    cam.position.set(0, -d * (0.16 + st.pitch * 0.9), d); cam.lookAt(0, 0, 0);
    wall.rotation.y = st.inside ? st.nx * 0.08 : 0; wall.rotation.x = st.inside ? -st.ny * 0.05 : 0;
    if (st.inside) {
      ndc.set(st.nx, st.ny); ray.setFromCamera(ndc, cam);
      if (ray.ray.intersectPlane(plane, hit)) Lt.set(clamp(hit.x, -C / 2, C / 2), clamp(hit.y, -Rw / 2, Rw / 2));
    } else if (!st.reduce && st.spin) Lt.set(Math.sin(t * 0.23) * C * 0.36, Math.sin(t * 0.37 + 1) * Rw * 0.32);
    else Lt.set(0, 0);
    L.lerp(Lt, st.reduce ? 1 : 1 - Math.pow(0.004, real)); lamp.position.set(L.x, L.y, 1.6);
    setAll(sMesh, stars, 0); setAll(cMesh, crosses, 0); setAll(gMesh, stars, 0.01);
    return L.distanceTo(Lt) > 0.01 || (pulse && pt - pulse.t < 3);
  });
  S.onPointer(() => S.kick());
  return {
    ...S.api, count: stars.length * 2 + crosses.length,
    pulse() { const [x, y] = stars[Math.floor(Math.random() * stars.length)]; pulse = { x: x * 0.6, y: y * 0.6, t: pt }; S.kick(); },
  };
}

// =====================================================================
// فرش: a carpet drawn with islimi.js (toranj, lachak, border, fringe), waving like a flying carpet
// =====================================================================
function carpetSVG(px) {
  const m1 = cssHex("--motif-1"), m2 = cssHex("--motif-2"), m3 = cssHex("--motif-3");
  const field = cssHex("--night-1"), band = cssHex("--night-2"), ivory = cssHex("--ivory", "#f4ead5");
  const bands = [["translate(0,14)"], ["translate(0,886) rotate(180)"], ["translate(62,0) rotate(90)"], ["translate(538,0) rotate(-90)"]].map(([tr]) => {
    const p = borderPattern(48); p.defs = p.defs.replace("<pattern ", `<pattern patternTransform="${tr}" `); return p;
  });
  const g = girihPattern(46);
  let fringe = "";
  for (let x = 20; x <= 580; x += 7) fringe += `M${x},-28V0M${x},900V928`;
  const corners = [[70, 70], [530, 70], [70, 830], [530, 830]].map(([x, y]) => `<g transform="translate(${x},${y}) scale(.46)">${toranj(200)}</g>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -30 600 960" width="${px}" height="${Math.round(px * 1.6)}">
<style>.m-line{fill:none;stroke:${m1};stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}.m-f1{fill:${m1}}.m-f2{fill:${m2};fill-opacity:.6}.m-f3{fill:${m3}}.m-soft{fill:${m1};fill-opacity:.1}</style>
<defs>${bands.map((b) => b.defs).join("")}${g.defs}<clipPath id="fc"><rect x="70" y="70" width="460" height="760"/></clipPath></defs>
<path d="${fringe}" stroke="${ivory}" stroke-width="2.4" stroke-linecap="round" opacity=".9"/>
<rect width="600" height="900" fill="${band}"/>
<rect x="14" y="14" width="572" height="48" fill="url(#${bands[0].id})"/><rect x="14" y="838" width="572" height="48" fill="url(#${bands[1].id})"/>
<rect x="14" y="62" width="48" height="776" fill="url(#${bands[2].id})"/><rect x="538" y="62" width="48" height="776" fill="url(#${bands[3].id})"/>
<rect x="6" y="6" width="588" height="888" class="m-line"/><rect x="14" y="14" width="572" height="872" class="m-line"/>
<rect x="70" y="70" width="460" height="760" fill="${field}"/>
<g opacity=".16"><rect x="70" y="70" width="460" height="760" fill="url(#${g.id})"/></g>
<g clip-path="url(#fc)">${corners}</g>
<rect x="66" y="66" width="468" height="768" class="m-line"/><rect x="70" y="70" width="460" height="760" class="m-line"/>
<g transform="translate(300,450) scale(.7)">${toranj(200)}</g>
</svg>`;
}
/** a flying carpet with a woven border, waving */
export function carpetWave(canvas) {
  const S = stage(canvas, { fov: 34, pitch: [-0.3, 0.5] });
  const { scene, cam, st } = S;
  lights(S, { key: 1.9, warm: 10, warmPos: [0, 6, 6] });
  const small = isSmall(), W = 6, H = 9.6, sx = small ? 30 : 60, sy = small ? 48 : 96;
  const geo = new THREE.PlaneGeometry(W, H, sx, sy), base = geo.attributes.position.array.slice();
  const tc = document.createElement("canvas"), px = small ? 640 : 1024; tc.width = px; tc.height = Math.round(px * 1.6);
  const tex = new THREE.CanvasTexture(tc); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mat = new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.92, metalness: 0, alphaTest: 0.4, transparent: true });
  const carpet = new THREE.Mesh(geo, mat); carpet.rotation.x = -Math.PI / 2 + 0.42;
  const rig = new THREE.Group(); rig.add(carpet); scene.add(rig);
  // soft shadow far below: it flies
  const sc = Object.assign(document.createElement("canvas"), { width: 128, height: 128 }), sg = sc.getContext("2d");
  const gr = sg.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(0,0,0,.55)"); gr.addColorStop(1, "rgba(0,0,0,0)"); sg.fillStyle = gr; sg.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(9, 7), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -3.4; scene.add(shadow);

  let token = 0;
  const paint = async () => {
    const my = ++token, img = new Image();
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(carpetSVG(px));
    try { await img.decode(); } catch { return; }
    if (my !== token) return;
    const g = tc.getContext("2d"); g.clearRect(0, 0, tc.width, tc.height); g.drawImage(img, 0, 0, tc.width, tc.height);
    tex.needsUpdate = true; S.kick();
  };
  S.onTheme(paint);
  S.onResize(() => { cam.userData.d = fitDist(cam, 10.5, 9.5); });

  let pt = 0, pulseAt = -9, settle = 0;
  const pos = geo.attributes.position;
  S.onFrame((t, dt, real) => {
    pt += real;
    const boost = 1 + 1.6 * Math.exp(-(pt - pulseAt) * 1.4), tt = st.reduce ? 1.2 : t;
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3], y = base[i * 3 + 1], along = (y + H / 2) / H;
      const z = (0.24 * Math.sin(y * 0.75 - tt * 1.5) * (0.35 + 0.65 * along) + 0.07 * Math.sin(x * 1.2 + tt * 1.1)) * (st.reduce ? 0.6 : boost)
        + 0.05 * Math.cos((x / W) * Math.PI);
      pos.array[i * 3 + 2] = z;
    }
    pos.needsUpdate = true; geo.computeVertexNormals();
    rig.rotation.y = st.yaw + (st.spin ? t * 0.08 : 0) + 0.35;
    rig.position.y = st.reduce ? 0 : Math.sin(t * 0.7) * 0.18;
    const d = (cam.userData.d || 14) * st.zoom;
    const el = 0.46 + st.pitch; cam.position.set(0, d * Math.sin(el), d * Math.cos(el)); cam.lookAt(0, -0.3, 0);
    settle = pt - pulseAt < 3;
    return settle;
  });
  return { ...S.api, pulse() { pulseAt = pt; S.kick(); }, count: 1, verts: pos.count };
}

// =====================================================================
// برج داده: slim towers of light around a courtyard pool (حیاط ایرانی), for reports
// =====================================================================
const DEMO_VALUES = [64, 48, 92, 37, 71, 55, 83, 42];
const DEMO_LABELS = { fa: ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان"],
  ar: ["فروردين", "أرديبهشت", "خرداد", "تير", "مرداد", "شهريور", "مهر", "آبان"],
  en: ["Farvardin", "Ordibehesht", "Khordad", "Tir", "Mordad", "Shahrivar", "Mehr", "Aban"] };
const ringRibbon = (r, w, mat, seg = 160) => {
  const pts = []; for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + Math.PI / 8; pts.push(new THREE.Vector3(Math.cos(a) * r, 0.02, Math.sin(a) * r)); }
  const curve = new THREE.CurvePath(); pts.forEach((p, i) => curve.add(new THREE.LineCurve3(p, pts[(i + 1) % 8])));
  return new THREE.Mesh(ribbonGeometry(curve, { w, seg }), mat);
};
/** labels: string[] or {fa:[],ar:[],en:[]} or (i, lang) => string */
export function dataTowers(canvas, { values = DEMO_VALUES, labels = DEMO_LABELS, onHover, onPick, unit = "" } = {}) {
  const S = stage(canvas, { fov: 36 });
  const { scene, cam, st } = S;
  lights(S, { key: 1.2, warm: 26, warmPos: [0, 7, 0] });
  const court = new THREE.Group(); scene.add(court);
  let vals = values.slice(), n = vals.length;
  const ringR = Math.max(3.6, n * 0.5);
  const floorMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.5, depthWrite: false });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(ringR + 1.6, 8), floorMat); floor.rotation.x = -Math.PI / 2; floor.rotation.z = Math.PI / 8; court.add(floor);
  const lines = [ribbonMaterial({ base: 0.35, speed: 0.04, len: 0.5 }), ribbonMaterial({ base: 0.25, speed: -0.03, len: 0.5 }), ribbonMaterial({ base: 0.4, speed: 0.06, len: 0.5 })];
  court.add(ringRibbon(ringR + 1.3, 0.05, lines[0]), ringRibbon(ringR - 1.1, 0.03, lines[1]), ringRibbon(1.5, 0.06, lines[2], 80));
  const water = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.22, depthWrite: false });
  const pool = new THREE.Mesh(new THREE.CircleGeometry(1.48, 8), water); pool.rotation.x = -Math.PI / 2; pool.rotation.z = Math.PI / 8; pool.position.y = 0.01; court.add(pool);

  const rodGeo = new THREE.CylinderGeometry(0.06, 0.06, 1, 10, 1, true); rodGeo.translate(0, 0.5, 0);
  const glassGeo = new THREE.CylinderGeometry(0.26, 0.26, 1, 8); glassGeo.translate(0, 0.5, 0);
  const capGeo = extrude(starOutline(8, 0.36, 0.28, 0.05, Math.PI / 8), 0.03, 0.006); capGeo.rotateX(-Math.PI / 2);
  const baseGeo = extrude(starShape(8, 0.34, 0.27, Math.PI / 8), 0.04, 0.008); baseGeo.rotateX(-Math.PI / 2);
  const gold = new THREE.MeshStandardMaterial({ metalness: 0.7, roughness: 0.25, emissiveIntensity: 0.5 });
  const glow = glowTexture();
  const towers = [];
  const label = (i) => typeof labels === "function" ? labels(i, lang()) : Array.isArray(labels) ? labels[i] ?? "" : (labels[lang()] || labels.fa || [])[i] ?? "";
  const build = () => {
    towers.forEach((o) => { court.remove(o.g); o.glassM.dispose(); o.rodM.dispose(); o.sprite.material.map.dispose(); o.sprite.material.dispose(); o.halo.material.dispose(); });
    towers.length = 0; n = vals.length;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2, g = new THREE.Group();
      g.position.set(Math.cos(a) * ringR, 0, Math.sin(a) * ringR);
      const glassM = new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.16, metalness: 0.3, roughness: 0.1, depthWrite: false, emissiveIntensity: 0.25 });
      const glass = new THREE.Mesh(glassGeo, glassM); glass.userData.i = i;
      const rodM = ribbonMaterial({ base: 0.45, speed: 0.22, offset: i / n, len: 0.35, tube: true, swap: true });
      const rod = new THREE.Mesh(rodGeo, rodM);
      const cap = new THREE.Mesh(capGeo, gold), base = new THREE.Mesh(baseGeo, gold);
      const lc = Object.assign(document.createElement("canvas"), { width: 256, height: 128 });
      const tx = new THREE.CanvasTexture(lc); tx.colorSpace = THREE.SRGBColorSpace;
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false })); sprite.scale.set(1.7, 0.85, 1);
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); halo.scale.setScalar(1.1);
      g.add(glass, rod, cap, base, sprite, halo); court.add(g);
      towers.push({ g, glass, glassM, rod, rodM, cap, sprite, halo, lc, tx, h: 0.01, hT: 1, lift: 0, liftT: 0, flash: 0 });
    }
    retarget(); recolor(); relabel();
  };
  const retarget = () => { const mx = Math.max(...vals, 1); towers.forEach((o, i) => { o.hT = 0.4 + (vals[i] / mx) * 5; o.top = vals[i] === mx; }); };
  const recolor = () => {
    const p = cssColor("--pri"), m2 = cssColor("--motif-2"), g = cssColor("--motif-1");
    towers.forEach((o) => {
      const c = o.top ? g : m2;
      o.glassM.color.copy(c); o.glassM.emissive.copy(c);
      o.rodM.uniforms.uA.value.copy(p); o.rodM.uniforms.uB.value.copy(c); o.halo.material.color.copy(c);
    });
    floorMat.color.copy(cssColor("--night-1")); water.color.copy(m2);
    lines.forEach((m) => { m.uniforms.uA.value.copy(g); m.uniforms.uB.value.copy(m2); });
    gold.color.copy(g); gold.emissive.copy(g).multiplyScalar(0.35);
  };
  const relabel = () => {
    const font = getComputedStyle(root).getPropertyValue("--font").trim() || "Vazirmatn, sans-serif";
    towers.forEach((o, i) => {
      const g = o.lc.getContext("2d"); g.clearRect(0, 0, 256, 128); g.textAlign = "center"; g.direction = root.dir === "ltr" ? "ltr" : "rtl";
      g.fillStyle = "#fff"; g.font = `900 56px ${font}`; g.fillText(num(vals[i]) + (unit ? " " + unit : ""), 128, 60);
      g.fillStyle = "rgba(255,255,255,.7)"; g.font = `600 27px ${font}`; g.fillText(label(i), 128, 102);
      o.tx.needsUpdate = true;
    });
    S.kick();
  };
  S.onTheme(() => { recolor(); relabel(); });
  document.fonts?.ready.then(relabel);
  build();
  S.onResize(() => { cam.userData.d = fitDist(cam, (ringR + 2.2) * 2, 10) * 0.94; });

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let hovered = -1;
  const pickAt = () => { ndc.set(st.nx, st.ny); ray.setFromCamera(ndc, cam); const h = ray.intersectObjects(towers.map((o) => o.glass), false)[0]; return h ? h.object.userData.i : -1; };
  const info = (i) => ({ index: i, value: vals[i], label: label(i), x: st.px, y: st.py });
  S.onPointer((s) => {
    const i = s.inside && !s.dragging ? pickAt() : -1;
    if (i !== hovered) { if (hovered >= 0) towers[hovered].liftT = 0; hovered = i; if (i >= 0) towers[i].liftT = 1; canvas.style.cursor = i >= 0 ? "pointer" : ""; }
    onHover?.(i >= 0 ? info(i) : null);
  });
  S.onTap(() => { const i = pickAt(); if (i >= 0) { towers[i].flash = 1; onPick?.(info(i)); } });

  S.onFrame((t, dt, real) => {
    const k = st.reduce ? 1 : 1 - Math.pow(0.02, real), tt = st.reduce ? 0.4 : t;
    let busy = false;
    lines.forEach((m) => (m.uniforms.uTime.value = tt));
    towers.forEach((o) => {
      o.h += (o.hT - o.h) * k; o.lift += (o.liftT - o.lift) * k; o.flash = Math.max(0, o.flash - real * 0.8);
      if (Math.abs(o.hT - o.h) > 0.002 || Math.abs(o.liftT - o.lift) > 0.002 || o.flash > 0) busy = true;
      o.glass.scale.y = o.h; o.rod.scale.y = o.h; o.cap.position.y = o.h;
      o.sprite.position.y = o.h + 0.95; o.halo.position.y = o.h;
      o.glassM.opacity = 0.14 + o.lift * 0.16 + o.flash * 0.3;
      o.rodM.uniforms.uTime.value = tt; o.rodM.uniforms.uBoost.value = o.lift * 0.3 + o.flash * 0.7;
      o.halo.material.opacity = 0.35 + o.lift * 0.3 + o.flash * 0.6;
    });
    court.rotation.y = st.yaw + (st.spin ? t * 0.1 : 0);
    const d = (cam.userData.d || 18) * st.zoom, el = 0.5 + st.pitch;
    cam.position.set(0, 1.5 + d * Math.sin(el), d * Math.cos(el)); cam.lookAt(0, 2.5, 0);
    return busy;
  });
  return {
    ...S.api, count: n,
    get values() { return vals.slice(); },
    /** animate to new values (same or new length) */
    setValues(v) { const len = vals.length; vals = v.slice(); if (vals.length !== len) build(); else { retarget(); recolor(); relabel(); } S.kick(); },
    /** flash one tower (random if no index) */
    pulse(i = Math.floor(Math.random() * n)) { if (towers[i]) { towers[i].flash = 1; S.kick(); } return i; },
  };
}

// =====================================================================
// نوار نور: an abstract lantern of woven light ribbons around a small golden shamseh
// =====================================================================
/** faint light ribbons with one soft light travelling along each */
export function lightRibbons(canvas, { count } = {}) {
  const S = stage(canvas, { fov: 34 });
  const { scene, cam, st } = S;
  const small = isSmall(), K = count || (small ? 5 : 7);
  const group = new THREE.Group(); scene.add(group);
  const mats = [];
  for (const dir of [1, -1]) for (let i = 0; i < K; i++) {
    const phi = (i / K) * Math.PI * 2 + (dir < 0 ? Math.PI / K : 0), pts = [];
    for (let k = 0; k <= 90; k++) {
      const s = k / 90, a = phi + dir * s * Math.PI * 1.25, r = 1.1 + 2.3 * Math.sin(Math.PI * s) + 0.25 * Math.sin(s * Math.PI * 4);
      pts.push(new THREE.Vector3(Math.cos(a) * r, (s - 0.5) * 6.4, Math.sin(a) * r));
    }
    const mat = ribbonMaterial({ base: 0.12, speed: 0.08 * dir, offset: i / K, len: 0.3 });
    mat.userData.dir = dir;
    group.add(new THREE.Mesh(ribbonGeometry(new THREE.CatmullRomCurve3(pts), { w: 0.1, seg: small ? 140 : 220, twist: 0.5 }), mat)); mats.push(mat);
  }
  // equator + two thin rings
  for (const [y, r, w] of [[0, 3.55, 0.05], [2.4, 2.2, 0.03], [-2.4, 2.2, 0.03]]) {
    const pts = []; for (let k = 0; k < 96; k++) { const a = (k / 96) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)); }
    const mat = ribbonMaterial({ base: 0.18, speed: 0.03, len: 0.5 }); mat.userData.ring = true;
    group.add(new THREE.Mesh(ribbonGeometry(new THREE.CatmullRomCurve3(pts, true), { w, seg: 200 }), mat)); mats.push(mat);
  }
  // the heart: a small shamseh outline with a soft glow
  const gold = new THREE.MeshStandardMaterial({ metalness: 0.7, roughness: 0.25, emissiveIntensity: 0.8 });
  const heart = new THREE.Group(); group.add(heart);
  heart.add(new THREE.Mesh(extrude(starOutline(16, 0.62, 0.44, 0.06), 0.04, 0.01), gold), new THREE.Mesh(extrude(starShape(8, 0.22, 0.16, Math.PI / 8), 0.06, 0.01), gold));
  heart.children.forEach((m) => m.geometry.center());
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55 }));
  halo.scale.setScalar(2.6); group.add(halo);
  lights(S, { key: 1, warm: 10, warmPos: [0, 2, 4] });
  S.onTheme(() => {
    const g = cssColor("--motif-1"), m2 = cssColor("--motif-2"), p = cssColor("--pri");
    mats.forEach((m) => {
      if (m.userData.ring) { m.uniforms.uA.value.copy(g); m.uniforms.uB.value.copy(g); }
      else if (m.userData.dir > 0) { m.uniforms.uA.value.copy(m2); m.uniforms.uB.value.copy(g); }
      else { m.uniforms.uA.value.copy(p); m.uniforms.uB.value.copy(m2); }
    });
    gold.color.copy(g); gold.emissive.copy(g).multiplyScalar(0.5); halo.material.color.copy(g);
  });
  S.onResize(() => { cam.userData.d = fitDist(cam, 9.4, 8.2); });
  let pt = 0, pulseAt = -9;
  S.onFrame((t, dt, real) => {
    pt += real;
    const boost = 0.7 * Math.exp(-(pt - pulseAt) * 1.4);
    mats.forEach((m) => { m.uniforms.uTime.value = st.reduce ? 0.3 : t; m.uniforms.uBoost.value = boost; });
    group.rotation.y = st.yaw + (st.spin ? t * 0.12 : 0);
    heart.rotation.y = -group.rotation.y + Math.sin(st.reduce ? 0 : t * 0.5) * 0.4; heart.rotation.z = st.reduce ? 0 : t * 0.2;
    halo.material.opacity = 0.45 + boost * 0.5;
    const d = (cam.userData.d || 14) * st.zoom, el = 0.22 + st.pitch;
    cam.position.set(0, d * Math.sin(el), d * Math.cos(el)); cam.lookAt(0, 0, 0);
    return pt - pulseAt < 3;
  });
  return { ...S.api, pulse() { pulseAt = pt; S.kick(); }, count: K * 2, rings: 3 };
}
