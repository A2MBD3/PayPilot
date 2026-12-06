# PayPilot Web Frontend (clean source)

এই ডিরেক্টরিতে `paypilot.crxmod.top` সাইটের **ক্লিন সোর্স কোড** থাকে।
cPanel-এ যে JS ফাইল লাইভ আছে সেটা এই সোর্স থেকে bundle + obfuscate করে বসানো হয়
(cPanel-এ obfuscated, repo-তে ক্লিন)।

## ফাইল

| ফাইল | কাজ |
| --- | --- |
| `index.html` | মেইন সাইট (login + dashboard shell + `?pair=` popup host) |
| `config.js` | API base, Google client id, Telegram links |
| `js/app.js` | সম্পূর্ণ ফ্রন্টএন্ড লজিক — dashboard, login, Google flow, in-page **app-auth popup** (`?pair=…` → login-first → confirmation window: profile + device info + Approve/Deny), এবং **Binance wallet** ফ্লো (Add wallet মোডালে API key/secret, wallet কার্ড, sync, update keys, currency badge) |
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
