// Rasa Studio · server/license.mjs — signed agent licenses and tier math. MIT.
// A license is  RASA.<base64url(payload)>.<base64url(hmac-sha256)>
// The secret stays on the server; the browser may decode the payload for display,
// but only the server can verify the signature.
import { createHmac, timingSafeEqual, randomBytes } from "node:crypto";

export const TIER_PRICE = {
  pro: Number(process.env.PRICE_PRO || 1450000),       // toman
  studio: Number(process.env.PRICE_STUDIO || 3900000),
  bundle: Number(process.env.PRICE_BUNDLE || 9800000),
};

const b64u = (buf) => Buffer.from(buf).toString("base64url");
const unb64u = (s) => Buffer.from(s, "base64url");

export const secret = () => {
  const s = process.env.RASA_LICENSE_SECRET;
  if (s) return s;
  if (process.env.NODE_ENV === "production") throw new Error("RASA_LICENSE_SECRET is required in production");
  return (globalThis.__rkDevSecret ||= randomBytes(24).toString("hex"));
};

const sign = (body) => b64u(createHmac("sha256", secret()).update(body).digest());

/** issue a license for a paid order; payload is public to the buyer */
export function issueLicense({ tier, order, email = "", days = 0, seats = 1 }) {
  if (!TIER_PRICE[tier]) throw new Error("unknown tier");
  const payload = { v: 1, t: tier, o: String(order), e: email ? Buffer.from(email).toString("base64url") : "", s: seats, iat: Date.now() };
  if (days > 0) payload.exp = Date.now() + days * 86400000;
  const body = b64u(JSON.stringify(payload));
  return { key: `RASA.${body}.${sign(body)}`, payload };
}

/** verify a key; returns the payload or null */
export function verifyLicense(key) {
  const m = /^RASA\.([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/.exec(String(key || "").trim());
  if (!m) return null;
  const good = sign(m[1]);
  const a = Buffer.from(good), b = Buffer.from(m[2]);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  let payload;
  try { payload = JSON.parse(unb64u(m[1]).toString("utf8")); } catch { return null; }
  if (payload.exp && payload.exp < Date.now()) return null;
  return payload;
}

export const priceOf = (tier) => TIER_PRICE[tier] || 0;
