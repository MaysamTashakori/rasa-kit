// Rasa Kit · palette.js — Ctrl/⌘+K command palette. MIT.
// commandPalette([{label:"داشبورد", hint:"G D", run(){…}}, …]) → {open, close}
import { t } from "./i18n.js";
/** Ctrl/⌘+K command palette over a list of {label, hint, run}; returns {open, close} */
export function commandPalette(items, { placeholder = t("go") } = {}) {
  const dlg = document.createElement("dialog");
  dlg.className = "rk-palette";
  dlg.innerHTML = `<div class="rk-palette-box"><input type="search" placeholder="${placeholder}" autocomplete="off" aria-label="${placeholder}"><ul role="listbox"></ul></div>`;
  document.body.append(dlg);
  const inp = dlg.querySelector("input"), ul = dlg.querySelector("ul");
  let sel = 0, shown = items;
  const norm = (s) => s.replace(/[‌\s]/g, "").replace(/ي/g, "ی").replace(/ك/g, "ک");
  const render = () => {
    const q = norm(inp.value.trim());
    shown = items.filter((x) => norm(x.label + (x.keywords || "")).includes(q));
    sel = Math.max(0, Math.min(sel, shown.length - 1));
    ul.innerHTML = shown.map((x, i) => `<li role="option" aria-selected="${i === sel}" data-i="${i}">${x.icon || ""}<span>${x.label}</span><kbd>${x.hint || ""}</kbd></li>`).join("") ||
      `<li class="empty">${t("empty")}</li>`;
  };
  const run = (x) => { if (!x) return; dlg.close(); x.run?.(); };
  const open = () => { inp.value = ""; sel = 0; render(); dlg.showModal(); inp.focus(); };
  inp.addEventListener("input", () => { sel = 0; render(); });
  inp.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { sel = (sel + 1) % shown.length; render(); e.preventDefault(); }
    if (e.key === "ArrowUp") { sel = (sel - 1 + shown.length) % shown.length; render(); e.preventDefault(); }
    if (e.key === "Enter") run(shown[sel]);
  });
  ul.addEventListener("click", (e) => { const li = e.target.closest("li[data-i]"); if (li) run(shown[+li.dataset.i]); });
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); dlg.open ? dlg.close() : open(); } });
  return { open, close: () => dlg.close() };
}
