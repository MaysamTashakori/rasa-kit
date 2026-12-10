// Rasa Studio · sitebar.js — one header for every product page. MIT.
import { navbar } from "../kit/sections.js";

export const LINKS = [
  { label: "قالب‌ها", href: "index.html" },
  { label: "ایجنت‌ها", href: "agent-store.html" },
  { label: "فروشگاه", href: "store.html" },
  { label: "فرماندهی", href: "command.html" },
  { label: "شبکه‌ها", href: "social.html" },
  { label: "ربات‌ها", href: "bots.html" },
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
