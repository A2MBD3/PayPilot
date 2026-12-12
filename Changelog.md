# PayPilot — Changelog

> এই ফাইলটি PayPilot অ্যাপের অফিসিয়াল চেঞ্জলগ। নতুন আপডেট এলে অ্যাপের
> আপডেট স্ক্রিনে এখানকার সর্বশেষ অংশটি দেখানো হয় (Magisk মডিউলের মতো,
> `PayPilot.json` → `changelogUrl` দিয়ে লিংকড)।
>
> This is the official changelog of the PayPilot Android app. When an update
> is available, the app's update screen shows the latest section of this file.

---

## Backend update — 2026-12-12 · ব্যাকএন্ড পুনরায় লাইভ (v1.29.1) + device presence ফিক্স + self-healing watchdog

### ⚡ ব্যাকএন্ড আবার চালু — আর কখনো নিজে থেকেই ফিরে আসবে
- ব্যাকএন্ড Node process গতকাল একটা বাইরের SIGTERM-এ বন্ধ হয়ে গিয়েছিল — কেউ auto-restart করত না, ফলে API 502 দিচ্ছিল। রিস্টার্ট করে লাইভ করা হয়েছে।
- **নতুন self-healing watchdog**: এখন একটা detached লুপ প্রতি ৪৫ সেকেন্ডে port 3010 চেক করে — node মরে গেলে ~১ মিনিটের মধ্যে নিজে থেকেই চালু করে দেয়। লাইভ টেস্টে প্রমাণিত: node kill করার পর ৪০ সেকেন্ডে নিজে থেকে ফিরে এসেছে, কোনো হস্তক্ষেপ ছাড়াই।
- প্রতিটা start-এ watchdog চালু হয় (duplicate-guarded), node crash/deploy/host-restart — যেকোনো কারণে বন্ধ হলে স্বয়ংক্রিয়ভাবে ফিরে আসে।

### 🔧 ফিক্স: device presence flush এখন সফল হয় (v1.29.1)
- server.log-এ ধরা পড়েছিল — devices presence flush-এর SQL-এ pg-স্টাইল `$5::timestamptz` cast MariaDB-তে `ER_PARSE_ERROR` দিচ্ছিল; ফলে প্রতিটা flush ব্যর্থ হয়ে device-এর last_seen কখনোই ডাটাবেসে আপডেট হতো না।
- mysql shim এখন `timestamptz/timestamp/datetime/date` cast-ও strip করে (unit-tested)।
- **লাইভ প্রমাণ**: restart-এর পর নতুন কোনো parse error নেই; `Presence flush: N dirty device(s) saved` সফলভাবে লগ হচ্ছে; devices row-র last_seen ঠিক ১০-মিনিট flush cycle-এ আপডেট হচ্ছে (07:23:30 → 07:34:09 পর্যবেক্ষিত)।
- যাচাই: health v1.29.1, owner login, transactions endpoint — সব সবুজ।

---

## Web update — 2026-12-10 · লগইন পেজ পলিশ — বড় লোগো + কমপ্যাক্ট ফন্ট

### 🎨 লগইন পেজ (web, `?v=2026121002`)
- **লোগো বড়**: লগইন কার্ডের ব্র্যান্ড লোগো ৫২px → **৭৬px** (landscape ফোনে ৪০px → ৫৬px)।
- **ফন্ট কমপ্যাক্ট**: লগইন পেজের পুরো টাইপোগ্রাফি এখন **Inter** — ছোট, পরিষ্কার ও ব্যবসায়িক লুক (Plus Jakarta Sans-এর বড়-গোলগাল ভাব বাদ)।
- **ইনপুট বক্সের hint ছোট ও অন্য ফন্টে**: ভেতরের placeholder (যেমন `you@example.com or username`) এখন **Hind Siliguri ১৩px** — আগে ছিল ১৬px; টাইপ করা লেখা ১৪px Inter। লেবেল ১২px, Sign in বাটন ১৪px।
- পরিবর্তন শুধু লগইন পেজে scoped — ড্যাশবোর্ড/অন্য পেজের ফন্ট অপরিবর্তিত। যাচাই: desktop + mobile (dark/light) স্ক্রিনশটে লোগো 76px, ইনপুট 14px Inter, JS error ০।
- Android অ্যাপ ও backend অপরিবর্তিত।

---

## Web update — 2026-12-10 · শুধু ইনকামিং পেমেন্ট + অ্যাপের আসল লোগো সব জায়গায় (backend v1.29.0)

### ⚡ Binance ledger এখন কেবল ক্লায়েন্ট পেমেন্ট — C2C/P2P ট্রেড সম্পূর্ণ বাদ
- **P2P Sell/Buy এখন আর ইমপোর্টই হয় না**: C2C ট্রেড (USDT কেনা-বেচা) মার্চেন্টের নিজের cash-out/top-up — ক্লায়েন্ট পেমেন্ট না। ২,৭০০ ৳-র Nagad উইথড্র যেটা P2P Sell হিসেবে দেখাচ্ছিল — সেটাসহ সব P2P রো এখন ledger-এ থাকবে না। `/sapi/v1/c2c/orderMatch/listUserOrderHistory` endpoint-এ poll করাই বন্ধ — প্রতি সিঙ্কে ২টা API কলও বাঁচে।
- **ledger-এ এখন কেবল**: Binance Pay (নিজের Pay ID-তে আসা পেমেন্ট) আর Deposit (ক্রিপ্টো জমা)। Pay Out, P2P Sell/Buy, Withdrawal — কিছুই না।
- **পুরনো P2P রো স্বয়ংক্রিয় পরিষ্কার**: আগে ইমপোর্ট হওয়া সব `BNP2P:*` রো পরের প্রথম সিঙ্কেই ডিলিট (BNWD/`"(out)"` cleanup-এর পাশাপাশি)।
- যাচাই: logic test ১৯/১৯; লাইভে রিয়েল merchant অ্যাকাউন্টে ফোর্স-সিঙ্কের পর অবশিষ্ট Binance রো = শুধু ইনকামিং Pay, P2P/withdrawal/outgoing = ০; লিংক active, poller error-free।

### 🎨 অ্যাপের যে লোগো, সেটাই সব জায়গায়
- ওয়েব প্যানেলের আগের **বেগুনি paper-plane মার্ক বাতিল** — এখন সব জায়গায় **Android অ্যাপের হুবহু লোগো** (গাঢ় নেভি রাউন্ডেড স্কয়ার + সবুজ শিল্ড + প্লেন + টিক): লগইন পেজ, ডেস্কটপ সাইডবার, ব্রাউজার favicon, অ্যাপ-auth পেজ, "Signed in" ব্রিজ ভিউ আর অ্যাপ-কানেক্ট পপআপ — `logo.png` (অ্যাপের আইকন ফাইলের byte-identical কপি)।
- Android অ্যাপ অপরিবর্তিত।

---

## Web update — 2026-12-09 · Binance শুধু ইনকামিং ইমপোর্ট + নতুন ব্র্যান্ড লোগো (backend v1.28.0)

### ⚡ Binance wallet-এ এখন শুধু আসা টাকা দেখাবে
- **আউটগোয়িং বাদ**: Binance Pay-এর Outgoing (নিজে টাকা পাঠানো) আর **Withdrawal (উত্তোলন)** এখন আর ইমপোর্টই হয় না — ledger-এ শুধু ইনকামিং থাকে: Pay/C2C transfer (In), P2P Sell (৳ in), P2P Buy (USDT in) আর Deposit। withdrawals endpoint-এ poll করাই বন্ধ — প্রতি সিঙ্কে একটা API কলও বাঁচে।
- **পুরনো ডেটা স্বয়ংক্রিয় পরিষ্কার**: আগে ইমপোর্ট হওয়া withdrawal/outgoing রো-গুলো পরের প্রথম সিঙ্কেই ডিলিট হয়ে যায় (BNWD:* ও BNPAY:* "(out)" রো)।
- যাচাই: logic test ১৪/১৪, লাইভে রিয়েল merchant অ্যাকাউন্টে ফোর্স-সিঙ্কের পর withdrawal/outgoing রো = ০, লিংক active, poller error-free।

### 🎨 লগইন পেজে প্রপার ব্র্যান্ড লোগো
- নতুন **paper-plane মার্ক** (বেগুনি গ্র্যাডিয়েন্ট রাউন্ডেড স্কয়ার + সাদা কাগজ-বিমান) — লগইন কার্ড, সাইডবার ব্র্যান্ড ও ব্রাউজার favicon — তিন জায়গায় একই আইডেন্টিটি।
- HTML এখন **no-cache** — প্যানেল আপডেট এলে ব্রাউজারের পুরনো কপি আর দেখাবে না (CSS/JS ?v= busting-এর পাশাপাশি)।
- Android অ্যাপ অপরিবর্তিত।

---

## Web update — 2026-12-07 · Binance Merchant Gateway (ইউনিক-অ্যামাউন্ট)

### ⚡ মার্চেন্টের ক্লায়েন্ট এখন PayPilot API দিয়ে পেমেন্ট নেবে — backend v1.27.0
- **নতুন পেমেন্ট ফ্লো**: মার্চেন্টের ওয়েবসাইট PayPilot API-তে অর্ডার ক্রিয়েট করে (`$20` লিখলেই হয়) → PayPilot ইউনিক সাফিক্স যোগ করে (`20.0041531`) → ক্লায়েন্ট ঠিক ওই অ্যামাউন্টটাই মার্চেন্টের Binance Pay ID-তে পাঠায় → ৯০ সেকেন্ডের poller ধরে ফেলে **অর্ডার অটো PAID** → মার্চেন্টের সার্ভার PayPilot-কে poll করে status জানে। TrxID paste কিছুই লাগে না।
- **গেটওয়ে API**: `POST/GET /api/v1/gw/orders`, `POST /api/v1/gw/orders/:id/cancel` — auth `X-PP-Key: ppgw_…` (মার্চেন্ট প্যানেলের Binance wallet কার্ড থেকে জেনারেট; একবারই দেখায়, শুধু sha256 hash থাকে)। order create ম্যাজিক: একই `merchant_order_id`-তে retry করলে একই অর্ডার (idempotent), পেমেন্টের আসল `trx_id` + `paid_at` PAID অর্ডারে জমা হয় — দ্বিতীয়বার ক্লেইম অসম্ভব।
- **মার্চেন্ট আইসোলেশন**: এক Binance অ্যাকাউন্ট এক merchant-ই লিংক করতে পারে (UNIQUE key-hash, 409 `BN_KEY_IN_USE`) — দুই মার্চেন্টের ইউনিক অ্যামাউন্ট কাকতালীয় সমান হলেও পেমেন্ট যায় যার অ্যাকাউন্টে ঢুকেছে, অন্যজন দেখতেই পারে না।
- **Expiry**: ডিফল্ট ৩০ মিনিট — owner প্যানেলের Wallets → **Binance Gateway** কার্ড থেকে পরিবর্তনযোগ্য (1–1440 মিনিট); প্রতি অর্ডারে `expiry_minutes` override; সময় শেষে অর্ডার অটো EXPIRED। **Cancel API** খোলা অর্ডার বাতিল করে।
- **ওয়েব প্যানেল**: Binance wallet কার্ডে **Pay ID** সেট/এডিট, **API keys** ম্যানেজমেন্ট ও **Orders** লিস্ট; Add wallet মোডালে Binance Pay ID ফিল্ড।
- লাইভ ভেরিফায়েড: sandbox logic test ৪১/৪১, রিয়েল merchant অ্যাকাউন্টে full E2E ২২/২২, UI E2E (owner + merchant) পাস। Android অ্যাপ অপরিবর্তিত।

---

## Web update — 2026-12-07 · Binance wallet (production restructure)

### ⚡ Binance এখন একটা wallet — backend v1.26.0
- **Binance কার্ড আর Home ট্যাবে নেই** — এখন এটা অন্য wallet-দের মতোই **Wallet → Add wallet** ফ্লোতে: wallet তালিকা থেকে **Binance** সিলেক্ট করলে নম্বরের বদলে **API key + API secret** (+ ঐচ্ছিক BDT/USDT rate) চাওয়া হয়, save করলেই Binance রিয়েল-টাইমে key verify করে wallet চালু হয়।
- Wallet কার্ডে masked key, status, last sync ও error দেখায় — পাশে **Sync now**, **Update keys** ও **Remove**; এক অ্যাকাউন্টে একাধিক Binance wallet যোগ করা যায় না।
- **সার্ভার-সাইড ইমপোর্ট আরও নির্ভুল** — আজকের লাইভ Binance API যাচাই অনুযায়ী endpoint সেট আপডেট: Pay/C2C transfer এখন `/sapi/v1/pay/transactions` থেকে (রো-তে থাকা নিজের uid দিয়ে **In/Out direction ১০০% নিশ্চিত**), deposit এখন `/sapi/v1/capital/deposit/hisrec` থেকে (পুরনো deposits/his endpoint Binance বাদ দিয়েছে); P2P Sell → `৳` in, P2P Buy → USDT in, transaction-এ wallet link (`app_id`) সহ।
- transactions API এখন `currency` ফিল্ড দেয় — তাই `20 USDT` chip + `≈ ৳` approx সব জায়গায় ঠিকঠাক দেখায়।
- Android অ্যাপ অপরিবর্তিত (web-first)।

---

## Web update — 2026-12-07 · Binance (Personal) auto-check

### ⚡ ওয়েব প্যানেলে নতুন (backend v1.25.0)
- **Binance auto payment check** — personal account-এর জন্য: Dashboard → **Binance (Personal)** কার্ড থেকে read-only Binance **API key** লিংক করুন (শুধু *Enable Reading*), তারপর **Binance Pay / P2P (Buy + Sell) / Deposit / Withdrawal** ট্রানজেকশন সার্ভার নিজেই import করবে — প্রতিটায় আসল **transaction ID** সহ, duplicate আপনা-আপনা বাদ।
- Import হওয়া রো যায় **personal ledger**-এ (gateway claim থেকে লক), amount-এর পাশে asset badge — যেমন `100 USDT` — আর ঐচ্ছিক **BDT/USDT rate** দিলে `≈ ৳` approx দেখায়।
- সিকিউরিটি: secret **AES-256-GCM** এনক্রিপ্টেড থাকে, key শুধু masked দেখায়; ম্যানুয়াল **Sync now**, rate/label edit, disconnect — যখন খুশি; auto-sync প্রতি ৯০ সেকেন্ডে।
- Android অ্যাপ এই রিলিজে অপরিবর্তিত (web-first) — অ্যাপে Binance ইন্টিগ্রেশন পরের ধাপে আসবে।

---

## v1.9.0 — 2026-12-05 *(latest)*

### 🗄️ Backend moved to MySQL — "API unavailable" fixed at the root
- The sudden **API unavailable** outages are fixed for good: the backend database moved from the external (flaky) provider onto the **cPanel server's own MariaDB** (backend v1.24.0). Every table, user, plan, wallet and setting was migrated row-for-row (verified), and the server no longer depends on an external database connection that could time out and crash the process.
- All data survived the move: accounts, plans, wallet types, gateway settings, orders, support messages, audit logs — everything matches exactly.

### 🖥 Approval popup now lives on the main site
- **No more separate sign-in page.** Opening the app's sign-in link now lands on `paypilot.crxmod.top` itself and the **approval popup appears right there** over the site — same trusted two-step flow: **standard login first** (if not signed in), then the **confirmation window** with your **account profile** and the **device info** (model, Android, app version) and **Approve / Deny**.
- Approve still signs the app in by itself (silent background polling) and hands you back; Deny shows the "Login rejected" toast. Expired / already-approved / rejected requests show their own clear screens.
- Old links to the previous page automatically forward to the new popup.

### ✨ Premium UI refresh
- Login and overall UI got a **premium polish**: aurora background, glass cards with entrance animations, gradient buttons with sheen, focus glow on inputs — plus deeper **responsive** tuning for phones, small screens, landscape and iPhone safe areas.
- The web frontend JavaScript is now served **obfuscated** on the server (clean source lives in the repo).

### 🔧 Behind the scenes
- App now opens the main site directly for device approval (`app_auth_url` → `paypilot.crxmod.top/`).
- **Same release signature — installs directly over v1.8.0 / v1.7.0 (no uninstall needed).**

---

## v1.8.0 — 2026-12-05

### 🖥 Smarter web sign-in — see what you approve
- The browser page that connects the app is now a clean **two-step flow**: if you are **not signed in yet**, you get the **standard login screen first** (email/username + password, or Continue with Google) — no more mixed buttons and code boxes. The approve controls appear only **after** sign-in.
- The **confirmation window** now shows your **account profile** (avatar, name, email, plan) and the **device info** (device model, Android version, app version) before you decide — plus the pairing code so you can match it with the one shown in your app.
- **Approve device / Deny**: Approve signs the app in by itself (it was polling silently in the background) and hands you back to the app; Deny ends the request — the app shows a **“Login rejected”** toast.
- Expired or already-approved links now show a clear **“Request expired”** screen instead of confusing empty dashes.

### 🔧 Behind the scenes
- The app sends its **device profile** with the pairing request (backend v1.23.0 adds `/auth/pair/info`) — that is what fills the confirmation window.
- A dead pairing request now resets the app UI **instantly** instead of spinning for up to 10 minutes.
- No license key anywhere in the sign-in flow (the license tab was fully removed in v1.7.0 — nothing license-related remains on the auth screen).
- Same release signature — installs directly over v1.7.0 / v1.6.0, no uninstall needed.

---

## v1.7.0 — 2026-12-05

### 🔌 Connection FIXED
- The dashboard no longer hangs on **"Connecting…"** — the root cause was the transport: the app talked **WebSocket**, and the server's web-server bridge (LiteSpeed + PHP) cannot pass a WebSocket upgrade through. v1.7.0 switches to a **plain HTTPS heartbeat every 15 seconds** (`/device/ping`) with SMS uploads over HTTPS (`/device/sms`) — the exact same cadence and behaviour, now working through the live server path. The status hero shows **Live** as soon as the first heartbeat succeeds.

### 🔐 One simple login — license-key sign-in removed
- The **License key** tab is gone. The login screen is now a single simple panel: **Email or username + password → Sign in**, or **Continue with Google** below it.
- Existing devices stay signed in — nothing changes for already-activated devices.

### 🌐 Google sign-in, fully in the browser (with confirmation window)
- **Continue with Google** opens your **browser** with a one-time code link. Sign in there (Google or username & password — or stay signed in if you already are), and a **confirmation window** appears: **Approve** or **Reject**.
- On **Approve**: the app signs in **by itself** (it was polling silently in the background the whole time) and opens the dashboard — the browser also tries to hand you back to the app. You get a **"Login approved"** toast.
- On **Reject**: the app shows a **"Login rejected"** toast and quietly resets — background attempts are fully silent either way.
- The 6-character code is still shown in the app, so the request can also be approved from **any other browser** at [paypilot.crxmod.top/app-auth](https://paypilot.crxmod.top/app-auth).

### 🔧 Behind the scenes
- Dashboard sign-in badge now distinguishes **Google** and **Password** sign-ins.
- WebSocket client code removed from the app; reconnect/backoff, offline queue, SMS history and retry behaviour are unchanged.
- Same release signature — installs directly over v1.6.0/v1.5.0, no uninstall needed.

*(v1.7.0 — HTTPS heartbeat fixes the stuck "Connecting…", license-key login removed, simple login screen, Google sign-in with browser Approve/Reject confirmation + toasts.)*

## v1.6.0 — 2026-12-05

### 🛡️ The original logo returns
- The **Shield logo** (emerald shield on deep navy) is back on the launcher and across the whole app — the same mark you first installed PayPilot with.

### 🔐 Three ways to sign in (new login screen)
- **License key** — the classic activation: paste your existing license key, done.
- **Continue with Google** — sign in with the Gmail account already on your phone (opens right inside the app).
- **Login from Web** — tap once, the browser opens; sign in with Google *or* username & password and the app continues automatically. No browser? The app shows a **6-character pairing code** — enter it on [paypilot.crxmod.top/app-auth](https://paypilot.crxmod.top/app-auth) from any device and the app signs in by itself.
- Your Google/password account becomes the app account — the same one used on the web dashboard.

### 📜 SMS History (new)
- Dashboard → **SMS History**: your last **50 forwarded payment messages** with time, receiver number and delivery status (**Sent / Queued / Failed**).
- Failed messages get a **Retry** button — nothing is silently dropped.

### 🎨 Full redesign
- New professional **navy + emerald** light & dark palettes, emerald status hero (live connection + forwarded/queued counters right at the top), merchant card with sign-in badge, cleaner cards everywhere.

### 🔧 Behind the scenes
- The app now talks to the **new backend** (`paypilot.crxmod.top`) — the old `auth.crxmod.top` host is retired.
- Same release signature — installs directly over v1.5.0/v1.4.0, no uninstall needed.

*(v1.6.0 — Shield logo restored, license key + Google + Web login with pairing code, SMS History, full navy-emerald redesign.)*

## Web platform update — 2026-12-02 *(Instant Pay checkout)*

### ⚡ Instant Pay — automatic plan upgrades
- Upgrading is now a **real payment flow**: pick a plan on the dashboard, tap **Upgrade**, and the **Instant Pay checkout** opens with bKash / Nagad options.
- Send the exact amount to the shown wallet number — the moment the payment SMS is verified on the receiving device, **the plan activates automatically**. No request forms, no waiting for manual approval.
- A live receipt (amount, reference, countdown) is shown while verification runs, and the checkout flips to **"Plan activated"** on its own.

### 🧹 Support & password policy
- The **Support PIN is now strictly an account identifier** — it locates your account when you contact customer care. It is not a password and never grants access.
- The Telegram bot's self-service **password reset command is removed**. To reset a password, contact the support team on [@paypilot0bot](https://t.me/paypilot0bot) with your Support PIN — an agent will verify your account and help you set a new password.
- The "Forgot password?" panel on the login page is updated accordingly.

### 🎨 Dashboard polish
- **Plan catalog** cards redesigned — clean price/duration/limits hierarchy, no text clipping.
- **Accounts** management: structured card grid with status & plan badges, Support-PIN chips, quick actions, and filter chips (All / Active / Suspended / Paid / Free / No password / Google) plus bulk suspend/activate/delete.
- **Profile**: name, username, business name and Support PIN arranged in a clean grid; Telegram notification card no longer clips text.
- **Owner settings**: new **Payment gateway** panel — configure bKash / Nagad receiver wallets and the payment window; plan payments appear in a **Payments** list with an owner-side "Mark paid" fallback.

## v1.5.0 — 2026-12-01

### 🇬🇧 Full English experience
- The entire app UI is now **professional English** — dashboard, license screen, notifications, dialogs, alerts and the in-app Terms (v3.0).
- The online Terms & Privacy document (this repo, `PayPilot_TC.md`) is rewritten in English and covers the new platform features (plans, Support PIN, Google sign-in, Telegram support).

### 🎨 New brand icon
- Fresh **paper-plane brand mark** on the Aurora indigo→violet gradient — cleaner, centered and crisp at every size on the launcher.
- In-app logo updated to match.

### 🧹 License screen simplified
- The **"Apply for license"** button is retired — activation is now a single clean step: paste your license key and activate.
- Licenses are issued from the owner dashboard / support channels.

### 🌐 Platform behind this release (web, paypilot.crxmod.top)
- **Continue with Google** + email/username-password sign-in.
- **Plans**: Free, Starter (299৳), Pro (799৳), Business (1999৳) — with wallet/device limits and subscription expiry.
- **Support PIN** on every account — contact customer care via [@paypilot0bot](https://t.me/paypilot0bot).
- Password reset through the Telegram bot; owner-grade admin controls with per-account impersonation.

*(v1.5.0 — English UI everywhere, new brand icon, license-apply flow removed. Web platform: Google login, plans, Support PIN support desk.)*

---

## v1.4.0 — 2026-11-28

### 🚚 cPanel migration
- Server moved to **auth.crxmod.top** (endpoints inside the app are encrypted, no config change needed on your side).
- Web dashboard now lives at **paypilot.crxmod.top**.

### 🎨 Aurora UI redesign
- New gradient hero card, refined day/night palette, polished buttons and cards across the app.

*(v1.4.0 — cPanel migration + Aurora UI redesign. Same signature — installs over v1.3.0.)*

---

## v1.3.0 — ২০২৬-১১-০৪

### ⚡ সবচেয়ে বড় পরিবর্তন — এখন সর্বদা-সংযুক্ত WebSocket
- আগে অ্যাপ **প্রতি ৫ সেকেন্ডে** HTTP পিং পাঠাত — এখন সার্ভারের সাথে **একটি স্থায়ী
  WebSocket সংযোগ** থাকে এবং মাত্র **প্রতি ১৫ সেকেন্ডে** হার্টবিট যায়। রেডিও
  ওয়েকআপ ~৯৯% কমেছে — **ব্যাটারি ও ডেটা দুটোই ব্যাপক সাশ্রয়**।
- বার্তা সাথে সাথেই সার্ভারে যায় (batch ack সহ) — পেমেন্ট এখন আরও দ্রুত ড্যাশবোর্ডে পৌঁছায়।
- অফলাইনে বার্তা আগের মতোই সংরক্ষিত থাকে; সংযোগ ফিরলে সাথে সাথে সব পাঠানো হয়।
- লাইসেন্স বাতিল/নিষ্ক্রিয় হলে সংযোগ সাথে সাথে বন্ধ হয়ে অ্যালার্ট দেখায়।

### 🎨 UI ডিজাইন আপডেট
- ড্যাশবোর্ডে **লাইভ · WebSocket** স্ট্যাটাস + সবুজ "WS" ব্যাজ — সংযোগের অবস্থা এক নজরে।
- নোটিফিকেশন আরও কম্প্যাক্ট: "PayPilot লাইভ — সংযুক্ত · WebSocket"।

*(v1.3.0 — always-on WebSocket transport, instant SMS delivery, UI refresh,
compact notifications. The 5-second HTTP polling is fully retired.)*

---

## v1.2.4 — ২০২৬-০৯-০৮

### 🚨 বড় বাগ ফিক্স — বার্তা কখনো আর হারাবে না
- আগের ভার্সনে সার্ভারে পাঠানো ব্যর্থ হলে (নেটওয়ার্ক হোক বা সার্ভার ধীর হোক)
  **অপেক্ষমাণ বার্তাগুলো স্থায়ীভাবে মুছে ফেলা হতো** — তাই অ্যাপ বন্ধ করে খুললে
  "০ পাঠানো হয়েছে / ০ অপেক্ষমাণ" দেখাত। এখন থেকে **কোনো বার্তাই ব্যর্থতায়
  মুছে যাবে না** — প্রতিটি বার্তা সফলভাবে সার্ভারে পৌঁছানো পর্যন্ত সংরক্ষিত
  থাকবে। *(Fixed: queued messages are no longer deleted after failed
  uploads — they are kept until the server actually accepts them.)*

### 📡 "নেটওয়ার্ক সমস্যা" ভুয়া এলার্ম ঠিক করা হয়েছে
- বার্তা পাঠানোর সময় সার্ভার পেমেন্ট পার্স করে বলে এটি সংযোগ যাচাইের চেয়ে একটু
  বেশি সময় নেয় — আগে ৫ সেকেন্ডে টাইমআউট হয়ে **পিং চলাকালীনও "নেটওয়ার্ক
  সমস্যার কারণে পাঠানো হয়নি" দেখাত**। এখন বার্তা আপলোডের জন্য আলাদা
  বর্ধিত টাইমআউট (দীর্ঘ সময়সীমা) — পিং ঠিক থাকলে বার্তাও নির্ভুলভাবে যাবে।
  *(Message upload now uses a longer timeout separate from the connection check —
  no more false "network problem" while the app is online.)*

### 🔁 স্মার্ট রিট্রাই (exponential backoff)
- পাঠানো ব্যর্থ হলে এখন বার্তা **স্মার্টভাবে পুনরায় চেষ্টা** হয় — কয়েক সেকেন্ড,
  ৩০ সেকেন্ড, ১ মিনিট… সর্বোচ্চ ১৫ মিনিট পরপর। ইন্টারনেট ফিরলেই সব বার্তা
  নিজে থেকেই সার্ভারে চলে যাবে। একটি ধীর/সমস্যাযুক্ত বার্তা থাকলেও পরের
  বার্তাগুলো আটকে থাকবে না। *(Failed messages retry with exponential
  backoff; one bad row never blocks newer ones.)*

### 🔢 কাউন্টার রিসেট বাগ ফিক্স
- অ্যাপ বন্ধ করে আবার খুললে **"পাঠানো হয়েছে"** কাউন্টার ০ দেখানোর বাগ ছিল —
  এখন মোট পাঠানো, অপেক্ষমাণ ও সর্বশেষ বার্তার সময় সবই সঠিকভাবে ফিরে আসে।
  *(Sent/waiting counters are now restored from encrypted storage on app
  restart.)*

### 📶 প্রতি ওয়ালেটে সিম স্লট ড্রপডাউন (নতুন!)
- ওয়ালেট কার্ডে এখন স্পষ্ট একটি **ড্রপডাউন** আছে — কার্ডে চাপ দিলেই
  **"অটো ডিটেক্ট / সিম ১ / সিম ২"** মেনু খুলবে, বর্তমান চয়েসে টিক চিহ্ন
  থাকবে। অ্যান্ড্রয়েড যদি সিমের নম্বর না পড়তে পারে বা ওয়ালেট নম্বর কোনো সিমে
  না মেলে, সেক্ষেত্রে ইউজার নিজেই ওই ওয়ালেটের স্লট বেছে নিতে পারবেন; চয়েস
  সংরক্ষিত থাকে এবং যেকোনো সময় বদলানো যায়। *(Each wallet card now shows an
  explicit SIM-slot dropdown — Auto / SIM 1 / SIM 2 — for manual override
  when auto-detect cannot read the SIM number.)*

### 🛡 অন্যান্য উন্নতি
- বার্তা কিউতে সেভ করার সময় বিরল এককালীন ডেটাবেজ প্রতিযোগিতার (race) জন্য
  **রিট্রাই গার্ড** — কোল্ড স্টার্টেও কোনো বার্তা বাদ পড়বে না।
- সার্ভার 400 (ভ্যালিডেশন) দিলে বার্তা এখন "parked" অবস্থায় সংরক্ষিত থাকে,
  মুছে ফেলা হয় না; এবং একবারই জানানো হয়।
- পুরোনো ইনস্টল থেকে আপডেট করলে ডেটাবেজ স্বয়ংক্রিয়ভাবে মাইগ্রেট হয় —
  আগের সব অপেক্ষমাণ বার্তা অক্ষত থেকে আবার পাঠানোর চেষ্টা হবে।

---

## Server API — ২০২৬-০৯-১০ *(backend docs)*

### `/api/v1/status/devices` — ওয়ালেট ↔ ডিভাইস ম্যাপিং
- প্রতি ওয়ালেটের সাথে **সর্বশেষ যে ডিভাইসে সেই ওয়ালেটে টাকা এসেছে** সেটি ও তার `device_seconds_ago` ফেরত আসে।
- রেসপন্সে `devices[]` ও `wallets[]` দুটোই থাকে; ক্লায়েন্ট নিজে সময় দেখে পেমেন্ট নেবে কি না সিদ্ধান্ত নেয়।
- **`can_accept_payments` সরানো হয়েছে** — সার্ভার আর “রিসিভ করতে পারবে” বলে না।
- শুধু **API Token** গ্রহণযোগ্য (অ্যাপ License দিয়ে verify/status চলবে না)।
- বিস্তারিত: [docs/API.md](docs/API.md) · [docs/API.bn.md](docs/API.bn.md)

---



## v1.2.3 — ২০২৬-০৯-০৮

### 💳 ওয়ালেট কার্ড (নতুন!)
- লাইসেন্স ভেরিফিকেশনের পর অ্যাপ এখন সার্ভার থেকে আপনার **সব কানেক্টেড
  ওয়ালেটের** তথ্য পায় — **ওয়ালেটের নাম, ওয়ালেট লোগো (URL) ও নম্বর**।
  ড্যাশবোর্ডে প্রতিটি ওয়ালেটের জন্য আলাদা কার্ড দেখানো হয়। *(The app now
  receives every connected wallet — name, logo and number — and shows one
  card per wallet.)*
- **একই নম্বর একাধিক ওয়ালেটে থাকলেও** প্রত্যেকটি ওয়ালেটের জন্য আলাদা কার্ড
  ও আলাদা নম্বর এন্ট্রি দেখাবে — কিছুই বাদ পড়বে না।
- ওয়ালেট লোগো ডাউনলোড হয়ে ডিস্কে **ক্যাশ** হয় — পরেরবার ইন্টারনেট ছাড়াই
  সাথে সাথে দেখা যায়।

### 📶 প্রতি ওয়ালেটে সিম স্লট ডিটেকশন (নতুন!)
- সার্ভার থেকে আসা **ওয়ালেট নম্বর** ফোনের সিমগুলোর নম্বরের সাথে মিলিয়ে
  **সিম স্লট স্বয়ংক্রিয়ভাবে শনাক্ত** হয় — কার্ডে সবুজ রঙে "সিম ১/২ · অটো
  ডিটেক্ট" দেখাবে।
- ডুয়াল সিম ফোনে দুইটা ওয়ালেট যদি দুই সিমের সাথে মিলে যায়, **দুইটা সিম থেকেই
  SMS ফরওয়ার্ড হবে** — প্রতিটি বার্তা এখন সেই সিমের নম্বর বহন করে যেখানে সেটি
  আসলে এসেছে, তাই সার্ভার সঠিক ওয়ালেটে লেনদেন মিলাতে পারে।
- অটো-ডিটেক্ট ব্যর্থ হলে (অনেক ক্যারিয়ার নম্বর পড়তে দেয় না) কার্ডে সতর্কতা
  দেখাবে; **কার্ডে চাপ দিলেই ম্যানুয়ালি স্লট বাছা যায়** — অটো, সিম ১ বা সিম ২;
  চয়েস সংরক্ষিত থাকে। *(Tap any wallet card to pick its SIM slot manually —
  the choice is remembered.)*

### 🔔 নতুন আপডেটে অ্যালার্ট ডায়ালগ
- নতুন ভার্সন পাওয়া গেলে এখন **অ্যালার্ট ডায়ালগে** জানানো হয় — চেঞ্জলগসহ,
  সাথে সাথে "আপডেট করুন" বাটন। "পরে" চাপলে পরে আবার ড্যাশবোর্ড কার্ডে
  দেখা যাবে। প্রতি ভার্সনে একবারই ডায়ালগ আসে, বারবার বিরক্ত করবে না।

### 📝 লাইসেন্স আবেদন বাটন
- লাইসেন্স কী পেস্ট করার স্ক্রিনে **"চালু করুন"** বাটনের নিচে নতুন
  **"লাইসেন্স আবেদন করুন"** বাটন — চাপলেই লাইসেন্সের বিবরণ ও আবেদনের
  ডকুমেন্টেশন খুলবে ([docs/License.md](docs/License.md)), যেখান থেকে
  সরাসরি যোগাযোগ করে লাইসেন্স নেওয়া যাবে।

### 🎛 ছোট UI উন্নতি
- সব অনুমতি দেওয়া হলে পারমিশন কার্ড সংকুচিত হয় — এখন উপরের লাইনে
  **"অনুমতিসমূহ"**, নিচে আলাদা লাইনে **"সব অনুমতি দেওয়া হয়েছে"**; লেখা আর
  দুই লাইনে ভাঙবে না।
- ওয়েব ড্যাশবোর্ডে (মালিক + মার্চেন্ট) ওয়ালেট যোগ/এডিট ফর্মে **Wallet logo
  URL** ফিল্ড যুক্ত হয়েছে — এখানে সেট করা লোগোই অ্যাপের ওয়ালেট কার্ডে দেখাবে।
- সার্ভার আপডেট: লাইসেন্স যাচাইয়ের পর ওয়ালেট তালিকা অ্যাপে দেখানো হয়;
  `logo_url` ([docs/API.bn.md](docs/API.bn.md))।

---

## v1.2.2 — ২০২৬-০৯-০৮

### 📦 নতুন প্যাকেজ নাম (গুরুত্বপূর্ণ!)
- অ্যাপের প্যাকেজ আইডি এখন **`com.a2mbd3.paypilot`**। এটি ইনস্টল করলে আগের
  PayPilot-এর পাশাপাশি **নতুন আলাদা অ্যাপ** হিসেবে যুক্ত হবে —
  **নতুন অ্যাপে একই লাইসেন্স কী দিয়ে সাইন-ইন করুন, তারপর পুরোনো অ্যাপটি
  আনইনস্টল করে দিন।** লাইসেন্স, ডেটা ও সেটিংস সবই সার্ভারে সংরক্ষিত থাকে,
  তাই কিছুই হারাবেন না। *(Package renamed; installs side-by-side — sign in
  with the same license key, then remove the old app.)*

### ✨ নতুন ও উন্নতি
- **প্রোফাইল লাইভ সিঙ্ক** — মালিক সার্ভারে ব্যবসার লোগো, ব্যবসার নাম, ইমেইল বা
  ইউজারনেম বদলালেই অ্যাপ খুললে স্বয়ংক্রিয়ভাবে হালনাগাদ দেখাবে; আর নতুন করে
  অ্যাক্টিভেট করতে হবে না। *(Dashboard now re-syncs the merchant profile on
  every open — logo, business name, email, username.)*
- **লোগো ক্যাশিং** — ব্যবসার লোগো একবার ডাউনলোড হলে ডিস্কে সংরক্ষিত থাকে;
  পরেরবার ইন্টারনেট ছাড়াই সাথে সাথে দেখা যায় এবং ব্যাকগ্রাউন্ডে ফ্রেশ হয়।
- **ব্যক্তি নাম ফিল্ড বাদ** — মার্চেন্ট কার্ড এখন শুধু ব্যবসার নাম, ইউজারনেম ও
  ইমেইল দেখায়। *(Person-name row removed from the merchant card.)*
- **UI টেক্সট সামঞ্জস্য** — প্রতিটি লেখা এক লাইনেই থাকবে (লম্বা লেখা `…` দিয়ে
  ছোট হবে, দুই লাইনে ভাঙবে না); ভার্সন এখন নিচে **PayPilot 1.2.2 (5)**
  ফরম্যাটে দেখানো হয়; ইউজারনেমের আইকন ঠিক করা হয়েছে।
- ওয়েব ড্যাশবোর্ডে (মালিকের জন্য) নতুন কন্ট্রোল: প্রতি মার্চেন্টের **Wallets**
  ও **Devices** ম্যানেজমেন্ট, ব্যবসার নাম/লোগো এডিট; PayPilot API-র পাবলিক
  ডকুমেন্টেশন যুক্ত হয়েছে ([docs/API.bn.md](docs/API.bn.md))।

### 🛠 ঠিক করা হয়েছে
- কিছু ইমেজ হোস্ট লোগো লোড আটকে দিত — এখন ব্রাউজারের মতো User-Agent পাঠানো হয়।
- মালিক যেহেতু আগে থেকেই ব্যবসার নাম সেট করতে পারতেন না, সেটি ব্যাকএন্ড ও
  ওয়েব দুই জায়গাতেই যোগ করা হয়েছে।

### 📥 ইনস্টল নোট
- সার্টিফিকেট অপরিবর্তিত (Abdullah Al Mamun, Team CRX) — সরাসরি ইনস্টল করা যাবে।
- পুরোনো `com.teamcrx.paypilot` অ্যাপটি মাইগ্রেশনের পর আনইনস্টল করুন।

---

## v1.2.1 — ২০২৬-০৯-০৮

### 🛠 গুরুত্বপূর্ণ ফিক্স
- **স্টার্টআপ ক্র্যাশ সম্পূর্ণ ঠিক করা হয়েছে** — v1.2.0-তে ডেটা সুরক্ষা সংক্রান্ত
  একটি অভ্যন্তরীণ সেটআপ ত্রুটির কারণে অ্যাপ খোলার কয়েক সেকেন্ডের মধ্যেই বন্ধ হয়ে
  যাচ্ছিল। এখন থেকে অ্যাপ স্থিরভাবে চলবে। *(Fixed the v1.2.0 startup crash caused
  by an internal data-protection initialization flaw.)*

### ✨ নতুন
- **নতুন আপডেট সিস্টেম** — আপডেট এলে স্ক্রিনে এই `Changelog.md`-এর সর্বশেষ
  অংশ দেখানো হবে (Magisk মডিউল স্টাইলে)।
- **ক্র্যাশ রিপোর্ট সিস্টেম** — কোনো সমস্যা হলে অ্যাপ নিজেই নোটিফিকেশন দেখাবে;
  ড্যাশবোর্ডে **ভার্সন লেখাটিতে চেপে ধরলে** ডায়াগনস্টিক লগ দেখা ও কপি করা যাবে —
  সাপোর্টে পাঠানো এখন অনেক সহজ।
- আরও শক্তিশালী keep-alive: সার্ভিস ব্যর্থ হলে ক্র্যাশ-লুপের বদলে নীরবে থেমে
  ওয়াচডগ আবার চালু করবে; সংযোগ যাচাই/কিউ লুপ এখন কোনো অবস্থাতেই বন্ধ হয়ে যাবে না।
- ব্যবসার লোগো এখন স্মার্টলি ছোট করে নেওয়া হয় — বড় ছবিতেও অ্যাপ ধীর হবে না।

### 📥 ইনস্টল নোট
- **v1.2.0 থেকে:** সরাসরি ইনস্টল করুন (আনইনস্টল লাগবে না)।
- **v1.0.x থেকে:** আগে পুরনো ভার্সন আনইনস্টল করুন, তারপর ইনস্টল করুন
  (নতুন সার্টিফিকেট)।

---

## v1.2.0 — ২০২৬-০৯-০৮

> ⚠️ এই ভার্সনে একটি স্টার্টআপ ক্র্যাশ ছিল — v1.2.1 ইনস্টল করুন।

- নতুন সার্টিফিকেট (Abdullah Al Mamun / Team CRX) দিয়ে স্বাক্ষর
- প্রফেশনাল ড্যাশবোর্ড: মার্চেন্ট কার্ড (লোগো, ব্যবসার নাম, ইউজারনেম, ইমেইল),
  পারমিশন কার্ডে স্টেটাস কালার, সব পারমিশন দিলে কার্ড ভাঁজ হয়
- লাইসেন্স স্ক্রিনে পেস্ট বাটন + ফোন ঝাঁকিয়ে (shake) ইনপুট ক্লিয়ার
- সিম তথ্য: অটো-ডিটেকশন + ম্যানুয়াল স্লট সিলেকশন; বার্তার সাথে
  `receiver_number` ও `sim_slot` যায়
- সতর্কতা নোটিফিকেশন: সংযোগ বিচ্ছিন্ন হলে সাথে সাথে; টানা ৫ বার সংযোগ যাচাই
  ব্যর্থ হলে সর্বোচ্চ অগ্রাধিকারের অ্যালার্ট
- অনলাইন শর্তাবলি (অফলাইনে বিল্ট-ইন কপি)
- স্ট্রং এনক্রিপশন: ডিভাইসে সংবেদনশীল ডেটা এনক্রিপ্টেড স্টোরেজ
  ভল্ট (মাল্টি-স্টেপ সাইফারটেক্সট)
- ডার্ক মোড, R8 ফুল-মোড অবফাস্কেশন

---

## v1.1.0 — ২০২৬-০৯-০৭

- ক্র্যাশ ফিক্স + keep-alive সংযোগ উন্নয়ন

## v1.0.0 — প্রথম রিলিজ

- লাইসেন্স যাচাই, নিয়মিত সংযোগ যাচাই, SMS ক্যাপচার ও অফলাইন কিউ,
  সুরক্ষিত সংযোগ, অ্যাপের ভেতরে আপডেট চেক

---

### 🔗 লিংক
- ডাউনলোড: <https://github.com/A2MBD3/PayPilot/releases/latest>
- ম্যানিফেস্ট: <https://raw.githubusercontent.com/A2MBD3/PayPilot/main/PayPilot.json>
- সাপোর্ট: aam.abdullah1@hotmail.com · <https://a2mbd3.pages.dev>
