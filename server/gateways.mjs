// Rasa Studio · server/gateways.mjs — Zarinpal / IDPay adapters and a guarded demo. MIT.
// Amounts are integer toman in this file; gateways receive rial (toman × 10).
// No key is bundled; every adapter reads its own env and refuses to run without it.

const rial = (toman) => Math.round(toman) * 10;

export const gateways = {
  zarinpal: {
    label: "زرین‌پال",
    async create({ amount, callback, description, email, mobile, order }) {
      const merchant_id = process.env.ZARINPAL_MERCHANT_ID;
      if (!merchant_id) throw new Error("ZARINPAL_MERCHANT_ID missing");
      const r = await fetch("https://payment.zarinpal.com/pg/v4/payment/request.json", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ merchant_id, amount: rial(amount), callback_url: callback, description, metadata: { email, mobile }, order_id: order }),
      });
      const d = await r.json();
      if (d?.data?.code !== 100) throw new Error(`zarinpal request: ${d?.errors?.message || r.status}`);
      return { url: `https://payment.zarinpal.com/pg/StartPay/${d.data.authority}`, token: d.data.authority };
    },
    async verify({ token, amount }) {
      const merchant_id = process.env.ZARINPAL_MERCHANT_ID;
      const r = await fetch("https://payment.zarinpal.com/pg/v4/payment/verify.json", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ merchant_id, amount: rial(amount), authority: token }),
      });
      const d = await r.json();
      const code = d?.data?.code;
      if (code !== 100 && code !== 101) return { ok: false, reason: d?.errors?.message || "verify failed" };
      return { ok: true, ref: String(d.data.ref_id), card: d.data.card_pan || "" };
    },
  },

  idpay: {
    label: "آیدی‌پی",
    async create({ amount, callback, description, email, mobile, order }) {
      const key = process.env.IDPAY_API_KEY;
      if (!key) throw new Error("IDPAY_API_KEY missing");
      const r = await fetch("https://api.idpay.ir/v1.1/payment", {
        method: "POST",
        headers: { "content-type": "application/json", "X-API-KEY": key, "X-SANDBOX": process.env.IDPAY_SANDBOX === "1" ? "1" : "0" },
        body: JSON.stringify({ order_id: order, amount: rial(amount), callback, name: "", phone: mobile || "", mail: email || "", desc: description }),
      });
      const d = await r.json();
      if (!d?.id || !d?.link) throw new Error(`idpay request: ${d?.error_message || r.status}`);
      return { url: d.link, token: d.id };
    },
    async verify({ token, order }) {
      const key = process.env.IDPAY_API_KEY;
      const r = await fetch("https://api.idpay.ir/v1.1/payment/verify", {
        method: "POST",
        headers: { "content-type": "application/json", "X-API-KEY": key },
        body: JSON.stringify({ id: token, order_id: order }),
      });
      const d = await r.json();
      if (![100, 101].includes(d?.status)) return { ok: false, reason: d?.error_message || "verify failed" };
      return { ok: true, ref: String(d.track_id || ""), card: d.payment?.card_no || "" };
    },
  },
};

/** demo is allowed only when PAYMENT_DEMO=1, and every response is marked demo */
export const demo = () => process.env.PAYMENT_DEMO === "1";

export const demoGateway = {
  label: "دمو",
  async create({ order }) { return { url: `/pay/demo?order=${encodeURIComponent(order)}`, token: `demo-${order}` }; },
  async verify() { return { ok: true, ref: `DEMO-${Date.now()}`, card: "…" }; },
};

/** the adapter for a request; unknown or disabled gateways throw */
export function pick(name) {
  if (name === "demo") {
    if (!demo()) throw new Error("demo gateway is disabled");
    return demoGateway;
  }
  const g = gateways[name];
  if (!g) throw new Error("unknown gateway");
  return g;
}
