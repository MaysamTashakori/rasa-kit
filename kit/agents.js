// Rasa Kit · agents.js — catalog, paid tiers, license demo and the agent dialogs. MIT.
//   const cat = await loadCatalog("../agents/catalog.json");
//   owns(agent) · tierOf(agent) · priceOf(agent)
//   agentCard(agent) · openAgent(agent) · openBuy(agent)
//
// Money is USD and handled by GitHub (Sponsors / private repo); this module never charges.
// The license check is a clearly-labelled client-side demo; real delivery is server-side.
import { register, t, num } from "./i18n.js";
import { icon } from "./layout.js";
import { modal } from "./modal.js";

export const TIERS = {
  free: { label: "رایگان", rank: 0, price: 0, fa: "برای شروع" },
  pro: { label: "حرفه‌ای", rank: 1, price: 29, fa: "برای فریلنسر و تیم کوچک" },
  studio: { label: "استودیو", rank: 2, price: 99, fa: "برای شرکت و گزارش سازمانی" },
  bundle: { label: "بستهٔ کامل", rank: 3, price: 199, fa: "همهٔ ایجنت‌ها با یک لایسنس" },
};
export const SPONSOR_URL = "https://github.com/sponsors/MaysamTashakori";
export const REPO_URL = "https://github.com/MaysamTashakori/rasa-kit";

register({
  fa: { agFree: "رایگان", agPro: "حرفه‌ای", agStudio: "استودیو", agBundle: "بستهٔ کامل", agBuy: "خرید", agOpen: "دیدن", agOwned: "خریداری‌شده", agUse: "استفاده", agSaved: "ذخیره",
    agPer: "یک‌بار", agRuns: "اجرا", agRating: "امتیاز", agSkills: "مهارت‌ها", agTools: "ابزارها", agOutputs: "خروجی", agSystem: "دستور ایجنت",
    agLocked: "برای دیدن دستور کامل، لایسنس لازم است.", agUnlock: "باز کردن با لایسنس", agLicense: "لایسنس", agLicensePh: "RASA-STUDIO-DEMO",
    agLicenseOk: "لایسنس فعال شد (نمایشی)", agLicenseBad: "کلید معتبر نیست", agDemo: "نمایشی", agHow: "چطور تحویل می‌شود",
    agStep1: "پلن را از GitHub Sponsors بگیر", agStep2: "دسترسی مخزن خصوصی را فعال کن", agStep3: "کلید لایسنس را وارد کن", agStep4: "ایجنت را در فضای کار باز کن",
    agNote: "پرداخت و دسترسی از GitHub انجام می‌شود؛ این صفحه فقط ویترین و نمایش قفل است.", agGitHub: "رفتن به GitHub", agClose: "بستن", agPrice: "قیمت" },
  ar: { agFree: "مجاني", agPro: "احترافي", agStudio: "الاستوديو", agBundle: "الحزمة الكاملة", agBuy: "شراء", agOpen: "عرض", agOwned: "مُشترى", agUse: "استخدام", agSaved: "حفظ",
    agPer: "مرة", agRuns: "تشغيل", agRating: "التقييم", agSkills: "المهارات", agTools: "الأدوات", agOutputs: "المخرجات", agSystem: "تعليمات الوكيل",
    agLocked: "لعرض التعليمات الكاملة تحتاج ترخيصًا.", agUnlock: "فتح بالترخيص", agLicense: "ترخيص", agLicensePh: "RASA-STUDIO-DEMO",
    agLicenseOk: "تم تفعيل الترخيص (تجريبي)", agLicenseBad: "المفتاح غير صالح", agDemo: "تجريبي", agHow: "كيف يُسلَّم",
    agStep1: "خذ الخطة من GitHub Sponsors", agStep2: "فعّل الوصول للمستودع الخاص", agStep3: "أدخل مفتاح الترخيص", agStep4: "افتح الوكيل في مساحة العمل",
    agNote: "الدفع والوصول عبر GitHub؛ هذه الصفحة واجهة وعرض للقفل فقط.", agGitHub: "إلى GitHub", agClose: "إغلاق", agPrice: "السعر" },
  en: { agFree: "Free", agPro: "Pro", agStudio: "Studio", agBundle: "Full bundle", agBuy: "Buy", agOpen: "Open", agOwned: "Owned", agUse: "Use", agSaved: "saves",
    agPer: "one-time", agRuns: "runs", agRating: "rating", agSkills: "Skills", agTools: "Tools", agOutputs: "Outputs", agSystem: "System prompt",
    agLocked: "A license is required to see the full prompt.", agUnlock: "Unlock with a license", agLicense: "License", agLicensePh: "RASA-STUDIO-DEMO",
    agLicenseOk: "License activated (demo)", agLicenseBad: "Invalid key", agDemo: "demo", agHow: "How delivery works",
    agStep1: "Pick a plan on GitHub Sponsors", agStep2: "Enable private repo access", agStep3: "Enter the license key", agStep4: "Open the agent in the workspace",
    agNote: "Payment and access happen on GitHub; this page is the storefront and a lock demo.", agGitHub: "Go to GitHub", agClose: "Close", agPrice: "Price" },
});

const KEY = "rkLicense";
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const fa = (s) => String(s ?? "").replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);

/** catalog fetch with a clear error */
export async function loadCatalog(url = "../agents/catalog.json") {
  const r = await fetch(url, { cache: "no-cache" });
  if (!r.ok) throw new Error(`catalog ${r.status}`);
  return r.json();
}

export const tierOf = (a) => TIERS[a?.tier] || TIERS.free;
export const priceOf = (a) => tierOf(a).price;
export const priceLabel = (a) => (priceOf(a) ? `$${priceOf(a)}` : "۰");
export const tierLabel = (a) => t(a?.tier === "free" ? "agFree" : a?.tier === "studio" ? "agStudio" : a?.tier === "bundle" ? "agBundle" : "agPro");

/** the saved license (demo) */
export function license() {
  try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch { return null; }
}
/** demo validation: RASA-PRO-DEMO / RASA-STUDIO-DEMO / RASA-BUNDLE-DEMO or a 4-char suffix */
export function validateLicense(key) {
  const raw = String(key || "").trim();
  // server-issued: RASA.<base64url payload>.<signature> — the browser only reads the tier,
  // the server remains the only place that verifies the signature.
  const m = /^RASA\.([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/.exec(raw);
  if (m) {
    try {
      const b = m[1].replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(m[1].length / 4) * 4, "=");
      const p = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b), (c) => c.charCodeAt(0))));
      if (TIERS[p.t] && (!p.exp || p.exp > Date.now())) return { key: raw, tier: p.t, at: p.iat || Date.now(), demo: false, payload: p };
    } catch { /* fall through to demo */ }
  }
  const k = raw.toUpperCase();
  if (!/^RASA-(PRO|STUDIO|BUNDLE)-[A-Z0-9]{4,8}$/.test(k)) return null;
  const tier = k.split("-")[1].toLowerCase();
  return { key: k, tier, at: Date.now(), demo: true };
}
export function setLicense(key) {
  const lic = validateLicense(key);
  if (!lic) return null;
  localStorage.setItem(KEY, JSON.stringify(lic));
  return lic;
}
export function owns(agent, lic = license()) {
  if (!agent || tierOf(agent).rank === 0) return true;
  if (!lic) return false;
  return (TIERS[lic.tier]?.rank || 0) >= tierOf(agent).rank;
}

/** a gradient avatar with the agent's initial */
export const avatar = (a, size = 46) => `<span class="ag-mark" style="--n:${esc(a.name?.[0] || "ر")};width:${size}px;height:${size}px;font-size:${Math.round(size * 0.38)}px">${esc(a.name?.[0] || "ر")}</span>`;

/** store card used by the storefront */
export function agentCard(a) {
  const tier = tierOf(a), owned = owns(a);
  return `<article class="as-card" data-id="${esc(a.id)}">
    <div class="as-art"><rasa-motif kind="${esc(a.motif || "toranj")}" draw></rasa-motif>
      <span class="as-tier ${esc(a.tier)}">${tierLabel(a)}</span>${a.badge ? `<span class="as-badge">${esc(a.badge)}</span>` : ""}</div>
    <div class="as-body">
      <div class="as-id">${avatar(a, 38)}<span><b>${esc(a.name)}</b><small>${esc(a.role)}</small></span><em>${priceOf(a) ? priceLabel(a) : t("agFree")}</em></div>
      <p>${esc(a.tagline)}</p>
      <div class="as-skills">${(a.skills || []).slice(0, 3).map((s) => `<span>${esc(s)}</span>`).join("")}</div>
      <div class="as-meta"><span>${num(a.stats?.runs || 0)} ${t("agRuns")}</span><span>★ ${num(a.stats?.rating || 0, 1)}</span>${owned ? `<span class="owned">${t("agOwned")}</span>` : ""}</div>
      <div class="as-acts"><button type="button" class="rk-btn" data-open="${esc(a.id)}">${t("agOpen")}</button>
        ${owned ? `<button type="button" class="rk-btn" data-use="${esc(a.id)}">${t("agUse") || "استفاده"}</button>` : `<button type="button" class="rk-btn primary" data-buy="${esc(a.id)}">${t("agBuy")}</button>`}</div>
    </div></article>`;
}

/** full agent dossier; the system prompt is gated */
export function openAgent(a) {
  const owned = owns(a), tier = tierOf(a);
  return modal({
    title: `${a.name} · ${a.role}`, icon: "bot", size: "md",
    body: `<div class="as-dossier">
      <div class="as-dhead">${avatar(a, 56)}<div><b>${esc(a.tagline)}</b><small>${esc(a.model)} · ${tierLabel(a)} · ${priceOf(a) ? priceLabel(a) : t("agFree")}</small></div></div>
      <div class="as-dgrid">
        <div><small>${t("agSkills")}</small><div class="as-skills">${(a.skills || []).map((s) => `<span>${esc(s)}</span>`).join("")}</div></div>
        <div><small>${t("agTools")}</small><div class="as-skills">${(a.tools || []).map((s) => `<span>${esc(s)}</span>`).join("")}</div></div>
        <div><small>${t("agOutputs")}</small><div class="as-skills">${(a.outputs || []).map((s) => `<span>${esc(s)}</span>`).join("")}</div></div>
      </div>
      <div class="as-prompt"><small>${t("agSystem")}</small>
        ${owned ? `<pre>${esc(a.system)}</pre>` : `<div class="as-lock">${icon("lock", 16)}<span>${t("agLocked")}</span></div>`}</div>
      <div class="as-stats"><span>${num(a.stats?.runs || 0)} ${t("agRuns")}</span><span>★ ${num(a.stats?.rating || 0, 1)}</span><span>${num(a.stats?.saves || 0)} ${t("agSaved") || "ذخیره"}</span></div>
    </div>`,
    actions: owned
      ? [{ label: t("agClose") }]
      : [{ label: t("agClose") }, { label: `${t("agBuy")} · ${priceLabel(a)}`, value: "buy", primary: true }],
  }).then((v) => { if (v === "buy") openBuy(a); });
}

/** purchase flow: GitHub + license entry; no payment is taken here */
export function openBuy(a) {
  const tier = tierOf(a);
  return modal({
    title: `${t("agBuy")} · ${a.name}`, icon: "card", size: "md",
    body: `<div class="as-buy">
      <div class="as-price"><b>${priceLabel(a)}</b><small>${t("agPer")} · ${tierLabel(a)}</small></div>
      <ol class="as-steps">
        <li>${t("agStep1")}</li><li>${t("agStep2")}</li><li>${t("agStep3")}</li><li>${t("agStep4")}</li>
      </ol>
      <a class="rk-btn primary" href="${SPONSOR_URL}" target="_blank" rel="noopener">${icon("gift", 17)}<span>${t("agGitHub")}</span></a>
      <label class="as-field"><span>${t("agLicense")} <em>${t("agDemo")}</em></span>
        <input id="agKey" placeholder="${t("agLicensePh")}" dir="ltr" autocomplete="off"></label>
      <p class="as-note">${t("agNote")}</p>
    </div>`,
    actions: [{ label: t("agClose") }, { label: t("agUnlock"), value: "unlock", primary: true }],
    onOpen: (b) => {
      const inp = b.querySelector("#agKey");
      inp?.addEventListener("input", () => inp.removeAttribute("aria-invalid"));
    },
  }).then((v) => {
    if (v !== "unlock") return;
    const key = document.getElementById("agKey")?.value;
    const lic = setLicense(key);
    if (lic) {
      document.dispatchEvent(new CustomEvent("rk:license", { detail: lic }));
      return modal({ title: t("agLicenseOk"), icon: "check-badge", size: "sm", body: `<p class="as-note">${t("agNote")}</p>`, actions: [{ label: t("agClose"), primary: true }] });
    }
    return modal({ title: t("agLicenseBad"), icon: "lock", size: "sm", body: `<p class="as-note">RASA-PRO-DEMO · RASA-STUDIO-DEMO · RASA-BUNDLE-DEMO</p>`, actions: [{ label: t("agClose"), primary: true }] });
  });
}

void fa; // keep the module tree-shakeable for pages that only need cards
export { esc as agentEsc };
