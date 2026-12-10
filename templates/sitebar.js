// Rasa Studio · sitebar.js — one header for every product page. MIT.
import { navbar } from "../kit/sections.js";
import { siteFooter } from "../kit/layout.js";
import { applyI18n } from "../kit/i18n.js";

export const LINKS = [
  { label: "قالب‌ها", href: "index.html" },
  { label: "ایجنت‌ها", href: "agent-store.html" },
  { label: "فروشگاه", href: "store.html" },
  { label: "فرماندهی", href: "command.html" },
  { label: "شبکه‌ها", href: "social.html" },
  { label: "ربات‌ها", href: "bots.html" },
  { label: "دانش", href: "rag.html" },
  { label: "صندوق", href: "inbox.html" },
  { label: "حرکت", href: "flow.html" },
  { label: "گره", href: "girih-lab.html" },
  { label: "ریاضی", href: "math.html" },
  { label: "نقشه", href: "map.html" },
  { label: "آزمایشگاه", href: "lab.html" },
  { label: "ناوبری", href: "nav.html" },
  { label: "مشتری", href: "crm.html" },
];

/** the canonical header; `actions` is trusted HTML (wallet, cart, license) */
export function sitebar(active = "", actions = "") {
  return navbar({
    name: "رسا استودیو", tagline: "یک شرکت، همهٔ محصولات", mark: "ر",
    links: LINKS, active, actions, home: "index.html",
    cta: { label: "شروع", href: "site.html" },
  });
}

/** replace [data-sitebar] with the header */
export function mountBar(active = "", actions = "") {
  const host = document.querySelector("[data-sitebar]");
  if (host) host.outerHTML = sitebar(active, actions);
}

/** header + the kit footer, for pages that used site() before */
export function mountSite(active = "") {
  document.body.insertAdjacentHTML("afterbegin", sitebar(active));
  const f = siteFooter();
  document.body.append(f);
  applyI18n(f);
}
