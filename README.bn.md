<p align="center">
  <img src="docs/icon.png" width="120" alt="PayPilot logo"/>
</p>

<h1 align="center">PayPilot</h1>

<p align="center">
  <b>ওয়েবসাইটের জন্য স্বয়ংক্রিয় পেমেন্ট যাচাই</b><br/>
  bKash ও Nagad পেমেন্ট — আপনার নিজের সার্ভার থেকে একটা API কলেই নিশ্চিত করুন।
</p>

<p align="center">
  <a href="docs/API.bn.md"><img src="https://img.shields.io/badge/API-বাংলা-0ea5e9" alt="API BN"/></a>
  <a href="docs/API.md"><img src="https://img.shields.io/badge/API-English-2563EB" alt="API EN"/></a>
  <img src="https://img.shields.io/badge/license-Proprietary-red" alt="License"/>
</p>

<p align="center">
  <a href="#-কিভাবে-কাজ-করে">কিভাবে কাজ করে</a> ·
  <a href="#-লাইসেন্সিং">লাইসেন্সিং</a> ·
  <a href="docs/API.bn.md">API</a> ·
  <a href="README.md">🇬🇧 English</a>
</p>

---

## PayPilot কী?

PayPilot হলো বাংলাদেশের অনলাইন ব্যবসার জন্য **অটো পেমেন্ট চেক** সিস্টেম।

কাস্টমার মোবাইল ব্যাংকিং দিয়ে টাকা পাঠালে আপনার **প্রাইভেট সার্ভার** PayPilot-কে জিজ্ঞেস করে:

> “এই Transaction ID সত্যি কি এবং আগে ব্যবহার হয়নি তো?”

একটি সুরক্ষিত API কলেই উত্তর পাবেন — হাতে SMS মিলিয়ে দেখার দরকার নেই; অর্ডার অটোমেটিক সম্পন্ন করতে পারবেন।

---

## PayPilot প্ল্যাটফর্ম

| অংশ | ঠিকানা | কাজ |
|------|--------|-----|
| **ওয়েব ড্যাশবোর্ড** | [paypilot.crxmod.top](https://paypilot.crxmod.top) | Wallet, লেনদেন, প্ল্যান ও অ্যাকাউন্ট ম্যানেজমেন্ট — **Google** অথবা **ইমেইল + পাসওয়ার্ড** দিয়ে লগইন |
| **Android অ্যাপ** | [Releases](https://github.com/A2MBD3/PayPilot/releases/latest) | রিসিভ ফোনে বসে পেমেন্ট SMS তাৎক্ষণিক সার্ভারে পাঠায় (WebSocket, ব্যাটারি-বান্ধব) |
| **Verification API** | [docs/API.bn.md](docs/API.bn.md) | এক কলে TrxID ভেরিফাই + একবারের ক্লেইম |
| **কাস্টমার কেয়ার** | [t.me/paypilot0bot](https://t.me/paypilot0bot) | Telegram সাপোর্ট ডেস্ক — ড্যাশবোর্ডের Me → Support থেকে পাওয়া **Support PIN** দিয়ে নিজের অ্যাকাউন্ট শনাক্ত করে যোগাযোগ করুন |

**প্ল্যান ও Instant Pay:** প্রতিটি অ্যাকাউন্ট একটি প্ল্যানে চলে — **Free**, **Starter** (২৯৯৳/মাস), **Pro** (৭৯৯৳/মাস), **Business** (১৯৯৯৳/মাস), প্রতিটির wallet ও device লিমিট আলাদা। ড্যাশবোর্ডে **Upgrade plan** চেপে **bKash বা Nagad**-এ পেমেন্ট করুন — পেমেন্টের SMS ভেরিফাই হওয়ার সাথে সাথেই প্ল্যান **স্বয়ংক্রিয়ভাবে চালু** হয়ে যাবে; কোনো ম্যানুয়াল আপ্রুভালের অপেক্ষা নেই।

**পাসওয়ার্ড ভুলে গেছেন?** আপনার **Support PIN** নিয়ে [@paypilot0bot](https://t.me/paypilot0bot)-এ সাপোর্ট টিমের সাথে যোগাযোগ করুন — এজেন্ট অ্যাকাউন্ট যাচাই করে নতুন পাসওয়ার্ড সেট করতে সাহায্য করবে। Support PIN শুধু সাপোর্টে আপনার অ্যাকাউন্ট **শনাক্ত** করে; এটি পাসওয়ার্ড নয় এবং কোনো প্রবেশাধিকার দেয় না।

---

## কিভাবে কাজ করে

```
কাস্টমার পেমেন্ট করে (bKash / Nagad)
        ↓
ওয়েবসাইটে TrxID দেয়
        ↓
আপনার ব্যাকএন্ড  ── POST /api/v1/verify ──►  PayPilot
        ↓
PayPilot একবারের জন্য কনফার্ম করে
        ↓
আপনার সার্ভার প্রোডাক্ট/সার্ভিস ডেলিভার করে
```

- রিকোয়েস্ট **শুধু আপনার সার্ভার** থেকে যাবে — ব্রাউজার/ক্লায়েন্ট সাইড নয়।
- সফল চেক হলে সেই TrxID **একবারই** ব্যবহার হয় (আবার চাইলে `ALREADY_USED`)।
- চাইলে amount মিলিয়ে অতিরিক্ত নিরাপত্তা নিতে পারেন।

বিস্তারিত: **[API ডকুমেন্টেশন](docs/API.bn.md)**

---

## লাইসেন্সিং

PayPilot একটি **লাইসেন্সভিত্তিক** পণ্য।

| লাইসেন্স | কাজ |
|----------|-----|
| **App license** | রিসিভ ফোনে অ্যাপ চালু করে |
| **API token** | আপনার সার্ভার থেকে পেমেন্ট ভেরিফাই করার অনুমতি |

- প্রতি মার্চেন্ট অ্যাকাউন্ট অনুযায়ী ইস্যু হয়  
- নতুন কী বানালে **আগেরটা সাথে সাথে বাতিল**  
- API token শুধু সার্ভারে রাখুন — ফ্রন্টএন্ড বা পাবলিক রিপোতে নয়  

আরও: [License](docs/License.md) · [শর্তাবলি](PayPilot_TC.md)

---

## নিরাপত্তা (সংক্ষেপ)

- শুধু **API token** দিয়ে HTTPS-এ verify  
- একই TrxID দিয়ে দ্বিগুণ ক্লেইম সম্ভব নয়  
- ঐচ্ছিক amount ম্যাচ  

---

## যোগাযোগ

| | |
|--|--|
| **সাপোর্ট বট** | [t.me/paypilot0bot](https://t.me/paypilot0bot) — দ্রুততম, Support PIN ব্যবহার করুন |
| **ইমেইল** | [aam.abdullah1@hotmail.com](mailto:aam.abdullah1@hotmail.com) |
| **টেলিগ্রাম** | [t.me/a2mbd3](https://t.me/a2mbd3) |
| **ফেসবুক** | [facebook.com/a2mbd3](https://facebook.com/a2mbd3) |
| **GitHub** | [github.com/A2MBD3](https://github.com/A2MBD3) |

লাইসেন্স ও অ্যাকাউন্টের জন্য উপরের যেকোনো মাধ্যমে যোগাযোগ করুন।

---

<p align="center">
  <sub>© PayPilot · Proprietary · ওপেন সোর্স নয়</sub>
</p>
