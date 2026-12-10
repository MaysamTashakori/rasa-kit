// Rasa Kit · pick.js — a swipeable card picker. MIT.
// Load pick.css after kit.css.
//
//   const p = picker(el, {
//     items: [{ id, title, text, kicker, art, tags }],
//     onPick(item, "like" | "pass"), onEnd(kept, passed)
//   });
//   p.next() · p.undo() · p.reset(items)
//
// Pointer drag with a threshold, arrow keys, and 1/2 shortcuts. It only *picks*;
// what a like means is the caller's business (a favourite, a shortlist, a match).
import { register, t } from "./i18n.js";
import { rasaIcon } from "./icons-rasa.js";

register({
  fa: { pkLike: "می‌پسندم", pkPass: "نه", pkSkip: "بعدی", pkDone: "همه را دیدی", pkOf: "از", pkUndo: "بازگشت", pkHint: "بکش یا کلید ← →" },
  ar: { pkLike: "يعجبني", pkPass: "لا", pkSkip: "تخطٍ", pkDone: "رأيت الكل", pkOf: "من", pkUndo: "رجوع", pkHint: "اسحب أو استخدم ← →" },
  en: { pkLike: "Like", pkPass: "Pass", pkSkip: "Skip", pkDone: "That is all", pkOf: "of", pkUndo: "Undo", pkHint: "Drag or use ← →" },
});

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export function picker(host, o = {}) {
  if (!host) return null;
  host.classList.add("rk-pick");
  let items = [...(o.items || [])];
  const kept = [], passed = [];
  let i = 0;

  host.innerHTML = `
    <div class="rk-pick-stage" role="group" aria-label="${esc(o.label || t("pkHint"))}">
      <span class="rk-pick-hint like">${t("pkLike")}</span>
      <span class="rk-pick-hint pass">${t("pkPass")}</span>
    </div>
    <div class="rk-pick-acts">
      <button type="button" data-a="pass" aria-label="${t("pkPass")}">${rasaIcon("x", { size: 24 })}</button>
      <button type="button" data-a="skip" aria-label="${t("pkSkip")}">${rasaIcon("undo", { size: 20 })}</button>
      <button type="button" data-a="like" aria-label="${t("pkLike")}">${rasaIcon("heart", { size: 24 })}</button>
    </div>
    <span class="rk-pick-count" data-count></span>`;

  const stage = host.querySelector(".rk-pick-stage");
  const countEl = host.querySelector("[data-count]");

  const cardHTML = (it, k) => `
    <article class="rk-pick-card" data-i="${k}" data-id="${esc(it.id ?? it.title)}"${k ? ' aria-hidden="true"' : ""}>
      <div class="art">${it.art || rasaIcon(it.icon || "spark", { size: 120 })}</div>
      ${it.kicker ? `<span class="kicker">${esc(it.kicker)}</span>` : ""}
      <h3>${esc(it.title || "")}</h3>
      ${it.text ? `<p>${esc(it.text)}</p>` : ""}
      ${it.tags?.length ? `<div class="meta">${it.tags.map((x) => `<span class="rk-tag plain">${esc(x)}</span>`).join("")}</div>` : ""}
    </article>`;

  function render() {
    stage.querySelectorAll(".rk-pick-card").forEach((c) => c.remove());
    if (i >= items.length) {
      host.innerHTML = `<div class="rk-pick-done">${rasaIcon("check-badge", { size: 40 })}
        <b>${t("pkDone")}</b><span>${kept.length} ♥ · ${passed.length} ✕</span></div>`;
      o.onEnd?.(kept, passed);
      host.dispatchEvent(new CustomEvent("pick:end", { detail: { kept, passed } }));
      return;
    }
    const slice = items.slice(i, i + 4);
    slice.forEach((it, k) => stage.insertAdjacentHTML("beforeend", cardHTML(it, k)));
    countEl.textContent = `${i + 1} ${t("pkOf")} ${items.length}`;
    const top = stage.querySelector('.rk-pick-card[data-i="0"]');
    if (top) bind(top);
  }

  function settle(top, dir) {
    const it = items[i];
    if (!it) return;
    const card = top || stage.querySelector('.rk-pick-card[data-i="0"]');
    if (card) {
      card.classList.add("out");
      card.style.setProperty("--tx", dir === "like" ? "120%" : dir === "pass" ? "-120%" : "0");
      card.style.setProperty("--ty", dir === "skip" ? "-120%" : "0");
      card.style.setProperty("--rot", dir === "like" ? "14deg" : dir === "pass" ? "-14deg" : "0deg");
    }
    host.removeAttribute("data-dir");
    if (dir === "like") kept.push(it);
    else if (dir === "pass") passed.push(it);
    o.onPick?.(it, dir);
    host.dispatchEvent(new CustomEvent("pick:card", { detail: { item: it, dir } }));
    i += 1;
    setTimeout(render, 220);
  }

  function bind(card) {
    let sx = 0, sy = 0, dx = 0, active = false;
    const move = (e) => {
      if (!active) return;
      dx = e.clientX - sx;
      const dy = e.clientY - sy;
      card.style.transform = `translate(${dx}px,${dy * 0.35}px) rotate(${dx / 22}deg)`;
      host.dataset.dir = dx > 26 ? "like" : dx < -26 ? "pass" : "";
    };
    const up = () => {
      if (!active) return;
      active = false;
      card.classList.remove("drag");
      card.removeEventListener("pointermove", move);
      card.removeEventListener("pointerup", up);
      card.removeEventListener("pointercancel", up);
      if (Math.abs(dx) > 90) settle(card, dx > 0 ? "like" : "pass");
      else { card.style.transform = ""; host.removeAttribute("data-dir"); }
      dx = 0;
    };
    card.addEventListener("pointerdown", (e) => {
      active = true;
      sx = e.clientX; sy = e.clientY;
      card.classList.add("drag");
      card.setPointerCapture?.(e.pointerId);
      card.addEventListener("pointermove", move);
      card.addEventListener("pointerup", up);
      card.addEventListener("pointercancel", up);
    });
  }

  host.querySelector('[data-a="like"]').addEventListener("click", () => settle(null, "like"));
  host.querySelector('[data-a="pass"]').addEventListener("click", () => settle(null, "pass"));
  host.querySelector('[data-a="skip"]').addEventListener("click", () => settle(null, "skip"));

  const onKey = (e) => {
    const tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea") return;
    if (e.key === "ArrowRight" || e.key === "1") { settle(null, "like"); e.preventDefault(); }
    if (e.key === "ArrowLeft" || e.key === "2") { settle(null, "pass"); e.preventDefault(); }
  };
  addEventListener("keydown", onKey);

  render();

  return {
    el: host,
    next: () => settle(null, "skip"),
    get kept() { return [...kept]; },
    get passed() { return [...passed]; },
    reset(next) {
      if (next) items = [...next];
      i = 0; kept.length = 0; passed.length = 0;
      host.innerHTML = "";
      host.classList.add("rk-pick");
      host.innerHTML = `<div class="rk-pick-stage" role="group" aria-label="${esc(o.label || t("pkHint"))}">
          <span class="rk-pick-hint like">${t("pkLike")}</span><span class="rk-pick-hint pass">${t("pkPass")}</span></div>
        <div class="rk-pick-acts">
          <button type="button" data-a="pass" aria-label="${t("pkPass")}">${rasaIcon("x", { size: 24 })}</button>
          <button type="button" data-a="skip" aria-label="${t("pkSkip")}">${rasaIcon("undo", { size: 20 })}</button>
          <button type="button" data-a="like" aria-label="${t("pkLike")}">${rasaIcon("heart", { size: 24 })}</button></div>
        <span class="rk-pick-count" data-count></span>`;
      host.querySelector('[data-a="like"]').addEventListener("click", () => settle(null, "like"));
      host.querySelector('[data-a="pass"]').addEventListener("click", () => settle(null, "pass"));
      host.querySelector('[data-a="skip"]').addEventListener("click", () => settle(null, "skip"));
      render();
    },
    destroy: () => removeEventListener("keydown", onKey),
  };
}
