# PayPilot — Terms of Service & Privacy Policy

**Last updated: 2026-12-01 · Version 3.0**

Please read every term below carefully before using PayPilot. By pressing "I agree" in the app — or by continuing to use the PayPilot website at [paypilot.crxmod.top](https://paypilot.crxmod.top) — you accept these terms legally.

---

## 1. About PayPilot

PayPilot is a payment verification and notification platform for merchants who accept payments through mobile financial services (MFS) such as **bKash, Nagad and Rocket**. The PayPilot app forwards payment SMS arriving on your phone to the PayPilot server automatically, so transactions are verified and accounted in your merchant dashboard in real time.

The platform consists of:

- **PayPilot app (Android)** — runs on your receiving phone, forwards incoming SMS to the server over an encrypted channel.
- **PayPilot web dashboard** — [paypilot.crxmod.top](https://paypilot.crxmod.top), where you manage wallets, transactions, your plan and your account.
- **PayPilot API** — lets your own website verify a transaction ID with a single secure server-to-server call.

Only licensed merchant accounts can activate the app and use the service.

## 2. Accounts and sign-in

- The web dashboard supports two sign-in methods: **Google sign-in** and **email / username + password**.
- Google-created accounts can set a password later from **Me → Security** in the dashboard.
- Password resets are handled through the official Telegram bot **[@paypilot0bot](https://t.me/paypilot0bot)**. Never share your passwords or license keys with anyone claiming to be support — support never asks for them.

## 3. SMS collection and forwarding

- While monitoring is enabled the app captures **all incoming SMS** on the device — payment confirmations, OTPs, promotional and personal messages.
- Messages are sent to the official PayPilot server through an encrypted channel.
- Payment parsing, verification and accounting happen entirely on the server — nothing is parsed on the device.
- SIM slot / SIM number information is used only to match the message to the correct wallet on your account.

## 4. SIM / phone number information

To match payments to the right wallet, the app tries to detect the SIM numbers automatically, which requires the phone permission. If detection fails you can pick the SIM slot manually, and the app will warn you if it suspects a wrong selection. Your SIM number is used solely for wallet matching on your own account.

## 5. Data retention and privacy

- Payment-related SMS are stored as part of your transaction history.
- **Non-payment SMS are stored temporarily on the server and deleted automatically** (roughly 24 hours).
- We never sell or share your SMS data with third parties.
- Sensitive data on the device is stored encrypted (AES-256); other apps cannot read it.
- Support conversations through the Telegram bot are kept for quality purposes and can be deleted on request.

## 6. Plans, billing and subscriptions

- Every account has a **plan**: Free, Starter, Pro or Business. Plans define limits such as the maximum number of connected wallets and devices.
- Plan upgrades are requested from the dashboard (**Plans → Request upgrade**) and become active after payment is confirmed by the PayPilot owner.
- Paid plans are subscription-based for the displayed duration. Downgrade to Free happens automatically on expiry; your data is kept.
- Abuse of the service (fake transactions, licence sharing, attempts to bypass limits) can lead to suspension without refund.

## 7. Support PIN and customer care

- Every account gets a unique **Support PIN** (Me → Support in the dashboard).
- Contact customer care by sending your Support PIN to **[@paypilot0bot](https://t.me/paypilot0bot)** on Telegram — this connects you with the PayPilot team securely.
- The PIN proves your identity to support; treat it like a password.

## 8. Background service and notifications

- While enabled, PayPilot runs a visible foreground service so monitoring and the server connection stay alive in the background.
- The notification bar shows a small permanent notification while the service runs — this is required by Android policy and cannot be hidden.
- Connection problems raise immediate notifications; after 5 consecutive failures the alert is posted at maximum priority. License problems also raise alerts.
- On Android 13+ showing notifications requires your explicit permission; without it the service runs but you will not receive alerts.

## 9. Auto-start after reboot and battery

- If you leave monitoring on, the service restarts automatically after a phone reboot.
- For uninterrupted service the app requests a **battery optimization exemption**. Without it, battery savers may delay message delivery or show the device as offline.

## 10. License and device binding

- The app is activated with a **license key** issued per merchant account.
- The app generates a permanent device ID bound to the license. Sharing keys, reinstalling on unauthorized devices or abusing the license can cause it to be revoked.
- Regenerating a license immediately revokes the previous key.
- API tokens authorize your server to call the verification API. Keep them server-side only — never in frontend code or public repositories.

## 11. Updates

- The app checks for updates at cold start and offers them through the built-in updater (update metadata is served from this repository's `PayPilot.json`).
- An update marked **"must"** blocks the app until installed.
- If the signing certificate changes you must uninstall the old version before installing the new one.

## 12. Limitation of liability

- When a license is deactivated, access to the service ends.
- PayPilot is provided **"as is"**. Team-CRX / PayPilot is not liable for missed, delayed or undelivered messages, network problems, or business losses arising from such interruptions.
- These terms may be updated; the live online copy always applies. Continuing to use PayPilot after an update means accepting the new terms.

## 13. Contact

| Channel | Address |
|---|---|
| **Support bot (customer care)** | [t.me/paypilot0bot](https://t.me/paypilot0bot) |
| **Telegram** | [t.me/a2mbd3](https://t.me/a2mbd3) |
| **Email** | aam.abdullah1@hotmail.com |
| **Website** | [paypilot.crxmod.top](https://paypilot.crxmod.top) |

---

*© PayPilot / Team CRX — Proprietary software. Version 3.0 of these terms supersedes all previous versions.*
