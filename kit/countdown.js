// Rasa Kit · countdown.js — روزشمار: days, hours, minutes, seconds, live. MIT.
// countdown(el, { to: "2027-03-20T18:00", label?, compact?, onDone? })
// <rasa-countdown to="2027-03-20T18:00" label="افتتاح"></rasa-countdown>
// Persian digits follow the page language; reduced motion keeps the numbers still (no pulse).

import { t, register, num } from "./i18n.js";

register({
  fa: { cdDone: "رسید", cdDays: "روز", cdHours: "ساعت", cdMin: "دقیقه", cdSec: "ثانیه" },
  ar: { cdDone: "انتهى", cdDays: "يوم", cdHours: "ساعة", cdMin: "دقيقة", cdSec: "ثانية" },
  en: { cdDone: "Now", cdDays: "days", cdHours: "hours", cdMin: "min", cdSec: "sec" },
});

const pad = (n) => String(Math.max(0, n)).padStart(2, "0");
const asDate = (v) => (v instanceof Date ? v : new Date(v));

/** live countdown into el; returns {stop} */
export function countdown(el, o = {}) {
  const opts = { ...o };
  let timer = 0, done = false;
  const parts = () => {
    const ms = Math.max(0, asDate(opts.to).getTime() - Date.now());
    return { d: Math.floor(ms / 86400000), h: Math.floor(ms / 3600000) % 24, m: Math.floor(ms / 60000) % 60, s: Math.floor(ms / 1000) % 60, ms };
  };
  const render = () => {
    const p = parts();
    if (p.ms <= 0 && !done) {
      done = true;
      el.dispatchEvent(new CustomEvent("done"));
      opts.onDone?.();
    }
    if (done) {
      el.innerHTML = `<div class="rk-cd done"><b>${t("cdDone")}</b></div>`;
      clearInterval(timer);
      return;
    }
    const units = [[p.d, t("cdDays")], [pad(p.h), t("cdHours")], [pad(p.m), t("cdMin")], [pad(p.s), t("cdSec")]];
    el.innerHTML = `${opts.label ? `<div class="cd-label">${opts.label}</div>` : ""}<div class="rk-cd${opts.compact ? " compact" : ""}" role="timer" aria-live="off" aria-label="${opts.label || ""}">
      ${units.map(([v, l], i) => `<div class="unit${i === 3 ? " tick" : ""}"><b>${num(v)}</b><small>${l}</small></div>`).join("")}</div>`;
  };
  el.classList.add("rk-cd-host");
  render();
  timer = setInterval(render, 1000);
  const onLang = () => render();
  document.addEventListener("rk:lang", onLang);
  return {
    stop() { clearInterval(timer); document.removeEventListener("rk:lang", onLang); },
  };
}

class RasaCountdown extends HTMLElement {
  static get observedAttributes() { return ["to", "label"]; }
  connectedCallback() { this.render(); }
  attributeChangedCallback() { if (this._api) this.render(); }
  render() {
    this._api?.stop();
    this._api = countdown(this, { to: this.getAttribute("to") || Date.now() + 86400000, label: this.getAttribute("label") || "" });
  }
  disconnectedCallback() { this._api?.stop(); }
}

if (!customElements.get("rasa-countdown")) customElements.define("rasa-countdown", RasaCountdown);
