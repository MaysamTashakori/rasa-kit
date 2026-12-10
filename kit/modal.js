// Rasa Kit · modal.js — advanced dialogs, drawers and promise-based confirms. MIT.
// Uses the native <dialog> (focus trap, Esc) and the kit's rk-dialog / rk-sheet styles.
//   modal({ title, body, icon, size:"sm|md|lg", actions:[{label, value, primary}] }) → Promise<value|null>
//   confirmModal({ title, text, ok, cancel, tone:"danger" }) → Promise<boolean>
//   formModal({ title, fields:[{name,label,type,required,value}], submit }) → Promise<object|null>
//   drawer({ title, body, actions, side:"start|end" }) → {close}
//
// Body may be an HTML string or a Node. Actions resolve with their value; Esc/backdrop resolves null.
import { t, register } from "./i18n.js";
import { icon } from "./layout.js";

register({
  fa: { areYouSure: "مطمئنی؟", ok: "تأیید", form: "فرم", modalPick: "انتخاب" },
  ar: { areYouSure: "هل أنت متأكد؟", ok: "تأكيد", form: "نموذج", modalPick: "اختيار" },
  en: { areYouSure: "Are you sure?", ok: "Confirm", form: "Form", modalPick: "Pick" },
});

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const SIZES = { sm: 380, md: 500, lg: 720, xl: 920 };

/** open a dialog and resolve when it closes */
export function modal(o = {}) {
  const dlg = document.createElement("dialog");
  dlg.className = `rk-dialog rk-modal${o.sheet ? " rk-sheet" : ""}`;
  dlg.style.width = `min(${SIZES[o.size] || SIZES.md}px, calc(100vw - 24px))`;
  dlg.innerHTML = `
    <div class="rk-dlg-box" role="document">
      ${o.title ? `<div class="rk-dlg-head">${o.icon ? `<span class="rk-dlg-ic">${icon(o.icon)}</span>` : ""}<h3>${esc(o.title)}</h3>
        <button type="button" class="rk-icon-btn" data-close aria-label="${esc(t("close"))}">${icon("x")}</button></div>` : ""}
      <div class="rk-modal-body"></div>
      ${(o.actions || []).length ? `<div class="rk-dlg-actions">${o.actions.map((a, i) =>
        `<button type="button" class="rk-btn${a.primary ? " primary" : ""}${a.tone === "danger" ? " danger" : ""}" data-i="${i}">${esc(a.label)}</button>`).join("")}</div>` : ""}
    </div>`;
  const body = dlg.querySelector(".rk-modal-body");
  if (typeof o.body === "string") body.innerHTML = o.body; else if (o.body) body.append(o.body);

  const finish = (val) => {
    dlg.classList.add("rk-out");
    setTimeout(() => { dlg.close(); dlg.remove(); }, 180);
    resolve(val);
  };
  let resolve = () => {};
  const promise = new Promise((r) => (resolve = r));

  dlg.querySelector("[data-close]")?.addEventListener("click", () => finish(null));
  dlg.querySelectorAll(".rk-dlg-actions [data-i]").forEach((b) => b.addEventListener("click", () => {
    const a = o.actions[+b.dataset.i];
    if (a.onClick) { const r = a.onClick(body, dlg); if (r === false) return; }
    finish(a.value ?? a.label ?? true);
  }));
  dlg.addEventListener("click", (e) => { if (e.target === dlg && o.dismissible !== false) finish(null); });
  dlg.addEventListener("close", () => { if (dlg.isConnected) { dlg.remove(); resolve(null); } });
  document.body.append(dlg);
  dlg.showModal();
  o.onOpen?.(body, dlg);
  setTimeout(() => body.querySelector("input,select,textarea,button:not([data-close])")?.focus(), 60);
  return promise;
}

/** yes / no; resolves false on Esc */
export function confirmModal(o = {}) {
  return modal({
    title: o.title || t("areYouSure"),
    body: `<p class="rk-modal-text">${esc(o.text || "")}</p>`,
    icon: o.icon || "info",
    size: "sm",
    actions: [
      { label: o.cancel || t("cancel"), value: false },
      { label: o.ok || t("ok"), value: true, primary: o.tone !== "danger", tone: o.tone },
    ],
  }).then((v) => v === true);
}

/** a small form in a dialog; resolves with values or null */
export function formModal(o = {}) {
  const fields = o.fields || [];
  const body = document.createElement("form");
  body.className = "rk-form-grid";
  body.innerHTML = fields.map((f) => {
    const id = `fm-${Math.random().toString(36).slice(2, 7)}`;
    if (f.type === "select") return `<label class="rk-admin-field" for="${id}"><span>${esc(f.label)}</span>
      <select id="${id}" name="${esc(f.name)}"${f.required ? " required" : ""}>${(f.options || []).map((x) => `<option value="${esc(x.value ?? x)}"${x.value === f.value ? " selected" : ""}>${esc(x.label ?? x)}</option>`).join("")}</select></label>`;
    if (f.type === "textarea") return `<label class="rk-admin-field" for="${id}"><span>${esc(f.label)}</span>
      <textarea id="${id}" name="${esc(f.name)}"${f.required ? " required" : ""} placeholder="${esc(f.placeholder || "")}">${esc(f.value || "")}</textarea></label>`;
    return `<label class="rk-admin-field" for="${id}"><span>${esc(f.label)}</span>
      <input id="${id}" name="${esc(f.name)}" type="${esc(f.type || "text")}"${f.required ? " required" : ""} value="${esc(f.value || "")}" placeholder="${esc(f.placeholder || "")}"${f.dir ? ` dir="${f.dir}"` : ""}></label>`;
  }).join("") + `<button type="submit" hidden></button>`;
  const done = modal({
    title: o.title || "", icon: o.icon, size: o.size || "sm", body,
    actions: [{ label: o.cancel || t("cancel"), value: null }, { label: o.submit || t("save"), value: "__submit__", primary: true }],
  });
  // intercept the submit action
  const dlg = body.closest("dialog");
  dlg.querySelector(".rk-dlg-actions [data-i='1']").addEventListener("click", (e) => {
    if (!body.reportValidity()) { e.stopImmediatePropagation(); return; }
  }, true);
  return done.then((v) => (v === "__submit__" ? Object.fromEntries(new FormData(body)) : null));
}

/** a side sheet with content; returns {close} */
export function drawer(o = {}) {
  const dlg = document.createElement("dialog");
  dlg.className = "rk-sheet";
  if (o.side === "start") dlg.style.setProperty("--rk-drawer-start", "1");
  dlg.innerHTML = `<div class="rk-dlg-box" role="document">
    <div class="rk-dlg-head"><h3>${esc(o.title || "")}</h3><button type="button" class="rk-icon-btn" data-close aria-label="${esc(t("close"))}">${icon("x")}</button></div>
    <div class="rk-drawer-body">${typeof o.body === "string" ? o.body : ""}</div>
    ${(o.actions || []).length ? `<div class="rk-dlg-actions">${o.actions.map((a) => `<button type="button" class="rk-btn${a.primary ? " primary" : ""}">${esc(a.label)}</button>`).join("")}</div>` : ""}
  </div>`;
  if (o.body instanceof Node) dlg.querySelector(".rk-drawer-body").append(o.body);
  const close = () => { dlg.classList.add("rk-out"); setTimeout(() => { dlg.close(); dlg.remove(); }, 200); };
  dlg.querySelector("[data-close]").addEventListener("click", close);
  dlg.addEventListener("click", (e) => { if (e.target === dlg) close(); });
  dlg.addEventListener("close", () => dlg.remove());
  document.body.append(dlg);
  dlg.showModal();
  return { el: dlg, close };
}
