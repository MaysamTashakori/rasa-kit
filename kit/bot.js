// Rasa Kit · bot.js — one dock that turns any dashboard into a Telegram / Bale bot. MIT.
//
//   botDock({
//     name: "رسا خودرو", tagline: "جست‌وجوی آگهی و قیمت",
//     menu: [["جست‌وجوی آگهی", "…"], …],        // [label, reply] — the inline keyboard
//     replies: { "قیمت منصفانه": "…" },        // extra answers by exact text
//     fallback: "…",                            // answer for anything else
//   });
//
// The dock injects bot.css on first use, keeps its own state, and never talks to a network.
import { icon } from "./layout.js";

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
let cssP;

export function botDock(cfg = {}) {
  if (document.querySelector(".rk-cb-fab")) return document.querySelector(".rk-cb-fab");
  if (!cssP) cssP = new Promise((ok) => {
    if (document.querySelector('link[href$="bot.css"]')) return ok();
    const l = document.createElement("link");
    l.rel = "stylesheet"; l.href = new URL("./bot.css", import.meta.url).href;
    l.onload = ok; l.onerror = ok; document.head.append(l);
  });

  const CH = {
    telegram: { name: "تلگرام", user: "@rasa_bot", tint: "#2aabee" },
    bale: { name: "بله", user: "@rasa_bale_bot", tint: "#19a974" },
  };
  const cfgName = cfg.name || "رسا";
  const menu = (cfg.menu || []).slice(0, 8);
  const replies = cfg.replies || {};
  const fallback = cfg.fallback || "این را به تیم انسانی سپردم؛ چند دقیقه‌ای جواب می‌دهد. برای دیدن گزینه‌ها، یکی از دکمه‌های پایین را بزن.";
  const st = { ch: cfg.channel === "bale" ? "bale" : "telegram", msgs: [], busy: false };

  /* ---------- markup ---------- */
  const fab = document.createElement("button");
  fab.type = "button";
  fab.className = "rk-cb-fab";
  fab.setAttribute("aria-label", "ربات تلگرام و بله");
  fab.innerHTML = `${icon("message")}<span>ربات</span><i></i>`;

  const sheet = document.createElement("aside");
  sheet.className = "rk-cb-sheet";
  sheet.setAttribute("role", "dialog");
  sheet.setAttribute("aria-label", "ربات");
  sheet.innerHTML = `
    <header class="rk-cb-head">
      <span class="ava">${icon("message")}</span>
      <span class="id"><b>${esc(cfgName)}</b><small class="u"></small></span>
      <span class="sp"></span>
      <div class="rk-cb-ch" role="group">
        <button type="button" data-ch="telegram">تلگرام</button>
        <button type="button" data-ch="bale">بله</button>
      </div>
      <button type="button" class="rk-cb-x" data-x aria-label="بستن">${icon("x")}</button>
    </header>
    <div class="rk-cb-body" aria-live="polite"></div>
    <div class="rk-cb-kb"></div>
    <form class="rk-cb-in"><input type="text" placeholder="پیام بنویس…" aria-label="پیام"><button type="submit" aria-label="ارسال">${icon("send")}</button></form>`;

  document.body.append(fab, sheet);
  const body = sheet.querySelector(".rk-cb-body");
  const kb = sheet.querySelector(".rk-cb-kb");
  const input = sheet.querySelector("input");

  /* ---------- render ---------- */
  const paintHead = () => {
    sheet.querySelector(".rk-cb-head .id small").textContent = `${cfg.tagline || "ربات"} · ${CH[st.ch].user}`;
    sheet.querySelectorAll("[data-ch]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.ch === st.ch)));
    sheet.style.setProperty("--rk-cb-tint", CH[st.ch].tint);
  };
  const paintKb = () => {
    kb.innerHTML = menu.map(([label]) => `<button type="button" data-k="${esc(label)}">${esc(label)}</button>`).join("");
    kb.hidden = !menu.length;
  };
  const bubble = (who, text, out) => {
    const el = document.createElement("div");
    el.className = "rk-cb-msg" + (out ? " out" : "");
    el.innerHTML = `<span class="who">${esc(who)}</span><p>${esc(text)}</p>`;
    body.append(el);
    body.scrollTop = body.scrollHeight;
    return el;
  };
  const say = (text, out = false, delay = 420) => new Promise((ok) => {
    const typing = document.createElement("div");
    typing.className = "rk-cb-msg";
    typing.innerHTML = `<span class="who">${esc(cfgName)}</span><p><span class="rk-cb-typing"><i></i><i></i><i></i></span></p>`;
    body.append(typing); body.scrollTop = body.scrollHeight;
    setTimeout(() => { typing.remove(); bubble(cfgName, text, out); ok(); }, delay);
  });

  /* ---------- flow ---------- */
  const send = async (text) => {
    if (st.busy) return;
    st.busy = true;
    bubble("تو", text, true);
    const key = menu.find(([l]) => l === text)?.[0];
    const answer = replies[text] || replies[key] || fallback;
    await say(answer, false, 380);
    st.busy = false;
  };
  kb.addEventListener("click", (e) => { const b = e.target.closest("[data-k]"); if (b) send(b.dataset.k); });
  sheet.querySelector(".rk-cb-in").addEventListener("submit", (e) => {
    e.preventDefault(); const v = input.value.trim(); if (!v) return; input.value = ""; send(v);
  });
  sheet.querySelectorAll("[data-ch]").forEach((b) => b.addEventListener("click", () => {
    st.ch = b.dataset.ch; paintHead();
    bubble("سیستم", `کانال به ${CH[st.ch].name} تغییر کرد. همان ربات، همان داده.`, false);
  }));
  sheet.querySelector("[data-x]").addEventListener("click", () => close());
  fab.addEventListener("click", () => (sheet.classList.contains("open") ? close() : open()));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && sheet.classList.contains("open")) close(); });

  function open() {
    sheet.classList.add("open");
    if (!st.msgs.length) {
      st.msgs.push(1);
      const day = document.createElement("span");
      day.className = "rk-cb-day"; day.textContent = "امروز"; body.append(day);
      say(cfg.greeting || `سلام 👋 من ربات ${cfgName} هستم. یکی از گزینه‌ها را بزن یا سؤالت را بنویس.`, false, 120);
    }
    setTimeout(() => input.focus({ preventScroll: true }), 220);
  }
  function close() { sheet.classList.remove("open"); }

  paintHead(); paintKb();
  return fab;
}
