// Rasa Studio · server/index.mjs — the smallest honest license server for paid agents. MIT.
//   RASA_LICENSE_SECRET=... PAYMENT_DEMO=1 node server/index.mjs
// Endpoints: POST /api/checkout · GET /api/payment/callback · POST /api/payment/verify
//            GET /api/license/verify?key= · GET /api/health · GET /pay/demo
// Real gateways need their own env keys (ZARINPAL_MERCHANT_ID or IDPAY_API_KEY).
import { createServer } from "node:http";
import { randomBytes } from "node:crypto";
import { issueLicense, verifyLicense, priceOf, TIER_PRICE } from "./license.mjs";
import { pick, demo } from "./gateways.mjs";

const PORT = Number(process.env.PORT || 8787);
const ORIGIN = process.env.PUBLIC_ORIGIN || `http://localhost:${PORT}`;
const orders = new Map(); // demo memory; use a database in production

const json = (res, code, body) => {
  res.writeHead(code, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  res.end(JSON.stringify(body));
};
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const read = (req) => new Promise((resolve, reject) => {
  let s = "";
  req.on("data", (c) => { s += c; if (s.length > 1e5) reject(new Error("body too large")); });
  req.on("end", () => { try { resolve(s ? JSON.parse(s) : {}); } catch { reject(new Error("bad json")); } });
  req.on("error", reject);
});

function page(title, body) {
  return `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>
  <style>body{font-family:system-ui,sans-serif;background:#0a0d0c;color:#eef1ef;display:grid;place-items:center;min-height:100vh;margin:0;padding:20px}
  .c{max-width:520px;background:#111814;border:1px solid #22302a;border-radius:18px;padding:26px;text-align:center}
  h1{font-size:18px;margin:0 0 8px}p{color:#9aa39c;font-size:12px;line-height:2}
  .k{direction:ltr;font-family:ui-monospace,monospace;background:#0a0f0c;border:1px solid #22302a;border-radius:10px;padding:10px;word-break:break-all;font-size:11px;color:#f6e2a2;margin:12px 0}
  a{color:#37ee94}</style></head><body><div class="c"><h1>${esc(title)}</h1>${body}</div></body></html>`;
}

const server = createServer(async (req, res) => {
  const u = new URL(req.url, ORIGIN);
  const path = u.pathname;

  if (path === "/api/health") return json(res, 200, { ok: true, demo: demo(), tiers: TIER_PRICE });

  if (path === "/api/checkout" && req.method === "POST") {
    try {
      const b = await read(req);
      const tier = String(b.tier || "");
      if (!priceOf(tier)) return json(res, 400, { ok: false, reason: "tier" });
      const gatewayName = String(b.gateway || (demo() ? "demo" : "zarinpal"));
      const g = pick(gatewayName);
      const order = `RS-${Date.now().toString(36).toUpperCase()}-${randomBytes(2).toString("hex").toUpperCase()}`;
      const amount = priceOf(tier);
      const callback = `${ORIGIN}/api/payment/callback?order=${encodeURIComponent(order)}`;
      const pay = await g.create({ amount, callback, description: `لایسنس ${tier} · رسا استودیو`, email: b.email || "", mobile: b.mobile || "", order });
      orders.set(order, { order, tier, amount, email: b.email || "", mobile: b.mobile || "", gateway: gatewayName, token: pay.token, created: Date.now(), paid: false });
      return json(res, 200, { ok: true, order, amount, gateway: gatewayName, url: pay.url, demo: gatewayName === "demo" });
    } catch (e) { return json(res, 400, { ok: false, reason: e.message }); }
  }

  // the browser comes back here from the gateway (or from the demo form)
  if (path === "/api/payment/callback" && req.method === "GET") {
    const order = u.searchParams.get("order") || u.searchParams.get("order_id") || "";
    const rec = orders.get(order);
    if (!rec) return json(res, 404, { ok: false, reason: "order" });
    const token = u.searchParams.get("Authority") || u.searchParams.get("id") || u.searchParams.get("token") || rec.token;
    try {
      const g = pick(rec.gateway);
      const v = await g.verify({ token, amount: rec.amount, order });
      if (!v.ok) return json(res, 402, { ok: false, reason: v.reason });
      const { key } = issueLicense({ tier: rec.tier, order: rec.order, email: rec.email });
      rec.paid = true;
      return json(res, 200, { ok: true, key, ref: v.ref, tier: rec.tier, order: rec.order, demo: rec.gateway === "demo" });
    } catch (e) { return json(res, 502, { ok: false, reason: e.message }); }
  }

  if (path === "/api/payment/verify" && req.method === "POST") {
    try {
      const b = await read(req);
      const rec = orders.get(String(b.order || ""));
      if (!rec) return json(res, 404, { ok: false, reason: "order" });
      if (rec.paid) return json(res, 409, { ok: false, reason: "already paid" });
      const g = pick(rec.gateway);
      const v = await g.verify({ token: b.token || rec.token, amount: rec.amount, order: rec.order });
      if (!v.ok) return json(res, 402, { ok: false, reason: v.reason });
      const { key } = issueLicense({ tier: rec.tier, order: rec.order, email: rec.email });
      rec.paid = true;
      return json(res, 200, { ok: true, key, ref: v.ref, tier: rec.tier, order: rec.order, demo: rec.gateway === "demo" });
    } catch (e) { return json(res, 400, { ok: false, reason: e.message }); }
  }

  if (path === "/api/license/verify") {
    const p = verifyLicense(u.searchParams.get("key"));
    return json(res, p ? 200 : 401, p ? { ok: true, payload: p } : { ok: false });
  }

  if (path === "/pay/demo" && req.method === "GET") {
    if (!demo()) return json(res, 404, { ok: false });
    const order = u.searchParams.get("order") || "";
    const rec = orders.get(order);
    if (!rec) return json(res, 404, { ok: false });
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    return res.end(page("پرداخت دمو", `<p>سفارش ${esc(order)} · ${esc(rec.tier)} · ${rec.amount.toLocaleString("fa-IR")} تومان</p>
      <p>این صفحه فقط برای تست است؛ هیچ پول واقعی جابه‌جا نمی‌شود.</p>
      <p><a href="/api/payment/callback?order=${encodeURIComponent(order)}">تأیید پرداخت دمو</a></p>`));
  }

  if (path === "/pay/success") {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    const key = u.searchParams.get("key") || "";
    return res.end(page("لایسنس صادر شد", `<p>کلید را در فضای کار رسا وارد کن.</p><div class="k">${esc(key)}</div>
      <p><a href="../templates/agent-store.html">رفتن به فروشگاه ایجنت‌ها</a></p>`));
  }

  json(res, 404, { ok: false, reason: "not found" });
});

server.listen(PORT, () => {
  console.log(`Rasa license server on ${ORIGIN}`);
  console.log(`demo payments: ${demo() ? "on" : "off"} · secret: ${process.env.RASA_LICENSE_SECRET ? "set" : "dev-only"}`);
});
