# PayPilot Web Frontend (clean source)

এই ডিরেক্টরিতে `paypilot.crxmod.top` সাইটের **ক্লিন সোর্স কোড** থাকে।
cPanel-এ যে JS ফাইল লাইভ আছে সেটা এই সোর্স থেকে bundle + obfuscate করে বসানো হয়
(cPanel-এ obfuscated, repo-তে ক্লিন)।

## ফাইল

| ফাইল | কাজ |
| --- | --- |
| `index.html` | মেইন সাইট (login + dashboard shell + `?pair=` popup host) |
| `config.js` | API base, Google client id, Telegram links |
| `js/app.js` | সম্পূর্ণ ফ্রন্টএন্ড লজিক — dashboard, login, Google flow, in-page **app-auth popup** (`?pair=…` → login-first → confirmation window: profile + device info + Approve/Deny), **Binance wallet** ফ্লো (Add wallet মোডালে API key/secret/Pay ID, wallet কার্ড, sync, update keys, currency badge) এবং **Merchant Gateway** UI (wallet কার্ডে Pay ID + gateway API keys + orders, owner-এর gateway settings) |
| `js/api.js` | session/JWT helper + fetch wrapper (app.js-এর ভেতরে bundle হয়) |
| `css/style.css` | glass theme (dark + light), premium polish, responsive, popup styles |

## Build (cPanel-এ যেটা আপলোড হয়)

```bash
# 1) bundle (app.js + api.js এক ফাইলে, minified)
npx esbuild web/js/app.js --bundle --minify --format=iife --charset=utf8 --outfile=app.bundle.js

# 2) obfuscate
npx javascript-obfuscator app.bundle.js --output app.js \
  --compact true \
  --control-flow-flattening true --control-flow-flattening-threshold 0.5 \
  --dead-code-injection true --dead-code-injection-threshold 0.2 \
  --string-array true --string-array-encoding rc4 --string-array-threshold 0.7 \
  --string-array-rotate true --string-array-shuffle true \
  --split-strings true --split-strings-chunk-length 10 \
  --transform-object-keys false --self-defending false \
  --debug-protection false --rename-globals false
```

cPanel docroot `public_html/paypilot/`:

```
index.html          ← ক্লিন (কোনো লজিক নেই)
config.js           ← ক্লিন
css/style.css       ← ক্লিন
js/app.js           ← obfuscated bundle (উপরের build থেকে)
app-auth.html       ← ৩ লাইনের redirect stub (পুরনো অ্যাপ বিল্ড কম্প্যাট)
```

`index.html`-এ asset version (`?v=YYYYMMDDNN`) bump করতে ভুলো না —
CSS ও JS দুটোতেই।

## Binance wallet — v1.26.0 (2026-12-07)

Binance এখন **একটা wallet** — অন্য wallet (bKash/Nagad/Rocket)-দের মতোই "My wallets" পেজের
**Add wallet** ফ্লো থেকে যোগ হয়। Wallet type ক্যাটালগে `binance` টাইপ থাকে (server boot-এ
auto-seed), সিলেক্ট করলে number-এর বদলে **API key + API secret (+ ঐচ্ছিক BDT/USDT rate)**
ফিল্ড আসে। Read-only key লিংক করলে Pay / P2P (Buy+Sell) / Deposit / Withdrawal transaction
সার্ভার থেকে auto-import হয় (প্রতি ৯০ সেকেন্ডে poll + card-এ "Sync now" বাটন), প্রতিটা রো-তে
আসল transaction ID (dedupe `UNIQUE(user_id, trx_id)`), ledger_type=**personal**, asset badge
(`20 USDT`) + rate দিলে `≈ ৳` approx। wallet কার্ডে masked key, status, last sync, error দেখায়;
**Update keys** দিয়ে credential রিপ্লেস হয় (আবার Binance verify করে), Remove দিলে link
disconnect (imported transaction থাকে)।

Maintainer endpoints (merchant session JWT দরকার, সব `/api/v1/portal`-এর নিচে):

| Method | Path | কাজ |
| --- | --- | --- |
| GET | `/binance/link` | status: connected, masked key, rate, last sync, counts |
| POST | `/apps` | `{provider: "binance", api_key, api_secret, bdt_rate?, name?}` — Binance-এ test call করে verify → wallet + link তৈরি, auto-sync; এক user-এর একাধিক Binance wallet নেই (409 `BN_EXISTS`) |
| PATCH | `/apps/:id` | binance wallet: `{api_key?, api_secret?, bdt_rate?, name?, status?}` — key দিলে আবার verify + re-sync |
| DELETE | `/apps/:id` | wallet remove → link disconnect (imported transaction থেকে যায়) |
| GET | `/apps` | প্রতিটা binance wallet-এ `binance` অবজেক্ট (masked key, rate, status, last sync, error) |
| POST | `/binance/sync` | এখনই sync — `{imported, skipped, error?}` |

DB: `binance_links` টেবিল (`wallet_id` → `payment_apps.id`, user-প্রতি ১ link, `UNIQUE(user_id)`,
api_secret AES-256-GCM-encrypted) + `transactions.currency` কলাম + `app_id` link +
`trx_id/amount/fee/sender` widening। Binance wallet_type boot-এ auto-seed হয়
(`code='binance'`, logo = repo `docs/assets/binance.png` raw URL)।

Binance event sources (official SAPI, HMAC SHA256 — **2026-12 অনুযায়ী লাইভ-যাচাইকৃত শেপ**):
`/sapi/v1/pay/transactions` (Pay/C2C transfer; প্রতি রো-তে নিজের `uid` → payer/receiver uid
মিলিয়ে নিশ্চিত direction), `/sapi/v1/c2c/orderMatch/listUserOrderHistory` (SELL → BDT in,
BUY → USDT in, COMPLETED only; `transactionType` param ইগনোর হয় তাই row-এর tradeType দিয়ে
ফিল্টার), `/sapi/v1/capital/deposit/hisrec` (পুরনো `/capital/deposits/his` **বাতিল** — 404 দেয়),
`/sapi/v1/capital/withdraw/history` (status 6 = completed); link-verify: `/sapi/v1/account/status`।

## Merchant Gateway — v1.27.0 (2026-12-07) · ইউনিক-অ্যামাউন্ট পেমেন্ট অর্ডার

মার্চেন্টের ওয়েবসাইট PayPilot API-তে order create করে → PayPilot base amount-এর সাথে
**ইউনিক সাফিক্স** যোগ করে (যেমন `$20` → `20.0041531`) → মার্চেন্ট তার সাইটে ক্লায়েন্টকে
**হুবহু ওই অ্যামাউন্ট + নিজের Binance Pay ID** দেখায় → ক্লায়েন্ট Binance অ্যাপ থেকে Pay ID-তে
ঠিক ওই অ্যামাউন্ট পাঠায় → PayPilot-এর ৯০-সেকেন্ড poller ইনকামিং Pay transfer ধরে
**অর্ডার PAID** করে দেয় → মার্চেন্টের সার্ভার PayPilot-কে poll করে status জানে।
**কোনো TrxID/order-ID paste লাগে না** — ইউনিক দশমিকই অর্ডারের পরিচয়।

### গেটওয়ে API (server-to-server, public `/api/v1/gw`)

Auth: `X-PP-Key: ppgw_…` header (portal → Binance wallet → **API keys** থেকে জেনারেট;
plaintext **একবারই** দেখায়, server-এ শুধু sha256 hash; max ৫ active key)।

| Method | Path | কাজ |
| --- | --- | --- |
| POST | `/gw/orders` | অর্ডার তৈরি — `{merchant_order_id, amount, currency?, note?, meta?, expiry_minutes?}` → `201 {id, merchant_order_id, amount (ইউনিক), base_amount, currency, status: "OPEN", pay_id, pay_instructions, created_at, expires_at}`; একই merchant_order_id-র খোলা অর্ডার থাকলে সেটাই ফেরত (`existing: true`) |
| GET | `/gw/orders/:id` | status — path-এ gateway order id **অথবা** merchant_order_id; OPEN হলে stale sync-এ on-demand sync করে fresh status দেয় |
| POST | `/gw/orders/:id/cancel` | শুধু OPEN cancel হয় → `CANCELLED` (নাহলে 409 `NOT_CANCELLABLE`) |
| GET | `/gw/orders` | list — `?status=OPEN|PAID|EXPIRED|CANCELLED&limit=` |

Error codes: `401 NO_KEY/BAD_KEY`, `400 VALIDATION_ERROR`, `400 NO_WALLET` (Binance wallet
লিংক নেই), `400 NO_PAY_ID` (Pay ID সেট নেই), `429 ORDER_LIMIT` (১০০ open), `404 NOT_FOUND`।

```bash
curl -X POST https://paypilot.crxmod.top/api/v1/gw/orders \
  -H "X-PP-Key: ppgw_…" -H "Content-Type: application/json" \
  -d '{"merchant_order_id":"INV-1024","amount":20,"note":"Pro plan","meta":{"user_id":77}}'
# → 201 {"amount":"20.0041531", "pay_id":"387912345", "status":"OPEN", "expires_at":"…+30min"}

# মার্চেন্টের সার্ভার পরে poll করবে:
curl -H "X-PP-Key: ppgw_…" https://paypilot.crxmod.top/api/v1/gw/orders/INV-1024
# → {"status":"PAID", "paid_at":"…", "trx_id":"BNPAY:P_A25YYPP5PS97111F"}
```

### ইউনিক অ্যামাউন্ট ইঞ্জিন ও আইসোলেশন

- `amount` ৬ দশমিকে quantize হয়, তার সাথে random suffix `(1..99999)/1e7` (৭ দশমিক) —
  ফুল অ্যামাউন্ট মার্চেন্টের **সব OPEN অর্ডারের** মধ্যে ইউনিক না হওয়া পর্যন্ত retry।
- **মার্চেন্ট আইসোলেশন**: একই Binance অ্যাকাউন্ট দুই merchant-এ লিংক করা যায় না —
  `binance_links.key_hash`-এ UNIQUE index (409 `BN_KEY_IN_USE`)। তাই দুই মার্চেন্টের
  ইউনিক অ্যামাউন্ট কাকতালীয়ভাবে সমান হলেও পেমেন্ট ঢোকে নিজের মার্চেন্টের নিজের Binance
  অ্যাকাউন্টে — কেউ কারো পেমেন্ট দেখে/claim করতে পারে না।
- **ম্যাচিং নিয়ম**: currency সমান + amount ১e8-scale-এ হুবহু সমান + payment time অর্ডারের
  window-এর ভেতরে (`created_at ≤ paid ≤ expires_at`) + ট্রানজেকশন আগে কোনো অর্ডারে খরচ
  হয়নি (`transactions.gw_order_id IS NULL`)। Match sources: Binance Pay transfer
  (`BNPAY:`) + on-chain deposit (`BNDEP:`); P2P/withdrawal বাদ; outgoing ট্রানজেকশন
  (`Binance … (out)`) বাদ। এক ট্রানজেকশন একবারই খরচ হয় — একই পেমেন্ট দ্বিতীয়বার ক্লেইম
  করা যায় না।
- **Expiry**: ডিফল্ট ৩০ মিনিট — owner **Wallets → Binance Gateway** কার্ড থেকে বদলাতে পারে
  (`GET/PUT /api/v1/admin/settings/gw`, 1–1440 মিনিট); প্রতি অর্ডারে `expiry_minutes`
  (1–1440) দিয়ে override। OPEN অর্ডার window শেষ হলে poller/lazy read-এ `EXPIRED` হয়।
- **PAID অর্ডারে** `trx_id` (আসল Binance transaction ID) + `paid_at` + `tx_row_id` বসে —
  ledger-এর ট্রানজেকশনের সাথে স্থায়ীভাবে লিংকড, পরবর্তীবার আর ক্লেইম করা যায় না।

### Portal routes (merchant session) + admin

| Method | Path | কাজ |
| --- | --- | --- |
| POST | `/portal/binance/pay-id` | wallet কার্ডের **Pay ID** বাটন — `{pay_id: "387912345"\|null}` (৬–২০ ডিজিট) — গেটওয়ের জন্য বাধ্যতামূলক |
| GET/POST/DELETE | `/portal/gw/keys` | gateway key list / জেনারেট (plaintext একবার) / revoke |
| GET | `/portal/gw/orders` | নিজের অর্ডার list (wallet কার্ডের **Orders** বাটন) |
| GET/PUT | `/admin/settings/gw` | owner: default expiry minutes |
| GET | `/admin/gw/orders` | owner: সব মার্চেন্টের gateway order view |

DB: `gw_orders` (user_id FK CASCADE, merchant_order_id, currency, base_amount, amount,
status OPEN/PAID/EXPIRED/CANCELLED, pay_id, note, meta JSON, trx_id, tx_row_id, created_at,
expires_at, paid_at), `gw_keys` (sha256 key_hash UNIQUE, prefix, revoked), `pp_settings`
(`gw_default_expiry_min`), `binance_links.pay_id/key_hash`, `transactions.gw_order_id`।

**লাইভ ভেরিফিকেশন (2026-12-07)**: sandbox logic test ৪১/৪১; রিয়েল merchant
(abdullah159985, রিয়েল read-only key) অ্যাকাউন্টে E2E ২২/২২ — key জেনারেট → NO_PAY_ID guard →
order create (ইউনিক amount) → idempotency → status → cancel → ১৫-মিনিট expiry → revoke →
BAD_KEY; key-isolation BN_KEY_IN_USE লাইভে কনফার্মড।
