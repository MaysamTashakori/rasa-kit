// Rasa Kit · crm.js — customer 360, deal pipeline and social profile. MIT.
// Load crm.css after kit.css.
//
//   const c = customer360(el, {
//     name, handle, phone, tags, score, since,
//     kpis: [{ label, value, delta, icon }],
//     tabs: [{ id, label }],
//     timeline: [{ title, detail, when, tone }],
//   });
//   c.setTab("notes") · c.addNote(text) · c.on("note", fn)
//
//   dealPipeline(el, { stages:[{ id, label, deals:[{ id, title, amount, owner, progress }] }], onMove })
//   socialProfile(el, { name, handle, bio, stats, posts, cover })
//
// Money is integer toman and formatted with the page language; nothing is invented,
// every number comes from the caller.
import { register, t, num } from "./i18n.js";
import { moneySmart } from "./format.js";
import { rasaIcon } from "./icons-rasa.js";

register({
  fa: { cmCustomer: "مشتری", cmNote: "یادداشت", cmAdd: "افزودن", cmSaved: "ثبت شد", cmEmptyNote: "یادداشتی بنویس",
    cmStage: "مرحله", cmDeal: "معامله", cmMove: "جابه‌جا شد", cmFollow: "دنبال کردن", cmFollowing: "دنبال می‌کنی",
    cmMessage: "پیام", cmPosts: "نوشته‌ها", cmAbout: "درباره", cmSince: "از", cmScore: "امتیاز" },
  ar: { cmCustomer: "عميل", cmNote: "ملاحظة", cmAdd: "إضافة", cmSaved: "تم الحفظ", cmEmptyNote: "اكتب ملاحظة",
    cmStage: "مرحلة", cmDeal: "صفقة", cmMove: "تم النقل", cmFollow: "متابعة", cmFollowing: "تتابع",
    cmMessage: "رسالة", cmPosts: "المنشورات", cmAbout: "حول", cmSince: "منذ", cmScore: "النقاط" },
  en: { cmCustomer: "Customer", cmNote: "Note", cmAdd: "Add", cmSaved: "Saved", cmEmptyNote: "Write a note",
    cmStage: "Stage", cmDeal: "Deal", cmMove: "Moved", cmFollow: "Follow", cmFollowing: "Following",
    cmMessage: "Message", cmPosts: "Posts", cmAbout: "About", cmSince: "since", cmScore: "Score" },
});

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const money = (v) => (Number.isFinite(+v) ? moneySmart(+v).text : "");

/* ════════════════════════════════════════════════════════════════════════════
   customer 360
   ════════════════════════════════════════════════════════════════════════════ */
export function customer360(host, o = {}) {
  if (!host) return null;
  host.classList.add("rk-360");

  const tabs = o.tabs?.length ? o.tabs : [
    { id: "timeline", label: t("cmAbout") },
    { id: "notes", label: t("cmNote") },
  ];
  const notes = [...(o.notes || [])];
  let active = tabs[0].id;

  const score = Math.max(0, Math.min(100, Math.round(o.score ?? 0)));
  const C = 2 * Math.PI * 22;

  host.innerHTML = `
    <header class="rk-360-head">
      <span class="rk-360-ava">${esc((o.name || "?").trim()[0])}${o.badge ? `<span class="badge">${esc(o.badge)}</span>` : ""}</span>
      <div class="rk-360-id">
        <h2>${esc(o.name || "")}</h2>
        <div class="meta">
          ${o.phone ? `<span dir="ltr">${esc(o.phone)}</span>` : ""}
          ${o.handle ? `<i></i><span dir="ltr">${esc(o.handle)}</span>` : ""}
          ${o.since ? `<i></i><span>${esc(t("cmSince"))} ${esc(o.since)}</span>` : ""}
          ${(o.tags || []).map((x) => `<span class="rk-tag plain">${esc(x)}</span>`).join("")}
        </div>
      </div>
      <div class="rk-360-acts">
        ${o.score != null ? `<span class="rk-score" title="${esc(t("cmScore"))} ${num(score)}" style="--c:${C.toFixed(1)};--v:${(score / 100).toFixed(3)}">
          <svg viewBox="0 0 56 56" aria-hidden="true"><circle class="track" cx="28" cy="28" r="22"/><circle class="val" cx="28" cy="28" r="22"/></svg>
          <b>${num(score)}</b></span>` : ""}
        <button type="button" class="rk-btn primary" data-act="msg">${t("cmMessage")}</button>
        <button type="button" class="rk-icon-btn" data-act="more" aria-label="…">⋯</button>
      </div>
    </header>

    ${o.kpis?.length ? `<div class="rk-360-kpis">${o.kpis.map((k) => `
      <div class="k"><small>${k.icon ? rasaIcon(k.icon, { size: 14 }) : ""}${esc(k.label)}</small>
        <b>${esc(k.value)}</b>${k.delta ? `<span class="d${k.down ? " down" : ""}">${esc(k.delta)}</span>` : ""}</div>`).join("")}</div>` : ""}

    <div class="rk-360-tabs" role="tablist">${tabs.map((x) => `
      <button type="button" role="tab" data-tab="${x.id}" aria-selected="${x.id === active}">${esc(x.label)}</button>`).join("")}</div>

    <div class="rk-360-cols">
      <section class="rk-card" data-panel="timeline" style="padding:14px">
        <ol class="rk-tl">${(o.timeline || []).map((e) => `
          <li class="rk-tl-item ${e.tone || ""}${e.on ? " on" : ""}">
            <span class="t">${esc(e.title)}</span>
            ${e.detail ? `<span class="s">${esc(e.detail)}</span>` : ""}
            <span class="when">${esc(e.when || "")}</span>
          </li>`).join("")}</ol>
      </section>
      <aside style="display:grid;gap:12px">
        <div class="rk-card" data-panel="notes" style="padding:14px;display:grid;gap:10px">
          <div class="rk-note">
            <textarea placeholder="${t("cmEmptyNote")}" aria-label="${t("cmNote")}"></textarea>
            <div class="row"><small>${t("cmNote")}</small><button type="button" class="rk-btn primary" data-act="save">${t("cmAdd")}</button></div>
          </div>
          <div class="rk-tl" data-notes>${notes.map(noteHTML).join("")}</div>
        </div>
        ${o.deals?.length ? `<div class="rk-card" style="padding:14px;display:grid;gap:8px">
          <b style="font-size:14px">${t("cmDeal")}</b>
          ${o.deals.map((d) => `<div class="rk-deal"><b>${esc(d.title)}</b><span class="amt">${money(d.amount)}</span>
            <span class="bar"><i style="--p:${Math.max(0, Math.min(1, d.progress || 0))}"></i></span></div>`).join("")}
        </div>` : ""}
      </aside>
    </div>`;

  function noteHTML(n) {
    return `<div class="rk-tl-item on"><span class="t">${esc(n.text)}</span><span class="when">${esc(n.when || "")}</span></div>`;
  }

  const noteBox = host.querySelector("[data-notes]");
  const area = host.querySelector(".rk-note textarea");

  host.querySelector('[data-act="save"]').addEventListener("click", () => {
    const text = area.value.trim();
    if (!text) { area.focus(); return; }
    const note = { text, when: new Date().toLocaleDateString("fa-IR") };
    notes.unshift(note);
    noteBox.insertAdjacentHTML("afterbegin", noteHTML(note));
    area.value = "";
    host.dispatchEvent(new CustomEvent("crm:note", { detail: note }));
  });

  host.querySelectorAll("[role=tab]").forEach((b) => {
    b.addEventListener("click", () => {
      active = b.dataset.tab;
      host.querySelectorAll("[role=tab]").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
      host.dispatchEvent(new CustomEvent("crm:tab", { detail: active }));
    });
  });

  host.querySelector('[data-act="msg"]')?.addEventListener("click", () => {
    host.dispatchEvent(new CustomEvent("crm:message", { detail: { name: o.name } }));
  });

  return {
    el: host,
    get notes() { return notes; },
    get tab() { return active; },
    setTab(id) {
      const b = host.querySelector(`[role=tab][data-tab="${id}"]`);
      if (b) b.click();
    },
    addNote(text) {
      area.value = text;
      host.querySelector('[data-act="save"]').click();
    },
  };
}

/* ════════════════════════════════════════════════════════════════════════════
   deal pipeline with drag between stages
   ════════════════════════════════════════════════════════════════════════════ */
export function dealPipeline(host, o = {}) {
  if (!host) return null;
  host.classList.add("rk-pipe");
  const stages = (o.stages || []).map((s) => ({ ...s, deals: [...(s.deals || [])] }));
  let dragging = null;

  const render = () => {
    host.innerHTML = stages.map((s, i) => `
      <div class="rk-pipe-col" data-stage="${s.id ?? i}">
        <div class="h"><b>${esc(s.label || "")}</b><span class="n">${num(s.deals.length)}</span></div>
        <div class="deals">${s.deals.map((d) => `
          <article class="rk-deal" draggable="true" data-id="${esc(d.id)}" tabindex="0">
            <b>${esc(d.title)}</b>
            <span class="amt">${money(d.amount)}</span>
            <span class="who">${d.owner ? `<span class="av">${esc(d.owner.trim()[0])}</span>${esc(d.owner)}` : ""}</span>
            ${d.progress != null ? `<span class="bar"><i style="--p:${Math.max(0, Math.min(1, d.progress))}"></i></span>` : ""}
          </article>`).join("")}</div>
        <div style="display:grid;place-items:center;min-height:34px;border:1px dashed var(--line);border-radius:9px;
          color:var(--mute);font-size:12px">${num(s.deals.reduce((a, d) => a + (+d.amount || 0), 0)) ? money(s.deals.reduce((a, d) => a + (+d.amount || 0), 0)) : ""}</div>
      </div>`).join("");
  };
  render();

  const find = (id) => {
    for (const s of stages) {
      const k = s.deals.findIndex((d) => String(d.id) === String(id));
      if (k > -1) return { stage: s, index: k, deal: s.deals[k] };
    }
    return null;
  };

  host.addEventListener("dragstart", (e) => {
    const card = e.target.closest(".rk-deal");
    if (!card) return;
    dragging = card.dataset.id;
    card.classList.add("ghost");
    e.dataTransfer?.setData("text/plain", dragging);
    e.dataTransfer.effectAllowed = "move";
  });
  host.addEventListener("dragend", () => {
    dragging = null;
    host.querySelectorAll(".rk-deal").forEach((c) => c.classList.remove("ghost"));
    host.querySelectorAll(".rk-pipe-col").forEach((c) => c.classList.remove("over"));
  });
  host.addEventListener("dragover", (e) => {
    const col = e.target.closest(".rk-pipe-col");
    if (!col || !dragging) return;
    e.preventDefault();
    host.querySelectorAll(".rk-pipe-col").forEach((c) => c.classList.toggle("over", c === col));
  });
  host.addEventListener("drop", (e) => {
    const col = e.target.closest(".rk-pipe-col");
    if (!col || !dragging) return;
    e.preventDefault();
    const from = find(dragging), to = stages.find((s) => String(s.id) === col.dataset.stage);
    if (!from || !to || from.stage === to) return;
    from.stage.deals.splice(from.index, 1);
    to.deals.push(from.deal);
    const detail = { deal: from.deal, from: from.stage.id, to: to.id };
    dragging = null;
    render();
    o.onMove?.(detail);
    host.dispatchEvent(new CustomEvent("crm:move", { detail }));
  });

  return {
    el: host,
    stages,
    get total() { return stages.reduce((a, s) => a + s.deals.reduce((b, d) => b + (+d.amount || 0), 0), 0); },
    move(id, stageId) {
      const f = find(id), to = stages.find((s) => String(s.id) === String(stageId));
      if (!f || !to) return false;
      f.stage.deals.splice(f.index, 1);
      to.deals.push(f.deal);
      render();
      return true;
    },
    update(next) { next.forEach((s, i) => { if (stages[i]) stages[i].deals = [...(s.deals || [])]; }); render(); },
  };
}

/* ════════════════════════════════════════════════════════════════════════════
   social profile
   ════════════════════════════════════════════════════════════════════════════ */
export function socialProfile(host, o = {}) {
  if (!host) return null;
  host.classList.add("rk-social");
  let following = Boolean(o.following);
  const posts = o.posts || [];

  host.innerHTML = `
    <div class="rk-social-cover">${o.cover || ""}</div>
    <div class="rk-social-body">
      <div class="rk-social-top">
        <span class="rk-social-ava">${esc((o.name || "?").trim()[0])}</span>
        <div class="rk-social-name"><b>${esc(o.name || "")}</b><span class="handle">${esc(o.handle || "")}</span></div>
        <div class="rk-social-acts">
          <button type="button" class="rk-btn ${following ? "" : "primary"}" data-act="follow" aria-pressed="${following}">${t(following ? "cmFollowing" : "cmFollow")}</button>
          <button type="button" class="rk-icon-btn" data-act="share" aria-label="…">⋯</button>
        </div>
      </div>
      ${o.bio ? `<p class="rk-social-bio">${esc(o.bio)}</p>` : ""}
      <div class="rk-social-stats">${(o.stats || []).map((s) => `<span><b>${esc(s.value)}</b>${esc(s.label)}</span>`).join("")}</div>
      <div class="rk-social-tabs" role="tablist">
        <button type="button" role="tab" aria-selected="true">${t("cmPosts")}</button>
        <button type="button" role="tab" aria-selected="false">${t("cmAbout")}</button>
      </div>
      <div class="rk-social-grid">${posts.map((p) => `
        <div class="p" data-p="${esc(p.id ?? p.label ?? "")}" tabindex="0" role="button" aria-label="${esc(p.label || "")}">
          ${rasaIcon(p.icon || "image", { size: 34 })}${p.n ? `<span class="n">${esc(p.n)}</span>` : ""}
        </div>`).join("")}</div>
    </div>`;

  host.querySelector('[data-act="follow"]').addEventListener("click", (e) => {
    following = !following;
    e.currentTarget.setAttribute("aria-pressed", String(following));
    e.currentTarget.classList.toggle("primary", !following);
    e.currentTarget.textContent = t(following ? "cmFollowing" : "cmFollow");
    host.dispatchEvent(new CustomEvent("social:follow", { detail: { following } }));
  });

  host.addEventListener("click", (e) => {
    const tile = e.target.closest("[data-p]");
    if (tile) host.dispatchEvent(new CustomEvent("social:post", { detail: { id: tile.dataset.p } }));
  });

  return { el: host, get following() { return following; } };
}
