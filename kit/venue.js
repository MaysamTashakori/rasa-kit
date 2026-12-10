// Rasa Kit · venue.js — halls and seat maps (cinema, theatre, stadium) and an isometric floor plan. MIT.
// Load venue.css after kit.css.
//
//   const hall = seatMap(el, { kind:"cinema|theatre|stadium", rows, cols, prices:{vip,a,b}, taken:["0-3",…],
//                              aisles:[8], label, onSelect(seats) })
//   hall.selected → [{ r, c, tier, price, label }] · hall.clear() · hall.best(n) · hall.select(r,c)
//   hall.layout() on resize; takenFrom(rows, cols, ratio) seeds a realistic demo
//
//   const floors = isoFloor(el, { floors:[{ name, rooms:[{x,y,w,h,height,name}], … }], onPick(room) })
//   floors.show(i) — a 3D floor plan you can tilt with the pointer.
import { t, register, num } from "./i18n.js";
import { moneySmart } from "./format.js";

register({
  fa: {
    hvScreen: "پرده", hvStage: "صحنه", hvPitch: "زمین بازی",
    hvRow: "ردیف", hvSeat: "صندلی", hvVip: "وی‌آی‌پی", hvA: "درجه یک", hvB: "درجه دو",
    hvFree: "خالی", hvTaken: "فروخته‌شده", hvPicked: "انتخاب شما", hvHint: "روی صندلی بزن، با کلیدهای جهت‌دار جابه‌جا شو",
    hvMap: "نقشهٔ صندلی",
  },
  ar: {
    hvScreen: "الشاشة", hvStage: "المسرح", hvPitch: "الملعب",
    hvRow: "صف", hvSeat: "مقعد", hvVip: "كبار الشخصيات", hvA: "الدرجة الأولى", hvB: "الدرجة الثانية",
    hvFree: "متاح", hvTaken: "مباع", hvPicked: "اختيارك", hvHint: "اختر مقعداً، وتنقّل بالأسهم",
    hvMap: "خريطة المقاعد",
  },
  en: {
    hvScreen: "Screen", hvStage: "Stage", hvPitch: "Pitch",
    hvRow: "Row", hvSeat: "Seat", hvVip: "VIP", hvA: "Tier A", hvB: "Tier B",
    hvFree: "Free", hvTaken: "Taken", hvPicked: "Yours", hvHint: "Pick a seat, use the arrow keys",
    hvMap: "Seat map",
  },
});

const RINGS = [
  { rx: 0.20, ry: 0.22, n: 22, tier: "vip" },
  { rx: 0.30, ry: 0.34, n: 32, tier: "a" },
  { rx: 0.40, ry: 0.45, n: 44, tier: "b" },
];

/** a deterministic demo of sold seats (no Math.random: every reload shows the same hall) */
export function takenFrom(rows, cols, ratio = 0.3, seed = 7) {
  const out = [];
  let s = seed;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      s = (s * 1103515245 + 12345) % 2147483648;
      if (s / 2147483648 < ratio) out.push(`${r}-${c}`);
    }
  }
  return out;
}

/** build a seat map inside host; returns the hall object */
export function seatMap(host, o = {}) {
  const kind = ["cinema", "theatre", "stadium"].includes(o.kind) ? o.kind : "theatre";
  const stadium = kind === "stadium";
  const rows = Math.max(2, Math.min(16, o.rows || 8));
  const cols = Math.max(4, Math.min(24, o.cols || 14));
  const prices = { vip: 480000, a: 320000, b: 220000, ...(o.prices || {}) };
  const aisles = (o.aisles || []).filter((a) => a > 0 && a < cols);
  const taken = new Set(o.taken || []);
  const stageLabel = o.stage || t(stadium ? "hvPitch" : kind === "cinema" ? "hvScreen" : "hvStage");

  host.classList.add("rk-hall", `hv-${kind}`);
  host.innerHTML =
    `${o.label ? `<div class="hv-head"><b>${o.label}</b><small>${t("hvHint")}</small></div>` : ""}
     ${stadium ? "" : `<div class="hv-stage"><span>${stageLabel}</span></div>`}
     <div class="hv-plan" role="group" aria-label="${t("hvMap")}${o.label ? " · " + o.label : ""}">
       ${stadium ? '<div class="hv-pitch" aria-hidden="true"></div>' : ""}
     </div>
     <div class="hv-legend">
       <span><i class="vip"></i>${t("hvVip")} · ${moneySmart(prices.vip).text}</span>
       <span><i class="a"></i>${t("hvA")} · ${moneySmart(prices.a).text}</span>
       <span><i></i>${t("hvB")} · ${moneySmart(prices.b).text}</span>
       <span><i class="gone"></i>${t("hvTaken")}</span>
       <span><i class="on"></i>${t("hvPicked")}</span>
     </div>`;

  const plan = host.querySelector(".hv-plan");
  const seats = [];

  const add = (r, c, tier, ring = 0, i = 0) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = `hv-seat ${tier}${taken.has(`${r}-${c}`) ? " gone" : ""}`;
    el.dataset.r = r;
    el.dataset.c = c;
    el.dataset.i = i;
    el.tabIndex = -1;
    el.setAttribute("aria-pressed", "false");
    const price = prices[tier];
    const label = `${t("hvRow")} ${num(r + 1)} · ${t("hvSeat")} ${num(c + 1)}`;
    el.setAttribute("aria-label", `${label} · ${moneySmart(price).text}`);
    plan.append(el);
    seats.push({ r, c, tier, ring, i, price, el, on: false, gone: taken.has(`${r}-${c}`), label });
  };

  if (stadium) {
    RINGS.forEach((g, ring) => {
      for (let i = 0; i < g.n; i++) add(ring, i, g.tier, ring, i);
    });
  } else {
    const vipUntil = Math.max(1, Math.round(rows * 0.25));
    const aUntil = Math.max(vipUntil + 1, Math.round(rows * 0.62));
    for (let r = 0; r < rows; r++) {
      const tier = r < vipUntil ? "vip" : r < aUntil ? "a" : "b";
      for (let c = 0; c < cols; c++) add(r, c, tier);
    }
  }

  const free = () => seats.filter((s) => !s.gone);
  const first = free()[0];
  if (first) first.el.tabIndex = 0;

  function layout() {
    const W = plan.clientWidth || host.clientWidth || 640;
    if (stadium) {
      const H = Math.max(230, Math.min(400, Math.round(W * 0.58)));
      plan.style.height = `${H}px`;
      const s = Math.max(9, Math.min(17, Math.round(W / 44)));
      host.style.setProperty("--s", `${s}px`);
      const cx = W / 2, cy = H / 2 + 4;
      for (const seat of seats) {
        const g = RINGS[seat.ring];
        const a = (seat.i / g.n) * Math.PI * 2 - Math.PI / 2;
        seat.el.style.left = `${cx + Math.cos(a) * g.rx * W}px`;
        seat.el.style.top = `${cy + Math.sin(a) * g.ry * H}px`;
        seat.el.style.setProperty("--rot", `${(a * 180) / Math.PI + 90}deg`);
      }
      return;
    }
    const gap = 3;
    const aisleUnits = aisles.length * 0.75;
    let s = Math.floor((W - 16) / (cols + aisleUnits) - gap);
    s = Math.max(14, Math.min(34, s));
    const pitch = s + gap;
    const rowGap = Math.round(s * (kind === "theatre" ? 1.3 : 1.16));
    const arc = kind === "theatre" ? s * 1.45 : 0;
    const totalW = cols * pitch - gap + aisleUnits * pitch;
    const x0 = Math.max(0, (W - totalW) / 2);
    const mid = (cols - 1) / 2;
    let maxY = 0;
    for (const seat of seats) {
      const dx = mid ? (seat.c - mid) / mid : 0;
      const extra = aisles.filter((a) => seat.c >= a).length * 0.75 * pitch;
      const x = x0 + seat.c * pitch + extra + s / 2;
      const y = 8 + seat.r * rowGap + s / 2 + arc * dx * dx;
      seat.el.style.left = `${x}px`;
      seat.el.style.top = `${y}px`;
      seat.el.textContent = s >= 21 ? num(seat.c + 1) : "";
      maxY = Math.max(maxY, y + s / 2);
    }
    host.style.setProperty("--s", `${s}px`);
    plan.style.height = `${Math.ceil(maxY + 10)}px`;
  }

  function emit() {
    const picked = seats.filter((s) => s.on).map(({ r, c, tier, price, label }) => ({ r, c, tier, price, label }));
    o.onSelect?.(picked);
  }
  function set(seat, on) {
    seat.on = on;
    seat.el.setAttribute("aria-pressed", String(on));
    seat.el.classList.toggle("pulse", on);
    setTimeout(() => seat.el.classList.remove("pulse"), 620);
  }

  plan.addEventListener("click", (e) => {
    const el = e.target.closest(".hv-seat");
    if (!el) return;
    const seat = seats.find((s) => s.el === el);
    if (!seat || seat.gone) return;
    set(seat, !seat.on);
    emit();
  });

  // roving focus: arrows move between seats without leaving the map
  plan.addEventListener("keydown", (e) => {
    const el = e.target.closest(".hv-seat");
    if (!el) return;
    const seat = seats.find((s) => s.el === el);
    const i = seats.indexOf(seat);
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") next = i + (e.key === "ArrowRight" ? -1 : 1);
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") next = i + (e.key === "ArrowDown" ? -1 : 1) * (stadium ? 3 : cols);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = seats.length - 1;
    else if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!seat.gone) { set(seat, !seat.on); emit(); } return; }
    else return;
    if (next < 0 || next >= seats.length) return;
    e.preventDefault();
    el.tabIndex = -1;
    seats[next].el.tabIndex = 0;
    seats[next].el.focus();
  });
  plan.addEventListener("focusin", (e) => {
    const el = e.target.closest(".hv-seat");
    if (!el) return;
    seats.forEach((s) => (s.el.tabIndex = s.el === el ? 0 : -1));
  });

  const hall = {
    el: host,
    seats,
    layout,
    get selected() {
      return seats.filter((s) => s.on).map(({ r, c, tier, price, label }) => ({ r, c, tier, price, label }));
    },
    select(r, c) {
      const s = seats.find((x) => x.r === r && x.c === c && !x.gone);
      if (s) { set(s, true); emit(); }
    },
    clear() {
      seats.forEach((s) => s.on && set(s, false));
      emit();
    },
    /** n adjacent free seats as close to the stage as possible, centred */
    best(n = 1) {
      seats.forEach((s) => s.on && set(s, false));
      if (!stadium) {
        const mid = (cols - 1) / 2;
        let bestRun = null;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c + n - 1 < cols; c++) {
            const run = seats.filter((s) => s.r === r && s.c >= c && s.c < c + n && !s.gone);
            if (run.length < n) continue;
            const d = Math.abs(c + (n - 1) / 2 - mid) + r * 0.6;
            if (!bestRun || d < bestRun.d) bestRun = { d, run };
          }
          if (bestRun && r > bestRun.run[0].r + 2) break;
        }
        bestRun?.run.forEach((s) => set(s, true));
      } else {
        free().slice(0, n).forEach((s) => set(s, true));
      }
      emit();
      return hall.selected;
    },
  };

  layout();
  if (typeof ResizeObserver !== "undefined") {
    let t0 = 0;
    new ResizeObserver(() => { clearTimeout(t0); t0 = setTimeout(layout, 120); }).observe(plan);
  }
  return hall;
}

/* ════════════════════════════════════════════════════════════════════════════
   isoFloor — a tilting isometric plan of a building
   ════════════════════════════════════════════════════════════════════════════ */
export function isoFloor(host, o = {}) {
  const floors = o.floors || [];
  host.classList.add("rk-iso");
  host.innerHTML = `<div class="rk-iso-in">${floors.map((f, i) => `
      <div class="rk-iso-floor${i === 0 ? " on" : ""}" data-f="${i}">
        <div class="rk-iso-slab"></div>
        ${(f.rooms || []).map((r) => `<button type="button" class="rk-iso-room" data-room="${r.name}"
            style="left:${r.x}%;top:${r.y}%;width:${r.w}%;height:${r.h}%;--h:${r.height || 16}"
            aria-pressed="false"><b>${r.name}</b></button>`).join("")}
      </div>`).join("")}</div>
    <div class="rk-iso-legend"><b>${floors[0]?.name || ""}</b><b>${t("hvMap")}</b></div>`;

  const inner = host.querySelector(".rk-iso-in");
  const label = host.querySelector(".rk-iso-legend b");
  const rooms = [...host.querySelectorAll(".rk-iso-room")];

  rooms.forEach((r) => r.addEventListener("click", () => {
    rooms.forEach((x) => x.setAttribute("aria-pressed", "false"));
    r.setAttribute("aria-pressed", "true");
    o.onPick?.({ name: r.dataset.room });
  }));

  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    host.addEventListener("pointermove", (e) => {
      const r = host.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const y = ((e.clientY - r.top) / r.height - 0.5) * 2;
      inner.classList.add("live");
      inner.style.transform = `rotateX(${58 - y * 7}deg) rotateZ(${-42 + x * 7}deg)`;
    });
    host.addEventListener("pointerleave", () => {
      inner.classList.remove("live");
      inner.style.transform = "";
    });
  }

  return {
    el: host,
    show(i) {
      host.querySelectorAll(".rk-iso-floor").forEach((f, k) => f.classList.toggle("on", k === i));
      if (label) label.textContent = floors[i]?.name || "";
    },
    floors,
  };
}
