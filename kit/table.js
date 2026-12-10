// Rasa Kit · table.js — <rasa-table>: the advanced data table for fa / ar / en. MIT.
// Needs ui.js + ui.css.
//
// <rasa-table page-size="10" label="رزروها" density="cozy|compact"></rasa-table>
//   el.columns = [{ key, label | t:"i18nKey", type:"text|number|money|date|status|avatar", sortable, hideOn:"sm|md",
//                   sub:"phone" (avatar second line), unit:"toman" (money unit key), fmt:{Intl date options}, card:false (skip on phone cards) }]
//   el.rows     = [{ id, …values }]          dates as ISO strings or Date; money in toman; ids are added when missing
//   el.statuses = { paid: { t:"stPaid" | label:"…", tone:"ok|wait|bad|info" }, … }   → filter chips with counts
//   el.bulk     = [{ key:"remind", t:"…" | label, icon:"send" }]                       → bulk bar actions
// Events: "bulk" {action, rows} · "selection" {rows} · "rowclick" {row}
// Methods: el.toCSV(rows?) → string with UTF-8 BOM (Excel shows Persian) · el.exportCSV(filename) · el.filtered (rows after search + filter)
//          el.clearSelection() · normalize(s) is exported (ی/ي، ک/ك، ZWNJ, harakat, any digits → one form)
// Layout rules: NO horizontal scroll. Columns with hideOn drop as the table narrows (container queries), and under 640px
// the rows become symmetric cards. Numbers and dates go through num() / dateFmt(), so fa / ar / en all work.

import { t, register, num, conf, dateFmt, lang } from "./i18n.js";
import { enDigits } from "./fa.js";
import { icon, avatarHTML, pagerHTML, esc } from "./ui.js";
import { toast } from "./motion.js";

register({
  fa: { tbSearch: "جست‌وجوی نام، شهر، شماره…", tbSelected: "انتخاب‌شده", tbShowing: "{a} تا {b} از {c}", tbDensity: "فشرده", tbClear: "لغو انتخاب",
    tbExported: "فایل CSV آماده شد", tbSelectAll: "انتخاب همه‌ی این صفحه", tbSelectRow: "انتخاب {name}", toman: "تومان", tbSort: "مرتب‌سازی" },
  ar: { tbSearch: "ابحث بالاسم أو المدينة أو الرقم…", tbSelected: "محدد", tbShowing: "{a} إلى {b} من {c}", tbDensity: "مضغوط", tbClear: "إلغاء التحديد",
    tbExported: "ملف CSV جاهز", tbSelectAll: "تحديد كل هذه الصفحة", tbSelectRow: "تحديد {name}", toman: "تومان", tbSort: "ترتيب" },
  en: { tbSearch: "Search name, city, number…", tbSelected: "selected", tbShowing: "{a}–{b} of {c}", tbDensity: "Compact", tbClear: "Clear selection",
    tbExported: "CSV file ready", tbSelectAll: "Select this page", tbSelectRow: "Select {name}", toman: "Toman", tbSort: "Sort" },
});

/** one comparable form for search: Arabic/Persian letters unified, ZWNJ + harakat removed, digits → Latin, lower case */
export function normalize(s) {
  return enDigits(String(s ?? "")).toLowerCase()
    .replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/[ۀةھ]/g, "ه").replace(/[أإآٱ]/g, "ا").replace(/ؤ/g, "و").replace(/ئ/g, "ی")
    .replace(/[ً-ٰٟـ]/g, "").replace(/[‌‍‎‏]/g, "").replace(/[٬,،]/g, "")
    .replace(/\s+/g, " ").trim();
}
const ARROW = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
const toDate = (v) => (v instanceof Date ? v : new Date(v));
let tid = 0;

class RasaTable extends HTMLElement {
  constructor() {
    super();
    this._cols = []; this._rows = []; this.statuses = {}; this.bulk = [];
    this.q = ""; this.sort = { key: null, dir: 1 }; this.filter = "all"; this.page = 1; this.sel = new Set(); this.off = new Set();
    this.uid = `rt${++tid}`;
  }
  set columns(c) { this._cols = c; this.off.clear(); this.build(); this.render(); }
  get columns() { return this._cols; }
  set rows(r) { this._rows = r.map((x, i) => (x.id == null ? { ...x, id: i + 1 } : x)); this.sel.clear(); this.page = 1; this._hay = null; this.render(); }
  get rows() { return this._rows; }
  get pageSize() { return +this.getAttribute("page-size") || 10; }
  get cols() { return this._cols.filter((c) => !this.off.has(c.key)); }
  label(c) { return c.t ? t(c.t) : c.label ?? c.key; }
  stLabel(v) { const s = this.statuses[v]; return s ? (s.t ? t(s.t) : s.label ?? v) : v ?? ""; }

  connectedCallback() {
    if (this._ok) return; this._ok = 1;
    this._lang = () => { this._hay = null; this.build(); this.render(); };
    document.addEventListener("rk:lang", this._lang);
    this.addEventListener("click", (e) => this.onClick(e));
    this.addEventListener("change", (e) => this.onChange(e));
    this.build(); this.render();
  }
  disconnectedCallback() { document.removeEventListener("rk:lang", this._lang); this._ok = 0; }

  // skeleton: built once per language so the search box keeps focus while typing
  build() {
    if (!this._ok) return;
    const q = this.querySelector(".rk-tsearch input")?.value ?? this.q;
    this.innerHTML = `<div class="rk-tbar">
        <label class="rk-tsearch">${icon("search")}<input type="search" enterkeyhint="search" aria-label="${t("search")}" placeholder="${esc(t("tbSearch"))}"></label>
        <div class="rk-tools">
          <rasa-popover align="start"><button data-trigger class="rk-icon-btn" data-tip-key="columns" aria-label="${t("columns")}">${icon("columns")}</button>
            <div data-pop class="rk-colpick" aria-label="${t("columns")}">${this._cols.map((c) => `<label class="rk-switch"><span>${esc(this.label(c))}</span>
              <input type="checkbox" data-col="${esc(c.key)}" ${this.off.has(c.key) ? "" : "checked"}><i></i></label>`).join("")}</div></rasa-popover>
          <button type="button" class="rk-icon-btn" data-density data-tip-key="tbDensity" aria-label="${t("tbDensity")}" aria-pressed="${this.getAttribute("density") === "compact"}">${icon("rows")}</button>
          <button type="button" class="rk-btn" data-export>${icon("download")}<span>${t("export")}</span></button>
        </div></div>
      <div class="rk-tchips" role="group" aria-label="${t("filter")}"></div>
      <div class="rk-tframe"><table class="rk-table" aria-label="${esc(this.getAttribute("label") || "")}"><thead></thead><tbody></tbody></table><ul class="rk-tcards"></ul><div class="rk-tempty" hidden></div></div>
      <div class="rk-tfoot"><span class="rk-tcount" aria-live="polite"></span><div class="rk-tpager"></div></div>
      <div class="rk-bulk" hidden role="region" aria-label="${t("tbSelected")}"></div>`;
    const inp = this.querySelector(".rk-tsearch input");
    inp.value = q;
    inp.addEventListener("input", () => { this.q = inp.value; this.page = 1; this.render(); });
  }

  // ---------- data ----------
  hay(r) {
    if (!this._hay || this._hayLang !== lang()) { this._hay = new Map(); this._hayLang = lang(); }
    if (!this._hay.has(r)) {
      const parts = this._cols.map((c) => { const v = r[c.key]; return [v, c.type === "status" ? this.stLabel(v) : c.type === "date" ? this.fmtDate(v, c) : "", c.sub ? r[c.sub] : ""].join(" "); });
      const h = normalize(parts.join(" "));
      this._hay.set(r, [h, h.replace(/ /g, "")]);
    }
    return this._hay.get(r);
  }
  get searched() {
    const toks = normalize(this.q).split(" ").filter(Boolean);
    if (!toks.length) return this._rows;
    return this._rows.filter((r) => { const [h, hn] = this.hay(r); return toks.every((k) => h.includes(k) || hn.includes(k)); });
  }
  get stCol() { return this._cols.find((c) => c.type === "status"); }
  get filtered() {
    let list = this.searched;
    const sc = this.stCol;
    if (sc && this.filter !== "all") list = list.filter((r) => r[sc.key] === this.filter);
    const { key, dir } = this.sort;
    if (key) {
      const c = this._cols.find((x) => x.key === key), coll = new Intl.Collator(conf().locale, { numeric: true, sensitivity: "base" });
      const val = (r) => (c.type === "date" ? +toDate(r[key]) : c.type === "status" ? this.stLabel(r[key]) : r[key]);
      list = [...list].sort((a, b) => { const x = val(a), y = val(b); return dir * (typeof x === "number" && typeof y === "number" ? x - y : coll.compare(String(x ?? ""), String(y ?? ""))); });
    }
    return list;
  }
  fmtDate(v, c) { return v ? dateFmt(c.fmt || { day: "numeric", month: "short" }).format(toDate(v)) : ""; }

  // ---------- render ----------
  cell(c, r) {
    const v = r[c.key];
    switch (c.type) {
      case "money": return `${num(+v || 0)}<small>${t(c.unit || "toman")}</small>`;
      case "number": return num(+v || 0);
      case "date": return esc(this.fmtDate(v, c));
      case "status": return `<span class="rk-status" data-tone="${this.statuses[v]?.tone || ""}">${esc(this.stLabel(v))}</span>`;
      case "avatar": return `<span class="rk-person">${avatarHTML(v, 34)}<span><b>${esc(v)}</b>${c.sub && r[c.sub] != null ? `<small>${esc(this.subVal(c, r))}</small>` : ""}</span></span>`;
      default: return esc(v);
    }
  }
  subVal(c, r) { const s = r[c.sub]; return /^[\d\s+()-]+$/.test(String(s)) ? String(s).replace(/\d/g, (d) => num(+d)) : s; }
  render() {
    if (!this._ok || !this.querySelector("tbody")) return;
    const all = this.filtered, pages = Math.max(1, Math.ceil(all.length / this.pageSize));
    this.page = Math.min(this.page, pages);
    const from = (this.page - 1) * this.pageSize, rows = all.slice(from, from + this.pageSize), cols = this.cols;
    this._pageRows = rows;

    // filter chips
    const sc = this.stCol, chips = this.querySelector(".rk-tchips");
    if (sc && Object.keys(this.statuses).length) {
      const base = this.searched, count = (k) => base.filter((r) => r[sc.key] === k).length;
      chips.innerHTML = [["all", t("all"), base.length, ""], ...Object.entries(this.statuses).map(([k, s]) => [k, this.stLabel(k), count(k), s.tone])]
        .map(([k, l, n, tone]) => `<button type="button" data-filter="${esc(k)}" aria-pressed="${this.filter === k}">${k === "all" ? "" : `<i data-tone="${tone}"></i>`}${esc(l)} <span class="num">${num(n)}</span></button>`).join("");
    } else chips.hidden = true;

    // head
    const allSel = rows.length && rows.every((r) => this.sel.has(r.id)), someSel = rows.some((r) => this.sel.has(r.id));
    this.querySelector("thead").innerHTML = `<tr><th class="sel" scope="col"><input type="checkbox" class="rk-check" data-all aria-label="${t("tbSelectAll")}" ${allSel ? "checked" : ""}></th>${cols.map((c) => {
      const s = this.sort.key === c.key ? ` aria-sort="${this.sort.dir > 0 ? "ascending" : "descending"}"` : "";
      const n = c.type === "money" || c.type === "number" ? "n" : "";
      return `<th scope="col" class="${n}" ${c.hideOn ? `data-hide="${c.hideOn}"` : ""}${s}>${c.sortable === false ? esc(this.label(c)) : `<button type="button" data-sort="${esc(c.key)}">${esc(this.label(c))}<span class="so">${ARROW}</span></button>`}</th>`;
    }).join("")}</tr>`;
    const allBox = this.querySelector("[data-all]"); allBox.indeterminate = !allSel && someSel;

    // body rows
    const who = cols.find((c) => c.type === "avatar") || cols[0];
    this.querySelector("tbody").innerHTML = rows.map((r) => `<tr data-id="${esc(r.id)}" aria-selected="${this.sel.has(r.id)}">
      <td class="sel"><input type="checkbox" class="rk-check" data-row="${esc(r.id)}" ${this.sel.has(r.id) ? "checked" : ""} aria-label="${esc(t("tbSelectRow", { name: who ? r[who.key] : r.id }))}"></td>
      ${cols.map((c) => `<td class="${c.type === "money" || c.type === "number" ? "n" : c.type === "date" ? "d" : ""}" ${c.hideOn ? `data-hide="${c.hideOn}"` : ""}>${this.cell(c, r)}</td>`).join("")}</tr>`).join("");

    // phone cards (symmetric: identity centred, facts in equal halves)
    const st = cols.find((c) => c.type === "status"), facts = cols.filter((c) => c !== who && c !== st && c.card !== false);
    this.querySelector(".rk-tcards").innerHTML = rows.map((r) => `<li data-id="${esc(r.id)}" aria-selected="${this.sel.has(r.id)}">
      <input type="checkbox" class="rk-check sel" data-row="${esc(r.id)}" ${this.sel.has(r.id) ? "checked" : ""} aria-label="${esc(t("tbSelectRow", { name: who ? r[who.key] : r.id }))}">
      ${st ? `<span class="st">${this.cell(st, r)}</span>` : ""}
      <div class="who">${who?.type === "avatar" ? avatarHTML(r[who.key], 48) : ""}<b>${who ? esc(r[who.key]) : ""}</b>${who?.sub ? `<small>${esc(this.subVal(who, r))}</small>` : ""}</div>
      <dl>${facts.map((c) => `<div><dt>${esc(this.label(c))}</dt><dd>${this.cell(c, r)}</dd></div>`).join("")}</dl></li>`).join("");

    const empty = this.querySelector(".rk-tempty");
    empty.hidden = !!rows.length;
    if (!rows.length && !empty.firstChild) empty.innerHTML = `<rasa-empty kind="boteh"></rasa-empty>`;
    this.querySelector(".rk-table").hidden = !rows.length;

    // footer
    this.querySelector(".rk-tcount").innerHTML = all.length ? t("tbShowing", { a: `<b>${num(from + 1)}</b>`, b: `<b>${num(from + rows.length)}</b>`, c: `<b>${num(all.length)}</b>` }) : "";
    this.querySelector(".rk-tpager").innerHTML = pages > 1 ? pagerHTML(this.page, pages) : "";
    this.renderBulk();
  }
  renderBulk() {
    const bar = this.querySelector(".rk-bulk"), n = this.sel.size;
    if (!n) { bar.hidden = true; return; }
    const wasHidden = bar.hidden; bar.hidden = false;
    bar.innerHTML = `<span class="cnt"><b class="num">${num(n)}</b>${t("tbSelected")}</span>
      ${this.bulk.map((a) => `<button type="button" class="rk-btn" data-bulk="${esc(a.key)}">${icon(a.icon || "check", 16)}<span>${esc(a.t ? t(a.t) : a.label)}</span></button>`).join("")}
      <button type="button" class="rk-btn" data-export>${icon("download", 16)}<span>${t("export")}</span></button>
      <button type="button" class="rk-icon-btn" data-clear aria-label="${t("tbClear")}" data-tip-key="tbClear">${icon("x", 16)}</button>`;
    if (!wasHidden) bar.style.animation = "none";
    else bar.style.animation = "";
  }
  get selectedRows() { return this._rows.filter((r) => this.sel.has(r.id)); }
  clearSelection() { this.sel.clear(); this.render(); this.emitSel(); }
  emitSel() { this.dispatchEvent(new CustomEvent("selection", { bubbles: true, detail: { rows: this.selectedRows } })); }

  // ---------- events ----------
  onClick(e) {
    const b = e.target.closest("button,tr[data-id] td:not(.sel)"); if (!b) return;
    if (b.dataset.sort) {
      const k = b.dataset.sort;
      this.sort = this.sort.key !== k ? { key: k, dir: 1 } : this.sort.dir > 0 ? { key: k, dir: -1 } : { key: null, dir: 1 };
      this.render(); this.querySelector(`[data-sort="${CSS.escape(k)}"]`)?.focus(); return;
    }
    if (b.dataset.filter) { this.filter = b.dataset.filter; this.page = 1; this.render(); this.querySelector(`[data-filter="${CSS.escape(b.dataset.filter)}"]`)?.focus(); return; }
    if (b.dataset.page && !b.disabled) {
      this.page = +b.dataset.page; this.render();
      (this.querySelector(`.rk-tpager [data-page="${this.page}"].num`) || this.querySelector(".rk-tpager button"))?.focus();
      const top = this.getBoundingClientRect().top; if (top < 0) this.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
      return;
    }
    if (b.hasAttribute("data-density")) {
      const c = this.getAttribute("density") !== "compact"; this.setAttribute("density", c ? "compact" : "cozy"); b.setAttribute("aria-pressed", c); return;
    }
    if (b.hasAttribute("data-export")) { this.exportCSV(); return; }
    if (b.hasAttribute("data-clear")) { this.clearSelection(); this.querySelector(".rk-tsearch input").focus(); return; }
    if (b.dataset.bulk) { this.dispatchEvent(new CustomEvent("bulk", { bubbles: true, detail: { action: b.dataset.bulk, rows: this.selectedRows } })); return; }
    if (b.localName === "td") { const id = b.closest("tr").dataset.id, row = this._rows.find((r) => String(r.id) === id); if (row) this.dispatchEvent(new CustomEvent("rowclick", { bubbles: true, detail: { row } })); }
  }
  onChange(e) {
    const x = e.target;
    if (x.dataset.col) {
      if (!x.checked && this.cols.length <= 1) { x.checked = true; return; }
      x.checked ? this.off.delete(x.dataset.col) : this.off.add(x.dataset.col); this.render(); return;
    }
    if (x.hasAttribute("data-all")) { this._pageRows.forEach((r) => (x.checked ? this.sel.add(r.id) : this.sel.delete(r.id))); this.render(); this.emitSel(); this.querySelector("[data-all]").focus(); return; }
    if (x.dataset.row != null) {
      const r = this._rows.find((y) => String(y.id) === x.dataset.row); if (!r) return;
      x.checked ? this.sel.add(r.id) : this.sel.delete(r.id);
      const inCards = !!x.closest(".rk-tcards");
      this.render(); this.emitSel();
      this.querySelector(`${inCards ? ".rk-tcards" : "tbody"} [data-row="${CSS.escape(x.dataset.row)}"]`)?.focus();
    }
  }

  // ---------- export ----------
  /** CSV with a UTF-8 BOM so Excel opens Persian/Arabic correctly; numbers stay Latin so Excel can sum them */
  toCSV(rows = this.sel.size ? this.selectedRows : this.filtered) {
    const cols = this.cols, c = conf();
    const df = new Intl.DateTimeFormat(`${c.locale}-u-ca-${c.calendar}-nu-latn`, { year: "numeric", month: "2-digit", day: "2-digit" });
    const q = (s) => { s = String(s ?? ""); return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    const val = (col, r) => { const v = r[col.key];
      if (col.type === "status") return this.stLabel(v);
      if (col.type === "date") return v ? df.format(toDate(v)) : "";
      if (col.type === "money" || col.type === "number") return enDigits(v ?? "");
      return v ?? ""; };
    const head = cols.map((x) => this.label(x) + (x.type === "money" ? ` (${t(x.unit || "toman")})` : ""));
    return "﻿" + [head, ...rows.map((r) => cols.map((x) => val(x, r)))].map((line) => line.map(q).join(",")).join("\r\n");
  }
  exportCSV(filename = `${this.getAttribute("export-name") || "rasa-table"}.csv`) {
    const csv = this.toCSV();
    this._lastCSV = csv;
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })), download: filename });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast(t("tbExported"));
    return csv;
  }
}
if (!customElements.get("rasa-table")) customElements.define("rasa-table", RasaTable);
