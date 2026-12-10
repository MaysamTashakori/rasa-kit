// Rasa Kit · scene3d.js · a living 3D tile court (کاشی) with a golden shamseh, on Three.js. MIT.
// Needs an import map entry for "three" (vendor/three.module.min.js). Load lazily: it is the heaviest module.
// const s = await tileCourt(canvas); s.pulse(); s.dispose();
import * as THREE from "three";

const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim() || "#888";

/** a living 3D tile court with a golden shamseh on a canvas; returns {pulse, dispose} */
export async function tileCourt(canvas, { size = 30 } = {}) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!canvas.hasAttribute("aria-label")) { canvas.setAttribute("role", "img"); canvas.setAttribute("aria-label", "حیاط کاشی سه‌بعدی با شمسهٔ طلایی"); }
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
  cam.position.set(0, 15, 24);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x0a1430, 1.3));
  const sun = new THREE.DirectionalLight(0xffe2a8, 2.2); sun.position.set(-8, 14, 6); scene.add(sun);
  const warm = new THREE.PointLight(0xffd27a, 30, 18); warm.position.set(0, 5, 3); scene.add(warm);

  // hexagon tiles on a round island
  const hex = new THREE.CylinderGeometry(0.5, 0.5, 1, 6); hex.translate(0, 0.5, 0);
  const field = new THREE.InstancedMesh(hex, new THREE.MeshStandardMaterial({ metalness: 0.35, roughness: 0.35 }), size * size);
  const R = size * 0.44, pos = [];
  for (let i = 0; i < size; i++) for (let j = 0; j < size; j++) {
    const x = (i - size / 2) * 0.91, z = (j - size / 2) * 1.05 + (i % 2) * 0.52;
    if (Math.hypot(x, z) < R) pos.push([x, z]);
  }
  field.count = pos.length; scene.add(field);

  // golden 16-point shamseh
  const star = new THREE.Shape();
  for (let k = 0; k < 32; k++) { const r = k % 2 ? 1.6 : 2.4, a = (k * Math.PI) / 16; k ? star.lineTo(Math.cos(a) * r, Math.sin(a) * r) : star.moveTo(r, 0); }
  const hole = new THREE.Path(); hole.absarc(0, 0, 0.55, 0, Math.PI * 2, true); star.holes.push(hole);
  const sg = new THREE.ExtrudeGeometry(star, { depth: 0.35, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 3 }); sg.center();
  const goldMat = new THREE.MeshStandardMaterial({ metalness: 0.55, roughness: 0.28, emissiveIntensity: 0.5 });
  const emblem = new THREE.Group(); emblem.position.y = 4.6; scene.add(emblem);
  const shamseh = new THREE.Mesh(sg, goldMat); emblem.add(shamseh);
  const ringMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.7 });
  emblem.add(new THREE.Mesh(new THREE.TorusGeometry(3.3, 0.035, 8, 160), ringMat));

  let pal = [];
  const recolor = () => {
    pal = ["--night-2", "--pri", "--motif-2", "--motif-1"].map((v) => new THREE.Color(css(v)));
    goldMat.color.set(css("--motif-1")); goldMat.emissive.set(new THREE.Color(css("--motif-1")).multiplyScalar(0.35));
    ringMat.color.set(css("--motif-2"));
  };
  recolor();
  const mo = new MutationObserver(recolor); mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-palette", "data-theme"] });

  let mx = 0, my = 0, pulses = [], raf = 0, visible = true;
  const onMove = (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; };
  addEventListener("pointermove", onMove);
  const resize = () => { const r = canvas.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; cam.fov = r.width < 600 ? 60 : 42; cam.updateProjectionMatrix(); };
  const ro = new ResizeObserver(resize); ro.observe(canvas); resize();
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(frame); }); io.observe(canvas);

  const m4 = new THREE.Matrix4(), col = new THREE.Color(), clock = new THREE.Clock();
  function frame() {
    raf = 0; if (!visible) return;
    const t = reduce ? 0 : clock.getElapsedTime();
    for (let k = 0; k < pos.length; k++) {
      const [x, z] = pos[k], d = Math.hypot(x, z);
      let h = 0.25 + (Math.sin(d * 0.45 - t * 1.3) + 1) * 0.55 + Math.sin(x * 0.3 + t * 0.6) * Math.cos(z * 0.3) * 0.35;
      for (const p of pulses) { const dd = Math.hypot(x - p.x, z - p.z), age = t - p.t; h += Math.max(0, 1.8 - Math.abs(dd - age * 9)) * Math.exp(-age * 0.8); }
      const fade = Math.max(0, 1 - Math.pow(d / R, 2.2)), sc = 0.55 + fade * 0.45;
      m4.makeScale(sc, Math.max(0.05, h * fade), sc); m4.setPosition(x, 0, z); field.setMatrixAt(k, m4);
      col.copy(pal[h > 1.75 ? 3 : h > 1.15 ? 2 : k % 11 === 0 ? 1 : 0]).multiplyScalar(0.25 + fade * 0.85); field.setColorAt(k, col);
    }
    pulses = pulses.filter((p) => t - p.t < 4);
    field.instanceMatrix.needsUpdate = true; field.instanceColor.needsUpdate = true;
    shamseh.rotation.z = t * 0.3; emblem.rotation.x = -0.5 + my * 0.25; emblem.position.y = 4.6 + Math.sin(t * 1.2) * 0.25;
    scene.rotation.y += (mx * 0.5 - scene.rotation.y) * 0.05;
    cam.position.y += (15 - my * 4 - cam.position.y) * 0.05; cam.lookAt(0, 1.5, 0);
    renderer.render(scene, cam);
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
  return {
    /** send a ripple from a random tile near the centre (e.g. on every new booking) */
    pulse() { const p = pos[Math.floor(Math.random() * pos.length)]; if (Math.hypot(p[0], p[1]) < R * 0.8) pulses.push({ x: p[0], z: p[1], t: clock.getElapsedTime() }); },
    dispose() { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); mo.disconnect(); removeEventListener("pointermove", onMove); renderer.dispose(); },
  };
}
