// Rasa Kit · flow.js — process flows, roadmaps and 3D depth that move with meaning. MIT.
// Load flow.css after kit.css. Nothing here needs a build step or a library.
//
// ── Custom elements ────────────────────────────────────────────────────────────────────────────
// <rasa-process autoplay="6000" current="0">
//     <ol>
//       <li data-icon="chat" data-time="۱ دقیقه"><b>گفت‌وگو</b><small>مشتری پیام می‌دهد</small></li>
//       …
//     </ol>
//   </rasa-process>
//   A rail is measured through the nodes, then drawn as you scroll; one gold token walks it.
//   autoplay="ms" → the rail runs itself (pauses on hover, when hidden or off-screen).
//   current="i"   → hold step i.  el.go(i) → jump to a step.  event "change" {index}
//
// <rasa-roadmap>
//     <ol>
//       <li data-when="فروردین ۱۴۰۵" data-icon="rocket" data-state="done|now|next"><b>…</b><small>…</small></li>
//     </ol>
//   </rasa-roadmap>
//
// ── Enhancements ──────────────────────────────────────────────────────────────────────────────
// .rk-depth > .rk-depth-in > [data-z] cards   pointer tilt + parallax (depthTilt())
// <rasa-cube kinds="toranj,shamseh,…">        spinning motif cube, drag to turn
import { num } from "./i18n.js";
import { rasaIcon } from "./icons-rasa.js";

const SVG = "http://www.w3.org/2000/svg";
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const calm = () => document.documentElement.dataset.motion === "calm";
const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches || calm();
const r1 = (n) => Math.round(n * 10) / 10;
let uid = 0;

/* ════════════════════════════════════════════════════════════════════════════
   rasa-process
   ════════════════════════════════════════════════════════════════════════════ */
class RasaProcess extends HTMLElement {
  connectedCallback() {
    if (this._ready) return;
    this._ready = true;
    this.classList.add("rp");

    const ol = this.querySelector("ol");
    if (!ol) return;
    ol.classList.add("rp-track");
    this.items = [...ol.children];

    const id = `rp-grad-${++uid}`;
    this.svg = document.createElementNS(SVG, "svg");
    this.svg.setAttribute("class", "rp-rail");
    this.svg.setAttribute("aria-hidden", "true");
    this.svg.innerHTML =
      `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse">
        <stop class="rp-s0" offset="0"/><stop class="rp-s1" offset=".55"/><stop class="rp-s2" offset="1"/>
      </linearGradient></defs>
      <path class="rp-line"/><path class="rp-fill" stroke="url(#${id})"/>
      <circle class="rp-halo" r="13"/><circle class="rp-token" r="5"/>`;
    this.prepend(this.svg);
    // gradient stops read the palette, so a theme change recolours the rail too
    [["rp-s0", "--live-1"], ["rp-s1", "--live-2"], ["rp-s2", "--accent"]].forEach(([cls, token]) => {
      const stop = this.svg.querySelector("." + cls);
      stop.style.stopColor = `var(${token})`;
    });

    this.line = this.svg.querySelector(".rp-line");
    this.fill = this.svg.querySelector(".rp-fill");
    this.halo = this.svg.querySelector(".rp-halo");
    this.token = this.svg.querySelector(".rp-token");

    this.items.forEach((li, i) => {
      li.classList.add("rp-step");
      const node = document.createElement("span");
      node.className = "rp-node";
      node.innerHTML = li.dataset.icon ? rasaIcon(li.dataset.icon, { size: 22 }) : `<span class="rp-no">${num(i + 1)}</span>`;
      const body = document.createElement("span");
      body.className = "rp-body";
      while (li.firstChild) body.append(li.firstChild);
      if (li.dataset.time) {
        const t = document.createElement("span");
        t.className = "rp-time";
        t.textContent = li.dataset.time;
        body.append(t);
        li.removeAttribute("data-time");
      }
      li.append(node, body);
      li.style.setProperty("--i", i);
      li.addEventListener("click", () => this.go(i));
    });

    this._len = 0;
    this._p = 0;
    this.layout();

    // scroll mode: the rail follows the page unless it runs itself
    const auto = this.getAttribute("autoplay");
    if (reduce()) { this.apply(1); }
    else if (auto !== null) { this._dur = Number(auto) > 0 ? Number(auto) : 6000; this.play(); }
    else {
      const fixed = this.getAttribute("current");
      if (fixed !== null) this.apply(Number(fixed) / Math.max(1, this.items.length - 1));
      else {
        this._onScroll = () => this.scrollTo();
        addEventListener("scroll", this._onScroll, { passive: true });
        addEventListener("resize", this._onScroll, { passive: true });
        this.scrollTo();
      }
    }

    this._ro = new ResizeObserver(() => this.layout());
    this._ro.observe(this);
    if (document.fonts?.ready) document.fonts.ready.then(() => this.layout());
  }

  disconnectedCallback() {
    cancelAnimationFrame(this._raf);
    clearTimeout(this._resume);
    this._ro?.disconnect();
    this._io?.disconnect();
    if (this._onScroll) { removeEventListener("scroll", this._onScroll); removeEventListener("resize", this._onScroll); }
  }

  /** measure the nodes and write the rail; hides the rail if the nodes are not on one line */
  layout() {
    if (!this.items?.length) return;
    const host = this.getBoundingClientRect();
    if (!host.width) return;
    const pts = this.items.map((li) => {
      const n = li.querySelector(".rp-node").getBoundingClientRect();
      return { x: n.left - host.left + n.width / 2, y: n.top - host.top + n.height / 2 };
    });

    const a = pts[0], b = pts[pts.length - 1];
    const dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy) || 1;
    const off = Math.max(...pts.map((p) => Math.abs((p.x - a.x) * dy - (p.y - a.y) * dx) / dist));
    if (off > 6) { this.svg.style.display = "none"; return; } // wrapped layout: a rail would lie
    this.svg.style.display = "";

    const d = pts.map((p, i) => `${i ? "L" : "M"}${r1(p.x)} ${r1(p.y)}`).join(" ");
    this.line.setAttribute("d", d);
    this.fill.setAttribute("d", d);
    this.svg.querySelector("linearGradient").setAttribute("x1", r1(a.x));
    this.svg.querySelector("linearGradient").setAttribute("y1", r1(a.y));
    this.svg.querySelector("linearGradient").setAttribute("x2", r1(b.x));
    this.svg.querySelector("linearGradient").setAttribute("y2", r1(b.y));
    this._len = this.line.getTotalLength() || 0;
    this.apply(this._p);
  }

  /** progress from how far the block has travelled up the viewport */
  scrollTo() {
    const r = this.getBoundingClientRect(), vh = innerHeight;
    this.apply((vh * 0.88 - r.top) / (r.height + vh * 0.34));
  }

  /** paint progress 0..1: fill, token, and which step is current */
  apply(p) {
    p = clamp01(p);
    this._p = p;
    const len = this._len, last = Math.max(1, this.items.length - 1);
    if (this.fill && len) {
      this.fill.style.strokeDasharray = `${len}`;
      this.fill.style.strokeDashoffset = `${len * (1 - p)}`;
      const pt = this.line.getPointAtLength(p * len);
      for (const c of [this.halo, this.token]) { c.setAttribute("cx", r1(pt.x)); c.setAttribute("cy", r1(pt.y)); }
      const show = p > 0.015;
      this.halo.style.opacity = show ? "1" : "0";
      this.token.style.opacity = show ? "1" : "0";
    }
    const active = Math.round(p * last);
    this.items.forEach((li, i) => {
      li.classList.toggle("done", i < active);
      li.classList.toggle("cur", i === active && p > 0.001);
      if (i === active && p > 0.001) li.setAttribute("aria-current", "step");
      else li.removeAttribute("aria-current");
    });
    this.style.setProperty("--rp-p", p.toFixed(3));
    if (active !== this._active) {
      this._active = active;
      this.dispatchEvent(new CustomEvent("change", { detail: { index: active }, bubbles: true }));
    }
  }

  /** jump to step i (and stop the autoplay for a moment so a human can read) */
  go(i) {
    const last = Math.max(1, this.items.length - 1);
    this.apply(Math.max(0, Math.min(last, i)) / last);
    if (this._raf) {
      cancelAnimationFrame(this._raf); this._raf = 0;
      clearTimeout(this._resume);
      this._resume = setTimeout(() => this.play(), 5200);
    }
  }

  play() {
    if (reduce() || !this._dur) return;
    cancelAnimationFrame(this._raf);
    const dur = this._dur, holdMs = 1300;
    let t0 = performance.now();

    const step = (t) => {
      const el = t - t0;
      const p = Math.min(1, el / dur);
      this.apply(p);
      if (el > dur + holdMs) { t0 = t; this.apply(0); }
      this._raf = requestAnimationFrame(step);
    };
    this._raf = requestAnimationFrame(step);

    // stop burning frames when nobody can see it
    if (!this._io) {
      this._io = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) { if (!this._raf) this.play(); }
        else { cancelAnimationFrame(this._raf); this._raf = 0; }
      }, { threshold: 0.15 });
      this._io.observe(this);
      this.onpointerenter = () => { cancelAnimationFrame(this._raf); this._raf = 0; };
      this.onpointerleave = () => { if (!this._raf && !this._resume) this.play(); };
    }
  }
}

/* ════════════════════════════════════════════════════════════════════════════
   rasa-roadmap
   ════════════════════════════════════════════════════════════════════════════ */
class RasaRoadmap extends HTMLElement {
  connectedCallback() {
    if (this._ready) return;
    this._ready = true;
    this.classList.add("rr");

    const ol = this.querySelector("ol");
    if (!ol) return;
    ol.classList.add("rr-track");
    this.track = ol;
    this.items = [...ol.children];

    this.items.forEach((li) => {
      li.classList.add("rr-item");
      const state = li.dataset.state || "next";
      li.classList.add(state);
      const dot = document.createElement("span");
      dot.className = "rr-dot";
      dot.setAttribute("aria-hidden", "true");
      dot.innerHTML = rasaIcon(li.dataset.icon || "flag", { size: 18 });
      const card = document.createElement("div");
      card.className = "rr-card";
      const when = li.dataset.when;
      while (li.firstChild) card.append(li.firstChild);
      if (when) {
        const w = document.createElement("span");
        w.className = "rr-when";
        w.textContent = when;
        card.prepend(w);
        li.removeAttribute("data-when");
      }
      li.prepend(dot);
      li.append(card);
    });

    if (reduce()) {
      this.items.forEach((li) => li.classList.add("in"));
      this.track.style.setProperty("--rr-p", 1);
      return;
    }

    this._io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      this._io.unobserve(e.target);
    }), { threshold: 0.18, rootMargin: "0px 0px -8% 0px" });
    this.items.forEach((li) => this._io.observe(li));

    this._onScroll = () => {
      const r = this.track.getBoundingClientRect(), vh = innerHeight;
      const p = (vh * 0.72 - r.top) / Math.max(1, r.height);
      this.track.style.setProperty("--rr-p", clamp01(p).toFixed(3));
      // reveal on scroll as well as on intersect: a printed page, a full-page capture
      // or an already-scrolled load must never leave a card invisible
      if (!this._allIn) {
        for (const li of this.items) {
          if (li.getBoundingClientRect().top < vh * 0.94) li.classList.add("in");
        }
        this._allIn = this.items.every((li) => li.classList.contains("in"));
      }
    };
    addEventListener("scroll", this._onScroll, { passive: true });
    addEventListener("resize", this._onScroll, { passive: true });
    this._onScroll();
  }

  disconnectedCallback() {
    this._io?.disconnect();
    if (this._onScroll) { removeEventListener("scroll", this._onScroll); removeEventListener("resize", this._onScroll); }
  }
}

/* ════════════════════════════════════════════════════════════════════════════
   rasa-cube — six motif faces turning slowly, drag to look around
   ════════════════════════════════════════════════════════════════════════════ */
class RasaCube extends HTMLElement {
  connectedCallback() {
    if (this._ready) return;
    this._ready = true;
    this.classList.add("rk-cube");
    if (!this.children.length) {
      const kinds = (this.getAttribute("kinds") || "toranj,shamseh,girih,eslimi,boteh,khataei").split(",");
      this.innerHTML = kinds.slice(0, 6)
        .map((k, i) => `<span class="rk-face f${i}"><rasa-motif kind="${k.trim()}"></rasa-motif></span>`).join("");
    } else {
      [...this.children].forEach((c, i) => c.classList.add("rk-face", `f${i}`));
    }
    if (reduce()) { this.style.setProperty("--rx", "-18deg"); this.style.setProperty("--ry", "26deg"); return; }

    let rx = -18, ry = 26, vy = 0, drag = false, lx = 0, ly = 0, moved = 0;

    const down = (e) => { drag = true; moved = 0; lx = e.clientX; ly = e.clientY; this.setPointerCapture?.(e.pointerId); };
    const move = (e) => {
      if (!drag) return;
      const dx = e.clientX - lx, dy = e.clientY - ly;
      lx = e.clientX; ly = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      ry += dx * 0.55; rx -= dy * 0.45;
      rx = Math.max(-72, Math.min(72, rx));
      vy = dx * 0.5;
      this.style.setProperty("--rx", `${rx}deg`);
      this.style.setProperty("--ry", `${ry}deg`);
    };
    const up = () => { drag = false; };

    this.addEventListener("pointerdown", down);
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerup", up, { passive: true });
    addEventListener("pointercancel", up, { passive: true });

    const tick = () => {
      if (!drag) {
        ry += 0.14 + vy;
        vy *= 0.95;
        if (Math.abs(vy) < 0.01) vy = 0;
        this.style.setProperty("--ry", `${ry}deg`);
      }
      this._raf = requestAnimationFrame(tick);
    };
    this._raf = requestAnimationFrame(tick);
    this._stop = () => {
      cancelAnimationFrame(this._raf);
      this.removeEventListener("pointerdown", down);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
    };
  }

  disconnectedCallback() { this._stop?.(); }
}

/* ════════════════════════════════════════════════════════════════════════════
   depth — pointer tilt on .rk-depth, cards parallax by data-z
   ════════════════════════════════════════════════════════════════════════════ */
export function depthTilt(root = document) {
  if (reduce()) return;
  root.querySelectorAll(".rk-depth").forEach((stage) => {
    if (stage.dataset.tiltReady) return;
    const inner = stage.querySelector(".rk-depth-in");
    if (!inner) return;
    stage.dataset.tiltReady = "1";
    const max = Number(stage.dataset.tilt) || 9;
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;

    const tick = () => {
      cx += (tx - cx) * 0.11;
      cy += (ty - cy) * 0.11;
      inner.style.setProperty("--dy", `${(cx * max).toFixed(2)}deg`);
      inner.style.setProperty("--dx", `${(-cy * max).toFixed(2)}deg`);
      const settled = Math.abs(tx - cx) < 0.002 && Math.abs(ty - cy) < 0.002;
      raf = settled ? 0 : requestAnimationFrame(tick);
    };
    const go = () => { if (!raf) raf = requestAnimationFrame(tick); };

    stage.addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      inner.classList.add("live");
      go();
    }, { passive: true });
    stage.addEventListener("pointerleave", () => { tx = 0; ty = 0; inner.classList.remove("live"); go(); });
  });
}

/* ── register once ───────────────────────────────────────────────────────── */
if (typeof customElements !== "undefined") {
  if (!customElements.get("rasa-process")) customElements.define("rasa-process", RasaProcess);
  if (!customElements.get("rasa-roadmap")) customElements.define("rasa-roadmap", RasaRoadmap);
  if (!customElements.get("rasa-cube")) customElements.define("rasa-cube", RasaCube);
}
const boot = () => depthTilt();
if (document.readyState === "loading") addEventListener("DOMContentLoaded", boot, { once: true });
else boot();

export { RasaProcess, RasaRoadmap, RasaCube };
