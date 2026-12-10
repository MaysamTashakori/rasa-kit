// Rasa Kit · sections.js — reusable page blocks: logo, nav, hero, features, stats, steps, pricing, FAQ, CTA, footer. MIT.
// Each function returns an HTML string; put it anywhere and the kit's tokens do the rest.
//
//   hero({ kicker, title, lead, primary:{label,href}, secondary:{…}, stats:[{n,label}] })
//   navbar({ links:[{label,href,active}], cta:{label,href} })
//   features({ kicker, title, items:[{icon,name,text}] }) · stats([...]) · logos([...])
//   steps(items) · pricing(plans) · testimonials(items) · faq(items) · cta({...}) · footer({...})
//
// Needs tokens.css + kit.css + sections.css; icons come from icons-rasa.js.

import { rasaIcon } from "./icons-rasa.js";

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const btn = (b, primary = false) => (b ? `<a class="rk-btn${primary ? " primary" : ""}" href="${esc(b.href || "#")}">${b.icon ? rasaIcon(b.icon, { size: 17 }) : ""}<span>${esc(b.label || "")}</span></a>` : "");

/** brand chip: mark + name + tagline */
export function logo({ name = "رسا", tagline = "", mark = "", href = "#", size = "" } = {}) {
  return `<a class="rs-logo ${size}" href="${esc(href)}"><span class="rk-brand-mark${size === "lg" ? " lg" : ""}">${esc(mark || [...name][0] || "ر")}</span>
    <span class="rs-logo-t"><b>${esc(name)}</b>${tagline ? `<small>${esc(tagline)}</small>` : ""}</span></a>`;
}

/** site navigation; collapses to a CSS-only menu on phones */
export function navbar({ name = "رسا", tagline = "", mark = "", links = [], cta = null, home = "#", actions = "" } = {}) {
  return `<header class="rs-nav"><input type="checkbox" id="rsNav" class="rs-nav-cb" hidden>
    <div class="rs-wrap rs-nav-in">
      ${logo({ name, tagline, mark, href: home })}
      <nav class="rs-nav-links" aria-label="ناوبری">${links.map((l) => `<a href="${esc(l.href || "#")}"${l.active ? ' aria-current="page"' : ""}>${esc(l.label)}</a>`).join("")}</nav>
      <span class="rs-nav-cta">${actions}${btn(cta, true)}</span>
      <label for="rsNav" class="rs-nav-burger" aria-label="منو">${rasaIcon("rows", { size: 20 })}</label>
    </div>
    <div class="rs-nav-mobile">${links.map((l) => `<a href="${esc(l.href || "#")}">${esc(l.label)}</a>`).join("")}${btn(cta, true)}</div>
  </header>`;
}

/** hero: night field, motif, copy and optional figures */
export function hero({ kicker = "", title = "", lead = "", primary = null, secondary = null, stats = [], motif = "toranj", art = true } = {}) {
  return `<section class="rs-hero">
    <rasa-motif class="rs-hero-field" kind="${esc(motif)}" draw spin></rasa-motif>
    <div class="rs-wrap rs-hero-in">
      <div class="rs-hero-copy">
        ${kicker ? `<span class="rs-kicker">${esc(kicker)}</span>` : ""}
        <h1>${title}</h1>
        ${lead ? `<p class="rs-lead">${esc(lead)}</p>` : ""}
        <div class="rs-cta">${btn(primary, true)}${btn(secondary)}</div>
        ${stats.length ? `<div class="rs-hero-stats">${stats.map((s) => `<div><b>${esc(s.n)}</b><small>${esc(s.label)}</small></div>`).join("")}</div>` : ""}
      </div>
      ${art ? `<div class="rs-hero-art"><div class="rs-arch"><rasa-motif kind="${esc(motif)}" draw></rasa-motif></div></div>` : ""}
    </div>
  </section>`;
}

/** centred section head */
export function head({ kicker = "", title = "", lead = "" } = {}) {
  return `<div class="rs-head">${kicker ? `<span class="rs-kicker">${esc(kicker)}</span>` : ""}<h2>${title}</h2>${lead ? `<p>${esc(lead)}</p>` : ""}</div>`;
}

/** features: three symmetric cards */
export function features({ kicker = "", title = "", lead = "", items = [] } = {}) {
  return `<section class="rs-sec"><div class="rs-wrap">${head({ kicker, title, lead })}
    <div class="rs-grid rs-g3">${items.map((x) => `<article class="rk-card rs-feature">
      <span class="rs-feature-ic">${rasaIcon(x.icon || "spark", { size: 22 })}</span>
      <b>${esc(x.name)}</b><p>${esc(x.text || "")}</p>
      ${x.href ? `<a class="rs-more" href="${esc(x.href)}">بیشتر ${rasaIcon("arrow", { size: 14 })}</a>` : ""}
    </article>`).join("")}</div></div></section>`;
}

/** numbers band, symmetric */
export const stats = (items = []) => `<section class="rs-sec rs-sec-tint"><div class="rs-wrap">
  <div class="rs-stats">${items.map((s) => `<div><b>${esc(s.n)}</b><small>${esc(s.label)}</small></div>`).join("")}</div></div></section>`;

/** a row of trust marks */
export const logos = (items = []) => `<div class="rs-logos">${items.map((x) => `<span>${esc(x)}</span>`).join("")}</div>`;

/** four steps with a medallion number */
export const steps = (items = []) => `<section class="rs-sec"><div class="rs-wrap">
  <div class="rs-steps">${items.map((s, i) => `<div class="rs-step"><i>${["۱", "۲", "۳", "۴", "۵", "۶"][i] || i + 1}</i><b>${esc(s.name)}</b><small>${esc(s.text || "")}</small></div>`).join("")}</div></div></section>`;

/** pricing: three plans, one highlighted */
export const pricing = (plans = []) => `<section class="rs-sec"><div class="rs-wrap">
  <div class="rs-plans">${plans.map((p) => `<article class="rs-plan${p.hot ? " hot" : ""}">
    ${p.hot ? `<span class="rs-plan-flag">پیشنهاد</span>` : ""}
    <h3>${esc(p.name)}</h3><div class="rs-price"><b>${esc(p.price)}</b><small>${esc(p.unit || "تومان")}</small></div>
    <ul>${(p.items || []).map((x) => `<li>${rasaIcon("check-badge", { size: 15 })}<span>${esc(x)}</span></li>`).join("")}</ul>
    ${btn({ label: p.cta || "شروع", href: p.href || "#" }, !!p.hot)}
  </article>`).join("")}</div></div></section>`;

/** three quotes */
export const testimonials = (items = []) => `<section class="rs-sec rs-sec-tint"><div class="rs-wrap"><div class="rs-grid rs-g3">
  ${items.map((q) => `<figure class="rk-card rs-quote"><div class="rs-stars">★★★★★</div><blockquote>${esc(q.text)}</blockquote>
    <figcaption><span class="rs-ava">${esc([...q.name][0] || "ر")}</span><span><b>${esc(q.name)}</b><small>${esc(q.role || "")}</small></span></figcaption></figure>`).join("")}
</div></div></section>`;

/** FAQ accordion */
export const faq = (items = []) => `<section class="rs-sec"><div class="rs-wrap"><div class="rs-faq">
  ${items.map((q, i) => `<details${i === 0 ? " open" : ""}><summary>${esc(q.q)}</summary><p>${esc(q.a)}</p></details>`).join("")}
</div></div></section>`;

/** closing band with a motif */
export const cta = ({ title = "", text = "", primary = null, secondary = null, motif = "shamseh" } = {}) => `<section class="rs-sec"><div class="rs-wrap">
  <div class="rs-cta-band"><rasa-motif kind="${esc(motif)}" spin></rasa-motif><h2>${title}</h2>${text ? `<p>${esc(text)}</p>` : ""}
    <div class="rs-cta">${btn(primary, true)}${btn(secondary)}</div></div></div></section>`;

/** carpet-border footer with columns */
export const footer = ({ name = "رسا", tagline = "", mark = "", cols = [], note = "" } = {}) => `<footer class="rs-foot">
  <rasa-motif kind="border" class="rs-foot-band"></rasa-motif>
  <div class="rs-wrap rs-foot-in">
    <div class="rs-foot-brand">${logo({ name, tagline, mark })}</div>
    ${cols.map((c) => `<div class="rs-foot-col"><b>${esc(c.title)}</b>${(c.links || []).map((l) => `<a href="${esc(l.href || "#")}">${esc(l.label)}</a>`).join("")}</div>`).join("")}
  </div>
  <div class="rs-wrap rs-foot-line"><span>${esc(note)}</span><span class="rs-foot-credit">${esc(name)}</span></div>
</footer>`;

/** a thin motif band between sections */
export const band = (kind = "border") => `<div class="rs-band" aria-hidden="true"><rasa-motif kind="${esc(kind)}"></rasa-motif></div>`;

/** app sidebar: grouped links with icons, badges and an active line */
export function sidebar({ name = "رسا", tagline = "", mark = "", groups = [], active = "", foot = "" } = {}) {
  return `<aside class="rs-side" aria-label="ناوبری کنار">
    ${logo({ name, tagline, mark })}
    <nav class="rs-side-nav">${groups.map((g) => `<div class="rs-side-group"><span>${esc(g.title || "")}</span>
      ${(g.items || []).map((it) => `<a href="${esc(it.href || "#")}"${(it.id || it.label) === active ? ' aria-current="page"' : ""}>
        ${rasaIcon(it.icon || "grid", { size: 17 })}<b>${esc(it.label)}</b>${it.badge ? `<i>${esc(it.badge)}</i>` : ""}</a>`).join("")}</div>`).join("")}</nav>
    ${foot ? `<div class="rs-side-foot">${foot}</div>` : ""}
  </aside>`;
}

/** page header: title, subtitle, crumbs and actions */
export const pageHead = ({ title = "", sub = "", actions = [], crumb = "" } = {}) => `<header class="rs-ph">
  <div>${crumb ? `<small class="rs-ph-crumb">${esc(crumb)}</small>` : ""}<h1>${title}</h1>${sub ? `<p>${esc(sub)}</p>` : ""}</div>
  ${actions.length ? `<div class="rs-ph-actions">${actions.map((a) => btn(a, !!a.primary)).join("")}</div>` : ""}
</header>`;
