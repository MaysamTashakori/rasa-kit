# سرور لایسنس و پرداخت · License server

سرور کوچک و بدون وابستگی برای فروش ایجنت‌های پولی: قیمت سمت سرور، درگاه زرین‌پال/آیدی‌پی، لایسنس امضاشده با HMAC و اعتبارسنجی.

> پرداخت واقعی فقط با کلید مرچنت و HTTPS انجام می‌شود. حالت `PAYMENT_DEMO=1` فقط برای تست است و همهٔ پاسخ‌ها `demo: true` دارند.

## اجرا

```sh
RASA_LICENSE_SECRET="یک-رشته-تصادفی-بلند" PAYMENT_DEMO=1 node server/index.mjs
# http://localhost:8787/api/health
```

```powershell
$env:RASA_LICENSE_SECRET="..."; $env:PAYMENT_DEMO="1"; node server/index.mjs
```

## متغیرهای محیطی

| متغیر | کار |
|---|---|
| `RASA_LICENSE_SECRET` | کلید امضای لایسنس؛ در production اجباری |
| `PAYMENT_DEMO=1` | فقط برای تست؛ درگاه دمو |
| `PUBLIC_ORIGIN` | آدرس عمومی سرور برای callback |
| `ZARINPAL_MERCHANT_ID` | مرچنت زرین‌پال |
| `IDPAY_API_KEY` / `IDPAY_SANDBOX=1` | آیدی‌پی |
| `PRICE_PRO`, `PRICE_STUDIO`, `PRICE_BUNDLE` | قیمت تومانی (پیش‌فرض ۱٫۴۵ / ۳٫۹ / ۹٫۸ میلیون) |

## جریان

1. `POST /api/checkout` با `{ tier, gateway, email, mobile }` — قیمت از سرور خوانده می‌شود، نه از کلاینت.
2. پاسخ: `{ order, amount, url }` — کاربر به درگاه می‌رود.
3. بازگشت به `/api/payment/callback?order=…` یا `POST /api/payment/verify`.
4. سرور تأیید می‌کند و لایسنس می‌دهد: `RASA.<payload>.<signature>`.
5. کلاینت کلید را در فضای کار وارد می‌کند؛ سرور با `GET /api/license/verify?key=` آن را بررسی می‌کند.

## لایسنس

```
payload = { v:1, t:"pro|studio|bundle", o:order, e:emailHash, s:seats, iat, exp? }
signature = HMAC-SHA256(RASA_LICENSE_SECRET, base64url(payload))
```

- کلید در مرورگر فقط برای نمایش باز می‌شود؛ امضا فقط سمت سرور بررسی می‌شود.
- برای ابطال، `exp` یا لیست سیاه سمت سرور.
- هر سفارش یک‌بار قابل پرداخت است (`paid`).

## امنیت

- قیمت و پلن را هرگز از کلاینت نگیر.
- Secret را در مخزن یا مرورگر نگذار.
- پشت HTTPS و ریورس‌پروکسی.
- سفارش‌ها را در دیتابیس نگه دار (اینجا حافظه است).
- Callback را با امضای درگاه/کوئری معتبر بسنج، نه فقط `status=OK`.
- برای هر ایمیل/سفارش محدودیت نرخ بگذار.

## اتصال به کلاینت

در `templates/agent-store.html` دکمهٔ خرید به GitHub Sponsors اشاره می‌کند. برای فروش خودکار، دکمه را به `/api/checkout` وصل کن و پس از بازگشت، کلید را با `setLicense()` در `kit/agents.js` ذخیره کن. صفحهٔ موفقیت سرور کلید را نشان می‌دهد.
