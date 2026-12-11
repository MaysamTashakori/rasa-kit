// Rasa Kit · branding.js — one brand layer and a super-admin dock for every page. MIT.
// Needs tokens.css + kit.css + branding.css.
//
//   import { superAdmin, applyBrand } from "../kit/branding.js";
//   applyBrand();                       // restore the saved brand on boot
//   superAdmin({ page: "site" });       // floating «برند و کنترل» dock: identity, look, language, export, lock
//
// Brand slots in the page: [data-brand] (name), [data-brand-tagline], [data-brand-mark] (one letter or sign).
// Saved in localStorage "rkBrand"; emits "rk:brand" on every change and "rk:admin" when the dock opens/closes.
import { setLang, lang, conf, register, t, num } from "./i18n.js";
import { themeReveal } from "./motion.js";
import { icon } from "./layout.js";
import { applyTheme, setTheme, themeCfg, resetTheme, downloadThemeCss, THEME_PRESETS, ACCENT_PRESETS } from "./theme.js";

let KEY = "rkBrand";
const LOCK = "rkAdminLock";

/**
 * One saved brand per section, so a salon and a clinic on the same device keep their own identity.
 * Call it before brand() / applyBrand() / superAdmin(); "" goes back to the shared key.
 *   brandScope("clinic")  →  localStorage "rkBrand:clinic"
 */
export function brandScope(scope = "") { KEY = scope ? "rkBrand:" + scope : "rkBrand"; }
const html = document.documentElement;

/** the 15 palettes the dock offers, with the two brand colours shown in the picker */
export const BRAND_PALETTES = [
  ["rasa", "رسا", "#11644C", "#37EE94", "#FBCB2F"], ["isfahan", "اصفهان", "#1f4fbf", "#1fb5b0", "#e7c66a"],
  ["firouzeh", "فیروزه", "#0b6f76", "#17a8a3", "#e7c66a"], ["zaferan", "زعفران", "#9c5f0c", "#d8962c", "#1f4fbf"],
  ["anar", "انار", "#a51c34", "#c63a4e", "#e7c66a"], ["pesteh", "پسته", "#5c7a24", "#7d9b34", "#b8324b"],
  ["yazd", "یزد", "#9c4f22", "#1c9a9a", "#d09a6a"], ["gol", "گل محمدی", "#b23a68", "#cf5884", "#e7c66a"],
  ["kerman", "کرمان", "#9c2238", "#f4ead5", "#2b3f8f"], ["lapis", "لاجورد", "#1c3c96", "#c9a24c", "#f6f2e9"],
  ["night", "شب و زر", "#0d0b07", "#d8b25a", "#f6e2a2"], ["men", "آقایان", "#1c2f5e", "#d8b25a", "#8aa4e0"],
  ["women", "بانوان", "#5a2550", "#e3c37a", "#e8a7c8"], ["jahesh", "جهش", "#0d5c40", "#d8b25a", "#3cc28c"],
  ["sepah", "سپه", "#f5821f", "#0f1012", "#fbbf24"],
];

const FONTS = ["auto", "Vazirmatn", "Estedad", "Sahel", "Samim", "Shabnam", "Noto Kufi Arabic", "Markazi Text", "Amiri"];
const RADII = { sharp: [8, 10, 12, 16], crisp: [12, 14, 16, 20], soft: [16, 18, 22, 28] };
const DENSITY = { compact: 38, cozy: 44, airy: 50 };

export const DEFAULTS = { name: "", tagline: "", mark: "", palette: "", theme: "", font: "auto", radius: "crisp", density: "cozy", lang: "", dir: "" };

/** the saved brand, merged over defaults */
export function brand() {
  try { return { ...DEFAULTS, ...(JSON.parse(localStorage.getItem(KEY) || "{}")) }; }
  catch { return { ...DEFAULTS }; }
}

/** apply a brand config to the document (idempotent) */
export function applyBrand(cfg = brand()) {
  const b = { ...DEFAULTS, ...cfg };
  if (themeCfg().custom) html.removeAttribute("data-palette");
  else if (b.palette) html.dataset.palette = b.palette;
  if (b.theme) html.dataset.theme = b.theme;
  if (b.font && b.font !== "auto") html.style.setProperty("--font", `"${b.font}",Vazirmatn,system-ui,sans-serif`);
  else html.style.removeProperty("--font");
  const [ri, rt, rc, rh] = RADII[b.radius] || RADII.crisp;
  html.style.setProperty("--r-in", ri + "px");
  html.style.setProperty("--r-tile", rt + "px");
  html.style.setProperty("--r-card", rc + "px");
  html.style.setProperty("--r-hero", rh + "px");
  html.style.setProperty("--rk-link-h", (DENSITY[b.density] || 44) + "px");
  if (b.lang && b.lang !== lang()) setLang(b.lang);
  if (b.dir) html.dir = b.dir;

  document.querySelectorAll("[data-brand]").forEach((el) => { if (b.name) el.textContent = b.name; });
  document.querySelectorAll("[data-brand-tagline]").forEach((el) => { if (b.tagline) el.textContent = b.tagline; });
  document.querySelectorAll("[data-brand-mark]").forEach((el) => { el.textContent = b.mark || (b.name ? [...b.name][0] : "ر"); });
  document.querySelectorAll(".rk-brand-mark").forEach((el) => { if (!el.closest("[data-brand-mark]")) el.textContent = b.mark || (b.name ? [...b.name][0] : "ر"); });
  if (b.name) document.querySelectorAll(".rk-site-brand b, .rk-side-brand b").forEach((el) => (el.textContent = b.name));
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", getComputedStyle(html).getPropertyValue("--bg").trim() || "#fff"));
  applyTheme();
  document.dispatchEvent(new CustomEvent("rk:brand", { detail: b }));
  return b;
}

function save(patch) {
  const next = { ...brand(), ...patch };
  localStorage.setItem(KEY, JSON.stringify(next));
  applyBrand(next);
  return next;
}

/** merge a patch into the saved brand and apply it */
export function setBrand(patch) { return save(patch); }

/** the dock; returns {open, close, toggle} */
export function superAdmin({ page = "" } = {}) {
  register({
    fa: { adm: "برند و کنترل", admSub: "سوپر ادمین", admClose: "بستن", admIdentity: "هویت", admLook: "ظاهر", admColor: "رنگ", admLang: "زبان", admOut: "خروجی",
      admName: "نام برند", admTag: "شعار", admMark: "نشانه (یک حرف یا علامت)", admPalette: "پالت ایرانی", admTheme: "تم", admFont: "فونت", admRadius: "گوشه‌ها", admDensity: "تراکم",
      admLight: "روز", admDark: "شب", admAuto: "خودکار", admPalMode: "پالت", admSeed: "رنگ برند", admAccent: "رنگ دوم", admSurface: "سطح رنگی", admHigh: "کنتراست بالا", admCalm: "حرکت آرام", admMode: "حالت رنگ", admRead: "عرض خواندن", admCss: "دریافت CSS", admSeedHint: "از این رنگ، همهٔ توکن‌ها ساخته می‌شود.",
      admSharp: "تیز", admCrisp: "میانه", admSoft: "نرم", admCompact: "فشرده", admCozy: "متعادل", admAiry: "باز",
      admLight: "روز", admDark: "شب", admSharp: "تیز", admCrisp: "میانه", admSoft: "نرم", admCompact: "فشرده", admCozy: "متعادل", admAiry: "باز",
      admSave: "ذخیره", admSaved: "برند ذخیره شد", admReset: "بازنشانی", admExport: "دریافت تنظیمات", admImport: "بارگذاری", admPrint: "چاپ", admLock: "قفل کنترل",
      admHint: "همه‌چیز روی همین دستگاه ذخیره می‌شود؛ هیچ داده‌ای جایی نمی‌رود.", admBrandApplied: "برند به‌روز شد", admUnlocked: "کنترل باز شد" },
    ar: { adm: "الهوية والتحكم", admSub: "سوبر أدمن", admClose: "إغلاق", admIdentity: "الهوية", admLook: "المظهر", admColor: "اللون", admLang: "اللغة", admOut: "التصدير",
      admName: "اسم العلامة", admTag: "الشعار", admMark: "الرمز (حرف أو إشارة)", admPalette: "لوحة إيرانية", admTheme: "السمة", admFont: "الخط", admRadius: "الحواف", admDensity: "الكثافة",
      admLight: "نهار", admDark: "ليل", admAuto: "تلقائي", admPalMode: "لوحة", admSeed: "لون العلامة", admAccent: "اللون الثاني", admSurface: "تشبع السطح", admHigh: "تباين عالٍ", admCalm: "حركة هادئة", admMode: "وضع اللون", admRead: "عرض القراءة", admCss: "تنزيل CSS", admSeedHint: "من هذا اللون تُبنى كل الرموز.",
      admSharp: "حاد", admCrisp: "متوسط", admSoft: "ناعم", admCompact: "مضغوط", admCozy: "متوازن", admAiry: "واسع",
      admLight: "نهار", admDark: "ليل", admSharp: "حاد", admCrisp: "متوسط", admSoft: "ناعم", admCompact: "مضغوط", admCozy: "متوازن", admAiry: "واسع",
      admSave: "حفظ", admSaved: "حُفظت الهوية", admReset: "إعادة", admExport: "تنزيل الإعدادات", admImport: "تحميل", admPrint: "طباعة", admLock: "قفل التحكم",
      admHint: "كل شيء يُحفظ على هذا الجهاز فقط.", admBrandApplied: "تم تحديث الهوية", admUnlocked: "تم فتح التحكم" },
    en: { adm: "Brand & control", admSub: "Super admin", admClose: "Close", admIdentity: "Identity", admLook: "Look", admColor: "Colour", admLang: "Language", admOut: "Export",
      admName: "Brand name", admTag: "Tagline", admMark: "Mark (one letter or sign)", admPalette: "Iranian palette", admTheme: "Theme", admFont: "Font", admRadius: "Corners", admDensity: "Density",
      admLight: "Day", admDark: "Night", admAuto: "Auto", admPalMode: "Palette", admSeed: "Brand colour", admAccent: "Second colour", admSurface: "Surface tint", admHigh: "High contrast", admCalm: "Calm motion", admMode: "Colour mode", admRead: "Reading width", admCss: "Download CSS", admSeedHint: "Every token is derived from this colour.",
      admSharp: "Sharp", admCrisp: "Crisp", admSoft: "Soft", admCompact: "Compact", admCozy: "Cozy", admAiry: "Airy",
      admLight: "Day", admDark: "Night", admSharp: "Sharp", admCrisp: "Crisp", admSoft: "Soft", admCompact: "Compact", admCozy: "Cozy", admAiry: "Airy",
      admSave: "Save", admSaved: "Brand saved", admReset: "Reset", admExport: "Download settings", admImport: "Load", admPrint: "Print", admLock: "Lock control",
      admHint: "Everything is stored on this device only.", admBrandApplied: "Brand updated", admUnlocked: "Control unlocked" },
  });

  const fab = document.createElement("button");
  fab.type = "button"; fab.className = "rk-admin-fab";
  fab.innerHTML = `${icon("palette")}<span>${t("adm")}</span><i class="dot"></i>`;

  const dock = document.createElement("aside");
  dock.className = "rk-admin-dock";
  dock.setAttribute("role", "dialog");
  dock.setAttribute("aria-label", t("adm"));
  dock.innerHTML = `
    <div class="rk-admin-head">
      <span class="rk-brand-mark">${brand().mark || "ر"}</span>
      <span><b>${t("adm")}</b><small>${t("admSub")}${page ? " · " + page : ""}</small></span>
      <span class="sp"></span>
      <button type="button" class="rk-icon-btn" data-x aria-label="${t("admClose")}">${icon("x")}</button>
    </div>
    <div class="rk-admin-tabs" role="tablist">
      <button type="button" role="tab" data-tab="id" aria-selected="true">${t("admIdentity")}</button>
      <button type="button" role="tab" data-tab="color" aria-selected="false">${t("admColor")}</button>
      <button type="button" role="tab" data-tab="look" aria-selected="false">${t("admLook")}</button>
      <button type="button" role="tab" data-tab="lang" aria-selected="false">${t("admLang")}</button>
      <button type="button" role="tab" data-tab="out" aria-selected="false">${t("admOut")}</button>
    </div>
    <div class="rk-admin-body"></div>
    <div class="rk-admin-foot">
      <button type="button" class="rk-btn primary" data-save>${t("admSave")}</button>
      <button type="button" class="rk-btn" data-reset>${t("admReset")}</button>
      <button type="button" class="rk-btn" data-lock>${t("admLock")}</button>
      <span class="rk-admin-hint">${t("admHint")}</span>
    </div>`;

  const lockBtn = document.createElement("button");
  lockBtn.type = "button"; lockBtn.className = "rk-admin-lock";
  lockBtn.title = t("admUnlocked"); lockBtn.setAttribute("aria-label", t("admUnlocked"));
  lockBtn.innerHTML = icon("lock");
  document.body.append(fab, dock, lockBtn);

  let draft = brand(), tab = "id";
  const body = dock.querySelector(".rk-admin-body");

  const fields = {
    id: () => `
      <div class="rk-admin-sec"><h3>${t("admIdentity")}</h3>
        <label class="rk-admin-field"><span>${t("admName")}</span><input type="text" data-k="name" value="${esc(draft.name)}" placeholder="رسا استودیو"></label>
        <label class="rk-admin-field"><span>${t("admTag")}</span><input type="text" data-k="tagline" value="${esc(draft.tagline)}" placeholder="طراحی زندهٔ ایرانی"></label>
        <label class="rk-admin-field"><span>${t("admMark")}</span><input type="text" data-k="mark" maxlength="2" value="${esc(draft.mark)}" placeholder="ر"></label>
      </div>
      <div class="rk-admin-sec"><h3>${t("admPalette")}</h3>${paletteGrid()}</div>`,
    color: () => {
      const tc = themeCfg();
      return `
      <div class="rk-admin-sec"><h3>${t("admSeed")}</h3>
        <div class="rk-admin-row">
          <label class="rk-admin-field"><span>${t("admSeed")}</span><input type="color" data-seed value="${tc.seed}" style="padding:4px;cursor:pointer"></label>
          <label class="rk-admin-field"><span>HEX</span><input type="text" data-seedhex value="${esc(tc.seed)}" dir="ltr" maxlength="7" spellcheck="false"></label>
        </div>
        <div class="rk-admin-swatches">${THEME_PRESETS.map(([n, h]) => `<button type="button" data-seedset="${h}" title="${n}" aria-label="${n}" style="background:${h}"></button>`).join("")}</div>
        <p class="rk-admin-hint">${t("admSeedHint")}</p>
      </div>
      <div class="rk-admin-sec"><h3>${t("admAccent")}</h3>
        <div class="rk-admin-row">
          <label class="rk-admin-field"><span>${t("admAccent")}</span><input type="color" data-accent value="${tc.accent}" style="padding:4px;cursor:pointer"></label>
          <label class="rk-admin-field"><span>HEX</span><input type="text" data-accenthex value="${esc(tc.accent)}" dir="ltr" maxlength="7" spellcheck="false"></label>
        </div>
        <div class="rk-admin-swatches">${ACCENT_PRESETS.map((h) => `<button type="button" data-accentset="${h}" aria-label="${h}" style="background:${h}"></button>`).join("")}</div>
      </div>
      <div class="rk-admin-sec"><h3>${t("admSurface")}</h3>
        <label class="rk-admin-field"><span>${t("admSurface")}: <b data-surfaceval>${num(tc.surface)}${"٪"}</b></span>
          <input type="range" data-surface min="0" max="100" value="${tc.surface}" style="width:100%;accent-color:var(--pri)"></label>
        <label class="rk-admin-sw"><span>${t("admHigh")}</span><input type="checkbox" data-contrast ${tc.contrast === "high" ? "checked" : ""}></label>
        <label class="rk-admin-sw"><span>${t("admCalm")}</span><input type="checkbox" data-calm ${tc.motion === "calm" ? "checked" : ""}></label>
      </div>
      <div class="rk-admin-sec"><h3>${t("admMode")}</h3>
        <div class="rk-admin-row">
          ${[["light", t("admLight")], ["dark", t("admDark")], ["auto", t("admAuto")], ["palette", t("admPalMode")]].map(([m, n]) =>
            `<button type="button" class="rk-btn${(m === "palette" ? !tc.custom : tc.custom && tc.mode === m) ? " primary" : ""}" data-mode="${m}">${n}</button>`).join("")}
        </div>
      </div>
      <div class="rk-admin-sec"><h3>${t("admRead")}</h3>
        <label class="rk-admin-field"><span>${t("admRead")}: <b data-readval>${num(tc.read)}ch</b></span>
          <input type="range" data-read min="54" max="90" value="${tc.read}" style="width:100%;accent-color:var(--pri)"></label>
      </div>
      <div class="rk-admin-sec"><h3>CSS</h3><button type="button" class="rk-btn" data-css>${t("admCss")}</button></div>`;
    },
    look: () => `
      <div class="rk-admin-sec"><h3>${t("admTheme")}</h3>
        <div class="rk-admin-row">
          <button type="button" class="rk-btn${draft.theme !== "dark" ? " primary" : ""}" data-theme="light">${t("admLight")}</button>
          <button type="button" class="rk-btn${draft.theme === "dark" ? " primary" : ""}" data-theme="dark">${t("admDark")}</button>
        </div>
      </div>
      <div class="rk-admin-sec"><h3>${t("admFont")}</h3>
        <label class="rk-admin-field"><span>${t("admFont")}</span><select data-k="font">${FONTS.map((f) => `<option value="${f}"${draft.font === f ? " selected" : ""}>${f === "auto" ? "خودکار (وزیرمتن)" : f}</option>`).join("")}</select></label>
      </div>
      <div class="rk-admin-sec"><h3>${t("admRadius")}</h3>
        <div class="rk-admin-row">
          ${["sharp", "crisp", "soft"].map((r) => `<button type="button" class="rk-btn${draft.radius === r ? " primary" : ""}" data-radius="${r}">${t(r === "sharp" ? "admSharp" : r === "soft" ? "admSoft" : "admCrisp")}</button>`).join("")}
        </div>
      </div>
      <div class="rk-admin-sec"><h3>${t("admDensity")}</h3>
        <div class="rk-admin-row">
          ${["compact", "cozy", "airy"].map((d) => `<button type="button" class="rk-btn${draft.density === d ? " primary" : ""}" data-density="${d}">${t(d === "compact" ? "admCompact" : d === "airy" ? "admAiry" : "admCozy")}</button>`).join("")}
        </div>
      </div>`,
    lang: () => `
      <div class="rk-admin-sec"><h3>${t("admLang")}</h3>
        <div class="rk-admin-row">
          ${[["fa", "فارسی"], ["ar", "العربية"], ["en", "English"]].map(([k, n]) => `<button type="button" class="rk-btn${lang() === k ? " primary" : ""}" data-lang="${k}">${n}</button>`).join("")}
        </div>
        <div class="rk-admin-row" style="margin-top:8px">
          <button type="button" class="rk-btn${html.dir === "rtl" ? " primary" : ""}" data-dir="rtl">راست‌به‌چپ</button>
          <button type="button" class="rk-btn${html.dir === "ltr" ? " primary" : ""}" data-dir="ltr">چپ‌به‌راست</button>
        </div>
      </div>`,
    out: () => `
      <div class="rk-admin-sec"><h3>${t("admOut")}</h3>
        <div class="rk-admin-row">
          <button type="button" class="rk-btn" data-export>${t("admExport")}</button>
          <label class="rk-btn" style="position:relative;overflow:hidden">${t("admImport")}<input type="file" accept="application/json" data-import style="position:absolute;inset:0;opacity:0;cursor:pointer"></label>
        </div>
        <button type="button" class="rk-btn" data-print style="margin-top:8px">${t("admPrint")}</button>
        <p class="rk-admin-hint">JSON شامل نام، شعار، پالت، فونت، گوشه و تراکم است؛ روی دستگاه دیگر بارگذاری کن و همان برند را ببین.</p>
      </div>`,
  };

  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  function paletteGrid() {
    return `<div class="rk-admin-pals">${BRAND_PALETTES.map(([k, n, a, b, c]) =>
      `<button type="button" data-pal="${k}" title="${n}" aria-label="${n}" aria-pressed="${(draft.palette || html.dataset.palette) === k}"><span style="--a:${a};--b:${b}"></span><i style="background:${c}"></i></button>`).join("")}</div>`;
  }

  function render() {
    body.innerHTML = fields[tab]();
    dock.querySelectorAll("[data-tab]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === tab)));
  }

  function bind() {
    body.querySelectorAll("[data-k]").forEach((inp) => inp.addEventListener("input", () => {
      draft[inp.dataset.k] = inp.value;
      if (inp.dataset.k === "name" || inp.dataset.k === "mark") {
        const m = dock.querySelector(".rk-admin-head .rk-brand-mark");
        if (m) m.textContent = draft.mark || (draft.name ? [...draft.name][0] : "ر");
      }
    }));
    body.querySelectorAll("[data-pal]").forEach((b) => b.addEventListener("click", () => {
      draft.palette = b.dataset.pal;
      body.querySelectorAll("[data-pal]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      resetTheme();
      applyBrand({ ...brand(), ...draft });
    }));
    const commitSeed = (v, key = "seed") => {
      if (!/^#?[0-9a-f]{6}$/i.test(String(v).trim())) return;
      const hx = v.startsWith("#") ? v : "#" + v;
      setTheme({ custom: true, [key]: hx });
      const flat = body.querySelector(`[data-${key}]`), field = body.querySelector(`[data-${key}hex]`);
      if (flat) flat.value = hx; if (field) field.value = hx;
    };
    body.querySelectorAll("[data-seed]").forEach((i) => i.addEventListener("input", () => commitSeed(i.value, "seed")));
    body.querySelectorAll("[data-seedhex]").forEach((i) => i.addEventListener("change", () => commitSeed(i.value.trim(), "seed")));
    body.querySelectorAll("[data-seedset]").forEach((b) => b.addEventListener("click", () => commitSeed(b.dataset.seedset, "seed")));
    body.querySelectorAll("[data-accent]").forEach((i) => i.addEventListener("input", () => commitSeed(i.value, "accent")));
    body.querySelectorAll("[data-accenthex]").forEach((i) => i.addEventListener("change", () => commitSeed(i.value.trim(), "accent")));
    body.querySelectorAll("[data-accentset]").forEach((b) => b.addEventListener("click", () => commitSeed(b.dataset.accentset, "accent")));
    body.querySelector("[data-surface]")?.addEventListener("input", (e) => {
      setTheme({ custom: true, surface: +e.target.value });
      const out = body.querySelector("[data-surfaceval]"); if (out) out.textContent = num(+e.target.value) + "٪";
    });
    body.querySelector("[data-contrast]")?.addEventListener("change", (e) => setTheme({ custom: true, contrast: e.target.checked ? "high" : "normal" }));
    body.querySelector("[data-calm]")?.addEventListener("change", (e) => setTheme({ custom: true, motion: e.target.checked ? "calm" : "full" }));
    body.querySelector("[data-read]")?.addEventListener("input", (e) => {
      setTheme({ custom: true, read: +e.target.value });
      const out = body.querySelector("[data-readval]"); if (out) out.textContent = num(+e.target.value) + "ch";
    });
    body.querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => {
      const m = b.dataset.mode;
      if (m === "palette") { resetTheme(); applyBrand({ ...brand(), palette: draft.palette || "rasa" }); }
      else setTheme({ custom: true, mode: m });
      render(); bind();
    }));
    body.querySelector("[data-css]")?.addEventListener("click", () => downloadThemeCss());
    body.querySelectorAll("[data-theme]").forEach((b) => b.addEventListener("click", (e) => {
      draft.theme = b.dataset.theme;
      themeReveal(() => { save({ ...draft }); render(); }, e.clientX, e.clientY);
    }));
    body.querySelectorAll("[data-radius]").forEach((b) => b.addEventListener("click", () => { draft.radius = b.dataset.radius; save({ ...draft }); render(); }));
    body.querySelectorAll("[data-density]").forEach((b) => b.addEventListener("click", () => { draft.density = b.dataset.density; save({ ...draft }); render(); }));
    body.querySelectorAll("[data-lang]").forEach((b) => b.addEventListener("click", () => { draft.lang = b.dataset.lang; html.dir = b.dataset.lang === "en" ? "ltr" : "rtl"; save({ ...draft }); render(); }));
    body.querySelectorAll("[data-dir]").forEach((b) => b.addEventListener("click", () => { draft.dir = b.dataset.dir; save({ ...draft }); render(); }));
    body.querySelector("[data-export]")?.addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(brand(), null, 2)], { type: "application/json" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "rasa-brand.json"; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    });
    body.querySelector("[data-import]")?.addEventListener("change", async (e) => {
      const f = e.target.files?.[0]; if (!f) return;
      try { draft = { ...DEFAULTS, ...JSON.parse(await f.text()) }; save(draft); render(); } catch { /* not JSON: ignore */ }
    });
    body.querySelector("[data-print]")?.addEventListener("click", () => window.print());
  }

  dock.querySelectorAll("[data-tab]").forEach((b) => b.addEventListener("click", () => { tab = b.dataset.tab; render(); bind(); }));
  dock.querySelector("[data-x]").addEventListener("click", close);
  dock.querySelector("[data-save]").addEventListener("click", () => { save(draft); render(); bind(); });
  dock.querySelector("[data-reset]").addEventListener("click", () => {
    localStorage.removeItem(KEY); draft = { ...DEFAULTS }; applyBrand(draft); resetTheme();
    ["data-palette", "data-theme"].forEach((k) => html.removeAttribute(k));
    html.style.removeProperty("--font"); render(); bind();
  });
  dock.querySelector("[data-lock]").addEventListener("click", () => {
    localStorage.setItem(LOCK, "1"); html.dataset.admin = "locked"; close();
  });
  fab.addEventListener("click", () => open());
  lockBtn.addEventListener("click", () => { localStorage.removeItem(LOCK); html.dataset.admin = ""; open(); });

  function open() {
    dock.classList.add("open"); html.dataset.admin = "open";
    render(); bind(); document.dispatchEvent(new CustomEvent("rk:admin", { detail: { open: true } }));
  }
  function close() {
    dock.classList.remove("open"); html.dataset.admin = "";
    document.dispatchEvent(new CustomEvent("rk:admin", { detail: { open: false } }));
  }
  const onKey = (e) => { if (e.key === "Escape" && dock.classList.contains("open")) close(); };
  addEventListener("keydown", onKey);
  document.addEventListener("rk:lang", () => { dock.setAttribute("aria-label", t("adm")); render(); bind(); });

  if (localStorage.getItem(LOCK)) html.dataset.admin = "locked";
  applyBrand();
  return { open, close, toggle: () => (dock.classList.contains("open") ? close() : open()), el: dock };
}
