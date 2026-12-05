# PayPilot Web Frontend (clean source)

এই ডিরেক্টরিতে `paypilot.crxmod.top` সাইটের **ক্লিন সোর্স কোড** থাকে।
cPanel-এ যে JS ফাইল লাইভ আছে সেটা এই সোর্স থেকে bundle + obfuscate করে বসানো হয়
(cPanel-এ obfuscated, repo-তে ক্লিন)।

## ফাইল

| ফাইল | কাজ |
| --- | --- |
| `index.html` | মেইন সাইট (login + dashboard shell + `?pair=` popup host) |
| `config.js` | API base, Google client id, Telegram links |
| `js/app.js` | সম্পূর্ণ ফ্রন্টএন্ড লজিক — dashboard, login, Google flow, এবং in-page **app-auth popup** (`?pair=…` → login-first → confirmation window: profile + device info + Approve/Deny) |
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
