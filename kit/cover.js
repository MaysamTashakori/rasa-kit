// Rasa Kit · cover.js — generative art for covers, AI orbs and agent cards. MIT.
// Everything is deterministic: the same seed draws the same picture on every load,
// so screenshots, docs and tests are stable, and no image file is shipped.
//
//   neural(el, { nodes: 14, links: 22, seed: 3 })   a flowing network behind a hero
//   particles(el, 18)                               a slow dust field
//   agentFace("rasa-orchestrator", 56)              an SVG robot/agent mark (string)
//   botCard({ name, role, desc, state, skills })    agent card markup (string)
//   orb(el, { label })                              a living AI orb in CSS only

const NS = "http://www.w3.org/2000/svg";
const svgEl = (n, a = {}) => {
  const e = document.createElementNS(NS, n);
  for (const [k, v] of Object.entries(a)) e.setAttribute(k, v);
  return e;
};

/** a small stable hash → 32-bit int */
const hash = (s) => {
  let h = 2166136261;
  for (let i = 0; i < String(s).length; i++) {
    h ^= String(s).charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};
/** deterministic pseudo-random sequence from a seed */
const rng = (seed) => {
  let s = typeof seed === "number" ? seed : hash(seed);
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
};

/* ── neural field ── */
export function neural(host, o = {}) {
  if (!host) return null;
  const n = o.nodes ?? 14, links = o.links ?? 22;
  const rand = rng(o.seed ?? 7);
  const W = 600, H = 420;
  const svg = svgEl("svg", { class: "rk-net", viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "none", "aria-hidden": "true" });
  const pts = Array.from({ length: n }, (_, i) => ({
    x: 30 + rand() * (W - 60),
    y: 20 + rand() * (H - 40),
    r: 2 + rand() * 2.4,
    b: i % 4 === 0,
  }));
  for (let i = 0; i < links; i++) {
    const a = pts[Math.floor(rand() * pts.length)];
    const b = pts[Math.floor(rand() * pts.length)];
    if (!a || !b || a === b) continue;
    const mx = (a.x + b.x) / 2 + (rand() - 0.5) * 40;
    const my = (a.y + b.y) / 2 + (rand() - 0.5) * 40;
    svg.append(svgEl("path", {
      d: `M${a.x.toFixed(1)} ${a.y.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`,
      class: `n-line${i % 3 ? " b" : ""}`,
      style: `animation-delay:${(-i * 0.23).toFixed(2)}s`,
    }));
  }
  for (const p of pts) {
    svg.append(svgEl("circle", { cx: p.x.toFixed(1), cy: p.y.toFixed(1), r: p.r.toFixed(1), class: `n-node${p.b ? " b" : ""}`, style: `animation-delay:${(-p.x / 90).toFixed(2)}s` }));
  }
  const wrap = document.createElement("div");
  wrap.className = "rk-net-wrap";
  wrap.style.cssText = "position:absolute;inset:0;pointer-events:none;overflow:hidden";
  wrap.append(svg);
  host.prepend(wrap);
  return { svg, pts };
}

/* ── dust field ── */
export function particles(host, count = 18, seed = 11) {
  if (!host) return null;
  const rand = rng(seed);
  const wrap = document.createElement("div");
  wrap.className = "rk-particles";
  for (let i = 0; i < count; i++) {
    const d = document.createElement("i");
    const s = 1.5 + rand() * 3;
    d.style.setProperty("--x", `${(rand() * 100).toFixed(1)}%`);
    d.style.setProperty("--y", `${(rand() * 100).toFixed(1)}%`);
    d.style.setProperty("--s", `${s.toFixed(1)}px`);
    d.style.setProperty("--o", (0.2 + rand() * 0.55).toFixed(2));
    d.style.setProperty("--d", `${(7 + rand() * 10).toFixed(1)}s`);
    d.style.setProperty("--dl", `${(-rand() * 8).toFixed(1)}s`);
    d.style.setProperty("--tx", `${((rand() - 0.5) * 40).toFixed(0)}px`);
    d.style.setProperty("--ty", `${(-14 - rand() * 40).toFixed(0)}px`);
    wrap.append(d);
  }
  host.append(wrap);
  return wrap;
}

/* ── agent face: six geometric marks, one per index ── */
const FACES = [
  // 0 · the orchestrator: a ring with an eye
  () => `<circle cx="32" cy="32" r="21" fill="none" stroke="currentColor" stroke-width="2.4" opacity=".55"/>
         <circle cx="32" cy="32" r="9" fill="currentColor" opacity=".9"/><circle cx="32" cy="32" r="3.4" fill="var(--card,#fff)"/>`,
  // 1 · the builder: stacked bricks
  () => `<rect x="14" y="30" width="16" height="16" rx="3" fill="currentColor" opacity=".8"/>
         <rect x="34" y="30" width="16" height="16" rx="3" fill="currentColor" opacity=".55"/>
         <rect x="24" y="14" width="16" height="16" rx="3" fill="currentColor"/>`,
  // 2 · the analyst: bars
  () => `<rect x="14" y="34" width="7" height="16" rx="2" fill="currentColor" opacity=".45"/>
         <rect x="25" y="24" width="7" height="26" rx="2" fill="currentColor" opacity=".7"/>
         <rect x="36" y="16" width="7" height="34" rx="2" fill="currentColor"/>
         <rect x="47" y="28" width="7" height="22" rx="2" fill="currentColor" opacity=".55"/>`,
  // 3 · the courier: a paper plane
  () => `<path d="M12 34 L52 14 L40 50 L32 38 Z" fill="currentColor" opacity=".85"/>
         <path d="M32 38 L52 14" stroke="var(--card,#fff)" stroke-width="2" opacity=".8"/>`,
  // 4 · the guardian: a shield
  () => `<path d="M32 12 L50 20 V34 C50 44 42 50 32 53 C22 50 14 44 14 34 V20 Z" fill="currentColor" opacity=".25"/>
         <path d="M32 18 L44 23 V34 C44 41 38 45 32 47 C26 45 20 41 20 34 V23 Z" fill="none" stroke="currentColor" stroke-width="2.2"/>
         <path d="M26 33 L31 38 L39 28" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
  // 5 · the translator: two speech bubbles
  () => `<path d="M12 18 h26 a4 4 0 0 1 4 4 v14 a4 4 0 0 1-4 4 h-12 l-8 7 v-7 h-6 a4 4 0 0 1-4-4 V22 a4 4 0 0 1 4-4z" fill="currentColor" opacity=".85"/>
         <path d="M30 30 h20 a4 4 0 0 1 4 4 v10 a4 4 0 0 1-4 4 h-4 v6 l-7-6 h-9 a4 4 0 0 1-4-4 V34 a4 4 0 0 1 4-4z" fill="currentColor" opacity=".4" stroke="var(--card,#fff)" stroke-width="2"/>`,
];

/** an agent/robot mark; same seed, same face */
export function agentFace(seed, size = 52) {
  const i = hash(seed) % FACES.length;
  const body = FACES[i]();
  return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true" style="color:var(--pri)">${body}</svg>`;
}

export const agentTone = (seed) => ["--pri", "var(--pri)", "var(--motif-1)", "var(--accent)"][hash(seed) % 4];

/** one agent card; returns markup, not a DOM node, so it can be templated anywhere */
export function botCard(a = {}) {
  const name = a.name || "ایجنت";
  const skills = (a.skills || []).map((s) => `<span class="rk-tag plain">${s}</span>`).join("");
  const state = a.state || "on";
  const stateLabel = a.stateLabel || (state === "on" ? "فعال" : state === "busy" ? "در حال کار" : "خاموش");
  return `<article class="rk-bot" data-agent="${name}">
    <div class="rk-bot-top">
      <span class="rk-bot-ava">${agentFace(name, 52)}</span>
      <span class="rk-bot-id"><b>${name}</b><small>${a.role || ""}</small></span>
      <span class="state ${state === "on" ? "" : state}"><i></i>${stateLabel}</span>
    </div>
    <p class="rk-bot-desc">${a.desc || ""}</p>
    ${skills ? `<div class="rk-bot-skills">${skills}</div>` : ""}
    <div class="rk-bot-foot">
      <span>${a.meta || ""}</span>
      <span class="rk-bot-bar" aria-hidden="true">${[9, 16, 12, 20, 7].map((h) => `<i style="height:${h}px"></i>`).join("")}</span>
    </div>
  </article>`;
}

/** a living orb: a core with three tilted rings, drawn in CSS */
export function orb(host, o = {}) {
  if (!host) return null;
  host.classList.add("rk-orb");
  host.innerHTML = `<div class="rk-orb-rings" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="rk-orb-core"${o.label ? ` role="img" aria-label="${o.label}"` : ' aria-hidden="true"'}></div>`;
  return host;
}
