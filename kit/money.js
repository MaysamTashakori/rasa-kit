// Rasa Kit · money.js — Persian money, three-digit grouping and a live converter. MIT.
//
//   faNum(1234567)              → "۱٬۲۳۴٬۵۶۷"
//   money(2400000)              → "۲٬۴۰۰٬۰۰۰ تومان"
//   convert(100, "usd", "toman") → 9_840_000
//   unitConvert(2.5, "km", "mi") → 1.55
//   moneyWidget(el, { base: "toman" })   the converter card
//
// Rates are toman per one unit, editable and stored on this device only (rkRates).
const KEY = "rkRates";
export const CURRENCIES = {
  toman: { fa: "تومان", sym: "تومان", per: 1, dec: 0 },
  rial: { fa: "ریال", sym: "ریال", per: 0.1, dec: 0 },
  usd: { fa: "دلار", sym: "$", per: 98_400, dec: 2 },
  eur: { fa: "یورو", sym: "€", per: 107_500, dec: 2 },
  aed: { fa: "درهم", sym: "د.إ", per: 26_800, dec: 2 },
  try: { fa: "لیر", sym: "₺", per: 2_700, dec: 2 },
  gold: { fa: "گرم طلا", sym: "گرم", per: 6_420_000, dec: 3 },
  coin: { fa: "سکه", sym: "سکه", per: 74_800_000, dec: 3 },
};
const DEFAULTS = Object.fromEntries(Object.entries(CURRENCIES).map(([k, v]) => [k, v.per]));

/** the saved rate table, merged over the defaults */
export function rates() {
  try { return { ...DEFAULTS, ...(JSON.parse(localStorage.getItem(KEY) || "{}")) }; }
  catch { return { ...DEFAULTS }; }
}
/** set one rate (toman per unit) and keep it on this device */
export function setRate(code, per) {
  const next = { ...rates(), [code]: Number(per) || 0 };
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  document.dispatchEvent(new CustomEvent("rk:rates", { detail: next }));
  return next;
}

/** latin digits → Persian digits, thousands grouped with ٬ */
export function faNum(n, dec = 0) {
  const v = Number(n);
  if (!Number.isFinite(v)) return "—";
  const d = v !== 0 && Math.abs(v) < 1 ? Math.max(dec, 4) : dec;
  const fixed = v.toFixed(d);
  const [int, frac] = fixed.split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, "٬");
  const out = (v < 0 ? "−" : "") + grouped + (frac ? "٫" + frac : "");
  return out.replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);
}
/** ۱۲٬۴۰۰ — a plain grouped number without a unit */
export const group = (n, dec = 0) => faNum(n, dec);

/** money text in one currency */
export function money(n, code = "toman") {
  const c = CURRENCIES[code] || CURRENCIES.toman;
  return `${faNum(n, c.dec)} ${c.sym}`;
}

/** convert between any two currencies of the table */
export function convert(amount, from = "toman", to = "toman") {
  const r = rates();
  const a = (Number(amount) || 0) * (r[from] ?? 1);
  return a / (r[to] ?? 1);
}

/* ------------------------------------------------------------------ units */
const UNITS = {
  length: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.344, ft: 0.3048, in: 0.0254 },
  weight: { g: 1, kg: 1000, t: 1_000_000, lb: 453.592, oz: 28.3495 },
  area: { m2: 1, km2: 1_000_000, ha: 10_000, ft2: 0.092903, "m²": 1 },
  volume: { l: 1, ml: 0.001, m3: 1000, gal: 3.78541 },
};
/** convert a value between two units of the same kind (length / weight / area / volume / temp) */
export function unitConvert(value, from, to) {
  const v = Number(value) || 0;
  if ((from === "c" || from === "f") && (to === "c" || to === "f")) {
    const c = from === "f" ? (v - 32) / 1.8 : v;
    return to === "f" ? c * 1.8 + 32 : c;
  }
  for (const kind of Object.values(UNITS)) {
    if (from in kind && to in kind) return (v * kind[from]) / kind[to];
  }
  return v;
}

/* ------------------------------------------------------------------ widget */
const WIDGET_CSS = `
.rk-mw{display:grid;gap:10px}
.rk-mw .row{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,.9fr) auto minmax(0,.9fr);gap:7px;align-items:end}
@media (max-width:620px){.rk-mw .row{grid-template-columns:1fr 1fr;}.rk-mw .swap{grid-row:2;grid-column:2;justify-self:end}}
.rk-mw label{display:grid;gap:4px;font-size:11px;font-weight:900;color:var(--mute)}
.rk-mw input,.rk-mw select{height:38px;padding-inline:10px;border-radius:10px;border:1px solid var(--line);
  background:var(--bg-2);color:var(--ink);font:inherit;font-size:13px;outline:none;min-width:0}
.rk-mw input{font-variant-numeric:tabular-nums}
.rk-mw input:focus,.rk-mw select:focus{border-color:color-mix(in oklch,var(--pri) 50%,var(--line))}
.rk-mw .swap{display:grid;place-items:center;width:36px;height:38px;border-radius:10px;border:1px solid var(--line);
  background:var(--card);color:var(--pri);cursor:pointer}
.rk-mw .swap svg{width:16px;height:16px}
.rk-mw .out{display:flex;align-items:baseline;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:12px;
  background:color-mix(in oklch,var(--pri) 8%,var(--card));border:1px solid color-mix(in oklch,var(--pri) 24%,var(--line))}
.rk-mw .out b{font-size:clamp(19px,2.4vw,26px);font-weight:900;font-variant-numeric:tabular-nums;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rk-mw .out small{font-size:11px;color:var(--mute);font-weight:800;white-space:nowrap}
.rk-mw .rates{display:flex;flex-wrap:wrap;gap:5px}
.rk-mw .rates button{height:26px;padding-inline:8px;border-radius:99px;border:1px solid var(--line);background:none;color:var(--mute);
  font:inherit;font-size:10.5px;font-weight:900;cursor:pointer}
.rk-mw .rates button:hover{color:var(--ink);border-color:color-mix(in oklch,var(--pri) 40%,var(--line))}
.rk-mw .hint{font-size:10.5px;color:var(--mute);line-height:1.7}
`;

/** the converter card: amount + from/to + live result + a rate strip */
export function moneyWidget(el, o = {}) {
  if (!el || el._mw) return el;
  el._mw = true;
  if (!document.getElementById("rk-mw-css")) {
    const s = document.createElement("style");
    s.id = "rk-mw-css"; s.textContent = WIDGET_CSS; document.head.append(s);
  }
  const codes = o.codes || ["toman", "usd", "eur", "aed", "try", "gold"];
  const opts = (sel) => codes.map((c) => `<option value="${c}"${c === sel ? " selected" : ""}>${CURRENCIES[c].fa}</option>`).join("");
  el.classList.add("rk-mw");
  el.innerHTML = `
    <div class="row">
      <label>مبلغ<input type="text" inputmode="decimal" value="${o.amount ?? 100}" aria-label="مبلغ"></label>
      <label>از<select data-from aria-label="از واحد">${opts(o.from || "usd")}</select></label>
      <button type="button" class="swap" aria-label="جابه‌جایی"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 4v16M4 7l3-3 3 3M17 20V4M14 17l3 3 3-3"/></svg></button>
      <label>به<select data-to aria-label="به واحد">${opts(o.to || "toman")}</select></label>
    </div>
    <div class="out"><b>—</b><small></small></div>
    <div class="rates"></div>
    <div class="hint">نرخ‌ها به تومان و فقط روی همین دستگاه ذخیره می‌شوند. با کلیک روی هر نرخ، مقدارش را عوض کن.</div>`;

  const inp = el.querySelector("input");
  const fromSel = el.querySelector("[data-from]");
  const toSel = el.querySelector("[data-to]");
  const outB = el.querySelector(".out b"), outS = el.querySelector(".out small");

  const parse = (s) => Number(String(s).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٬،,\s]/g, "")) || 0;
  const draw = () => {
    const v = parse(inp.value);
    const from = fromSel.value, to = toSel.value;
    const res = convert(v, from, to);
    outB.textContent = money(res, to);
    outS.textContent = `${money(v, from)} = ${money(res, to)}`;
    const r = rates();
    el.querySelector(".rates").innerHTML = codes.filter((c) => c !== to).map((c) =>
      `<button type="button" data-c="${c}">${CURRENCIES[c].fa} ${faNum(r[c], 0)}</button>`).join("");
  };
  inp.addEventListener("input", draw);
  fromSel.addEventListener("change", draw);
  toSel.addEventListener("change", draw);
  el.querySelector(".swap").addEventListener("click", () => {
    const a = fromSel.value, b = toSel.value;
    fromSel.value = b; toSel.value = a;
    inp.value = String(Math.round(convert(parse(inp.value), a, b) * 100) / 100);
    draw();
  });
  el.querySelector(".rates").addEventListener("click", (e) => {
    const b = e.target.closest("[data-c]"); if (!b) return;
    const c = b.dataset.c;
    const cur = rates()[c];
    const v = prompt(`نرخ ${CURRENCIES[c].fa} به تومان:`, String(cur));
    if (v == null) return;
    setRate(c, Number(String(v).replace(/[^\d.]/g, "")) || cur);
    draw();
  });
  document.addEventListener("rk:rates", draw);
  draw();
  return el;
}
