// Rasa Kit · calc.js — a keypad calculator, an instalment planner and a bill splitter. MIT.
// Load calc.css after kit.css.
//
//   calculator(el, { onResult })   + − × ÷ % ± . =, history, full keyboard
//   loanPlan(el, { amount, rate, months, onCalc })   monthly payment + a schedule table
//   billSplit(el, { total, people, tip })
//
// Money is integer toman. The planner uses the standard annuity formula; the rate is
// monthly and comes from the caller, never guessed. Nothing here claims a bank offer.
import { register, t, num } from "./i18n.js";
import { group, value } from "./format.js";

register({
  fa: { caAmount: "مبلغ", caRate: "نرخ ماهانه", caMonths: "تعداد ماه", caMonthly: "قسط ماهانه",
    caTotal: "جمع پرداخت", caInterest: "سود", caSchedule: "جدول", caMonth: "ماه", caPay: "قسط",
    caPrincipal: "اصل", caCalc: "محاسبه", caEach: "سهم هر نفر", caPeople: "نفر", caTip: "انعام",
    caClear: "پاک", caHist: "تاریخچه", caErr: "خطا در عبارت" },
  ar: { caAmount: "المبلغ", caRate: "الفائدة الشهرية", caMonths: "الأشهر", caMonthly: "القسط الشهري",
    caTotal: "إجمالي الدفع", caInterest: "الفائدة", caSchedule: "الجدول", caMonth: "شهر", caPay: "قسط",
    caPrincipal: "الأصل", caCalc: "احسب", caEach: "لكل شخص", caPeople: "أشخاص", caTip: "بقشيش",
    caClear: "مسح", caHist: "السجل", caErr: "عبارة غير صحيحة" },
  en: { caAmount: "Amount", caRate: "Monthly rate", caMonths: "Months", caMonthly: "Monthly payment",
    caTotal: "Total paid", caInterest: "Interest", caSchedule: "Schedule", caMonth: "Month", caPay: "Payment",
    caPrincipal: "Principal", caCalc: "Calculate", caEach: "Each person pays", caPeople: "People", caTip: "Tip",
    caClear: "Clear", caHist: "History", caErr: "Bad expression" },
});

/* ════════════════════════════════════════════════════════════════════════════
   calculator — a tiny safe evaluator (no eval)
   ════════════════════════════════════════════════════════════════════════════ */
/** tokens → value; supports + − × ÷ % ( ) and unary minus, left to right with precedence */
function evaluate(src) {
  const s = String(src).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
    .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/,/g, "")
    .replace(/\s+/g, "");
  if (!s || !/^[\d+\-*/().%]+$/.test(s)) return NaN;
  let i = 0;
  const peek = () => s[i];
  const parseExpr = () => {
    let v = parseTerm();
    while (peek() === "+" || peek() === "-") {
      const op = s[i++];
      const r = parseTerm();
      v = op === "+" ? v + r : v - r;
    }
    return v;
  };
  const parseTerm = () => {
    let v = parseUnary();
    while (peek() === "*" || peek() === "/") {
      const op = s[i++];
      const r = parseUnary();
      v = op === "*" ? v * r : v / r;
    }
    return v;
  };
  const parseUnary = () => {
    if (peek() === "-") { i++; return -parseUnary(); }
    if (peek() === "+") { i++; return parseUnary(); }
    return parsePostfix();
  };
  const parsePostfix = () => {
    let v = parseAtom();
    while (peek() === "%") { i++; v = v / 100; }
    return v;
  };
  const parseAtom = () => {
    if (peek() === "(") {
      i++;
      const v = parseExpr();
      if (peek() === ")") i++;
      return v;
    }
    const start = i;
    while (i < s.length && /[\d.]/.test(s[i])) i++;
    if (start === i) return NaN;
    return Number(s.slice(start, i));
  };
  const v = parseExpr();
  return i === s.length ? v : NaN;
}

export const calc = (expr) => evaluate(expr);

/** a keypad calculator; returns { set, get, clear } */
export function calculator(host, o = {}) {
  if (!host) return null;
  host.classList.add("rk-calc");
  const hist = [];
  let expr = "";

  host.innerHTML = `
    <div class="rk-calc-screen" aria-live="polite">
      <span class="expr" data-expr></span>
      <span class="out" data-out>۰</span>
    </div>
    <div class="rk-calc-hist" data-hist aria-label="${t("caHist")}"></div>
    <div class="rk-calc-keys" role="group" aria-label="calculator">
      <button type="button" class="fn" data-k="C">${t("caClear")}</button>
      <button type="button" class="fn" data-k="(">(</button>
      <button type="button" class="fn" data-k=")">)</button>
      <button type="button" class="op" data-k="/">÷</button>
      <button type="button" data-k="7">۷</button>
      <button type="button" data-k="8">۸</button>
      <button type="button" data-k="9">۹</button>
      <button type="button" class="op" data-k="*">×</button>
      <button type="button" data-k="4">۴</button>
      <button type="button" data-k="5">۵</button>
      <button type="button" data-k="6">۶</button>
      <button type="button" class="op" data-k="-">−</button>
      <button type="button" data-k="1">۱</button>
      <button type="button" data-k="2">۲</button>
      <button type="button" data-k="3">۳</button>
      <button type="button" class="op" data-k="+">+</button>
      <button type="button" data-k="0">۰</button>
      <button type="button" data-k=".">٫</button>
      <button type="button" class="fn" data-k="%">٪</button>
      <button type="button" class="eq" data-k="=">=</button>
    </div>`;

  const exprEl = host.querySelector("[data-expr]");
  const outEl = host.querySelector("[data-out]");
  const histEl = host.querySelector("[data-hist]");

  const paint = () => {
    exprEl.textContent = expr;
    if (!expr) { outEl.textContent = num(0); return; }
    const v = evaluate(expr);
    outEl.textContent = Number.isFinite(v) ? group(round(v), Math.abs(v % 1) > 1e-9 ? 2 : 0) : "…";
  };
  const round = (v) => Math.round(v * 100) / 100;

  const equal = () => {
    const v = evaluate(expr);
    if (!Number.isFinite(v)) { outEl.textContent = t("caErr"); return; }
    hist.unshift({ expr, v });
    hist.length = Math.min(hist.length, 6);
    histEl.innerHTML = hist.map((h, i) => `<button type="button" data-h="${i}">
      <span dir="ltr">${h.expr}</span><b dir="ltr">${group(round(h.v), Math.abs(h.v % 1) > 1e-9 ? 2 : 0)}</b></button>`).join("");
    expr = String(round(v));
    paint();
    o.onResult?.(round(v));
    host.dispatchEvent(new CustomEvent("calc:result", { detail: { value: round(v), expr: hist[0].expr } }));
  };

  host.addEventListener("click", (e) => {
    const b = e.target.closest("[data-k]");
    if (b) {
      const k = b.dataset.k;
      if (k === "C") { expr = ""; paint(); return; }
      if (k === "=") { equal(); return; }
      expr += k;
      paint();
      return;
    }
    const h = e.target.closest("[data-h]");
    if (h) { expr = String(hist[Number(h.dataset.h)].v); paint(); }
  });

  const onKey = (e) => {
    const k = e.key;
    if (/^[\d.]$/.test(k)) { expr += k; paint(); e.preventDefault(); return; }
    if (["+", "-", "*", "/", "(", ")", "%"].includes(k)) { expr += k; paint(); e.preventDefault(); return; }
    if (k === "Enter" || k === "=") { equal(); e.preventDefault(); return; }
    if (k === "Backspace") { expr = expr.slice(0, -1); paint(); e.preventDefault(); return; }
    if (k === "Escape") { expr = ""; paint(); }
  };
  host.tabIndex = 0;
  host.addEventListener("keydown", onKey);

  return {
    el: host,
    set(v) { expr = String(v ?? ""); paint(); },
    get value() { return evaluate(expr); },
    clear() { expr = ""; paint(); },
    get history() { return [...hist]; },
  };
}

/* ════════════════════════════════════════════════════════════════════════════
   instalment planner
   ════════════════════════════════════════════════════════════════════════════ */
export function loanPlan(host, o = {}) {
  if (!host) return null;
  host.classList.add("rk-loan");
  const amount = Math.max(0, Math.round(o.amount ?? 120000000));
  const rate = Math.max(0, o.rate ?? 0.02);
  const months = Math.max(1, Math.round(o.months ?? 12));

  host.innerHTML = `
    <div class="fields">
      <label>${t("caAmount")}<input type="text" inputmode="numeric" data-f="amount" value="${group(amount)}"></label>
      <label>${t("caRate")}<input type="text" inputmode="decimal" data-f="rate" value="${num(rate * 100, 2)}"></label>
      <label>${t("caMonths")}<input type="text" inputmode="numeric" data-f="months" value="${num(months)}"></label>
    </div>
    <div class="out">
      <div class="big"><small>${t("caMonthly")}</small><b data-o="pay"></b></div>
      <div class="kv"><small>${t("caTotal")}</small><b data-o="total"></b></div>
      <div class="kv"><small>${t("caInterest")}</small><b data-o="interest"></b></div>
    </div>
    <div class="rows" data-rows></div>
    <button type="button" class="rk-btn" data-more style="height:38px;font-size:13px">${t("caSchedule")}</button>`;

  const read = () => ({
    amount: value(host.querySelector('[data-f="amount"]').value),
    rate: Number(String(host.querySelector('[data-f="rate"]').value).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))) / 100,
    months: Math.max(1, Math.round(value(host.querySelector('[data-f="months"]').value))),
  });

  const monthly = (P, r, n) => (r === 0 ? P / n : (P * r) / (1 - Math.pow(1 + r, -n)));

  let expanded = false;
  const calcNow = () => {
    const { amount: P, rate: r, months: n } = read();
    const pay = monthly(P, r, n);
    const total = pay * n;
    host.querySelector('[data-o="pay"]').textContent = group(Math.round(pay));
    host.querySelector('[data-o="total"]').textContent = group(Math.round(total));
    host.querySelector('[data-o="interest"]').textContent = group(Math.round(total - P));

    const rows = [];
    let bal = P;
    for (let i = 1; i <= n; i++) {
      const interest = bal * r;
      const principal = Math.min(bal, pay - interest);
      bal = Math.max(0, bal - principal);
      rows.push(`<div class="r"><b>${num(i)}</b><span>${group(Math.round(principal))}</span><span>${group(Math.round(interest))}</span><span>${group(Math.round(bal))}</span></div>`);
      if (!expanded && i >= 6) break;
    }
    host.querySelector("[data-rows]").innerHTML =
      `<div class="r h"><b>${t("caMonth")}</b><span>${t("caPrincipal")}</span><span>${t("caInterest")}</span><span>${t("caTotal")}</span></div>` + rows.join("");
    host.querySelector("[data-more]").textContent = expanded ? t("caSchedule") : `${t("caSchedule")} · ${num(n)}`;
    o.onCalc?.({ pay, total, interest: total - P, months: n, amount: P });
    host.dispatchEvent(new CustomEvent("loan:calc", { detail: { pay, total } }));
  };

  host.addEventListener("input", calcNow);
  host.querySelector("[data-more]").addEventListener("click", () => { expanded = !expanded; calcNow(); });
  calcNow();

  return { el: host, recalc: calcNow, monthly: (P, r, n) => monthly(P, r, n) };
}

/* ════════════════════════════════════════════════════════════════════════════
   bill splitter
   ════════════════════════════════════════════════════════════════════════════ */
export function billSplit(host, o = {}) {
  if (!host) return null;
  host.classList.add("rk-split");
  let people = Math.max(1, o.people ?? 4);
  let total = Math.max(0, o.total ?? 1200000);
  let tip = o.tip ?? 0;

  host.innerHTML = `
    <label style="display:grid;gap:4px;font-size:12px;font-weight:700;color:var(--mute)">${t("caAmount")}
      <input data-s="total" type="text" inputmode="numeric" value="${group(total)}"
        style="height:42px;border-radius:11px;border:1px solid var(--line);background:var(--bg-2);padding-inline:11px;font:inherit;font-size:14px;font-weight:800;color:var(--ink);outline:none"></label>
    <div style="display:flex;gap:8px">
      <div class="stepper" style="flex:1"><button type="button" data-p="-">−</button><b data-n>${num(people)} ${t("caPeople")}</b><button type="button" data-p="+">+</button></div>
      <div class="stepper" style="flex:1"><button type="button" data-t="-">−</button><b data-tip>${num(tip)}٪</b><button type="button" data-t="+">+</button></div>
    </div>
    <div class="each"><small>${t("caEach")}</small><b data-each></b></div>`;

  const paint = () => {
    const withTip = total * (1 + tip / 100);
    host.querySelector("[data-n]").textContent = `${num(people)} ${t("caPeople")}`;
    host.querySelector("[data-tip]").textContent = `${num(tip)}٪`;
    const each = Math.ceil(withTip / people);
    host.querySelector("[data-each]").textContent = group(each);
    o.onSplit?.({ each, people, tip, total: withTip });
  };

  host.addEventListener("click", (e) => {
    const p = e.target.closest("[data-p]")?.dataset.p;
    if (p) { people = Math.max(1, Math.min(50, people + (p === "+" ? 1 : -1))); paint(); }
    const s = e.target.closest("[data-t]")?.dataset.t;
    if (s) { tip = Math.max(0, Math.min(50, tip + (s === "+" ? 5 : -5))); paint(); }
  });
  host.addEventListener("input", (e) => {
    if (e.target.dataset.s === "total") { total = value(e.target.value); paint(); }
  });
  paint();
  return { el: host, get each() { return Math.ceil(total * (1 + tip / 100) / people); } };
}
