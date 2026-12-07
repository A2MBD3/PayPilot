import {
  api, clearSession, esc, fmtDate, fmtDateShort, getToken, getUser,
  isSessionValid, money, roleFromToken, setSession, toast, touchActivity,
} from './api.js?v=2026120601';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

const DEFAULT_AVATAR =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64' fill='none'%3E%3Crect width='64' height='64' rx='32' fill='%2327272a'/%3E%3Ccircle cx='32' cy='24' r='12' fill='%2352525b'/%3E%3Cpath d='M8 56c0-12 10.7-20 24-20s24 8 24 20' fill='%2352525b'/%3E%3C/svg%3E";

const ICONS = {
  home: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5C15 14.17 10.33 13 8 13zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>',
  pay: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.65 10C11.83 7.67 9.61 6 7 6c-3.31 0-6 2.69-6 6s2.69 6 6 6c2.61 0 4.83-1.67 5.65-4H17v4h4v-4h2v-4H12.65zM7 14c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z"/></svg>',
  sms: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.17L4 17.17V4h16v12z"/></svg>',
  device: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17 1.01L7 1c-1.1 0-2 .9-2 2v18c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V3c0-1.1-.9-1.99-2-1.99zM17 19H7V5h10v14z"/></svg>',
  wallet: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 18H3a2 2 0 01-2-2V8a2 2 0 012-2h1V5a1 1 0 012 0v1h12V5a1 1 0 012 0v1h1a2 2 0 012 2v2h-6.5a2.5 2.5 0 000 5H23v1a2 2 0 01-2 2zm0-5h-6.5a.5.5 0 010-1H21V8H3v8h18v-3z"/></svg>',
  me: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>',
  audit: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zm4 18H6V4h7v5h5v11zM8 12h8v2H8v-2zm0 4h8v2H8v-2zm0-8h5v2H8V8z"/></svg>',
  plans: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>',
  support: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-7 12h-2v-2h2v2zm0-4h-2V6h2v4z"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 10c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm12 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm-6 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/></svg>',
};

const PAGE_KEY = 'paypilot_last_page';
const IMP_BACKUP_KEY = 'paypilot_owner_backup';

const state = {
  role: null,
  page: 'overview',
  impersonating: false,
  users: [],
  usersOptions: [],
  usersPage: 1,
  usersPages: 1,
  usersTotal: 0,
  usersQ: '',
  usersStatus: '',
  usersPlan: '',
  usersSelected: new Set(),
  filters: {
    smsUser: 'all',
    smsApp: 'all',
    smsStatus: 'all',
    payStatus: '',
    payUser: 'all',
    paySearch: '',
  },
  payItems: [],
  binance: null,
  binanceAt: 0,
};

function showLogin() {
  $('#login-view').classList.remove('hidden');
  $('#app-view').classList.add('hidden');
}
function showApp() {
  $('#login-view').classList.add('hidden');
  $('#app-view').classList.remove('hidden');
}

function navForRole(role) {
  if (role === 'owner') {
    return [
      { id: 'overview', label: 'Home', icon: ICONS.home },
      { id: 'users', label: 'Accounts', icon: ICONS.users },
      { id: 'plans', label: 'Plans', icon: ICONS.plans },
      { id: 'transactions', label: 'Txn', icon: ICONS.pay },
      { id: 'support', label: 'Support', icon: ICONS.support },
      { id: 'wallets', label: 'Wallets', icon: ICONS.wallet },
      { id: 'notifications', label: 'SMS', icon: ICONS.sms },
      { id: 'audit', label: 'Audit', icon: ICONS.audit },
      { id: 'settings', label: 'Me', icon: ICONS.me },
    ];
  }
  return [
    { id: 'overview', label: 'Home', icon: ICONS.home },
    { id: 'transactions', label: 'Txn', icon: ICONS.pay },
    { id: 'authz', label: 'Auth', icon: ICONS.audit },
    { id: 'apps', label: 'Wallet', icon: ICONS.wallet },
    { id: 'settings', label: 'Me', icon: ICONS.me },
  ];
}

const MOBILE_NAV_MAX = 4;

function openMoreSheet() {
  const sheet = $('#more-sheet');
  if (!sheet) return;
  sheet.classList.remove('hidden');
  $('#more-backdrop')?.addEventListener('click', closeMoreSheet, { once: true });
}

function closeMoreSheet() {
  $('#more-sheet')?.classList.add('hidden');
}


function allowedPagesForRole(role) {
  return navForRole(role).map((n) => n.id);
}

function readSavedPage(role) {
  try {
    const saved = localStorage.getItem(PAGE_KEY) || '';
    const allowed = allowedPagesForRole(role);
    if (saved && allowed.includes(saved)) return saved;
  } catch (_) {}
  return 'overview';
}

function savePage(page) {
  try {
    if (page) localStorage.setItem(PAGE_KEY, page);
  } catch (_) {}
}

function avatarUrl(user) {
  return (user && user.avatar_url) || DEFAULT_AVATAR;
}

function renderShell() {
  const user = getUser() || {};
  state.role = user.role || roleFromToken(getToken()) || state.role || 'user';
  $('#profile-name').textContent = user.name || user.username || '—';
  $('#profile-role').textContent = state.role === 'owner' ? 'Owner' : (state.impersonating ? 'Merchant (viewing)' : 'Merchant');
  const img = $('#header-avatar');
  img.src = avatarUrl(user);
  img.onerror = () => { img.onerror = null; img.src = DEFAULT_AVATAR; };

  const nav = navForRole(state.role);
  const navHtml = nav.map((n) => `
    <a href="#" data-page="${n.id}" class="${state.page === n.id ? 'active' : ''}">
      ${n.icon}<span>${n.label}</span>
    </a>`);

  // Mobile: first N items + a More sheet for the rest
  const primary = nav.slice(0, MOBILE_NAV_MAX);
  const rest = nav.slice(MOBILE_NAV_MAX);
  let mobileHtml = primary.map((n) => `
    <a href="#" data-page="${n.id}" class="${state.page === n.id ? 'active' : ''}">
      ${n.icon}<span>${n.label}</span>
    </a>`).join('');
  if (rest.length) {
    mobileHtml += `<a href="#" data-more="1" class="${rest.some((n) => n.id === state.page) ? 'active' : ''}">${ICONS.more}<span>More</span></a>`;
  }
  $('#bottom-nav').innerHTML = mobileHtml;
  const moreLinks = $('#more-links');
  if (moreLinks) moreLinks.innerHTML = navHtml.join('');
  // Desktop sidebar mirrors the full nav
  const sideLinks = $('#side-links');
  if (sideLinks) sideLinks.innerHTML = navHtml.join('');
  $$('#bottom-nav a[data-page], #side-links a, #more-links a').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      closeMoreSheet();
      navigate(a.dataset.page);
    });
  });
  $$('#bottom-nav a[data-more]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      openMoreSheet();
    });
  });

  // Impersonation banner
  const banner = $('#imp-banner');
  if (banner) {
    const active = state.impersonating && state.role === 'user';
    banner.classList.toggle('hidden', !active);
    document.body.classList.toggle('has-imp', active);
    if (active) {
      $('#imp-name').textContent = user.name || user.username || 'merchant';
      $('#imp-exit')?.addEventListener('click', exitImpersonation, { once: true });
    }
  }
}

async function handleLogin(e) {
  e.preventDefault();
  const alert = $('#login-alert');
  alert.classList.add('hidden');
  const username = $('#login-username').value.trim();
  const password = $('#login-password').value;
  const btn = $('#login-btn');
  btn.disabled = true;
  btn.textContent = 'Signing in…';
  try {
    const { ok, body } = await api('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    if (!ok || !body?.data?.token) {
      alert.classList.remove('hidden');
      alert.className = 'alert alert-error';
      alert.textContent = body?.message || 'Login failed';
      return;
    }
    applyLoginData(body.data);
  } catch {
    alert.classList.remove('hidden');
    alert.className = 'alert alert-error';
    alert.textContent = 'Cannot reach server';
  } finally {
    btn.disabled = false;
    btn.textContent = 'Sign in';
  }
}

function applyLoginData(data) {
  try {
    if (sessionStorage.getItem(APP_BRIDGE_KEY) === '1' && data && data.token) {
      // App bridge (password path): fresh session is set below, then hand
      // control back to the PayPilot app instead of opening the dashboard.
      setSession(data.token, data.user || data.owner || {});
      sessionStorage.removeItem(APP_BRIDGE_KEY);
      appBridgeHandle(data);
      return;
    }
  } catch (_) {}
  const token = data.token;
  const u = Object.assign(
    {},
    data.user || data.owner || {},
    { role: data.role || (data.owner ? 'owner' : null) || roleFromToken(token) }
  );
  if (!u.name) u.name = u.username || 'User';
  if (!u.role) u.role = roleFromToken(token) || 'user';
  // fresh sign-in always ends any impersonation state
  try { localStorage.removeItem(IMP_BACKUP_KEY); } catch (_) {}
  state.impersonating = false;
  state.usersOptions = []; // re-fetch account options for the new role
  plansCache = null;
  setSession(token, u);
  state.role = u.role;
  showApp();
  renderShell();
  navigate(readSavedPage(state.role));
}

/* ── Google sign-in ─────────────────────────────────────────── */

const GOOGLE_STATE_KEY = 'paypilot_google_state';
const APP_PAIR_POLL_KEY = 'paypilot_pair_poll';
const APP_BRIDGE_KEY = 'paypilot_app_bridge';

function buildGoogleAuthUrl() {
  const clientId = window.PAYPILOT_GOOGLE_CLIENT_ID;
  if (!clientId) return null;
  const state = Array.from(crypto.getRandomValues(new Uint8Array(16)))
    .map((b) => b.toString(16).padStart(2, '0')).join('');
  try { sessionStorage.setItem(GOOGLE_STATE_KEY, state); } catch (_) {}
  const p = new URLSearchParams({
    client_id: clientId,
    redirect_uri: location.origin,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    prompt: 'select_account',
    include_granted_scopes: 'true',
  });
  return 'https://accounts.google.com/o/oauth2/v2/auth?' + p.toString();
}

function startGoogleLogin() {
  const url = buildGoogleAuthUrl();
  if (!url) return;
  window.location.href = url;
}

async function handleGoogleCallback(code, state) {
  const alert = $('#login-alert');
  const btn = $('#google-btn');
  let stored = null;
  let appBridge = false;
  try {
    stored = sessionStorage.getItem(GOOGLE_STATE_KEY);
    appBridge = sessionStorage.getItem(APP_BRIDGE_KEY) === '1';
    sessionStorage.removeItem(APP_BRIDGE_KEY);
  } catch (_) {}
  try { sessionStorage.removeItem(GOOGLE_STATE_KEY); } catch (_) {}
  if (!stored || stored !== state) {
    if (alert) { alert.classList.remove('hidden'); alert.className = 'alert alert-error'; alert.textContent = 'Google sign-in expired. Please try again.'; }
    return;
  }
  if (btn) { btn.disabled = true; }
  try {
    const { ok, body } = await api('/api/v1/auth/google/token', {
      method: 'POST',
      body: JSON.stringify({ code, redirect_uri: location.origin, client: appBridge ? 'app' : 'web' }),
    });
    if (!ok || !body?.data?.token) {
      if (alert) { alert.classList.remove('hidden'); alert.className = 'alert alert-error'; alert.textContent = body?.message || 'Google sign-in failed'; }
      return;
    }
    if (appBridge) {
      // Android app bridge: persist the fresh session, then hand the app
      // its account token back via deep link (after pairing claim if any).
      setSession(body.data.token, body.data.user || body.data.owner || {});
      appBridgeHandle(body.data);
      return;
    }
    applyLoginData(body.data);
  } catch {
    if (alert) { alert.classList.remove('hidden'); alert.className = 'alert alert-error'; alert.textContent = 'Cannot reach server'; }
  } finally {
    if (btn) btn.disabled = false;
  }
}

/* v1.9.0 app bridge: claim a pending device pairing (if any), then open the
   in-page confirmation popup. Runs for BOTH the Google and the password path. */
async function appBridgeHandle(data) {
  let poll = '';
  try { poll = sessionStorage.getItem(APP_PAIR_POLL_KEY) || ''; sessionStorage.removeItem(APP_PAIR_POLL_KEY); } catch (_) {}
  if (poll) {
    // Session is already set above — the confirmation popup shows immediately
    openAppAuthPopup(poll);
    return;
  }
  showAppAuthReturn(data);
}

/** Success screen after the APK bridge sign-in: deep link back to the app. */
function showAppAuthReturn(data, warnMessage) {
  const token = data.token || '';
  const name = data.user?.name || 'merchant';
  const warnHtml = warnMessage
    ? `<div class="alert alert-error" style="margin-bottom:14px;text-align:left">${esc(warnMessage)}</div>`
    : '';
  const deep = `paypilot://auth?token=${encodeURIComponent(token)}&name=${encodeURIComponent(name)}`;
  const view = $('#app-view');
  const login = $('#login-view');
  if (view) view.classList.add('hidden');
  if (login) {
    login.classList.remove('hidden');
    const card = login.querySelector('.login-card');
    if (card) {
      card.innerHTML = `
        <div class="login-brand">
          <div class="login-logo" aria-hidden="true">
            <svg viewBox="0 0 48 48" width="52" height="52" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="48" height="48" rx="12" fill="#0B1120"/>
              <g transform="scale(0.44444)">
                <path fill="#10B981" d="M54,26L34,34.5v14.1c0,12.9 8.6,25 20,28.4c11.4,-3.4 20,-15.5 20,-28.4V34.5L54,26z"/>
                <path fill="#0B1120" d="M44,46l24,-6l-8.5,21l-4.5,-8l-8,4l3.4,-7.4z"/>
                <path stroke="#0B1120" stroke-width="2.6" fill="none" d="M43.5,52.5l6,6l9.5,-11"/>
              </g>
            </svg>
          </div>
          <h1>Signed in</h1>
          <p>Welcome back, ${esc(name)} — returning to the PayPilot app…</p>
        </div>
        ${warnHtml}
        <div class="alert alert-success" style="margin-bottom:12px">You can close this browser tab if the app does not open automatically.</div>
        <a class="btn btn-primary btn-block" href="${esc(deep)}" style="margin-bottom:10px">Open PayPilot app</a>
        <button type="button" class="btn btn-ghost btn-block" id="bridge-copy">Copy access key instead</button>`;
      $('#bridge-copy')?.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(token);
          toast('Access key copied');
        } catch { toast('Copy failed', 'error'); }
      });
    }
  }
  window.location.href = deep;
}

/** Detect Google OAuth redirect (?code=…&state=…). Returns true if handled. */
function maybeHandleGoogleRedirect() {
  try {
    const p = new URLSearchParams(location.search);
    const code = p.get('code');
    const state = p.get('state');
    if (!code || !state) return false;
    history.replaceState(null, '', location.pathname);
    handleGoogleCallback(code, state);
    return true;
  } catch (_) { return false; }
}

/* ═══════════════════════════════════════════════════════════════════════
   App auth popup (v1.9.0) — replaces the separate app-auth.html page.
   When the URL carries ?pair=… (opened from the Android app), the main
   site shows a centered popup:
     pair/info → expired / rejected / approved views →
     pending → (no session? standard login inside the popup :
     confirmation window: Account profile + Device info + Approve/Deny) →
     claim/reject → deep link back to the app.
   ═══════════════════════════════════════════════════════════════════════ */

const APPAUTH_VIEWS = ['pp-boot', 'pp-login', 'pp-confirm', 'pp-approved', 'pp-denied', 'pp-expired'];
let appAuthState = { poll: '', device: null, code: '', profile: null };

function ensureAppAuthModal() {
  let root = document.getElementById('pp-authpop');
  if (root) return root;
  root = document.createElement('div');
  root.id = 'pp-authpop';
  root.innerHTML = `
    <div class="ppap-backdrop"></div>
    <div class="ppap-card" role="dialog" aria-modal="true" aria-labelledby="ppap-title">
      <button type="button" class="ppap-close" id="ppap-close" aria-label="Close">×</button>
      <div class="ppap-logo" aria-hidden="true">
        <svg viewBox="0 0 48 48" width="54" height="54">
          <rect width="48" height="48" rx="12" fill="#0B1120" stroke="#1E2A44"/>
          <g transform="scale(0.44444)">
            <path fill="#10B981" d="M54,26L34,34.5v14.1c0,12.9 8.6,25 20,28.4c11.4,-3.4 20,-15.5 20,-28.4V34.5L54,26z"/>
            <path fill="#0B1120" d="M44,46l24,-6l-8.5,21l-4.5,-8l-8,4l3.4,-7.4z"/>
            <path stroke="#0B1120" stroke-width="2.6" fill="none" d="M43.5,52.5l6,6l9.5,-11"/>
          </g>
        </svg>
      </div>
      <h2 id="ppap-title">PayPilot</h2>
      <p class="ppap-sub" id="ppap-sub">Connecting to the PayPilot app…</p>
      <div id="ppap-alert" class="alert alert-error hidden" role="alert"></div>

      <div id="pp-boot" class="ppap-view">
        <div class="ppap-spinner" aria-hidden="true"></div>
      </div>

      <div id="pp-login" class="ppap-view hidden">
        <form id="ppap-login-form" novalidate>
          <div class="ppap-fld">
            <label for="ppap-user">Email or username</label>
            <input id="ppap-user" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" />
          </div>
          <div class="ppap-fld">
            <label for="ppap-pass">Password</label>
            <div class="pw-wrap">
              <input id="ppap-pass" type="password" autocomplete="current-password" />
              <button type="button" id="ppap-pw-toggle" class="pw-toggle" aria-label="Show password">Show</button>
            </div>
          </div>
          <button type="submit" id="ppap-login-btn" class="btn btn-primary ppap-cta">Sign in</button>
        </form>
        <div class="login-divider"><span>or</span></div>
        <button type="button" id="ppap-google" class="btn btn-google ppap-cta" aria-label="Continue with Google">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.57 5.57 0 0 1-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A11.99 11.99 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.27 14.29A7.2 7.2 0 0 1 4.89 12c0-.8.14-1.57.38-2.29V6.62H1.29a12 12 0 0 0 0 10.76l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.69 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z"/></svg>
          <span>Continue with Google</span>
        </button>
        <p class="ppap-note">Your Google account becomes your PayPilot account — the same one you use on paypilot.crxmod.top.</p>
        <a class="ppap-cancel" href="paypilot://open">Cancel and open the app</a>
      </div>

      <div id="pp-confirm" class="ppap-view hidden">
        <div class="ppap-profile">
          <div class="ppap-avatar" id="ppap-avatar">?</div>
          <div class="ppap-pf-text">
            <div class="ppap-pf-name" id="ppap-name">—</div>
            <div class="ppap-pf-mail" id="ppap-mail">—</div>
          </div>
          <span class="ppap-chip" id="ppap-plan">—</span>
        </div>
        <div class="ppap-device">
          <div class="ppap-device-title">Device requesting access</div>
          <div class="ppap-row"><span>Device</span><b id="ppap-dv-name">—</b></div>
          <div class="ppap-row"><span>Android</span><b id="ppap-dv-android">—</b></div>
          <div class="ppap-row"><span>PayPilot app</span><b id="ppap-dv-app">—</b></div>
          <div class="ppap-code">Pairing code <b id="ppap-code">— — — — — —</b><br>match it with the code shown in your app.</div>
        </div>
        <button type="button" id="ppap-approve" class="btn btn-primary ppap-cta">Approve device</button>
        <button type="button" id="ppap-deny" class="btn btn-danger ppap-cta">Deny</button>
        <a class="ppap-cancel" href="paypilot://open">Cancel and open the app</a>
      </div>

      <div id="pp-approved" class="ppap-view hidden">
        <div class="ppap-mark ok"><svg viewBox="0 0 24 24" width="26" height="26"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg></div>
        <h2>Device approved</h2>
        <p class="ppap-sub" id="ppap-approved-sub">Signing the PayPilot app in…</p>
        <a class="btn btn-primary ppap-cta" href="paypilot://open">Open the app</a>
      </div>

      <div id="pp-denied" class="ppap-view hidden">
        <div class="ppap-mark bad"><svg viewBox="0 0 24 24" width="26" height="26"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M6 6l12 12M18 6L6 18"/></svg></div>
        <h2>Request denied</h2>
        <p class="ppap-sub">The device was not signed in. The app shows “Login rejected” — you can close this page.</p>
        <a class="btn btn-ghost ppap-cta" href="paypilot://open">Back to the app</a>
      </div>

      <div id="pp-expired" class="ppap-view hidden">
        <div class="ppap-mark exp"><svg viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M12 7v5l3 2"/></svg></div>
        <h2>Request expired</h2>
        <p class="ppap-sub">This connection request is no longer valid. Open the PayPilot app and start again.</p>
        <a class="btn btn-ghost ppap-cta" href="paypilot://open">Open the app</a>
      </div>
    </div>`;
  document.body.appendChild(root);
  document.body.classList.add('ppap-open');
  return root;
}

function closeAppAuthPopup() {
  const root = document.getElementById('pp-authpop');
  if (root) root.remove();
  document.body.classList.remove('ppap-open');
}

function ppapShow(view) {
  const root = document.getElementById('pp-authpop');
  if (!root) return;
  APPAUTH_VIEWS.forEach((v) => {
    const el = root.querySelector('#' + v);
    if (el) el.classList.toggle('hidden', v !== view);
  });
}

function ppapTitle(t, s) {
  const root = document.getElementById('pp-authpop');
  if (!root) return;
  const T = root.querySelector('#ppap-title'), S = root.querySelector('#ppap-sub');
  if (T) T.textContent = t;
  if (S) S.textContent = s || '';
}

function ppapFail(msg, kind) {
  const box = document.querySelector('#ppap-alert');
  if (!box) return;
  box.classList.remove('hidden');
  box.className = 'alert ' + (kind === 'ok' ? 'alert-success' : 'alert-error');
  box.textContent = msg;
}

function ppapClearAlert() {
  const box = document.querySelector('#ppap-alert');
  if (box) box.classList.add('hidden');
}

function ppapOpenAppSoon() {
  setTimeout(() => { try { window.location.href = 'paypilot://open'; } catch (_) {} }, 700);
}

function ppapViewExpired() {
  ppapTitle('Connection request', 'This request is no longer available.');
  ppapShow('pp-expired');
}

function ppapViewDenied() {
  ppapTitle('Request denied', 'The device was not signed in.');
  ppapShow('pp-denied');
}

function ppapViewApproved(already) {
  const sub = document.getElementById('ppap-approved-sub');
  if (sub) sub.textContent = already
    ? 'This device was already approved — returning to the app…'
    : 'Signing the PayPilot app in…';
  ppapTitle('All set', 'The PayPilot app is signed in.');
  ppapShow('pp-approved');
  ppapOpenAppSoon();
}

function ppapFillProfile(p) {
  const name = (p && (p.name || p.username)) || 'Account';
  const mail = (p && (p.email || p.username)) || '';
  const plan = p && p.plan && p.plan.name ? p.plan.name : 'Merchant';
  const $id = (i) => document.getElementById(i);
  if ($id('ppap-name')) $id('ppap-name').textContent = name;
  if ($id('ppap-mail')) $id('ppap-mail').textContent = mail;
  if ($id('ppap-plan')) $id('ppap-plan').textContent = plan;
  if ($id('ppap-avatar')) $id('ppap-avatar').textContent = (String(name).trim()[0] || 'P').toUpperCase();
}

function ppapFillDevice() {
  const d = appAuthState.device || {};
  const $id = (i) => document.getElementById(i);
  if ($id('ppap-dv-name')) $id('ppap-dv-name').textContent = (d.name || d.model) || 'Unknown device';
  if ($id('ppap-dv-android')) $id('ppap-dv-android').textContent = d.android || '—';
  if ($id('ppap-dv-app')) $id('ppap-dv-app').textContent = d.app ? ('v' + String(d.app).replace(/^v/, '')) : '—';
  if ($id('ppap-code')) $id('ppap-code').textContent = appAuthState.code ? String(appAuthState.code).split('').join(' ') : '— — — — — —';
}

function ppapViewConfirm() {
  ppapClearAlert();
  ppapTitle('Connect the app?', 'A PayPilot device wants to sign in with your account.');
  ppapFillProfile(appAuthState.profile || getUser());
  ppapFillDevice();
  const btn = document.getElementById('ppap-approve');
  const deny = document.getElementById('ppap-deny');
  if (btn) { btn.disabled = false; btn.textContent = 'Approve device'; }
  if (deny) { deny.disabled = false; deny.textContent = 'Deny'; }
  ppapShow('pp-confirm');
}

function ppapViewLogin() {
  ppapClearAlert();
  const dname = appAuthState.device && (appAuthState.device.name || appAuthState.device.model)
    ? String(appAuthState.device.name || appAuthState.device.model) : '';
  ppapTitle('Sign in to PayPilot', dname
    ? `Sign in to connect “${dname}” to your PayPilot account.`
    : 'Sign in to connect the PayPilot app to your account.');
  const btn = document.getElementById('ppap-login-btn');
  if (btn) { btn.disabled = false; btn.textContent = 'Sign in'; }
  ppapShow('pp-login');
  try {
    const u = document.getElementById('ppap-user');
    const p = document.getElementById('ppap-pass');
    if (u && u.value) p && p.focus(); else u && u.focus();
  } catch (_) {}
}

async function ppapRoute() {
  if (!isSessionValid()) { ppapViewLogin(); return; }
  // refresh profile; fall back to cached user
  const { ok, status, body } = await api('/api/v1/auth/me');
  if (status === 401 || body?.code === 'TOKEN_REVOKED') {
    clearSession();
    ppapViewLogin();
    return;
  }
  const data = ok && body?.data ? body.data : null;
  if (data && data.role === 'owner') {
    clearSession();
    ppapFail('Merchant accounts only — the PayPilot app signs in with a merchant account. Sign in again.');
    ppapViewLogin();
    return;
  }
  if (data) {
    appAuthState.profile = data;
    try { localStorage.setItem(USER_KEY, JSON.stringify(data)); } catch (_) {}
  } else {
    appAuthState.profile = getUser();
  }
  ppapViewConfirm();
}

async function openAppAuthPopup(poll) {
  appAuthState = { poll, device: null, code: '', profile: null };
  ensureAppAuthModal();
  ppapShow('pp-boot');
  ppapTitle('PayPilot', 'Connecting to the PayPilot app…');

  const { status, body } = await api('/api/v1/auth/pair/info?poll=' + encodeURIComponent(poll));
  if (status === 404) { ppapViewExpired(); return; }
  const d = body && body.success ? body.data : null;
  if (!d) { ppapViewExpired(); return; }
  if (d.status === 'rejected') { ppapViewDenied(); return; }
  if (d.status === 'approved') { ppapViewApproved(true); return; }
  if (d.status === 'pending') {
    appAuthState.device = d.device || null;
    appAuthState.code = d.code || '';
    ppapRoute();
    return;
  }
  ppapViewExpired();
}

function bindAppAuthPopup() {
  document.addEventListener('click', (ev) => {
    const root = document.getElementById('pp-authpop');
    if (!root) return;
    if (ev.target.closest('#ppap-close')) { closeAppAuthPopup(); return; }
    if (ev.target.closest('.ppap-backdrop')) { closeAppAuthPopup(); return; }
  });

  document.addEventListener('submit', (ev) => {
    const form = ev.target;
    if (!form || form.id !== 'ppap-login-form') return;
    ev.preventDefault();
    const uEl = document.getElementById('ppap-user');
    const pEl = document.getElementById('ppap-pass');
    const btn = document.getElementById('ppap-login-btn');
    const u = (uEl?.value || '').trim();
    const p = pEl?.value || '';
    if (!u || !p) { ppapFail('Enter your email/username and password.'); return; }
    if (btn) { btn.disabled = true; btn.textContent = 'Signing in…'; }
    (async () => {
      const { ok, body } = await api('/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username: u, password: p }),
      });
      const data = ok && body?.data ? body.data : null;
      if (!data || !data.token) {
        if (btn) { btn.disabled = false; btn.textContent = 'Sign in'; }
        ppapFail(body?.message || 'Invalid email/username or password. If you created the account with Google, use Continue with Google.');
        return;
      }
      if (data.role === 'owner' || (data.user && data.user.role === 'owner')) {
        if (btn) { btn.disabled = false; btn.textContent = 'Sign in'; }
        ppapFail('Merchant accounts only — the PayPilot app signs in with a merchant account.');
        return;
      }
      setSession(data.token, data.user || {});
      try { localStorage.setItem(USER_KEY, JSON.stringify(data.user || {})); } catch (_) {}
      ppapRoute();
    })();
  });

  document.addEventListener('click', (ev) => {
    if (ev.target.closest('#ppap-pw-toggle')) {
      const f = document.getElementById('ppap-pass');
      const t = document.getElementById('ppap-pw-toggle');
      if (!f || !t) return;
      const showPw = f.type === 'password';
      f.type = showPw ? 'text' : 'password';
      t.textContent = showPw ? 'Hide' : 'Show';
      return;
    }
    if (ev.target.closest('#ppap-google')) {
      const clientId = window.PAYPILOT_GOOGLE_CLIENT_ID;
      if (!clientId) { ppapFail('Google sign-in is not configured.'); return; }
      try {
        sessionStorage.setItem(APP_BRIDGE_KEY, '1');
        sessionStorage.setItem(APP_PAIR_POLL_KEY, appAuthState.poll || '');
      } catch (_) {}
      const url = buildGoogleAuthUrl();
      if (url) window.location.href = url;
      return;
    }
    if (ev.target.closest('#ppap-approve')) {
      const btn = document.getElementById('ppap-approve');
      const deny = document.getElementById('ppap-deny');
      if (btn) { btn.disabled = true; btn.textContent = 'Approving…'; }
      if (deny) deny.disabled = true;
      (async () => {
        const { ok, status, body } = await api('/api/v1/auth/pair/claim', {
          method: 'POST',
          body: JSON.stringify({ poll: appAuthState.poll }),
        });
        if (ok && body?.data && body.data.status === 'approved') {
          ppapViewApproved(false);
          toast('Device approved — returning to the app');
          return;
        }
        const c = body && body.code;
        if (btn) { btn.disabled = false; btn.textContent = 'Approve device'; }
        if (deny) deny.disabled = false;
        if (status === 401 || status === 403) {
          clearSession();
          ppapFail('Session expired — sign in again to approve.');
          ppapViewLogin();
        } else if (c === 'PAIR_REJECTED' || c === 'PAIR_NOT_FOUND') {
          ppapViewExpired();
        } else {
          ppapFail(body?.message || 'Approval failed — try again.');
        }
      })();
      return;
    }
    if (ev.target.closest('#ppap-deny')) {
      const btn = document.getElementById('ppap-approve');
      const deny = document.getElementById('ppap-deny');
      if (btn) btn.disabled = true;
      if (deny) { deny.disabled = true; deny.textContent = 'Denying…'; }
      (async () => {
        await api('/api/v1/auth/pair/reject', {
          method: 'POST',
          body: JSON.stringify({ poll: appAuthState.poll }),
        });
        ppapViewDenied();
        toast('Device denied', 'error');
      })();
    }
  });
}

/** Detect an app pairing URL (?pair=…). Returns true if handled. */
function maybeHandleAppPairParam() {
  try {
    const poll = (new URLSearchParams(location.search).get('pair') || '').trim();
    if (!poll) return false;
    return poll;
  } catch (_) { return false; }
}

function logout() {
  clearSession();
  showLogin();
}

function navigate(page) {
  const allowed = allowedPagesForRole(state.role);
  if (!allowed.includes(page)) page = 'overview';
  state.page = page;
  savePage(page);
  renderShell();
  $$('.page').forEach((el) => el.classList.toggle('hidden', el.id !== 'page-' + page));
  const titles = {
    overview: 'Dashboard',
    users: 'Accounts',
    plans: 'Plans & billing',
    wallets: 'Wallet types',
    transactions: 'Transactions',
    notifications: 'SMS feed',
    devices: 'Devices',
    apps: 'Wallets',
    authz: 'Authorization',
    support: 'Support inbox',
    audit: 'Audit log',
    settings: 'Profile',
  };
  $('#page-title').textContent = titles[page] || 'PayPilot';
  if (page === 'overview') loadOverview();
  if (page === 'users') loadUsers();
  if (page === 'plans') loadPlansPage();
  if (page === 'wallets') loadOwnerWallets();
  if (page === 'transactions') loadTransactions();
  if (page === 'notifications') loadNotifications();
  if (page === 'devices') loadDevices();
  if (page === 'apps') loadApps();
  if (page === 'authz') loadAuthz();
  if (page === 'support') loadSupportPage();
  if (page === 'audit') loadAudit();
  if (page === 'settings') loadSettings();
}

async function loadOverview() {
  const root = $('#page-overview');
  root.innerHTML = '<div class="empty">Loading…</div>';
  const isOwner = state.role === 'owner';
  const path = isOwner ? '/api/v1/admin/stats' : '/api/v1/portal/stats';
  const { ok, body } = await api(path);
  if (!ok) {
    root.innerHTML = `<div class="empty">${esc(body?.message || 'Failed to load')}</div>`;
    return;
  }
  const s = body.data || {};
  const byWallet = Array.isArray(s.by_wallet_today) ? s.by_wallet_today : [];
  const last7 = fillLast7Days(Array.isArray(s.last_7_days) ? s.last_7_days : []);
  const maxVol = Math.max(1, ...last7.map((d) => d.volume));
  const maxWallet = Math.max(1, ...byWallet.map((w) => w.volume), 1);

  // Owner extras: latest payments + newest accounts (parallel, non-fatal)
  let latestTx = null, newestUsers = null;
  if (isOwner) {
    const [tx, us] = await Promise.all([
      api('/api/v1/admin/transactions?limit=12'),
      api('/api/v1/admin/users?page=1&limit=5'),
      fetchPlansCache(),
    ]);
    if (tx.ok) {
      latestTx = (tx.body.data?.items || [])
        .filter((t) => ['available', 'used', 'expired'].includes(String(t.status || '')))
        .slice(0, 6);
    }
    if (us.ok) newestUsers = us.body.data?.items || [];
  }

  const ownerStats = isOwner ? `
      <div class="stat-card"><div class="label">Active merchants</div><div class="value">${num(s.active_users ?? s.users)}</div></div>
      <div class="stat-card"><div class="label">Devices online</div><div class="value">${num(s.devices_online ?? 0)}</div></div>
      <div class="stat-card accent"><div class="label">Paid subscriptions</div><div class="value">${num(s.paid_users ?? 0)}</div></div>
      <div class="stat-card"><div class="label">Suspended</div><div class="value">${num(s.disabled_users ?? 0)}</div></div>` : '';

  const txStatus = (st) => st === 'available'
    ? '<span class="badge badge-active">New</span>'
    : st === 'used' ? '<span class="badge badge-active">Claimed</span>'
    : '<span class="badge badge-disabled">Expired</span>';

  const latestPanel = isOwner ? `
    <div class="section-card dash-panel">
      <div class="sh"><h2>Latest payments</h2></div>
      ${latestTx && latestTx.length ? `
      <div class="tx-mini-list">
        ${latestTx.map((t) => `
        <div class="tx-mini-row">
          <div class="tx-mini-main">
            <b>${money(t.amount)}</b>
            <span class="muted">${esc(t.app_name || t.app || 'wallet')}${t.user_name ? ' · ' + esc(t.user_name) : ''}</span>
          </div>
          <div class="tx-mini-side">${txStatus(t.status)}<span class="muted sm">${fmtDateShort(t.received_at)}</span></div>
        </div>`).join('')}
      </div>` : '<div class="empty">No payments yet</div>'}
    </div>

    <div class="section-card dash-panel">
      <div class="sh"><h2>Newest accounts</h2></div>
      ${newestUsers && newestUsers.length ? `
      <div class="tx-mini-list">
        ${newestUsers.map((u) => `
        <div class="tx-mini-row">
          <div class="tx-mini-main">
            <b>${esc(u.name)}</b>
            <span class="muted">@${esc(u.username || '—')}${u.support_pin ? ' · PIN ' + esc(u.support_pin) : ''}</span>
          </div>
          <div class="tx-mini-side">${planBadgeFor(u)}<span class="badge badge-${u.status}">${u.status === 'active' ? 'Active' : 'Suspended'}</span></div>
        </div>`).join('')}
      </div>` : '<div class="empty">No accounts yet</div>'}
    </div>` : '';

  root.innerHTML = `
    <div class="dash-hero">
      <div class="dash-hero-main">
        <div class="dash-hero-label">Today's volume</div>
        <div class="dash-hero-value"><span class="taka">৳</span>${Number(s.today_volume || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
        <div class="dash-hero-sub">${num(s.today_count || 0)} transaction${(s.today_count || 0) === 1 ? '' : 's'} today</div>
      </div>
      <div class="dash-hero-side">
        <div class="dash-mini"><span>Total volume</span><b>${money(s.volume_total || 0)}</b></div>
        <div class="dash-mini"><span>Claimed volume</span><b>${money(s.volume_used || 0)}</b></div>
        <div class="dash-mini"><span>All payments</span><b>${num(s.transactions)}</b></div>
      </div>
    </div>

    <div class="stat-grid">
      ${ownerStats || `<div class="stat-card"><div class="label">Devices online</div><div class="value">${num(s.devices_online)}</div></div>`}
      <div class="stat-card"><div class="label">Available</div><div class="value">${num(s.available)}</div></div>
      <div class="stat-card"><div class="label">Claimed</div><div class="value">${num(s.used)}</div></div>
      <div class="stat-card"><div class="label">Today count</div><div class="value">${num(s.today_count || 0)}</div></div>
    </div>

    <div class="dash-panels">
      <div class="section-card dash-panel">
        <div class="sh"><h2>Last 7 days</h2></div>
        <div class="chart-bars" role="img" aria-label="Volume last 7 days">
          ${last7.map((d) => {
            const h = Math.round((d.volume / maxVol) * 100);
            return `<div class="chart-col" title="${esc(d.day)}: ${money(d.volume)} · ${d.count}">
              <div class="chart-bar-wrap"><div class="chart-bar" style="height:${h}%"></div></div>
              <div class="chart-label">${esc(dayShort(d.day))}</div>
              <div class="chart-val">${d.count ? money(d.volume) : '—'}</div>
            </div>`;
          }).join('')}
        </div>
      </div>

      <div class="section-card dash-panel">
        <div class="sh"><h2>Today by wallet</h2></div>
        ${byWallet.length ? `
        <div class="wallet-bars">
          ${byWallet.map((w) => {
            const pct = Math.round((w.volume / maxWallet) * 100);
            return `<div class="wallet-bar-row">
              <div class="wallet-bar-top">
                <span class="wallet-bar-name">${esc(w.wallet)}</span>
                <span class="wallet-bar-meta">${num(w.count)} · ${money(w.volume)}</span>
              </div>
              <div class="wallet-bar-track"><div class="wallet-bar-fill" style="width:${pct}%"></div></div>
            </div>`;
          }).join('')}
        </div>` : `<div class="empty">No payments today yet</div>`}
      </div>
    </div>

    ${latestTx || newestUsers ? `<div class="dash-panels dash-panels-bottom">${latestPanel}</div>` : ''}`;
}

/* ── Binance (Personal) auto-check — API-key poller, personal ledger ── */
async function ensureBinanceLink(force) {
  if (state.role === 'owner') return null;
  const fresh = Date.now() - state.binanceAt < 60000;
  if (state.binance && fresh && !force) return state.binance;
  const { ok, body } = await api('/api/v1/portal/binance/link');
  state.binance = ok ? (body.data || { connected: false }) : { connected: false, error: true };
  state.binanceAt = Date.now();
  return state.binance;
}

function fmtAsset(amount) {
  return Number(amount || 0).toLocaleString('en-US', { maximumFractionDigits: 8 });
}

function txAmountHtml(t) {
  const cur = String((t && t.currency) || '').toUpperCase();
  if (cur && cur !== 'BDT') {
    const rate = Number((state.binance && state.binance.bdtRate) || 0);
    const approx = cur === 'USDT' && rate > 0
      ? `<span class="tx-approx">≈ ${money((Number(t.amount) || 0) * rate)}</span>`
      : '';
    return `<div class="tx-amt"><span class="cur-line">${fmtAsset(t.amount)} <span class="cur-chip">${esc(cur)}</span></span>${approx}</div>`;
  }
  return `<div class="tx-amt">${money(t.amount)}</div>`;
}

function txFeeText(fee, cur) {
  const c = String(cur || '').toUpperCase();
  if (c && c !== 'BDT') return `${fmtAsset(fee)} ${c}`;
  return money(fee);
}

/* Binance wallet card inside “My wallets” (wallet-based flow, v1.26.0) */
function binanceWalletCardHtml(a) {
  const bn = a.binance || { connected: false };
  const logo = a.logo_url
    ? `<img src="${esc(a.logo_url)}" alt="${esc(a.name)}" onerror="this.remove()" />`
    : `<span class="wtc-fallback">${ICONS.wallet}</span>`;
  if (!bn.connected) {
    return `
    <div class="wallet-type-card bn-wallet" data-app-id="${esc(a.id)}">
      <div class="wtc-body">
        <div class="wtc-logo">${logo}</div>
        <div class="wtc-info">
          <div class="wtc-title">${esc(a.name)}</div>
          <div class="wtc-sub">Binance API · not linked</div>
          <div class="wtc-meta"><span class="badge badge-disabled">No API keys</span></div>
          <p class="bn-note">Use “Update keys” to attach your read-only Binance API credentials to this wallet.</p>
        </div>
      </div>
      <div class="bn-actions">
        <button type="button" class="btn btn-sm btn-primary" data-bn-keys="${esc(a.id)}">Update keys</button>
        <button type="button" class="btn btn-danger btn-sm" data-del="${esc(a.id)}">Remove</button>
      </div>
    </div>`;
  }
  const err = bn.lastError ? `<div class="bn-err">⚠ ${esc(bn.lastError)}</div>` : '';
  const status = bn.status === 'error' ? 'disabled' : (bn.status || 'active');
  return `
  <div class="wallet-type-card bn-wallet" data-app-id="${esc(a.id)}">
    <div class="wtc-body">
      <div class="wtc-logo">${logo}</div>
      <div class="wtc-info">
        <div class="wtc-title">${esc(a.name)}</div>
        <div class="wtc-sub">Binance API · ${esc(bn.apiKeyMasked || '—')}</div>
        <div class="wtc-meta">
          <span class="badge badge-${status}">${esc(bn.status || 'active')}</span>
          <span class="badge badge-available" style="margin-left:6px">Auto-sync 90s</span>
        </div>
        <div class="bn-grid">
          <div class="bn-row"><span>BDT / USDT</span><b>${bn.bdtRate ? esc(String(bn.bdtRate)) : '—'}</b></div>
          <div class="bn-row"><span>Last sync</span><b>${bn.lastSyncAt ? fmtDate(bn.lastSyncAt) : '—'}</b></div>
          <div class="bn-row"><span>Binance Pay ID</span><b id="bn-payid-val">${bn.payId ? esc(String(bn.payId)) : '—'}</b></div>
        </div>
        ${err}
      </div>
    </div>
    <div class="bn-actions">
      <button type="button" class="btn btn-sm btn-primary" data-bn-sync="${esc(a.id)}">Sync now</button>
      <button type="button" class="btn btn-sm btn-ghost" data-bn-keys="${esc(a.id)}">Update keys</button>
      <button type="button" class="btn btn-sm btn-ghost" data-bn-payid="${esc(a.id)}">Pay ID</button>
      <button type="button" class="btn btn-danger btn-sm" data-del="${esc(a.id)}">Remove</button>
    </div>
    <div class="bn-gw">
      <div class="bn-gw-head"><b>Binance Gateway</b><span class="badge badge-available">Unique-amount orders</span></div>
      <p class="bn-note">Your website creates payment orders through the PayPilot API — clients send the exact unique amount to your Pay ID and the order auto-verifies within ~90 seconds.</p>
      <div class="bn-actions">
        <button type="button" class="btn btn-sm btn-primary" data-bn-gw="${esc(a.id)}">API keys</button>
        <button type="button" class="btn btn-sm btn-ghost" data-bn-orders="${esc(a.id)}">Orders</button>
      </div>
    </div>
    <p class="bn-note">Pay / P2P Sell / P2P Buy / deposits / withdrawals import automatically with the real transaction ID, locked to the personal ledger.</p>
  </div>`;
}

function openBinanceKeysModal(app) {
  const bn = app.binance || {};
  openModal(`
    <h3>Update Binance keys</h3>
    <p class="modal-lead">Replace the read-only API credentials stored for this Binance wallet.</p>
    <form id="bn-keys-form" class="form-stack" autocomplete="off">
      <div class="form-group"><label>Wallet name</label><input id="bnk-name" maxlength="60" value="${esc(app.name || '')}" /></div>
      <div class="form-group"><label>API key *</label><input id="bnk-key" maxlength="80" required placeholder="64-character read-only API key" autocomplete="off" /></div>
      <div class="form-group"><label>API secret *</label><input id="bnk-secret" type="password" maxlength="80" required placeholder="64-character secret" autocomplete="new-password" /></div>
      <div class="form-group"><label>BDT per USDT (optional)</label><input id="bnk-rate" inputmode="decimal" value="${bn.bdtRate ? esc(String(bn.bdtRate)) : ''}" placeholder="122" /></div>
      <div class="modal-actions">
        <button class="btn btn-ghost" type="button" id="modal-cancel">Cancel</button>
        <button class="btn btn-cta" type="submit">Save &amp; re-verify</button>
      </div>
    </form>`);
  $('#modal-cancel')?.addEventListener('click', closeModal);
  $('#bn-keys-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const rate = $('#bnk-rate').value.trim();
    const payload = {
      name: $('#bnk-name').value.trim() || undefined,
      api_key: $('#bnk-key').value.trim(),
      api_secret: $('#bnk-secret').value.trim(),
      bdt_rate: rate === '' ? null : Number(rate),
    };
    const { ok, body: b } = await api(`/api/v1/portal/apps/${app.id}`, { method: 'PATCH', body: JSON.stringify(payload) });
    if (!ok) return toast(b?.message || 'Failed', 'error');
    toast('Binance credentials updated — syncing now');
    closeModal();
    loadApps();
  });
}

function openBinancePayIdModal(app) {
  openModal(`
    <h3>Binance Pay ID</h3>
    <p class="modal-lead">Your clients send payments to this Pay ID. Find it in the Binance app: Pay → profile — the numeric Pay ID. Required for the payment gateway.</p>
    <form id="bn-payid-form" class="form-stack" autocomplete="off">
      <div class="form-group"><label>Pay ID *</label><input id="bnp-pid" required placeholder="e.g. 387912345" inputmode="numeric" /></div>
      <div class="modal-actions">
        <button class="btn btn-ghost" type="button" id="modal-cancel">Cancel</button>
        <button class="btn btn-cta" type="submit">Save</button>
      </div>
    </form>`);
  $('#modal-cancel')?.addEventListener('click', closeModal);
  api('/api/v1/portal/binance/link').then(({ ok, body }) => {
    const d = ok ? (body?.data || {}) : {};
    if (d.payId) { const el = $('#bnp-pid'); if (el) el.value = String(d.payId); }
  });
  $('#bn-payid-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const pid = $('#bnp-pid').value.trim();
    const { ok, body: b } = await api('/api/v1/portal/binance/pay-id', { method: 'POST', body: JSON.stringify({ pay_id: pid }) });
    if (!ok) return toast(b?.message || 'Failed', 'error');
    toast('Binance Pay ID saved');
    closeModal();
    loadApps();
  });
}

function openBinanceGatewayModal(app) {
  openModal(`
    <h3>Gateway API keys</h3>
    <p class="modal-lead">Server-to-server keys your website uses to call the PayPilot payment API (create / check / cancel orders). Header: X-PP-Key.</p>
    <div id="bn-gw-list" class="form-stack"><div class="empty">Loading…</div></div>
    <form id="bn-gw-create" class="form-stack" autocomplete="off">
      <div class="form-group"><label>New key name</label><input id="bn-gw-name" maxlength="60" placeholder="Production server" /></div>
      <div class="modal-actions">
        <button class="btn btn-ghost" type="button" id="modal-cancel">Close</button>
        <button class="btn btn-cta" type="submit">Generate key</button>
      </div>
    </form>`);
  const renderKeys = async () => {
    const { ok, body } = await api('/api/v1/portal/gw/keys');
    const box = $('#bn-gw-list');
    if (!box) return;
    if (!ok) { box.innerHTML = `<div class="empty">${esc(body?.message || 'Failed')}</div>`; return; }
    const keys = body.data || [];
    if (!keys.length) { box.innerHTML = '<div class="empty">No gateway keys yet</div>'; return; }
    box.innerHTML = keys.map((k) => `
      <div class="bn-gw-key">
        <div><b>${esc(k.prefix)}</b> ${k.name ? `<span class="muted">· ${esc(k.name)}</span>` : ''} ${k.revoked ? '<span class="badge badge-disabled">revoked</span>' : '<span class="badge badge-available">active</span>'}</div>
        <div class="muted" style="font-size:11px">${k.lastUsedAt ? 'Last used ' + fmtDate(k.lastUsedAt) : 'Never used'}</div>
        ${!k.revoked ? `<button class="btn btn-danger btn-sm" data-gw-revoke="${esc(k.id)}">Revoke</button>` : ''}
      </div>`).join('');
    box.querySelectorAll('[data-gw-revoke]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const { ok: rok, body: rb } = await api(`/api/v1/portal/gw/keys/${btn.getAttribute('data-gw-revoke')}`, { method: 'DELETE' });
        if (!rok) return toast(rb?.message || 'Failed', 'error');
        toast('Key revoked');
        renderKeys();
      });
    });
  };
  renderKeys();
  $('#modal-cancel')?.addEventListener('click', closeModal);
  $('#bn-gw-create')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const { ok, body: b } = await api('/api/v1/portal/gw/keys', { method: 'POST', body: JSON.stringify({ name: $('#bn-gw-name').value.trim() || undefined }) });
    if (!ok) return toast(b?.message || 'Failed', 'error');
    const d = b.data || {};
    const form = $('#bn-gw-create');
    if (form) {
      form.innerHTML = `
        <div class="form-group"><label>Your new gateway key — copy it now, it is shown only once</label><div class="mono-box">${esc(d.key || '')}</div></div>
        <div class="modal-actions"><button class="btn btn-primary" type="button" id="bn-gw-copy">Copy</button><button class="btn btn-ghost" type="button" id="modal-cancel">Done</button></div>`;
      $('#bn-gw-copy')?.addEventListener('click', async () => { await navigator.clipboard.writeText(d.key || ''); toast('Copied'); });
      $('#modal-cancel')?.addEventListener('click', closeModal);
    }
    renderKeys();
  });
}

function openBinanceOrdersModal(app) {
  openModal(`
    <h3>Gateway orders</h3>
    <p class="modal-lead">Latest payment orders created through the PayPilot API.</p>
    <div id="bn-gw-orders" class="form-stack"><div class="empty">Loading…</div></div>
    <div class="modal-actions"><button class="btn btn-ghost" type="button" id="modal-cancel">Close</button></div>`);
  $('#modal-cancel')?.addEventListener('click', closeModal);
  api('/api/v1/portal/gw/orders?limit=20').then(({ ok, body }) => {
    const box = $('#bn-gw-orders');
    if (!box) return;
    if (!ok) { box.innerHTML = `<div class="empty">${esc(body?.message || 'Failed')}</div>`; return; }
    const orders = body.data || [];
    if (!orders.length) { box.innerHTML = '<div class="empty">No orders yet — create one from your website via the PayPilot API</div>'; return; }
    const stBadge = (s) => `<span class="badge badge-${s === 'PAID' ? 'available' : s === 'OPEN' ? 'warn' : 'disabled'}">${esc(s)}</span>`;
    box.innerHTML = orders.map((o) => `
      <div class="bn-gw-key">
        <div><b>${esc(o.merchant_order_id)}</b> · ${esc(o.amount)} ${esc(o.currency)} ${stBadge(o.status)}</div>
        <div class="muted" style="font-size:11px">created ${fmtDate(o.created_at)} · expires ${fmtDate(o.expires_at)}${o.paid_at ? ' · paid ' + fmtDate(o.paid_at) : ''}</div>
        ${o.trx_id ? `<div class="muted" style="font-size:11px">trx: ${esc(o.trx_id)}</div>` : ''}
      </div>`).join('');
  });
}

function num(v) {
  const n = Number(v || 0);
  return Number.isFinite(n) ? n.toLocaleString('en-BD') : '0';
}

function dayShort(iso) {
  if (!iso) return '';
  const p = String(iso).slice(5); // MM-DD
  return p;
}

function fillLast7Days(rows) {
  const map = new Map(rows.map((r) => [String(r.day).slice(0, 10), r]));
  const out = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const hit = map.get(key);
    out.push({
      day: key,
      count: hit ? Number(hit.count || 0) : 0,
      volume: hit ? Number(hit.volume || 0) : 0,
    });
  }
  return out;
}

/** Light account index for dropdowns (server-side, cheap). */
async function ensureUsersOptions() {
  if (state.role !== 'owner') return;
  if (state.usersOptions.length) return;
  const { ok, body } = await api('/api/v1/admin/users-options');
  if (ok) state.usersOptions = body.data || [];
}

/** Legacy alias: full account objects are only fetched by the Accounts page. */
async function ensureUsers() {
  if (state.role !== 'owner') return;
  await ensureUsersOptions();
  if (!state.usersOptions.length) return;
  if (!state.users.length) {
    state.users = state.usersOptions.map((o) => ({ id: o.id, name: o.name, username: o.username }));
  }
}

let usersSearchTimer = null;

async function loadUsers(page) {
  if (state.role !== 'owner') return;
  const root = $('#page-users');
  if (Number.isFinite(page)) state.usersPage = Math.max(1, page);
  if (state.usersPage === 1 && !state.usersQ && !state.usersStatus && !state.usersPlan) {
    root.innerHTML = '<div class="empty">Loading…</div>';
  }
  const isMarker = state.usersStatus.startsWith('__');
  const qs = new URLSearchParams({ page: String(state.usersPage), limit: isMarker ? '100' : '12' });
  if (state.usersQ) qs.set('q', state.usersQ);
  if (state.usersStatus && !isMarker) qs.set('status', state.usersStatus);
  if (state.usersPlan) qs.set('plan', state.usersPlan);
  const { ok, body } = await api(`/api/v1/admin/users?${qs}`);
  if (!ok) {
    root.innerHTML = `<div class="empty">${esc(body?.message || 'Failed')}</div>`;
    return;
  }
  const d = body.data || {};
  state.users = d.items || [];
  state.usersTotal = d.total || 0;
  state.usersPages = d.pages || 1;
  state.usersPage = d.page || 1;
  state.usersSelected = new Set();

  const plans = await fetchPlansCache();
  const planOpts = [`<option value="">All plans</option>`]
    .concat(plans.map((p) => `<option value="${esc(p.code)}" ${state.usersPlan === p.code ? 'selected' : ''}>${esc(p.name)}</option>`))
    .join('');

  const chip = (id, label, active) =>
    `<button type="button" class="filter-chip ${active ? 'active' : ''}" data-chip="${id}">${label}</button>`;
  const chips = [
    chip('all', 'All', !state.usersStatus && !state.usersPlan),
    chip('active', 'Active', state.usersStatus === 'active'),
    chip('suspended', 'Suspended', state.usersStatus === 'disabled'),
    chip('paid', 'Paid', state.usersPlan === '__paid'),
    chip('free', 'Free', state.usersPlan === 'free'),
    chip('nopass', 'No password', state.usersStatus === '__nopass'),
    chip('google', 'Google', state.usersStatus === '__google'),
  ].join('');

  root.innerHTML = `
    <div class="accounts-toolbar">
      <div class="accounts-search-row accounts-search">
        <input type="search" id="users-q" placeholder="Search name, email, username, PIN…" value="${esc(state.usersQ)}" autocomplete="off" />
      </div>
      <div class="filter-chips" id="users-chips">${chips}</div>
      <div class="accounts-filters">
        <select id="users-plan" class="accounts-plan-select">${planOpts}</select>
        <button class="btn btn-ghost btn-sm" id="users-refresh" type="button">Refresh</button>
        <span class="accounts-count">${num(state.usersTotal)} account${state.usersTotal === 1 ? '' : 's'}</span>
        <button class="btn btn-primary btn-sm" id="btn-open-create-user" type="button">+ New account</button>
      </div>
    </div>
    <div class="bulk-bar hidden" id="users-bulk">
      <span><b id="bulk-count">0</b> selected</span>
      <div class="bulk-actions">
        <button class="btn btn-ghost btn-sm" data-bulk="activate">Activate</button>
        <button class="btn btn-ghost btn-sm" data-bulk="suspend">Suspend</button>
        <button class="btn btn-danger btn-sm" data-bulk="delete">Delete</button>
        <button class="btn btn-ghost btn-sm" id="bulk-clear" type="button">Clear</button>
      </div>
    </div>
    <div id="users-list" class="accounts-grid"></div>
    <div class="pager" id="users-pager"></div>`;

  renderUserCards(state.users);
  renderUsersPager();

  const q = $('#users-q');
  q?.addEventListener('input', (e) => {
    state.usersQ = e.target.value || '';
    clearTimeout(usersSearchTimer);
    usersSearchTimer = setTimeout(() => { state.usersPage = 1; loadUsers(); }, 350);
  });
  $('#users-plan')?.addEventListener('change', (e) => {
    state.usersPlan = e.target.value;
    state.usersStatus = state.usersStatus.startsWith('__') ? '' : state.usersStatus;
    state.usersPage = 1;
    loadUsers();
  });
  $('#users-refresh')?.addEventListener('click', () => loadUsers());
  $('#btn-open-create-user')?.addEventListener('click', openCreateMerchantModal);
  $('#users-chips')?.querySelectorAll('[data-chip]').forEach((b) => {
    b.addEventListener('click', () => {
      const id = b.dataset.chip;
      state.usersStatus = '';
      state.usersPlan = '';
      if (id === 'active') state.usersStatus = 'active';
      else if (id === 'suspended') state.usersStatus = 'disabled';
      else if (id === 'paid') state.usersPlan = '__paid';
      else if (id === 'free') state.usersPlan = 'free';
      else if (id === 'nopass') state.usersStatus = '__nopass';
      else if (id === 'google') state.usersStatus = '__google';
      state.usersPage = 1;
      loadUsers();
    });
  });
  $('#bulk-clear')?.addEventListener('click', () => { state.usersSelected.clear(); renderUserCards(state.users); });
  $$('#users-bulk [data-bulk]').forEach((b) => {
    b.addEventListener('click', () => runBulkAction(b.dataset.bulk));
  });
}

function renderUsersPager() {
  const pager = $('#users-pager');
  if (!pager) return;
  if (state.usersPages <= 1) {
    pager.innerHTML = state.usersTotal > 0
      ? `<span class="pager-info">${num(state.usersTotal)} account${state.usersTotal === 1 ? '' : 's'}</span>` : '';
    return;
  }
  const btn = (label, target, opts = {}) =>
    `<button class="btn btn-ghost btn-sm" data-p="${target}" ${opts.disabled ? 'disabled' : ''}>${label}</button>`;
  let pages = '';
  const windowSize = 2;
  for (let p = 1; p <= state.usersPages; p++) {
    if (p === 1 || p === state.usersPages || Math.abs(p - state.usersPage) <= windowSize) {
      pages += `<button class="btn ${p === state.usersPage ? 'btn-primary' : 'btn-ghost'} btn-sm" data-p="${p}">${p}</button>`;
    } else if (pages && !pages.endsWith('…</span>')) {
      pages += `<span class="pager-info">…</span>`;
    }
  }
  pager.innerHTML = `
    ${btn('‹', state.usersPage - 1, { disabled: state.usersPage <= 1 })}
    ${pages}
    ${btn('›', state.usersPage + 1, { disabled: state.usersPage >= state.usersPages })}`;
  pager.querySelectorAll('button[data-p]').forEach((b) => {
    b.addEventListener('click', () => {
      const p = parseInt(b.dataset.p, 10);
      if (Number.isFinite(p) && p >= 1 && p <= state.usersPages && p !== state.usersPage) {
        loadUsers(p);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  });
}

/* ── Plans cache (owner) ─────────────────────────────────── */
let plansCache = null;
async function fetchPlansCache(force) {
  if (plansCache && !force) return plansCache;
  const { ok, body } = await api('/api/v1/admin/plans');
  plansCache = ok ? body.data || [] : [];
  return plansCache;
}

function planBadgeFor(u) {
  const code = u.plan_code || 'free';
  const expired = u.plan_expires_at && new Date(u.plan_expires_at).getTime() < Date.now();
  const name = (plansCache || []).find((p) => p.code === code)?.name || code;
  const cls = code === 'free' ? '' : (expired ? 'is-expired' : 'is-paid');
  const label = expired ? `${name} · expired` : name;
  return `<span class="plan-badge ${cls}" title="Plan">${esc(label)}</span>`;
}

function openCreateMerchantModal() {
  openModal(`
    <h3>New merchant</h3>
    <p class="modal-lead">Fill details. Username/password can auto-generate.</p>
    <form id="create-user-form" class="form-stack">
      <div class="form-group"><label>Name *</label><input id="new-user-name" required placeholder="Shop / person name" /></div>
      <div class="form-group"><label>Business name</label><input id="new-user-business" placeholder="optional" /></div>
      <div class="form-group"><label>Email</label><input id="new-user-email" type="email" placeholder="optional" /></div>
      <div class="form-group"><label>Username</label><input id="new-user-username" placeholder="auto if empty" /></div>
      <div class="form-group"><label>Password</label><input id="new-user-password" placeholder="auto if empty" /></div>
      <div class="form-group"><label>Avatar URL</label><input id="new-user-avatar" type="url" placeholder="https://…" /></div>
      <div class="modal-actions">
        <button class="btn btn-ghost" type="button" id="modal-cancel">Cancel</button>
        <button class="btn btn-cta" type="submit">Create</button>
      </div>
    </form>`);
  $('#modal-cancel')?.addEventListener('click', closeModal);
  $('#create-user-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    await createUser(e);
  });
}

function accountsFiltered(users) {
  // Client-side extras for the No password / Google chips (status filter is
  // server-side; these two reuse the status param as a marker).
  const marker = state.usersStatus;
  if (marker === '__nopass') return users.filter((u) => u.has_password === false);
  if (marker === '__google') return users.filter((u) => u.google_linked);
  return users;
}

function renderUserCards(users) {
  const box = $('#users-list');
  if (!box) return;
  const bulkBar = $('#users-bulk');
  const shown = accountsFiltered(users);
  if (!shown.length) {
    box.innerHTML = '<div class="empty">No accounts match your filters</div>';
    if (bulkBar) bulkBar.classList.add('hidden');
    return;
  }
  box.innerHTML = shown.map((u) => `
    <div class="user-card" data-id="${u.id}">
      <div class="uc-select">
        <input type="checkbox" class="uc-check" data-check="${u.id}" aria-label="Select account" />
      </div>
      <div class="uc-head">
        <img class="uc-avatar" src="${esc(u.avatar_url || DEFAULT_AVATAR)}" alt="" />
        <div class="uc-id">
          <div class="uc-name" title="${esc(u.name)}">${esc(u.name)}</div>
          <div class="uc-sub" title="${esc((u.business_name ? u.business_name + ' · ' : '') + '@' + (u.username || '—'))}">${u.business_name ? esc(u.business_name) + ' · ' : ''}@${esc(u.username || '—')}</div>
        </div>
        <div class="uc-badges">
          <span class="badge badge-${u.status}">${u.status === 'active' ? 'Active' : 'Suspended'}</span>
          ${planBadgeFor(u)}
        </div>
      </div>
      <div class="uc-meta">
        ${u.support_pin ? `<span class="pin-chip" data-copy-pin="${esc(u.support_pin)}" title="Copy Support PIN"><span class="pin-label">PIN</span>${esc(u.support_pin)}</span>` : ''}
        <span class="meta-chip uc-ellipsis" title="${esc(u.email || 'No email')}">${esc(u.email || 'no email')}</span>
        ${u.google_linked ? '<span class="meta-chip">Google</span>' : ''}
        ${u.has_password === false ? '<span class="meta-chip meta-chip-warn">no password</span>' : ''}
        <span class="meta-chip uc-ellipsis">Joined ${fmtDateShort(u.created_at)}</span>
      </div>
      <div class="uc-actions">
        <button class="btn btn-primary btn-sm uc-act-main" data-act="details" data-id="${u.id}">View details &amp; manage</button>
      </div>
    </div>`).join('');

  box.querySelectorAll('button[data-act]').forEach((btn) => {
    btn.addEventListener('click', () => onUserAction(btn));
  });
  box.querySelectorAll('.uc-check').forEach((cb) => {
    if (state.usersSelected && state.usersSelected.has(cb.dataset.check)) cb.checked = true;
    cb.addEventListener('change', () => {
      state.usersSelected = state.usersSelected || new Set();
      if (cb.checked) state.usersSelected.add(cb.dataset.check);
      else state.usersSelected.delete(cb.dataset.check);
      updateBulkBar();
    });
  });
  bindCopyPin(box);
  box.querySelectorAll('img').forEach((img) => {
    img.addEventListener('error', () => { img.onerror = null; img.src = DEFAULT_AVATAR; });
  });
  updateBulkBar();
}

function updateBulkBar() {
  const bar = $('#users-bulk');
  const n = state.usersSelected ? state.usersSelected.size : 0;
  if (!bar) return;
  bar.classList.toggle('hidden', n === 0);
  const c = $('#bulk-count');
  if (c) c.textContent = String(n);
}

async function runBulkAction(action) {
  const ids = Array.from(state.usersSelected || []);
  if (!ids.length) return;
  if (action === 'delete') {
    const go = await confirmDialog({
      title: `Delete ${ids.length} account${ids.length > 1 ? 's' : ''}?`,
      message: 'This permanently removes the selected accounts and all their data. This cannot be undone.',
      okText: 'Delete',
      danger: true,
    });
    if (!go) return;
  } else {
    const go = await confirmDialog({
      title: `${action === 'suspend' ? 'Suspend' : 'Activate'} ${ids.length} account${ids.length > 1 ? 's' : ''}?`,
      message: action === 'suspend'
        ? 'Suspended accounts cannot sign in until activated again.'
        : 'The selected accounts will be able to sign in again.',
      okText: action === 'suspend' ? 'Suspend' : 'Activate',
      danger: action === 'suspend',
    });
    if (!go) return;
  }
  let done = 0;
  for (const id of ids) {
    try {
      if (action === 'delete') {
        const r = await api(`/api/v1/admin/users/${id}`, { method: 'DELETE' });
        if (r.ok) done++;
      } else {
        const r = await api(`/api/v1/admin/users/${id}/status`, {
          method: 'PATCH',
          body: JSON.stringify({ status: action === 'suspend' ? 'disabled' : 'active' }),
        });
        if (r.ok) done++;
      }
    } catch (_) {}
  }
  toast(`${done} account${done === 1 ? '' : 's'} ${action === 'delete' ? 'deleted' : action === 'suspend' ? 'suspended' : 'activated'}`);
  state.usersSelected.clear();
  loadUsers();
}

/* ── Impersonation: owner experiences the account from inside ── */

async function enterAccount(userId) {
  const go = await confirmDialog({
    title: 'Enter this account?',
    message: 'You will see the dashboard exactly as this merchant sees it. Your owner session is kept and you can exit any time from the banner.',
    okText: 'Enter account',
  });
  if (!go) return;
  const { ok, body } = await api(`/api/v1/admin/users/${userId}/impersonate`, { method: 'POST' });
  if (!ok || !body?.data?.token) {
    toast(body?.message || 'Failed to enter account', 'error');
    return;
  }
  // Backup the owner session, then switch
  try {
    localStorage.setItem(IMP_BACKUP_KEY, JSON.stringify({
      token: getToken(),
      user: getUser(),
    }));
  } catch (_) {}
  const d = body.data;
  setSession(d.token, Object.assign({}, d.user, {
    role: 'user',
    imp: true,
    has_password: d.user?.has_password !== false,
  }));
  state.impersonating = true;
  state.role = 'user';
  state.page = 'overview';
  toast(`Viewing as ${d.user?.name || 'merchant'}`);
  renderShell();
  navigate('overview');
}

function exitImpersonation() {
  let backup = null;
  try { backup = JSON.parse(localStorage.getItem(IMP_BACKUP_KEY) || 'null'); } catch (_) {}
  localStorage.removeItem(IMP_BACKUP_KEY);
  if (backup?.token && backup?.user) {
    setSession(backup.token, backup.user);
    state.impersonating = false;
    state.role = 'owner';
    toast('Back to owner view');
    renderShell();
    navigate('users');
  } else {
    // no backup — plain logout
    state.impersonating = false;
    logout();
  }
}

/* ── Plan assignment modal (owner) ─────────────────────────── */

async function openPlanAssignModal(userId) {
  const plans = await fetchPlansCache(true);
  const user = state.users.find((u) => u.id === userId) || {};
  const currentCode = user.plan_code || 'free';
  const options = plans.map((p) => `
    <label>
      <input type="radio" name="plan-pick" value="${esc(p.code)}" ${p.code === currentCode ? 'checked' : ''} />
      <div>
        <div class="pp-name">${esc(p.name)}${p.code === currentCode ? ' · current' : ''}</div>
        <div class="pp-meta">${p.max_wallets} wallets${p.duration_days ? ` · ${p.duration_days} days` : ' · no expiry'}</div>
      </div>
      <span class="pp-price">${Number(p.price_bdt) > 0 ? '৳' + num(p.price_bdt) : 'Free'}</span>
    </label>`).join('');
  openModal(`
    <h3>Plan for ${esc(user.name || 'account')}</h3>
    <p class="modal-lead">Assign or change the subscription plan.</p>
    <form id="plan-assign-form" class="form-stack">
      <div class="plan-pick">${options}</div>
      <div class="form-group">
        <label>Duration (months, for paid plans)</label>
        <input id="plan-months" type="number" min="1" max="36" value="1" />
      </div>
      <div class="modal-actions">
        <button class="btn btn-ghost" type="button" id="modal-cancel">Cancel</button>
        <button class="btn btn-primary" type="submit">Save plan</button>
      </div>
    </form>`);
  $('#modal-cancel')?.addEventListener('click', closeModal);
  $('#plan-assign-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const picked = document.querySelector('input[name="plan-pick"]:checked')?.value || 'free';
    const months = parseInt($('#plan-months')?.value || '1', 10) || 1;
    const { ok, body } = await api(`/api/v1/admin/users/${userId}/plan`, {
      method: 'POST',
      body: JSON.stringify({ plan_code: picked, months }),
    });
    if (!ok) return toast(body?.message || 'Failed', 'error');
    toast(body?.message || 'Plan updated');
    closeModal();
    plansCache = null;
    loadUsers();
  });
}

async function loadTransactions() {
  const root = $('#page-transactions');
  await ensureUsers();
  const userOpts = state.role === 'owner'
    ? `<select id="pay-user"><option value="all">All merchants</option>${state.users.map((u) =>
        `<option value="${u.id}" ${state.filters.payUser === u.id ? 'selected' : ''}>${esc(u.name)}</option>`
      ).join('')}</select>`
    : '';
  root.innerHTML = `
    <div class="pay-toolbar">
      <input type="search" id="pay-search" class="pay-search" placeholder="Search trx, amount, sender, wallet, SIM…" value="${esc(state.filters.paySearch || '')}" autocomplete="off" />
      <div class="filter-bar pay-filters">
        ${userOpts}
        <select id="pay-status">
          <option value="" ${!state.filters.payStatus ? 'selected' : ''}>All payments</option>
          <option value="available" ${state.filters.payStatus === 'available' ? 'selected' : ''}>Available</option>
          <option value="used" ${state.filters.payStatus === 'used' ? 'selected' : ''}>Used</option>
          <option value="review" ${state.filters.payStatus === 'review' ? 'selected' : ''}>Needs review</option>
        </select>
        <button class="btn btn-ghost btn-sm" id="pay-refresh" type="button">Refresh</button>
      </div>
    </div>
    <div id="pay-list"><div class="empty">Loading…</div></div>`;
  $('#pay-status')?.addEventListener('change', (e) => {
    state.filters.payStatus = e.target.value;
    fetchPayments();
  });
  $('#pay-user')?.addEventListener('change', (e) => {
    state.filters.payUser = e.target.value;
    fetchPayments();
  });
  $('#pay-search')?.addEventListener('input', (e) => {
    state.filters.paySearch = e.target.value || '';
    renderPayList();
  });
  $('#pay-refresh')?.addEventListener('click', fetchPayments);
  fetchPayments();
}

async function fetchPayments() {
  const box = $('#pay-list');
  if (!box) return;
  if (state.role !== 'owner') { await ensureBinanceLink(); }
  box.innerHTML = '<div class="empty">Loading…</div>';
  const qs = new URLSearchParams({ limit: '100' });
  // Payment statuses only — never attack/otp/expired noise
  const st = state.filters.payStatus;
  if (st === 'available' || st === 'used') qs.set('status', st);
  if (state.role === 'owner' && state.filters.payUser !== 'all') {
    qs.set('user_id', state.filters.payUser);
  }
  const path = state.role === 'owner'
    ? `/api/v1/admin/transactions?${qs}`
    : `/api/v1/transactions?${qs}`;
  const { ok, body } = await api(path);
  if (!ok) {
    box.innerHTML = `<div class="empty">${esc(body?.message || 'Failed')}</div>`;
    state.payItems = [];
    return;
  }
  let items = body.data?.items || body.data || [];
  // Keep payment-related rows only
  items = items.filter((t) => {
    const s = String(t.status || '');
    return s === 'available' || s === 'used' || s === 'expired';
  });
  state.payItems = items;
  renderPayList();
}

function paymentMatchesSearch(t, q) {
  if (!q) return true;
  const hay = [
    t.trx_id, t.amount, t.sender, t.app, t.app_name, t.receiver_number,
    t.user_name, t.device_id, t.order_id, t.fee, t.balance, t.status,
  ].map((v) => (v == null ? '' : String(v).toLowerCase())).join(' ');
  return q.split(/\s+/).filter(Boolean).every((w) => hay.includes(w));
}

function renderPayList() {
  const box = $('#pay-list');
  if (!box) return;
  const REVIEW_MS = 6 * 60 * 60 * 1000;
  const q = String(state.filters.paySearch || '').trim().toLowerCase();
  const st = state.filters.payStatus;
  let items = state.payItems || [];
  items = items.filter((t) => {
    if (!paymentMatchesSearch(t, q)) return false;
    if (st === 'review') {
      const needsReview = t.status === 'attack' || (t.review_status !== 'allowed' && t.review_status !== 'rejected');
      if (!needsReview) return false;
      if (t.status === 'attack') return true;
      if (t.status !== 'available') return false;
      const received = t.received_at ? new Date(t.received_at).getTime() : 0;
      return received && Date.now() - received > REVIEW_MS;
    }
    return true;
  });
  if (!items.length) {
    box.innerHTML = '<div class="empty">No payments</div>';
    return;
  }
  const dash = (v) => (v == null || v === '' ? '—' : v);
  box.innerHTML = items.map((t) => {
    const received = t.received_at ? new Date(t.received_at).getTime() : 0;
    const ageMs = received ? Date.now() - received : 0;
    const tooOld = t.status === 'available' && ageMs > REVIEW_MS && t.review_status !== 'allowed';
    const isAttack = t.status === 'attack';
    const ageH = ageMs > 0 ? ageMs / 3600000 : 0;
    const ageLabel = ageH >= 24
      ? `${(ageH / 24).toFixed(1)}d`
      : ageH >= 1
        ? `${ageH.toFixed(1)}h`
        : `${Math.max(0, Math.round(ageMs / 60000))}m`;
    const wallet = t.app || t.app_name || '—';
    const ledger = t.ledger_type || '';
    let statusLabel = t.status || '—';
    if (tooOld) statusLabel = 'review';
    if (isAttack) statusLabel = 'attack';
    if (ledger === 'personal') statusLabel = 'personal';
    if (ledger === 'business') statusLabel = statusLabel === 'available' ? 'business' : statusLabel;
    if (t.review_status === 'allowed') statusLabel = t.status === 'used' ? 'used' : 'allowed';
    if (t.review_status === 'rejected') statusLabel = 'rejected';
    // Attack-flagged payments are reviewable: a false-positive sender flag
    // needs the merchant's manual decision (server supports allow/reject).
    const showReviewBtns = isAttack || tooOld || (t.status === 'available' && t.review_status !== 'allowed' && ageMs > REVIEW_MS);
    const showLedgerBtns = t.status === 'available' && !showReviewBtns && t.review_status !== 'rejected';
    return `
    <article class="tx-card ${esc(t.status)}${(tooOld || isAttack) ? ' needs-review' : ''}${ledger ? ' ledger-' + esc(ledger) : ''}${!(showReviewBtns || showLedgerBtns) ? ' no-actions' : ''}" data-tx-id="${esc(t.id || '')}" data-trx="${esc(t.trx_id || '')}" tabindex="0">
      <div class="tx-main">
        <div class="tx-main-left">
          ${txAmountHtml(t)}
          <div class="tx-wallet-line">${esc(wallet)}${state.role === 'owner' && t.user_name ? ' · ' + esc(t.user_name) : ''}</div>
        </div>
        <div class="tx-main-right">
          <span class="badge badge-${esc(tooOld ? 'warn' : (ledger || t.status))}">${esc(statusLabel)}</span>
          <span class="tx-age">${esc(ageLabel)}</span>
        </div>
      </div>
      <div class="tx-id-row">
        <code class="tx-trx" title="Transaction ID">${esc(t.trx_id)}</code>
        <button type="button" class="btn-copy" data-copy="${esc(t.trx_id)}" title="Copy TrxID">Copy</button>
      </div>
      <div class="tx-expand">
        <div class="tx-detail-grid">
          <div class="tx-d"><span>Sender</span><b data-copy-text="${esc(dash(t.sender))}">${esc(dash(t.sender))}</b></div>
          <div class="tx-d"><span>Receiver SIM</span><b data-copy-text="${esc(dash(t.receiver_number))}">${esc(dash(t.receiver_number))}</b></div>
          <div class="tx-d"><span>Received</span><b>${fmtDate(t.received_at)}</b></div>
          ${t.fee != null && t.fee !== '' ? `<div class="tx-d"><span>Fee</span><b>${esc(txFeeText(t.fee, t.currency))}</b></div>` : ''}
          ${t.balance != null && t.balance !== '' ? `<div class="tx-d"><span>Balance</span><b>${money(t.balance)}</b></div>` : ''}
          ${t.order_id ? `<div class="tx-d"><span>Order</span><b data-copy-text="${esc(t.order_id)}">${esc(t.order_id)}</b></div>` : ''}
          ${t.device_name || t.device_id ? `<div class="tx-d"><span>Device</span><b>${esc(dash(t.device_name || t.device_id))}</b></div>` : ''}
        </div>
        ${showReviewBtns || showLedgerBtns ? `
        <div class="tx-actions">
          ${showReviewBtns ? `
            <button type="button" class="btn btn-sm btn-success" data-act="allow">Allow</button>
            <button type="button" class="btn btn-sm btn-danger" data-act="reject">Reject</button>
          ` : ''}
          ${showLedgerBtns ? `
            <button type="button" class="btn btn-sm btn-ghost" data-act="personal">Personal</button>
            <button type="button" class="btn btn-sm btn-primary" data-act="business">Business</button>
          ` : ''}
        </div>` : ''}
      </div>
    </article>`;
  }).join('');

  box.querySelectorAll('.tx-card').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('[data-act], .btn-copy, [data-copy-text]')) return;
      const open = card.classList.contains('is-open');
      box.querySelectorAll('.tx-card.is-open').forEach((c) => c.classList.remove('is-open'));
      if (!open) card.classList.add('is-open');
    });
    card.addEventListener('focus', () => {
      box.querySelectorAll('.tx-card.is-open').forEach((c) => { if (c !== card) c.classList.remove('is-open'); });
      card.classList.add('is-open');
    });
    card.querySelectorAll('.btn-copy').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const v = btn.getAttribute('data-copy') || '';
        try {
          await navigator.clipboard.writeText(v);
          toast('TrxID copied');
        } catch {
          toast('Copy failed', 'error');
        }
      });
    });
    card.querySelectorAll('[data-copy-text]').forEach((el) => {
      el.style.cursor = 'pointer';
      el.title = (el.title || '') + ' · click to copy';
      el.addEventListener('click', async (e) => {
        e.stopPropagation();
        const v = el.getAttribute('data-copy-text') || el.textContent || '';
        try {
          await navigator.clipboard.writeText(v);
          toast('Copied');
        } catch {
          toast('Copy failed', 'error');
        }
      });
    });
    card.querySelectorAll('[data-act]').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const act = btn.getAttribute('data-act');
        let ref = card.getAttribute('data-tx-id') || '';
        if (!ref || ref === 'undefined' || ref === 'null') {
          ref = card.getAttribute('data-trx') || '';
        }
        if (!ref) {
          toast('Missing transaction reference', 'error');
          return;
        }
        const labels = {
          personal: { title: 'Mark as personal?', message: 'This payment cannot be claimed via API.', ok: 'Personal', danger: true },
          business: { title: 'Mark as business?', message: 'This payment can be claimed via API.', ok: 'Business', danger: false },
          allow: { title: 'Allow this payment?', message: 'Old payment will become claimable.', ok: 'Allow', danger: false },
          reject: { title: 'Reject this payment?', message: 'It cannot be claimed via API.', ok: 'Reject', danger: true },
        };
        const conf = labels[act];
        if (!conf) return;
        const okGo = await confirmDialog({
          title: conf.title,
          message: conf.message,
          okText: conf.ok,
          cancelText: 'Cancel',
          danger: conf.danger,
        });
        if (!okGo) return;
        const base = state.role === 'owner' ? '/api/v1/admin' : '/api/v1/portal';
        let path = '';
        let body = {};
        if (act === 'personal' || act === 'business') {
          path = `${base}/transactions/${encodeURIComponent(ref)}/ledger`;
          body = { type: act };
        } else if (act === 'allow' || act === 'reject') {
          path = `${base}/transactions/${encodeURIComponent(ref)}/review`;
          body = { action: act };
        } else return;
        btn.disabled = true;
        const r = await api(path, { method: 'POST', body: JSON.stringify(body) });
        btn.disabled = false;
        if (!r.ok) {
          toast(r.body?.message || r.body?.code || 'Failed', 'error');
          return;
        }
        toast(r.body?.message || 'Saved');
        fetchPayments();
      });
    });
  });
}

async function loadNotifications() {
  if (state.role !== 'owner') {
    navigate('overview');
    return;
  }
  const root = $('#page-notifications');
  await ensureUsers();
  let apps = [];
  if (state.role === 'owner') {
    const qs = state.filters.smsUser !== 'all' ? `?user_id=${state.filters.smsUser}` : '';
    const ar = await api('/api/v1/admin/apps' + qs);
    if (ar.ok) apps = ar.body.data || [];
  } else {
    const ar = await api('/api/v1/portal/apps');
    if (ar.ok) apps = ar.body.data || [];
  }
  state.smsApps = apps;

  const userOpts = state.role === 'owner'
    ? `<select id="sms-user">
        <option value="all" ${state.filters.smsUser === 'all' ? 'selected' : ''}>All merchants</option>
        ${state.users.map((u) =>
          `<option value="${u.id}" ${state.filters.smsUser === u.id ? 'selected' : ''}>${esc(u.name)}</option>`
        ).join('')}
      </select>`
    : '';

  const appOpts = `<select id="sms-app">
      <option value="all" ${!state.filters.smsApp || state.filters.smsApp === 'all' ? 'selected' : ''}>All apps</option>
      <option value="none" ${state.filters.smsApp === 'none' ? 'selected' : ''}>No app</option>
      ${apps.map((a) =>
        `<option value="${a.id}" ${state.filters.smsApp === a.id ? 'selected' : ''}>${esc(a.name)}${a.provider ? ' · ' + esc(a.provider) : ''}${a.wallet_number ? ' · ' + esc(a.wallet_number) : ''}</option>`
      ).join('')}
    </select>`;

  const ownerBulk = state.role === 'owner' ? `
    <button class="btn btn-danger btn-sm" data-purge="unwanted" type="button">Delete unwanted</button>
    <button class="btn btn-danger btn-sm" data-purge="otp" type="button">Delete OTP</button>
    <button class="btn btn-danger btn-sm" data-purge="attack" type="button">Delete attack</button>
    <button class="btn btn-danger btn-sm" data-purge="pending" type="button">Delete pending</button>
    <button class="btn btn-danger btn-sm" data-purge="all" type="button">Delete ALL SMS</button>
  ` : '';

  root.innerHTML = `
    <div class="filter-bar">
      ${userOpts}
      ${appOpts}
      <select id="sms-status">
        <option value="all" ${state.filters.smsStatus === 'all' ? 'selected' : ''}>All types</option>
        <option value="unwanted" ${state.filters.smsStatus === 'unwanted' ? 'selected' : ''}>Unwanted</option>
        <option value="otp" ${state.filters.smsStatus === 'otp' ? 'selected' : ''}>OTP</option>
        <option value="pending" ${state.filters.smsStatus === 'pending' ? 'selected' : ''}>Pending</option>
        <option value="attack" ${state.filters.smsStatus === 'attack' ? 'selected' : ''}>Attack</option>
        <option value="claimed" ${state.filters.smsStatus === 'claimed' ? 'selected' : ''}>Claimed</option>
      </select>
      <button class="btn btn-ghost btn-sm" id="sms-refresh" type="button">Refresh</button>
      ${ownerBulk}
    </div>
    <div id="sms-list"><div class="empty">Loading…</div></div>`;

  $('#sms-user')?.addEventListener('change', (e) => {
    state.filters.smsUser = e.target.value;
    state.filters.smsApp = 'all';
    loadNotifications();
  });
  $('#sms-app')?.addEventListener('change', (e) => {
    state.filters.smsApp = e.target.value;
    fetchSms();
  });
  $('#sms-status')?.addEventListener('change', (e) => {
    state.filters.smsStatus = e.target.value;
    fetchSms();
  });
  $('#sms-refresh')?.addEventListener('click', fetchSms);
  root.querySelectorAll('[data-purge]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const cat = btn.dataset.purge;
      const okPurge = await confirmDialog({
        title: 'Delete SMS',
        message: `Delete ALL ${cat} SMS${state.filters.smsUser !== 'all' ? ' for this merchant' : ''}? This cannot be undone.`,
        okText: 'Delete',
        danger: true,
      });
      if (!okPurge) return;
      const qs = new URLSearchParams({ category: cat });
      if (state.filters.smsUser !== 'all') qs.set('user_id', state.filters.smsUser);
      const { ok, body } = await api(`/api/v1/admin/notifications?${qs}`, { method: 'DELETE' });
      if (!ok) return toast(body?.message || 'Delete failed', 'error');
      toast(body?.message || 'Deleted');
      fetchSms();
    });
  });
  fetchSms();
}

async function fetchSms() {
  const box = $('#sms-list');
  if (!box) return;
  box.innerHTML = '<div class="empty">Loading…</div>';
  let path;
  if (state.role === 'owner') {
    const qs = new URLSearchParams({ limit: '50' });
    if (state.filters.smsUser !== 'all') qs.set('user_id', state.filters.smsUser);
    if (state.filters.smsApp && state.filters.smsApp !== 'all') qs.set('app_id', state.filters.smsApp);
    if (state.filters.smsStatus && state.filters.smsStatus !== 'all') {
      qs.set('category', state.filters.smsStatus);
    }
    path = `/api/v1/admin/notifications?${qs}`;
  } else {
    const qs = new URLSearchParams({ limit: '50' });
    if (state.filters.smsApp && state.filters.smsApp !== 'all') qs.set('app_id', state.filters.smsApp);
    if (state.filters.smsStatus && state.filters.smsStatus !== 'all') {
      qs.set('category', state.filters.smsStatus);
    }
    path = `/api/v1/portal/notifications?${qs}`;
  }
  const { ok, body } = await api(path);
  if (!ok) {
    box.innerHTML = `<div class="empty">${esc(body?.message || 'Failed')}</div>`;
    return;
  }
  let items = body.data || [];
  if (!items.length) {
    box.innerHTML = '<div class="empty">No SMS found</div>';
    return;
  }
  box.innerHTML = items.map((n) => {
    const cat = n.category || n.sms_category || 'unwanted';
    return `
    <div class="sms-card ${esc(cat)}">
      <div class="card-top">
        <div>
          <div class="card-title">${esc(n.address || 'Unknown sender')}</div>
          <div class="card-sub">
            ${state.role === 'owner' ? esc(n.user_name || '') + ' · ' : ''}${fmtDate(n.received_at || n.created_at)}
            ${n.app ? ' · App: ' + esc(n.app) : ' · App: —'}
            ${n.receiver_number ? ' · SIM ' + esc(n.receiver_number) : ''}
          </div>
        </div>
        <span class="badge badge-${esc(cat)}">${esc(cat)}</span>
      </div>
      <div class="sms-body">${esc(n.body)}</div>
    </div>`;
  }).join('');
}

async function loadDevices() {
  const root = $('#page-devices');
  root.innerHTML = '<div class="empty">Loading…</div>';
  const { ok, body } = await api('/api/v1/portal/devices');
  if (!ok) {
    root.innerHTML = `<div class="empty">${esc(body?.message || 'Failed')}</div>`;
    return;
  }
  const items = body.data || [];
  if (!items.length) {
    root.innerHTML = '<div class="empty">No devices yet</div>';
    return;
  }
  root.innerHTML = items.map((d) => `
    <div class="device-card">
      <div class="card-top">
        <div>
          <div class="card-title">${esc(d.device_name || 'Device')}</div>
          <div class="card-sub"><code>${esc(d.device_id)}</code></div>
        </div>
        <span class="badge ${d.online ? 'badge-online' : 'badge-offline'}">${d.online ? 'online' : 'offline'}</span>
      </div>
      <div class="card-meta">
        <span class="meta-chip">${esc(d.app_version || '—')}</span>
        <span class="meta-chip">${fmtDate(d.last_seen_at)}</span>
      </div>
    </div>`).join('');
}


async function loadTelegramBox() {
  const box = $('#telegram-box');
  if (!box) return;
  const { ok, body } = await api('/api/v1/portal/telegram/status');
  if (!ok) {
    box.innerHTML = `<div class="empty">${esc(body?.message || 'Failed')}</div>`;
    return;
  }
  const d = body.data || {};
  if (d.connected) {
    const photo = d.photo_url || DEFAULT_AVATAR;
    const name = d.display_name || '—';
    const uname = d.username ? '@' + String(d.username).replace(/^@/, '') : '—';
    const cid = d.chat_id != null && d.chat_id !== '' ? String(d.chat_id) : '—';
    box.innerHTML = `
      <div class="tg-connected-card">
        <div class="tg-connected-main">
          <img class="tg-avatar" src="${esc(photo)}" alt="" />
          <div class="tg-meta">
            <div class="tg-name">${esc(name)}</div>
            <div class="tg-user">${esc(uname)}</div>
            <div class="tg-id">Telegram ID: ${esc(cid)}</div>
          </div>
        </div>
        <button type="button" class="btn btn-danger btn-sm tg-unbind" id="tg-disconnect">Unbind</button>
      </div>`;
    const img = box.querySelector('.tg-avatar');
    if (img) img.addEventListener('error', () => { img.onerror = null; img.src = DEFAULT_AVATAR; });
    $('#tg-disconnect')?.addEventListener('click', async () => {
      const okUnbind = await confirmDialog({
        title: 'Unbind Telegram?',
        message: 'You will stop receiving payment notifications until you connect again.',
        okText: 'Unbind',
        cancelText: 'Cancel',
        danger: true,
      });
      if (!okUnbind) return;
      const r = await api('/api/v1/portal/telegram/disconnect', { method: 'POST', body: '{}' });
      if (r.ok) { toast('Telegram disconnected'); loadTelegramBox(); }
      else toast(r.body?.message || 'Failed', 'error');
    });
  } else {
    box.innerHTML = `
      <p style="margin:0 0 10px;font-size:13px;color:var(--muted)">Connect the bot to get instant payment alerts.</p>
      <button type="button" class="btn btn-primary btn-sm" id="tg-connect">Connect Telegram</button>`;
    $('#tg-connect')?.addEventListener('click', async () => {
      const r = await api('/api/v1/portal/telegram/connect', { method: 'POST', body: '{}' });
      if (!r.ok) {
        toast(r.body?.message || 'Telegram not configured', 'error');
        return;
      }
      const link = r.body?.data?.deep_link;
      if (link) {
        window.open(link, '_blank', 'noopener');
        toast('Opened Telegram — press Start');
        setTimeout(loadTelegramBox, 4000);
      }
    });
  }
}

/* ══════════════════════════════════════════════════════════════ */
/* Plans & billing (owner)                                          */
/* ══════════════════════════════════════════════════════════════ */

async function loadPlansPage() {
  if (state.role !== 'owner') return;
  const root = $('#page-plans');
  root.innerHTML = '<div class="empty">Loading…</div>';
  const [plansRes, ordersRes] = await Promise.all([
    api('/api/v1/admin/plans'),
    api('/api/v1/admin/plan-orders?limit=100'),
  ]);
  if (!plansRes.ok) {
    root.innerHTML = `<div class="empty">${esc(plansRes.body?.message || 'Failed')}</div>`;
    return;
  }
  plansCache = plansRes.body.data || [];
  const orders = ordersRes.ok ? ordersRes.body.data || [] : [];

  const ORDER_STATUS = {
    paid: { label: 'Paid', cls: 'badge-success' },
    pending: { label: 'Waiting', cls: 'badge-pending' },
    verifying: { label: 'Verifying', cls: 'badge-pending' },
    expired: { label: 'Expired', cls: 'badge-disabled' },
    cancelled: { label: 'Cancelled', cls: 'badge-disabled' },
  };

  const planCards = plansCache.map((p) => `
    <div class="plan-card ${p.active ? '' : 'is-inactive'}">
      <div class="plan-head">
        <div class="plan-head-name">
          <div class="plan-name">${esc(p.name)}</div>
          <div class="plan-code">${esc(p.code)}</div>
        </div>
        ${p.active ? '' : '<span class="badge badge-disabled">off</span>'}
      </div>
      <div class="plan-price">
        <span class="amount">${Number(p.price_bdt) > 0 ? '৳' + num(p.price_bdt) : 'Free'}</span>
        <span class="period">${p.duration_days ? `/ ${p.duration_days} days` : '· permanent'}</span>
      </div>
      <div class="plan-tagline">${esc(p.tagline || '—')}</div>
      <div class="plan-feats">
        <div class="pf-row"><span>Max wallets</span><b>${num(p.max_wallets)}</b></div>
        <div class="pf-row"><span>Max devices</span><b>${p.max_devices != null ? num(p.max_devices) : '—'}</b></div>
      </div>
      <div class="plan-foot">
        <span class="plan-subs">${num(p.subscribers || 0)} account${(p.subscribers || 0) === 1 ? '' : 's'}</span>
        <div class="card-actions">
          <button class="btn btn-ghost btn-sm" data-plan-edit="${esc(p.id)}">Edit</button>
          ${p.code === 'free' ? '' : `<button class="btn btn-ghost btn-sm" data-plan-toggle="${esc(p.id)}" data-active="${p.active ? '1' : ''}">${p.active ? 'Disable' : 'Enable'}</button>`}
        </div>
      </div>
    </div>`).join('');

  const openOrders = orders.filter((o) => o.status === 'pending' || o.status === 'verifying');
  const orderRows = (items) => items.length ? items.map((o) => {
    const st = ORDER_STATUS[o.status] || { label: o.status, cls: 'badge-disabled' };
    const open = o.status === 'pending' || o.status === 'verifying';
    return `
    <div class="order-row" data-status="${esc(o.status)}">
      <div class="order-main">
        <div class="order-title">
          <b>${esc(o.user_name || 'Merchant')}</b>
          <span class="muted sm">@${esc(o.user_username || '—')}</span>
          ${o.user_support_pin ? `<span class="pin-chip" data-copy-pin="${esc(o.user_support_pin)}" title="Copy Support PIN"><span class="pin-label">PIN</span>${esc(o.user_support_pin)}</span>` : ''}
        </div>
        <div class="order-meta">
          ${esc(o.plan_name || o.plan_code)} · ${o.months || 1} mo · ৳${num(o.amount_bdt)} · ${esc(String(o.method).toUpperCase())}
          ${o.sender_number ? ` · from ${esc(o.sender_number)}` : ''}
          · ${fmtDate(o.created_at)}
        </div>
        ${o.trx_id ? `<div class="order-meta">TrxID <code>${esc(o.trx_id)}</code></div>` : ''}
      </div>
      <div class="order-side">
        <span class="badge ${st.cls}">${st.label}</span>
        ${open ? `<button class="btn btn-success btn-sm" data-order-complete="${esc(o.id)}">Mark paid</button>` : ''}
      </div>
    </div>`;
  }).join('') : '<div class="empty">No payments yet</div>';

  root.innerHTML = `
    <div class="section-card" style="margin-bottom:14px">
      <div class="sh">
        <h2>Payments</h2>
        <span class="muted sm">Instant Pay — plans activate automatically</span>
      </div>
      <div class="sb">
        ${openOrders.length ? `
        <div class="orders-alert">${openOrders.length} payment${openOrders.length === 1 ? '' : 's'} waiting for verification</div>` : ''}
        ${orderRows(orders.slice(0, 40))}
      </div>
    </div>
    <div class="page-toolbar" style="margin-bottom:12px">
      <div>
        <div class="page-toolbar-title">Plan catalog</div>
        <div class="page-toolbar-sub">What every merchant can subscribe to</div>
      </div>
      <button class="btn btn-primary btn-sm" id="btn-new-plan" type="button">+ New plan</button>
    </div>
    <div class="plans-grid">${planCards}</div>`;

  $('#btn-new-plan')?.addEventListener('click', () => openPlanEditModal(null));
  root.querySelectorAll('[data-plan-edit]').forEach((b) => {
    b.addEventListener('click', () => openPlanEditModal(b.dataset.planEdit));
  });
  root.querySelectorAll('[data-plan-toggle]').forEach((b) => {
    b.addEventListener('click', async () => {
      const isActive = b.dataset.active === '1';
      const { ok, body } = await api(`/api/v1/admin/plans/${b.dataset.planToggle}`, {
        method: 'PATCH',
        body: JSON.stringify({ active: !isActive }),
      });
      if (!ok) return toast(body?.message || 'Failed', 'error');
      toast(body?.message || 'Plan updated');
      loadPlansPage();
    });
  });
  root.querySelectorAll('[data-order-complete]').forEach((b) => {
    b.addEventListener('click', async () => {
      const okGo = await confirmDialog({
        title: 'Mark as paid?',
        message: 'Activate the purchased plan for this merchant without waiting for SMS verification. Use this only if the customer paid by another channel.',
        okText: 'Mark paid & activate',
        danger: false,
      });
      if (!okGo) return;
      const { ok, body } = await api(`/api/v1/admin/plan-orders/${b.dataset.orderComplete}/complete`, { method: 'POST', body: '{}' });
      if (!ok) return toast(body?.message || 'Failed', 'error');
      toast(body?.message || 'Order completed');
      loadPlansPage();
    });
  });
  bindCopyPin(root);
}


function openPlanEditModal(planId) {
  const p = planId ? (plansCache || []).find((x) => x.id === planId) : null;
  openModal(`
    <h3>${p ? 'Edit plan' : 'New plan'}</h3>
    <form id="plan-form" class="form-stack">
      ${p ? '' : `<div class="form-group"><label>Code (unique, lowercase)</label><input id="plan-code" required pattern="[a-z0-9_-]{2,40}" placeholder="starter" /></div>`}
      <div class="form-group"><label>Display name</label><input id="plan-name" required value="${esc(p?.name || '')}" placeholder="Starter" /></div>
      <div class="form-group"><label>Price (BDT)</label><input id="plan-price" type="number" min="0" step="1" required value="${esc(String(p ? Number(p.price_bdt) : 0))}" /></div>
      <div class="form-group"><label>Duration (days, empty = permanent)</label><input id="plan-duration" type="number" min="1" max="3650" value="${p?.duration_days ?? ''}" placeholder="30" /></div>
      <div class="form-group"><label>Max wallets</label><input id="plan-wallets" type="number" min="1" max="1000" required value="${esc(String(p?.max_wallets ?? 5))}" /></div>
      <div class="form-group"><label>Max devices (empty = unlimited)</label><input id="plan-devices" type="number" min="1" max="1000" value="${p?.max_devices ?? ''}" /></div>
      <div class="form-group"><label>Tagline</label><input id="plan-tagline" maxlength="200" value="${esc(p?.tagline || '')}" placeholder="Small shops — 5 wallets" /></div>
      <div class="modal-actions">
        <button class="btn btn-ghost" type="button" id="modal-cancel">Cancel</button>
        <button class="btn btn-primary" type="submit">${p ? 'Save plan' : 'Create plan'}</button>
      </div>
    </form>`);
  $('#modal-cancel')?.addEventListener('click', closeModal);
  $('#plan-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      name: $('#plan-name').value.trim(),
      price_bdt: parseFloat($('#plan-price').value) || 0,
      duration_days: $('#plan-duration').value ? parseInt($('#plan-duration').value, 10) : null,
      max_wallets: parseInt($('#plan-wallets').value, 10) || 1,
      max_devices: $('#plan-devices').value ? parseInt($('#plan-devices').value, 10) : null,
      tagline: $('#plan-tagline').value.trim() || null,
    };
    let res;
    if (p) {
      res = await api(`/api/v1/admin/plans/${p.id}`, { method: 'PATCH', body: JSON.stringify(payload) });
    } else {
      payload.code = $('#plan-code').value.trim().toLowerCase();
      res = await api('/api/v1/admin/plans', { method: 'POST', body: JSON.stringify(payload) });
    }
    if (!res.ok) return toast(res.body?.message || 'Failed', 'error');
    toast(res.body?.message || 'Saved');
    closeModal();
    loadPlansPage();
  });
}

/* ══════════════════════════════════════════════════════════════ */
/* Support inbox (owner)                                            */
/* ══════════════════════════════════════════════════════════════ */

async function loadSupportPage() {
  if (state.role !== 'owner') return;
  const root = $('#page-support');
  root.innerHTML = '<div class="empty">Loading…</div>';
  const { ok, body } = await api('/api/v1/admin/support/messages?limit=150');
  if (!ok) {
    root.innerHTML = `<div class="empty">${esc(body?.message || 'Failed')}</div>`;
    return;
  }
  const items = body.data || [];
  const bot = window.PAYPILOT_SUPPORT_BOT || 'paypilot0bot';

  if (!items.length) {
    root.innerHTML = `
      <div class="section-card">
        <div class="sb" style="text-align:center;padding:34px 16px">
          <div class="support-empty-icon">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-7 12h-2v-2h2v2zm0-4h-2V6h2v4z"/></svg>
          </div>
          <div style="font-weight:600;color:var(--fg-strong)">No support conversations yet</div>
          <p class="muted sm" style="margin:6px 0 0">When a merchant messages <b>@${esc(bot)}</b> with their Support PIN, the conversation appears here.</p>
        </div>
      </div>`;
    return;
  }

  // group by user, newest conversation first
  const byUser = new Map();
  for (const m of items) {
    if (!byUser.has(m.user_id)) byUser.set(m.user_id, { name: m.user_name, pin: m.support_pin, messages: [] });
    byUser.get(m.user_id).messages.push(m);
  }
  const threads = Array.from(byUser.entries());
  // sort threads by their newest message
  threads.sort((a, b) => new Date(b[1].messages[0].created_at) - new Date(a[1].messages[0].created_at));

  root.innerHTML = threads.map(([uid, t]) => {
    const msgs = t.messages.slice().reverse();
    const last = t.messages[0];
    return `
    <div class="section-card" style="margin-bottom:14px">
      <div class="sh">
        <h2>${esc(t.name || 'Merchant')}</h2>
        <span class="pin-chip" data-copy-pin="${esc(t.pin || '')}"><span class="pin-label">PIN</span>${esc(t.pin || '—')}</span>
      </div>
      <div class="sb">
        <div class="support-thread">
          ${msgs.map((m) => `
            <div class="sup-msg ${m.direction}">
              <div class="sup-meta">
                <b>${m.direction === 'in' ? 'Merchant' : 'You'}</b>
                <span>${fmtDate(m.created_at)}</span>
                <span>via ${esc(m.via)}</span>
              </div>
              ${esc(m.message)}
            </div>`).join('')}
        </div>
        <div class="support-reply-box">
          <input type="text" id="sup-reply-${esc(uid)}" placeholder="Reply via Telegram…" maxlength="2000" />
          <button class="btn btn-primary btn-sm" data-sup-send="${esc(uid)}">Send</button>
        </div>
        ${new Date(last.created_at).getTime() > Date.now() - 6 * 3600 * 1000
          ? '' : '<div class="muted sm" style="margin-top:8px">Older than 6h — the merchant may need to open the bot again before replying.</div>'}
      </div>
    </div>`;
  }).join('');

  root.querySelectorAll('[data-sup-send]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const uid = btn.dataset.supSend;
      const input = $(`#sup-reply-${CSS.escape(uid)}`) || root.querySelector(`input[id="sup-reply-${uid}"]`);
      const message = (input?.value || '').trim();
      if (!message) return;
      btn.disabled = true;
      const { ok, body } = await api('/api/v1/admin/support/messages', {
        method: 'POST',
        body: JSON.stringify({ user_id: uid, message }),
      });
      btn.disabled = false;
      if (!ok) return toast(body?.message || 'Failed to send', 'error');
      toast(body?.message || 'Reply sent');
      input.value = '';
      loadSupportPage();
    });
  });
  root.querySelectorAll('[data-copy-pin]').forEach((chip) => {
    chip.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(chip.dataset.copyPin || '');
        toast('Support PIN copied');
      } catch { toast('Copy failed', 'error'); }
    });
  });
}

async function loadSettings() {
  const user = getUser() || {};
  const root = $('#page-settings');
  const displayName = user.name || user.username || '—';
  const roleLabel = state.role === 'owner' ? 'Owner' : 'Merchant';
  const provider = user.auth_provider === 'google' ? 'Google' : 'Password';
  const hasPw = user.has_password !== false;
  const pwLabel = hasPw ? 'Change password' : 'Set password';
  const bot = window.PAYPILOT_SUPPORT_BOT || 'paypilot0bot';

  const profileCells = [
    { label: 'Name', value: user.name || user.username || '—' },
    { label: 'Username', value: '@' + (user.username || '—') },
    { label: 'Business name', value: user.business_name || '—' },
  ];
  if (state.role === 'user') {
    profileCells.push({ label: 'Support PIN', value: user.support_pin || '——————', pin: true });
  }

  root.innerHTML = `
    <div class="account-card">
      <img class="account-avatar" id="me-avatar" src="${esc(avatarUrl(user))}" alt="" />
      <div class="account-info">
        <div class="account-name">${esc(displayName)}</div>
        <div class="account-meta">${roleLabel} · @${esc(user.username || '—')}</div>
        <div class="account-chips">
          <span class="meta-chip">${esc(provider)} sign-in</span>
          ${hasPw ? '' : '<span class="meta-chip meta-chip-warn">No password yet</span>'}
        </div>
      </div>
    </div>

    <div class="section-card">
      <div class="sh">
        <h2>Profile</h2>
        <button class="btn btn-ghost btn-sm" id="open-profile-modal" type="button">Edit</button>
      </div>
      <div class="sb">
        <div class="profile-grid">
          ${profileCells.map((c) => `
          <div class="profile-cell">
            <div class="profile-cell-label">${esc(c.label)}</div>
            <div class="profile-cell-value" title="${esc(c.value)}">${esc(c.value)}${c.pin ? '<span class="pin-copy" data-copy-pin="' + esc(user.support_pin || '') + '" title="Copy Support PIN">Copy</span>' : ''}</div>
          </div>`).join('')}
        </div>
      </div>
    </div>

    ${state.role === 'user' ? `
    <div class="section-card" id="plan-card">
      <div class="sh"><h2>Plan &amp; billing</h2></div>
      <div class="sb" id="plan-box"><div class="empty">Loading…</div></div>
    </div>

    <div class="section-card">
      <div class="sh"><h2>Support</h2></div>
      <div class="sb">
        <div class="support-pin-card">
          <div class="support-pin-big">${esc(user.support_pin || '——————')}</div>
          <div class="support-pin-side">
            <b>Account identifier for customer care.</b>
            Share this PIN only when you contact support — it locates your
            account so the team can help you. It is not a password and never
            grants access to your account.
            <div class="support-pin-actions">
              <a class="btn btn-primary btn-sm" href="https://t.me/${esc(bot)}" target="_blank" rel="noopener">Contact support</a>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="section-card" id="telegram-card">
      <div class="sh"><h2>Payment notifications</h2></div>
      <div class="sb" id="telegram-box"><div class="empty">Loading…</div></div>
    </div>` : ''}

    ${state.role === 'owner' ? `
    <div class="section-card" id="gateway-card">
      <div class="sh"><h2>Payment gateway</h2><span class="muted sm">Instant Pay · bKash &amp; Nagad</span></div>
      <div class="sb" id="gateway-box"><div class="empty">Loading…</div></div>
    </div>

    <div class="section-card">
      <div class="sh"><h2>Account</h2></div>
      <div class="sb settings-actions">
        <button class="btn btn-primary btn-block" id="open-password-modal" type="button">${pwLabel}</button>
      </div>
    </div>` : `
    <div class="section-card">
      <div class="sh"><h2>Account</h2></div>
      <div class="sb settings-actions">
        <button class="btn btn-primary btn-block" id="open-profile-modal-2" type="button">Edit personal details</button>
        <button class="btn btn-ghost btn-block" id="open-password-modal" type="button">${pwLabel}</button>
        ${hasPw ? '' : '<p class="muted sm" style="margin:4px 0 0">Set a password so you can also sign in with email or username.</p>'}
        <p class="muted sm" style="margin:4px 0 0">Forgot your password? <a href="https://t.me/${esc(bot)}" target="_blank" rel="noopener">Contact support</a> with your Support PIN — the team will reset it for you.</p>
      </div>
    </div>`}

    <button class="btn btn-danger btn-block" id="logout-btn" type="button">Sign out</button>`;

  const av = $('#me-avatar');
  if (av) av.onerror = () => { av.onerror = null; av.src = DEFAULT_AVATAR; };
  if (state.role === 'user') {
    loadTelegramBox();
    loadPlanBox();
  } else {
    loadGatewayBox();
  }
  $('#open-profile-modal')?.addEventListener('click', openProfileModal);
  $('#open-profile-modal-2')?.addEventListener('click', openProfileModal);
  $('#open-password-modal')?.addEventListener('click', openPasswordModal);
  $('#logout-btn')?.addEventListener('click', logout);
  bindCopyPin(root);
}

function bindCopyPin(scope) {
  (scope || document).querySelectorAll('[data-copy-pin]').forEach((chip) => {
    chip.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      try {
        await navigator.clipboard.writeText(chip.dataset.copyPin || '');
        toast('Support PIN copied');
      } catch {
        toast('Copy failed', 'error');
      }
    });
  });
}

/* ══════════════════════════════════════════════════════════════ */
/* Owner — Payment gateway configuration (Instant Pay)            */
/* ══════════════════════════════════════════════════════════════ */

async function loadGatewayBox() {
  const box = $('#gateway-box');
  if (!box) return;
  const { ok, body } = await api('/api/v1/admin/payment-gateway');
  if (!ok) {
    box.innerHTML = `<div class="empty">${esc(body?.message || 'Failed to load gateway settings')}</div>`;
    return;
  }
  const s = body.data?.settings || {};
  const gw = body.data?.gateway_account || {};
  const gwUser = body.data?.gateway_user || null;
  // Account picker: any active account can serve as the PayPilot Gateway account
  let accountOpts = '';
  const { ok: uok, body: ubody } = await api('/api/v1/admin/users-options');
  const accounts = (uok && ubody?.data) || [];
  accountOpts = accounts.map((o) =>
    `<option value="${esc(o.id)}" ${gwUser && gwUser.id === o.id ? 'selected' : ''}>${esc(o.name)} (@${esc(o.username || o.id)})</option>`
  ).join('');

  const methodCard = (key, name, color) => {
    const enabled = s[`${key}Enabled`];
    const number = s[`${key}Number`] || '';
    const label = s[`${key}Label`] || 'PayPilot';
    return `
    <div class="gw-method" data-method="${key}">
      <div class="gw-method-head">
        <span class="gw-method-logo" style="--logo:${color}">${name === 'bKash' ? 'bK' : 'N'}</span>
        <div class="gw-method-title">
          <b>${name}</b>
          <span class="muted sm">${enabled ? 'Live — merchants can pay' : 'Disabled'}</span>
        </div>
        <label class="gw-switch">
          <input type="checkbox" id="gw-${key}-enabled" ${enabled ? 'checked' : ''} />
          <span class="gw-switch-slider" aria-hidden="true"></span>
        </label>
      </div>
      <div class="gw-method-body ${enabled ? '' : 'gw-muted'}">
        <div class="form-grid2">
          <div class="form-group">
            <label>Receiver number</label>
            <input id="gw-${key}-number" inputmode="tel" maxlength="14" placeholder="01XXXXXXXXX" value="${esc(number)}" />
          </div>
          <div class="form-group">
            <label>Account label</label>
            <input id="gw-${key}-label" maxlength="60" placeholder="PayPilot" value="${esc(label)}" />
          </div>
        </div>
      </div>
    </div>`;
  };

  box.innerHTML = `
    <p class="muted sm" style="margin:0 0 12px">
      Merchants pick a plan and pay to these wallets. The moment the payment SMS
      lands on the connected device, their plan activates automatically —
      no manual approval.
    </p>
    <div class="gw-methods">
      ${methodCard('bkash', 'bKash', '#e2136e')}
      ${methodCard('nagad', 'Nagad', '#f6921e')}
    </div>
    <div class="form-group" style="max-width:220px">
      <label>Payment window (minutes)</label>
      <input id="gw-window" type="number" min="5" max="240" value="${esc(String(s.orderWindowMinutes || 45))}" />
      <p class="muted sm" style="margin:4px 0 0">Unpaid checkouts expire after this time.</p>
    </div>
    <div class="gw-gwaccount ${gw.exists || gwUser ? 'gw-ok' : 'gw-warn'}">
      <div style="flex:1;min-width:0">
        <b>PayPilot Gateway account</b>
        <span class="muted sm" style="display:block;margin:2px 0 8px">
          The payment SMS must arrive on a device signed in with this account.
          Any of your accounts can be the Gateway account — pick one, run the PayPilot
          app on the receiving SIM, and payments verify against its bKash / Nagad numbers.
        </span>
        <div class="gw-acct-row">
          <select id="gw-account">${accountOpts}</select>
          <button class="btn btn-primary btn-sm" id="gw-set-account" type="button">Set as gateway account</button>
        </div>
        <span class="muted sm" style="display:block;margin-top:6px">
          ${gwUser
            ? `Current: <code>@${esc(gwUser.username)}</code> — ${esc(gwUser.name || '')}`
            : (gw.exists ? `Current: <code>@${esc(gw.username)}</code> (automatic)` : 'Not set yet — saving a wallet number creates one automatically.')}
        </span>
      </div>
      <button class="btn btn-ghost btn-sm" id="gw-ensure" type="button">Repair</button>
    </div>
    <div class="modal-actions" style="justify-content:flex-start">
      <button class="btn btn-primary" id="gw-save" type="button">Save gateway settings</button>
    </div>`;

  // Toggle visual state on enable/disable
  ['bkash', 'nagad'].forEach((key) => {
    $(`#gw-${key}-enabled`)?.addEventListener('change', (e) => {
      const card = $(`#gw-${key}-enabled`).closest('.gw-method');
      card?.querySelector('.gw-method-body')?.classList.toggle('gw-muted', !e.target.checked);
    });
  });
  $('#gw-ensure')?.addEventListener('click', async () => {
    const r = await api('/api/v1/admin/payment-gateway/ensure-account', { method: 'POST', body: '{}' });
    if (!r.ok) return toast(r.body?.message || 'Failed', 'error');
    toast(r.body?.message || 'Gateway account ready');
    loadGatewayBox();
  });
  $('#gw-set-account')?.addEventListener('click', async () => {
    const btn = $('#gw-set-account');
    const userId = $('#gw-account')?.value || '';
    if (!userId) return toast('Create an account first, then pick it here', 'error');
    btn.disabled = true;
    btn.textContent = 'Setting…';
    const r = await api('/api/v1/admin/payment-gateway/set-account', {
      method: 'POST', body: JSON.stringify({ user_id: userId }),
    });
    btn.disabled = false;
    btn.textContent = 'Set as gateway account';
    if (!r.ok) return toast(r.body?.message || 'Failed', 'error');
    toast(r.body?.message || 'Gateway account updated');
    loadGatewayBox();
  });
  $('#gw-save')?.addEventListener('click', async () => {
    const btn = $('#gw-save');
    btn.disabled = true;
    btn.textContent = 'Saving…';
    const payload = {
      bkashEnabled: $('#gw-bkash-enabled')?.checked || false,
      bkashNumber: ($('#gw-bkash-number')?.value || '').trim(),
      bkashLabel: ($('#gw-bkash-label')?.value || '').trim(),
      nagadEnabled: $('#gw-nagad-enabled')?.checked || false,
      nagadNumber: ($('#gw-nagad-number')?.value || '').trim(),
      nagadLabel: ($('#gw-nagad-label')?.value || '').trim(),
      orderWindowMinutes: parseInt($('#gw-window')?.value || '45', 10) || 45,
    };
    const r = await api('/api/v1/admin/payment-gateway', { method: 'PATCH', body: JSON.stringify(payload) });
    btn.disabled = false;
    btn.textContent = 'Save gateway settings';
    if (!r.ok) return toast(r.body?.message || 'Failed to save', 'error');
    toast('Payment gateway saved');
    loadGatewayBox();
  });
}

/* ── Merchant plan card (Me page) ──────────────────────────── */

async function loadPlanBox() {
  const box = $('#plan-box');
  if (!box) return;
  const [{ ok, body }, methodsRes] = await Promise.all([
    api('/api/v1/portal/plan'),
    api('/api/v1/portal/payment-methods'),
  ]);
  if (!ok) {
    box.innerHTML = `<div class="empty">${esc(body?.message || 'Failed to load plan')}</div>`;
    return;
  }
  const d = body.data || {};
  const cur = d.current || {};
  const usage = d.usage || {};
  const maxW = cur.max_wallets ?? 2;
  const pct = Math.min(100, Math.round((usage.wallets / maxW) * 100));
  const plans = (d.plans || []).filter((p) => p.code !== 'free');
  const methods = (methodsRes.ok && methodsRes.body?.data?.methods) || [];

  // Open payment order, if any
  let openOrder = null;
  try {
    const curRes = await api('/api/v1/portal/plan-orders/current');
    openOrder = (curRes.ok && curRes.body?.data?.order) || null;
  } catch (_) {}

  box.innerHTML = `
    <div class="plan-current-row">
      <span class="plan-current-name">${esc(cur.name || 'Free')}</span>
      <span class="plan-badge ${cur.expired ? 'is-expired' : 'is-paid'}">${cur.expired ? 'Expired' : 'Active'}</span>
    </div>
    <div class="plan-usage-row">
      <span class="u-label">Renews / expires</span>
      <span class="u-value">${cur.expires_at ? fmtDate(cur.expires_at) : '—'}</span>
    </div>
    <div class="plan-usage-row">
      <span class="u-label">Wallets</span>
      <span class="u-value">${num(usage.wallets)} <span class="limit">/ ${num(maxW)}</span></span>
    </div>
    <div class="usage-bar"><div class="fill ${pct >= 100 ? 'full' : ''}" style="width:${pct}%"></div></div>
    ${openOrder ? `
    <button class="btn btn-warn btn-block" id="btn-upgrade-resume" type="button" style="margin-top:12px">Payment in progress — continue checkout</button>
    ` : `
    <button class="btn btn-primary btn-block" id="btn-upgrade" type="button" style="margin-top:12px" ${methods.length ? '' : 'disabled'}>Upgrade plan</button>
    ${methods.length ? '' : '<p class="muted sm" style="margin:6px 0 0">Online payment is being configured. <a href="https://t.me/' + esc(window.PAYPILOT_SUPPORT_BOT || 'paypilot0bot') + '" target="_blank" rel="noopener">Contact support</a> to upgrade meanwhile.</p>'}
    `}`;

  $('#btn-upgrade')?.addEventListener('click', () => openUpgradeModal(plans, d, methods));
  $('#btn-upgrade-resume')?.addEventListener('click', () => openUpgradeModal(plans, d, methods, openOrder));
}

/* ══════════════════════════════════════════════════════════════ */
/* Instant Pay checkout — pick plan → pay → automatic activation  */
/* ══════════════════════════════════════════════════════════════ */

const METHOD_META = {
  bkash: { name: 'bKash', color: '#e2136e', icon: 'bK' },
  nagad: { name: 'Nagad', color: '#f6921e', icon: 'N' },
};
const checkoutTimers = { poll: null, countdown: null };

function openUpgradeModal(plans, planData, methods, resumeOrder) {
  const current = (planData?.current?.code) || 'free';
  const options = (plans || []).filter((p) => p.code !== 'free' && p.code !== current);
  if (!options.length && !resumeOrder) {
    toast('You are already on the highest plan', 'error');
    return;
  }
  modalOnClose = () => stopOrderPolling();
  if (resumeOrder) {
    renderCheckoutStatus(resumeOrder);
    return;
  }

  const planCards = options.map((p, i) => `
    <label class="co-plan ${i === 0 ? 'selected' : ''}" data-code="${esc(p.code)}">
      <input type="radio" name="up-pick" value="${esc(p.code)}" ${i === 0 ? 'checked' : ''} />
      <span class="co-plan-radio" aria-hidden="true"></span>
      <span class="co-plan-main">
        <span class="co-plan-name">${esc(p.name)}</span>
        <span class="co-plan-meta">${p.max_wallets} wallets${p.duration_days ? ` · ${p.duration_days} days` : ''}</span>
      </span>
      <span class="co-plan-price">৳${num(p.price_bdt)}</span>
    </label>`).join('');

  openModal(`
    <div class="co-head">
      <h3>Upgrade plan</h3>
      <span class="co-instant-badge">⚡ Instant Pay</span>
    </div>
    <p class="modal-lead">Pick a plan and pay with bKash or Nagad — your plan activates automatically the moment the payment is verified.</p>
    <form id="upgrade-form" class="form-stack">
      <div class="co-plan-list">${planCards}</div>
      <div class="modal-actions">
        <button class="btn btn-ghost" type="button" id="modal-cancel">Cancel</button>
        <button class="btn btn-primary" type="submit">Upgrade →</button>
      </div>
    </form>`);

  $('#modal-cancel')?.addEventListener('click', closeModal);
  $$('#upgrade-form .co-plan').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.tagName === 'INPUT') return;
      e.preventDefault();
      const input = card.querySelector('input');
      if (input) input.checked = true;
      $$('#upgrade-form .co-plan').forEach((c) => c.classList.remove('selected'));
      card.classList.add('selected');
    });
  });
  $('#upgrade-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const code = document.querySelector('input[name="up-pick"]:checked')?.value;
    const plan = options.find((p) => p.code === code);
    if (!plan) return toast('Pick a plan first', 'error');
    closeModal();
    renderCheckoutPay(plan);
  });
}

async function renderCheckoutPay(plan) {
  let methods = null;
  try {
    const r = await api('/api/v1/portal/payment-methods');
    methods = (r.ok && r.body?.data?.methods) || [];
  } catch (_) {}
  if (!methods || !methods.length) {
    openModal(`
      <h3>Payment unavailable</h3>
      <p class="modal-lead">Online payment is being configured. Please contact support to upgrade your plan.</p>
      <div class="modal-actions">
        <button class="btn btn-ghost" type="button" id="modal-cancel">Close</button>
        <a class="btn btn-primary" href="https://t.me/${esc(window.PAYPILOT_SUPPORT_BOT || 'paypilot0bot')}" target="_blank" rel="noopener">Contact support</a>
      </div>`);
    $('#modal-cancel')?.addEventListener('click', closeModal);
    return;
  }

  const tabs = methods.map((m, i) => `
    <button type="button" class="co-method ${i === 0 ? 'selected' : ''}" data-method="${esc(m.method)}">
      <span class="co-method-logo" style="--logo:${METHOD_META[m.method]?.color || 'var(--primary)'}">${esc(METHOD_META[m.method]?.icon || 'P')}</span>
      <span>${esc(METHOD_META[m.method]?.name || m.name || m.method)}</span>
    </button>`).join('');

  openModal(`
    <div class="co-head">
      <h3>Checkout</h3>
      <span class="co-instant-badge">⚡ Instant Pay</span>
    </div>
    <div class="co-summary">
      <div class="co-summary-row"><span>Plan</span><b>${esc(plan.name)}</b></div>
      <div class="co-summary-row"><span>Duration</span><b>${plan.duration_days ? num(plan.duration_days) + ' days' : 'Permanent'}</b></div>
      <div class="co-summary-row"><span>Wallets</span><b>${num(plan.max_wallets)}</b></div>
      <div class="co-summary-row co-total"><span>Amount</span><b>৳${num(plan.price_bdt)}</b></div>
    </div>
    <div class="co-methods">${tabs}</div>
    <div class="co-payto">
      <div class="co-payto-label">Send Money to this ${esc(METHOD_META[methods[0].method]?.name || 'wallet')} number</div>
      <div class="co-payto-row">
        <span class="co-payto-number" id="co-receiver">${esc(methods[0].number)}</span>
        <button type="button" class="btn btn-ghost btn-sm" id="co-copy">Copy</button>
      </div>
      <div class="co-payto-label muted">Account: ${esc(methods[0].label || 'PayPilot')}</div>
    </div>
    <ol class="co-steps">
      <li>Open your wallet app and choose <b>Send Money</b></li>
      <li>Send exactly <b>৳${num(plan.price_bdt)}</b> to the number above</li>
      <li>Copy the <b>Transaction ID (TrxID)</b> from the confirmation SMS</li>
      <li>Verify it in the next window — your plan activates instantly</li>
    </ol>
    <div class="modal-actions">
      <button class="btn btn-ghost" type="button" id="modal-cancel">Cancel</button>
      <button class="btn btn-primary" type="button" id="co-pay">I have paid ৳${num(plan.price_bdt)}</button>
    </div>`);

  const state_ = { methods, method: methods[0].method, plan };
  const applyMethod = (m) => {
    state_.method = m.method;
    $$('#modal-root .co-method').forEach((b) => b.classList.toggle('selected', b.dataset.method === m.method));
    $('#co-receiver').textContent = m.number;
    const lbl = $('#modal-root .co-payto-label');
    if (lbl) lbl.textContent = `Send Money to this ${METHOD_META[m.method]?.name || 'wallet'} number`;
  };
  $$('#modal-root .co-method').forEach((b) => {
    b.addEventListener('click', () => {
      const m = methods.find((x) => x.method === b.dataset.method);
      if (m) applyMethod(m);
    });
  });
  $('#modal-cancel')?.addEventListener('click', closeModal);
  $('#co-copy')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('#co-receiver').textContent || '');
      toast('Number copied');
    } catch { toast('Copy failed', 'error'); }
  });
  $('#co-pay')?.addEventListener('click', async () => {
    const btn = $('#co-pay');
    btn.disabled = true;
    btn.textContent = 'Creating order…';
    const { ok, body } = await api('/api/v1/portal/plan-orders', {
      method: 'POST',
      body: JSON.stringify({ plan_code: state_.plan.code, method: state_.method }),
    });
    if (!ok) {
      btn.disabled = false;
      btn.textContent = `I have paid ৳${num(state_.plan.price_bdt)}`;
      return toast(body?.message || 'Failed to create order', 'error');
    }
    // The merchant already declared payment — start verification right away
    // instead of asking again on the status screen.
    const order = body.data.order;
    const cf = await api(`/api/v1/portal/plan-orders/${order.id}/confirm`, { method: 'POST', body: '{}' });
    renderCheckoutStatus((cf.ok && cf.body?.data?.order) || order);
  });
}

function stopOrderPolling() {
  if (checkoutTimers.poll) { clearInterval(checkoutTimers.poll); checkoutTimers.poll = null; }
  if (checkoutTimers.countdown) { clearInterval(checkoutTimers.countdown); checkoutTimers.countdown = null; }
}

async function renderCheckoutStatus(order) {
  stopOrderPolling();
  closeModal();
  const meta = METHOD_META[order.method] || { name: order.method, color: 'var(--primary)' };
  const statusView = () => {
    const paid = order.status === 'paid';
    const expired = order.status === 'expired' || order.status === 'cancelled';
    const verifying = order.status === 'verifying';
    if (paid) {
      stopOrderPolling();
      return `
        <div class="co-status co-success">
          <div class="co-status-icon ok">✓</div>
          <h3>Plan activated</h3>
          <p class="modal-lead">Payment verified — your <b>${esc(order.plan_name || order.plan_code)}</b> plan is now active. Enjoy!</p>
          <div class="modal-actions">
            <button class="btn btn-primary btn-block" id="co-done" type="button">Done</button>
          </div>
        </div>`;
    }
    if (expired) {
      stopOrderPolling();
      return `
        <div class="co-status">
          <div class="co-status-icon warn">!</div>
          <h3>Payment not completed</h3>
          <p class="modal-lead">This order ${order.status === 'cancelled' ? 'was cancelled' : 'expired'} without a verified payment. You can start again any time.</p>
          <div class="modal-actions">
            <button class="btn btn-ghost" type="button" id="co-back">Back</button>
            <button class="btn btn-primary" type="button" id="co-retry">Try again</button>
          </div>
        </div>`;
    }
    return `
      <div class="co-status">
        <div class="co-spinner" aria-hidden="true"></div>
        <h3>${verifying ? 'Verifying payment…' : 'Waiting for payment'}</h3>
        <p class="modal-lead">Send <b>৳${num(order.amount_bdt)}</b> via ${esc(meta.name)} to
          <b>${esc(order.receiver_number || '—')}</b> if you have not yet.</p>
        <div class="co-receipt">
          <div class="co-summary-row"><span>To</span><b>${esc(order.receiver_number || '—')}</b> <button type="button" class="btn btn-ghost btn-sm" id="co-copy">Copy</button></div>
          <div class="co-summary-row"><span>Amount</span><b>৳${num(order.amount_bdt)}</b></div>
          <div class="co-summary-row"><span>Reference</span><b>${esc(order.ref_code)}</b></div>
          <div class="co-summary-row"><span>Expires</span><b id="co-countdown">—</b></div>
        </div>
        <div class="co-trx-check">
          <label for="co-trxid">Already paid? Verify with your Transaction ID</label>
          <div class="co-trx-row">
            <input id="co-trxid" maxlength="30" autocomplete="off" placeholder="e.g. 9F7CKA2LMX" style="text-transform:uppercase" />
            <button class="btn btn-primary" type="button" id="co-trx-check">Verify</button>
          </div>
          <p class="muted sm" style="margin:6px 0 0">The TrxID is in your ${esc(meta.name)} confirmation SMS. Verification also runs automatically the moment the payment SMS reaches us.</p>
        </div>
        <div class="modal-actions">
          ${verifying ? '' : '<button class="btn btn-primary btn-block" id="co-confirm" type="button">I have sent the money</button>'}
          <button class="btn btn-ghost btn-block" id="co-cancel" type="button">Cancel payment</button>
        </div>
      </div>`;
  };

  openModal(`
    <div class="co-head">
      <h3>Instant Pay</h3>
      <span class="co-instant-badge">⚡ Auto-verified</span>
    </div>
    <div id="co-body">${statusView()}</div>`);

  const bindStatus = () => {
    $('#co-done')?.addEventListener('click', async () => {
      closeModal();
      loadPlanBox();
      toast('Plan activated 🎉');
    });
    $('#co-back')?.addEventListener('click', () => { stopOrderPolling(); loadPlanBox(); closeModal(); });
    $('#co-retry')?.addEventListener('click', () => loadPlanBox().then(() => closeModal()));
    $('#co-copy')?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(order.receiver_number || '');
        toast('Number copied');
      } catch { toast('Copy failed', 'error'); }
    });
    $('#co-confirm')?.addEventListener('click', async () => {
      const b = $('#co-confirm');
      if (b) { b.disabled = true; b.textContent = 'Starting verification…'; }
      const { ok, body } = await api(`/api/v1/portal/plan-orders/${order.id}/confirm`, { method: 'POST', body: '{}' });
      if (!ok) {
        if (b) { b.disabled = false; b.textContent = 'I have sent the money'; }
        return toast(body?.message || 'Failed', 'error');
      }
      order = body.data.order || order;
      $('#co-body').innerHTML = statusView();
      bindStatus();
      startPolling();
    });
    $('#co-trx-check')?.addEventListener('click', async () => {
      const btn = $('#co-trx-check');
      const trx = ($('#co-trxid')?.value || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (trx.length < 6) return toast('Enter the Transaction ID from your payment SMS', 'error');
      if (btn) { btn.disabled = true; btn.textContent = 'Checking…'; }
      const { ok, body } = await api(`/api/v1/portal/plan-orders/${order.id}/check-trx`, {
        method: 'POST',
        body: JSON.stringify({ trx_id: trx }),
      });
      if (ok && body?.data?.order) {
        order = body.data.order;
        $('#co-body').innerHTML = statusView();
        bindStatus();
        tick();
        return;
      }
      if (btn) { btn.disabled = false; btn.textContent = 'Verify'; }
      toast(body?.message || 'Transaction not found yet — double-check the TrxID', 'error');
      // keep polling — auto verification may still catch it
      if (!checkoutTimers.poll) startPolling();
    });
    $('#co-cancel')?.addEventListener('click', async () => {
      stopOrderPolling();
      await api(`/api/v1/portal/plan-orders/${order.id}/cancel`, { method: 'POST', body: '{}' });
      toast('Payment cancelled');
      closeModal();
      loadPlanBox();
    });
  };

  const tick = () => {
    const el = $('#co-countdown');
    if (!el || !order.expires_at) return;
    const left = new Date(order.expires_at).getTime() - Date.now();
    if (left <= 0) { el.textContent = 'expired'; return; }
    const m = Math.floor(left / 60000);
    const s = Math.floor((left % 60000) / 1000);
    el.textContent = `${m}:${String(s).padStart(2, '0')}`;
  };

  const startPolling = () => {
    stopOrderPolling();
    checkoutTimers.poll = setInterval(async () => {
      try {
        const { ok, body } = await api('/api/v1/portal/plan-orders/current');
        if (!ok) return;
        const cur = body?.data?.order;
        if (!cur) return;
        if (cur.id === order.id && cur.status !== order.status) {
          order = cur;
          const bodyEl = $('#co-body');
          if (bodyEl) { bodyEl.innerHTML = statusView(); bindStatus(); tick(); }
        } else if (cur.id !== order.id && cur.status === 'paid') {
          // order replaced + already paid — show success
          order = cur;
          const bodyEl = $('#co-body');
          if (bodyEl) { bodyEl.innerHTML = statusView(); bindStatus(); }
        }
      } catch (_) {}
    }, 4000);
  };

  modalOnClose = () => stopOrderPolling();
  if (order.status === 'pending') { /* wait for the user to press "I have sent the money" */ }
  else startPolling();
  bindStatus();
  tick();
  checkoutTimers.countdown = setInterval(tick, 1000);
}

function openProfileModal() {
  const user = getUser() || {};
  const isMerchant = state.role === 'user';
  openModal(`
    <h3>Personal details</h3>
    <p class="modal-lead">Username cannot be changed. Update the rest and save.</p>
    <form id="profile-form" class="form-stack">
      <div class="form-group">
        <label>Username (locked)</label>
        <input id="profile-username" value="${esc(user.username || '')}" disabled />
      </div>
      ${isMerchant ? `
      <div class="form-group">
        <label>Display name</label>
        <input id="profile-name-input" maxlength="100" value="${esc(user.name || '')}" placeholder="Your name" required />
      </div>
      <div class="form-group">
        <label>Business name</label>
        <input id="business-name" maxlength="150" value="${esc(user.business_name || '')}" placeholder="My Shop" />
      </div>
      <div class="form-group">
        <label>Contact number</label>
        <input id="contact-number" inputmode="tel" maxlength="20" value="${esc(user.contact_number || '')}" placeholder="01XXXXXXXXX" />
      </div>` : ''}
      <div class="form-group">
        <label>Profile / logo URL</label>
        <input id="avatar-url" type="url" placeholder="https://…" value="${esc(user.avatar_url || '')}" />
      </div>
      <div class="profile-preview-row">
        <img id="avatar-preview" src="${esc(avatarUrl(user))}" alt="" />
        <span class="muted sm">Preview</span>
      </div>
      <div class="modal-actions">
        <button class="btn btn-ghost" type="button" id="modal-cancel">Cancel</button>
        <button class="btn btn-cta" type="submit">Save</button>
      </div>
    </form>`);
  const preview = $('#avatar-preview');
  if (preview) {
    preview.onerror = () => { preview.onerror = null; preview.src = DEFAULT_AVATAR; };
  }
  $('#avatar-url')?.addEventListener('input', (e) => {
    if (preview) preview.src = e.target.value.trim() || DEFAULT_AVATAR;
  });
  $('#modal-cancel')?.addEventListener('click', closeModal);
  $('#profile-form')?.addEventListener('submit', saveProfile);
}

async function saveProfile(e) {
  e.preventDefault();
  const payload = {
    avatar_url: $('#avatar-url').value.trim(),
  };
  if (state.role === 'user') {
    if ($('#profile-name-input')) payload.name = $('#profile-name-input').value.trim();
    if ($('#business-name')) payload.business_name = $('#business-name').value.trim();
    if ($('#contact-number')) payload.contact_number = $('#contact-number').value.trim();
  }
  const res = await api('/api/v1/auth/profile', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    toast(res.body?.message || 'Failed to save profile', 'error');
    return;
  }
  const d = res.body?.data || {};
  const cur = getUser() || {};
  setSession(getToken(), Object.assign({}, cur, d, {
    role: state.role,
    avatar_url: d.avatar_url != null ? d.avatar_url : cur.avatar_url,
    business_name: d.business_name != null ? d.business_name : cur.business_name,
    contact_number: d.contact_number != null ? d.contact_number : cur.contact_number,
    name: d.name || cur.name,
  }));
  toast('Details saved');
  closeModal();
  renderShell();
  loadSettings();
}

function openPasswordModal() {
  const hasPw = (getUser() || {}).has_password !== false;
  if (!hasPw) {
    openModal(`
      <h3>Set password</h3>
      <p style="color:var(--muted);font-size:12px;margin:0 0 12px">You signed in with Google. Set a password to also sign in with your email or username.</p>
      <div id="pw-modal-alert" class="alert hidden" style="margin-bottom:10px"></div>
      <form id="change-password-form" class="create-grid" style="grid-template-columns:1fr">
        <div class="form-group" style="margin:0"><label>New password</label>
          <input id="new-password" type="password" minlength="6" required autocomplete="new-password" />
        </div>
        <div class="form-group" style="margin:0"><label>Confirm new password</label>
          <input id="confirm-password" type="password" minlength="6" required autocomplete="new-password" />
        </div>
      </form>
      <div class="modal-actions">
        <button class="btn btn-ghost" id="close-modal" type="button">Cancel</button>
        <button class="btn btn-primary" id="pw-save" type="button">Set password</button>
      </div>`);
    $('#close-modal').onclick = closeModal;
    $('#pw-save').onclick = async () => {
      const alert = $('#pw-modal-alert');
      alert.classList.add('hidden');
      const new_password = $('#new-password').value;
      const confirm = $('#confirm-password').value;
      if (new_password.length < 6) {
        alert.classList.remove('hidden');
        alert.className = 'alert alert-error';
        alert.textContent = 'Password must be at least 6 characters';
        return;
      }
      if (new_password !== confirm) {
        alert.classList.remove('hidden');
        alert.className = 'alert alert-error';
        alert.textContent = 'Passwords do not match';
        return;
      }
      $('#pw-save').disabled = true;
      const { ok, body } = await api('/api/v1/auth/set-password', {
        method: 'POST',
        body: JSON.stringify({ new_password, confirm_password: confirm }),
      });
      $('#pw-save').disabled = false;
      if (!ok) {
        alert.classList.remove('hidden');
        alert.className = 'alert alert-error';
        alert.textContent = body?.message || 'Failed';
        return;
      }
      const cur = getUser() || {};
      setSession(getToken(), Object.assign({}, cur, { has_password: true }));
      toast('Password set — you can now sign in with email or username');
      closeModal();
      loadSettings();
    };
    return;
  }
  openModal(`
    <h3>Change password</h3>
    <p style="color:var(--muted);font-size:12px;margin:0 0 12px">Enter current password, then choose a new one. Forgot it? Reset via the Telegram bot (<code>/resetpassword</code>).</p>
    <div id="pw-modal-alert" class="alert hidden" style="margin-bottom:10px"></div>
    <form id="change-password-form" class="create-grid" style="grid-template-columns:1fr">
      <div class="form-group" style="margin:0"><label>Current password</label>
        <input id="current-password" type="password" required autocomplete="current-password" />
      </div>
      <div class="form-group" style="margin:0"><label>New password</label>
        <input id="new-password" type="password" minlength="6" required autocomplete="new-password" />
      </div>
      <div class="form-group" style="margin:0"><label>Confirm new password</label>
        <input id="confirm-password" type="password" minlength="6" required autocomplete="new-password" />
      </div>
    </form>
    <div class="modal-actions">
      <button class="btn btn-ghost" id="close-modal" type="button">Cancel</button>
      <button class="btn btn-primary" id="pw-save" type="button">Update password</button>
    </div>`);
  $('#close-modal').onclick = closeModal;
  $('#pw-save').onclick = async () => {
    const alert = $('#pw-modal-alert');
    alert.classList.add('hidden');
    const current_password = $('#current-password').value;
    const new_password = $('#new-password').value;
    const confirm = $('#confirm-password').value;
    if (new_password !== confirm) {
      alert.classList.remove('hidden');
      alert.className = 'alert alert-error';
      alert.textContent = 'Passwords do not match';
      return;
    }
    if (new_password.length < 6) {
      alert.classList.remove('hidden');
      alert.className = 'alert alert-error';
      alert.textContent = 'New password must be at least 6 characters';
      return;
    }
    $('#pw-save').disabled = true;
    const { ok, body } = await api('/api/v1/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ current_password, new_password }),
    });
    $('#pw-save').disabled = false;
    if (!ok) {
      alert.classList.remove('hidden');
      alert.className = 'alert alert-error';
      alert.textContent = body?.message || 'Failed';
      return;
    }
    toast('Password updated');
    closeModal();
  };
}

let modalOnClose = null;
function openModal(html) {
  const bg = document.createElement('div');
  bg.className = 'modal-backdrop';
  bg.id = 'modal-root';
  bg.innerHTML = `<div class="modal">${html}</div>`;
  bg.addEventListener('click', (e) => { if (e.target === bg) closeModal(); });
  document.body.appendChild(bg);
}
function closeModal() {
  if (typeof modalOnClose === 'function') { try { modalOnClose(); } catch (_) {} }
  modalOnClose = null;
  $('#modal-root')?.remove();
}

/** Replaces browser confirm() with in-app popup. */
function confirmDialog(opts) {
  const title = (opts && opts.title) || 'Confirm';
  const message = (opts && opts.message) || 'Are you sure?';
  const okText = (opts && opts.okText) || 'Confirm';
  const cancelText = (opts && opts.cancelText) || 'Cancel';
  const danger = !!(opts && opts.danger);
  return new Promise((resolve) => {
    closeModal();
    openModal(`
      <h3>${esc(title)}</h3>
      <p style="color:var(--muted);font-size:13px;margin:0 0 14px;line-height:1.45">${esc(message)}</p>
      <div class="modal-actions">
        <button class="btn btn-ghost" id="confirm-no" type="button">${esc(cancelText)}</button>
        <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" id="confirm-yes" type="button">${esc(okText)}</button>
      </div>`);
    const done = (v) => { closeModal(); resolve(v); };
    $('#confirm-no').onclick = () => done(false);
    $('#confirm-yes').onclick = () => done(true);
    const root = $('#modal-root');
    if (root) {
      root.addEventListener('click', (e) => {
        if (e.target === root) done(false);
      });
    }
  });
}

async function createUser(e) {
  e.preventDefault();
  const name = $('#new-user-name').value.trim();
  const email = $('#new-user-email')?.value.trim() || '';
  const username = $('#new-user-username')?.value.trim() || '';
  const password = $('#new-user-password')?.value || '';
  const business_name = $('#new-user-business')?.value.trim() || '';
  const avatar_url = $('#new-user-avatar')?.value.trim() || '';
  const { ok, body } = await api('/api/v1/admin/users', {
    method: 'POST',
    body: JSON.stringify({
      name,
      email: email || undefined,
      username: username || undefined,
      password: password || undefined,
      business_name: business_name || undefined,
      avatar_url: avatar_url || undefined,
    }),
  });
  if (!ok) return toast(body?.message || 'Failed', 'error');
  const cred = body.data.credentials || {};
  const token = body.data.token;
  openModal(`
    <h3>Merchant created</h3>
    <p style="color:var(--muted);font-size:12px;margin-bottom:10px">Save web login + app license.</p>
    <div class="form-group"><label>Username</label><div class="mono-box">${esc(cred.username)}</div></div>
    <div class="form-group"><label>Password</label><div class="mono-box">${esc(cred.password)}</div></div>
    <div class="form-group"><label>App license</label><div class="mono-box">${esc(token)}</div></div>
    <div class="modal-actions">
      <button class="btn btn-ghost" id="copy-lic">Copy license</button>
      <button class="btn btn-primary" id="close-modal">Done</button>
    </div>`);
  $('#copy-lic').onclick = async () => {
    await navigator.clipboard.writeText(token);
    toast('Copied');
  };
  $('#close-modal').onclick = () => {
    closeModal();
    state.users = [];
    loadUsers();
  };
}



async function loadOwnerWallets() {
  if (state.role !== 'owner') return;
  const root = $('#page-wallets');
  root.innerHTML = '<div class="empty">Loading…</div>';
  const { ok, body } = await api('/api/v1/admin/wallet-types');
  if (!ok) {
    root.innerHTML = `<div class="empty">${esc(body?.message || 'Failed')}</div>`;
    return;
  }
  const types = body.data || [];
  state.walletTypes = types;

  root.innerHTML = `
    <div class="page-toolbar">
      <div>
        <div class="page-toolbar-title">Wallet apps</div>
        <div class="page-toolbar-sub">Global catalog · merchants pick these when adding numbers</div>
      </div>
      <button class="btn btn-cta btn-sm" id="btn-open-wt-create" type="button">+ Add app</button>
    </div>
    <div class="lt-card" id="gw-settings">
      <div class="lt-card-title">Binance Gateway</div>
      <p class="lt-card-desc">Gateway payment orders auto-expire when clients don't pay in time. Default window in minutes (1-1440).</p>
      <div class="form-group" style="max-width:220px"><label>Default order expiry (minutes)</label><input id="gw-expiry" inputmode="numeric" placeholder="30" /></div>
      <button class="btn btn-primary btn-sm" id="gw-expiry-save" type="button">Save</button>
    </div>
    <div id="wallet-types-list"></div>`;
  api('/api/v1/admin/settings/gw').then(({ ok, body }) => { if (ok) { const el = $('#gw-expiry'); if (el) el.value = String((body?.data || {}).default_expiry_min ?? 30); } });
  $('#gw-expiry-save')?.addEventListener('click', async () => {
    const v = Number($('#gw-expiry').value);
    const { ok, body: b } = await api('/api/v1/admin/settings/gw', { method: 'PUT', body: JSON.stringify({ default_expiry_min: v }) });
    if (!ok) return toast(b?.message || 'Failed', 'error');
    toast('Gateway settings saved');
  });
  $('#btn-open-wt-create')?.addEventListener('click', openCreateWalletTypeModal);

  const box = $('#wallet-types-list');
  if (!types.length) {
    box.innerHTML = '<div class="empty">No wallet apps yet</div>';
  } else {
    box.innerHTML = types.map((w) => `
      <div class="wallet-type-card ${w.enabled ? 'is-on' : 'is-off'}">
        <div class="wtc-body">
          <div class="wtc-logo">
            ${w.logo_url
              ? `<img src="${esc(w.logo_url)}" alt="${esc(w.name)}" onerror="this.parentElement.classList.add('no-img');this.remove()" />`
              : `<span class="wtc-fallback">${ICONS.wallet}</span>`}
          </div>
          <div class="wtc-info">
            <div class="wtc-title">${esc(w.name)}</div>
            <div class="wtc-sub">${esc(w.code)} · ${esc(w.provider)}</div>
            <div class="wtc-meta">
              <span class="badge badge-${w.enabled ? 'active' : 'disabled'}">${w.enabled ? 'Enabled' : 'Disabled'}</span>
              <span class="meta-chip">sort ${w.sort_order ?? 0}</span>
            </div>
          </div>
        </div>
        <div class="wtc-actions">
          <button class="btn btn-ghost btn-sm" data-toggle="${w.id}" data-on="${w.enabled ? '1' : '0'}">${w.enabled ? 'Disable' : 'Enable'}</button>
          <button class="btn btn-ghost btn-sm" data-edit="${w.id}">Edit</button>
          <button class="btn btn-danger btn-sm" data-del="${w.id}">Delete</button>
        </div>
      </div>`).join('');
  }

  box.querySelectorAll('[data-toggle]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const on = btn.dataset.on === '1';
      const { ok, body: b } = await api(`/api/v1/admin/wallet-types/${btn.dataset.toggle}`, {
        method: 'PATCH',
        body: JSON.stringify({ enabled: !on }),
      });
      if (!ok) return toast(b?.message || 'Failed', 'error');
      toast(!on ? 'Enabled' : 'Disabled');
      loadOwnerWallets();
    });
  });
  box.querySelectorAll('[data-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const w = types.find((x) => x.id === btn.dataset.edit);
      if (w) openWalletTypeEdit(w);
    });
  });
  box.querySelectorAll('[data-del]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const okDel = await confirmDialog({
        title: 'Delete wallet app',
        message: 'Remove this wallet app from the catalog? Merchants can no longer select it.',
        okText: 'Delete',
        danger: true,
      });
      if (!okDel) return;
      const { ok, body: b } = await api(`/api/v1/admin/wallet-types/${btn.dataset.del}`, { method: 'DELETE' });
      if (!ok) return toast(b?.message || 'Failed', 'error');
      toast('Deleted');
      loadOwnerWallets();
    });
  });

}

function openCreateWalletTypeModal() {
  openModal(`
    <h3>Add wallet app</h3>
    <p class="modal-lead">Catalog entry for merchants (bKash, Nagad, …).</p>
    <form id="wt-create" class="form-stack">
      <div class="form-group"><label>Code *</label><input id="wt-code" required placeholder="bkash" pattern="[a-z0-9_-]+" /></div>
      <div class="form-group"><label>Title *</label><input id="wt-name" required placeholder="bKash" /></div>
      <div class="form-group"><label>Provider *</label><input id="wt-provider" required placeholder="bkash" /></div>
      <div class="form-group"><label>Logo URL</label><input id="wt-logo" type="url" placeholder="https://…" /></div>
      <div class="form-group"><label>Sort</label><input id="wt-sort" type="number" value="100" /></div>
      <div class="modal-actions">
        <button class="btn btn-ghost" type="button" id="modal-cancel">Cancel</button>
        <button class="btn btn-cta" type="submit">Add</button>
      </div>
    </form>`);
  $('#modal-cancel')?.addEventListener('click', closeModal);
  $('#wt-create')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const { ok, body: b } = await api('/api/v1/admin/wallet-types', {
      method: 'POST',
      body: JSON.stringify({
        code: $('#wt-code').value.trim(),
        name: $('#wt-name').value.trim(),
        provider: $('#wt-provider').value.trim(),
        logo_url: $('#wt-logo').value.trim() || undefined,
        sort_order: Number($('#wt-sort').value || 100),
        enabled: true,
      }),
    });
    if (!ok) return toast(b?.message || 'Failed', 'error');
    toast('Wallet app added');
    closeModal();
    loadOwnerWallets();
  });
}

function openWalletTypeEdit(w) {
  openModal(`
    <h3>Customize wallet app</h3>
    <form id="wt-edit" class="form-stack">
      <div class="form-group" style="margin:0"><label>Title</label><input id="wte-name" value="${esc(w.name || '')}" required /></div>
      <div class="form-group" style="margin:0"><label>Provider</label><input id="wte-provider" value="${esc(w.provider || '')}" required /></div>
      <div class="form-group" style="margin:0;grid-column:1/-1"><label>Logo URL</label><input id="wte-logo" value="${esc(w.logo_url || '')}" placeholder="https://…" /></div>
      <div class="form-group" style="margin:0"><label>Sort order</label><input id="wte-sort" type="number" value="${esc(String(w.sort_order ?? 100))}" /></div>
      <div class="form-group" style="margin:0"><label>Enabled</label>
        <select id="wte-enabled">
          <option value="1" ${w.enabled ? 'selected' : ''}>ON</option>
          <option value="0" ${!w.enabled ? 'selected' : ''}>OFF</option>
        </select>
      </div>
    </form>
    <div class="modal-actions">
      <button class="btn btn-ghost" id="close-modal" type="button">Cancel</button>
      <button class="btn btn-primary" id="wte-save" type="button">Save</button>
    </div>`);
  $('#close-modal').onclick = closeModal;
  $('#wte-save').onclick = async () => {
    const { ok, body } = await api(`/api/v1/admin/wallet-types/${w.id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        name: $('#wte-name').value.trim(),
        provider: $('#wte-provider').value.trim(),
        logo_url: $('#wte-logo').value.trim(),
        sort_order: Number($('#wte-sort').value || 100),
        enabled: $('#wte-enabled').value === '1',
      }),
    });
    if (!ok) return toast(body?.message || 'Failed', 'error');
    toast('Saved');
    closeModal();
    loadOwnerWallets();
  };
}


async function openWalletsBasicModal(u) {
  openModal(`
    <h3>Wallets — ${esc(u.name)}</h3>
    <p style="color:var(--muted);font-size:12px;margin-bottom:10px">Basic view only. Full manage is under the <strong>Wallet</strong> tab.</p>
    <div id="wallets-basic-list" class="modal-scroll"><div class="empty">Loading…</div></div>
    <div class="modal-actions">
      <button class="btn btn-ghost" id="close-modal" type="button">Close</button>
    </div>`);
  $('#close-modal').onclick = closeModal;
  const box = $('#wallets-basic-list');
  const { ok, body } = await api(`/api/v1/admin/apps?user_id=${u.id}`);
  if (!ok) {
    box.innerHTML = `<div class="empty">${esc(body?.message || 'Failed')}</div>`;
    return;
  }
  const items = body.data || [];
  if (!items.length) {
    box.innerHTML = '<div class="empty">No wallets</div>';
    return;
  }
  box.innerHTML = items.map((a) => `
    <div class="user-card" style="margin-bottom:8px">
      <div class="card-top">
        <div>
          <div class="card-title">${esc(a.name)}</div>
          <div class="card-sub">${esc(a.provider || '—')} · ${esc(a.wallet_number || '—')}</div>
        </div>
        <span class="badge badge-${esc(a.status || 'active')}">${esc(a.status || 'active')}</span>
      </div>
    </div>`).join('');
}


async function openDevicesModal(u) {
  openModal(`
    <h3>Devices — ${esc(u.name)}</h3>
    <p style="color:var(--muted);font-size:12px;margin-bottom:10px">
      Android devices signed in with this merchant's license. Online = heartbeat within 2 minutes.
    </p>
    <div id="devices-list" class="modal-scroll"><div class="empty">Loading…</div></div>
    <div class="modal-actions">
      <button class="btn btn-ghost" id="close-modal">Close</button>
    </div>`);
  $('#close-modal').onclick = closeModal;
  const box = $('#devices-list');
  box.innerHTML = '<div class="empty">Loading…</div>';
  const { ok, body } = await api('/api/v1/admin/devices');
  if (!ok) {
    box.innerHTML = `<div class="empty">${esc(body?.message || 'Failed')}</div>`;
    return;
  }
  const items = (body.data || []).filter((d) => d.user_id === u.id);
  if (!items.length) {
    box.innerHTML = '<div class="empty">No devices yet</div>';
    return;
  }
  box.innerHTML = items.map((d) => `
    <div class="device-card" style="margin-bottom:8px">
      <div class="card-top">
        <div style="min-width:0">
          <div class="card-title">${esc(d.device_name || 'Device')}</div>
          <div class="card-sub"><code>${esc(d.device_id)}</code></div>
        </div>
        <span class="badge ${d.online ? 'badge-online' : 'badge-offline'}">${d.online ? 'online' : 'offline'}</span>
      </div>
      <div class="card-meta">
        <span class="meta-chip">${esc(d.app_version || '—')}</span>
        <span class="meta-chip">${fmtDate(d.last_seen_at)}</span>
      </div>
    </div>`).join('');
}

/* ── Full account details popup (owner) ───────────────────── */

async function openUserDetailsModal(userId) {
  const u = state.users.find((x) => x.id === userId);
  if (!u) return;
  await fetchPlansCache();
  const planExpired = u.plan_expires_at && new Date(u.plan_expires_at).getTime() < Date.now();
  const row = (k, v) => `<div class="ud-row"><span>${k}</span><div class="ud-val">${v || '—'}</div></div>`;
  openModal(`
    <div class="ud-head">
      <img class="ud-avatar" src="${esc(u.avatar_url || DEFAULT_AVATAR)}" alt="" />
      <div class="ud-id">
        <h3>${esc(u.name || 'Account')}</h3>
        <div class="ud-sub">${u.business_name ? esc(u.business_name) + ' · ' : ''}@${esc(u.username || '—')}</div>
        <div class="uc-badges">
          <span class="badge badge-${u.status}">${u.status === 'active' ? 'Active' : 'Suspended'}</span>
          ${planBadgeFor(u)}
        </div>
      </div>
    </div>
    <div class="ud-grid">
      ${row('Support PIN', u.support_pin ? `<span class="pin-chip" data-copy-pin="${esc(u.support_pin)}" title="Copy Support PIN"><span class="pin-label">PIN</span>${esc(u.support_pin)}</span>` : '—')}
      ${row('Email', u.email ? esc(u.email) : '<span class="muted">not set</span>')}
      ${row('Business name', u.business_name ? esc(u.business_name) : '<span class="muted">not set</span>')}
      ${row('Plan', planBadgeFor(u) + (u.plan_expires_at ? ` <span class="muted sm">${planExpired ? 'expired' : 'renews'} ${fmtDateShort(u.plan_expires_at)}</span>` : ''))}
      ${row('Sign-in', [u.google_linked ? 'Google' : '', u.has_password === false ? 'no password set' : (u.has_password ? 'password' : '')].filter(Boolean).join(' + ') || '—')}
      ${row('Joined', fmtDate(u.created_at))}
    </div>
    <div class="ud-actions">
      <button class="btn btn-primary btn-sm" data-act="impersonate" data-id="${u.id}">Enter account</button>
      <button class="btn btn-ghost btn-sm" data-act="plan" data-id="${u.id}">Plan</button>
      <button class="btn btn-ghost btn-sm" data-act="edit" data-id="${u.id}">Edit</button>
      <button class="btn btn-ghost btn-sm" data-act="toggle" data-id="${u.id}" data-status="${u.status}">${u.status === 'active' ? 'Suspend' : 'Activate'}</button>
      <button class="btn btn-ghost btn-sm" data-act="wallets" data-id="${u.id}">Wallets</button>
      <button class="btn btn-ghost btn-sm" data-act="devices" data-id="${u.id}">Devices</button>
      <button class="btn btn-ghost btn-sm" data-act="token" data-id="${u.id}">License</button>
      <button class="btn btn-danger btn-sm" data-act="delete" data-id="${u.id}">Delete</button>
    </div>`);
  bindCopyPin($('#modal-root'));
  $('#modal-root .ud-avatar')?.addEventListener('error', (e) => { e.target.src = DEFAULT_AVATAR; });
  $$('#modal-root [data-act]').forEach((btn) => {
    btn.addEventListener('click', () => { closeModal(); onUserAction(btn); });
  });
}

async function onUserAction(btn) {
  const id = btn.dataset.id;
  const u = state.users.find((x) => x.id === id);

  if (btn.dataset.act === 'details') {
    openUserDetailsModal(id);
    return;
  }

  if (btn.dataset.act === 'impersonate') {
    enterAccount(id);
    return;
  }

  if (btn.dataset.act === 'plan') {
    openPlanAssignModal(id);
    return;
  }

  if (btn.dataset.act === 'copy') {
    btn.disabled = true;
    try {
      const { ok, body } = await api(`/api/v1/admin/users/${id}/license`);
      if (!ok || !body?.data?.token) {
        toast(body?.message || 'License fetch failed', 'error');
        return;
      }
      await navigator.clipboard.writeText(body.data.token);
      toast('License copied');
    } catch {
      toast('Copy failed', 'error');
    } finally {
      btn.disabled = false;
    }
    return;
  }

  if (btn.dataset.act === 'edit') {
    openModal(`
      <h3>Edit merchant</h3>
      <form id="edit-merchant-form">
        <div class="form-group"><label>Name</label><input id="edit-name" required value="${esc(u?.name || '')}" /></div>
        <div class="form-group"><label>Business name (shown inside the app)</label><input id="edit-business" maxlength="150" value="${esc(u?.business_name || '')}" placeholder="My Shop" /></div>
        <div class="form-group"><label>Username</label><input id="edit-username" required value="${esc(u?.username || '')}" /></div>
        <div class="form-group"><label>Email</label><input id="edit-email" type="email" value="${esc(u?.email || '')}" /></div>
        <div class="form-group"><label>Business logo URL (app avatar)</label><input id="edit-avatar" type="url" value="${esc(u?.avatar_url || '')}" placeholder="https://…" /></div>
        <div class="form-group"><label>New password (optional)</label><input id="edit-password" type="text" placeholder="leave blank to keep" /></div>
        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" id="close-modal">Cancel</button>
          <button type="submit" class="btn btn-primary">Save</button>
        </div>
      </form>`);
    $('#close-modal').onclick = closeModal;
    $('#edit-merchant-form').onsubmit = async (e) => {
      e.preventDefault();
      const payload = {
        name: $('#edit-name').value.trim(),
        business_name: $('#edit-business').value.trim(),
        username: $('#edit-username').value.trim(),
        email: $('#edit-email').value.trim(),
        avatar_url: $('#edit-avatar').value.trim(),
      };
      const pw = $('#edit-password').value;
      if (pw) payload.password = pw;
      const { ok, body } = await api(`/api/v1/admin/users/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      if (!ok) return toast(body?.message || 'Update failed', 'error');
      toast('Merchant updated');
      closeModal();
      state.users = [];
      loadUsers();
    };
    return;
  }

  if (btn.dataset.act === 'wallets') {
    openWalletsBasicModal(u);
    return;
  }

  if (btn.dataset.act === 'devices') {
    openDevicesModal(u);
    return;
  }

  if (btn.dataset.act === 'token') {
    const { ok, body } = await api(`/api/v1/admin/users/${id}/token`, { method: 'POST' });
    if (!ok) return toast(body?.message || 'Failed', 'error');
    openModal(`
      <h3>Updated license</h3>
      <p style="color:var(--muted);font-size:12px;margin-bottom:10px">Old app tokens are revoked.</p>
      <div class="mono-box">${esc(body.data.token)}</div>
      <div class="modal-actions">
        <button class="btn btn-ghost" id="copy-lic">Copy</button>
        <button class="btn btn-primary" id="close-modal">Done</button>
      </div>`);
    $('#copy-lic').onclick = async () => {
      await navigator.clipboard.writeText(body.data.token);
      toast('Copied');
    };
    $('#close-modal').onclick = () => { closeModal(); state.users = []; loadUsers(); };
    return;
  }

  if (btn.dataset.act === 'toggle') {
    const next = btn.dataset.status === 'active' ? 'disabled' : 'active';
    const { ok, body } = await api(`/api/v1/admin/users/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: next }),
    });
    if (!ok) return toast(body?.message || 'Failed', 'error');
    toast(next === 'disabled' ? 'Merchant suspended' : 'Merchant activated');
    state.users = [];
    loadUsers();
    return;
  }

  if (btn.dataset.act === 'delete') {
    openModal(`
      <h3>Delete merchant?</h3>
      <p style="color:var(--muted);font-size:13px;line-height:1.5">
        This permanently deletes <strong>${esc(u?.name || 'merchant')}</strong>, all payments, SMS and devices.
        This cannot be undone.
      </p>
      <div class="modal-actions">
        <button class="btn btn-ghost" id="close-modal">Cancel</button>
        <button class="btn btn-danger" id="confirm-delete">Delete</button>
      </div>`);
    $('#close-modal').onclick = closeModal;
    $('#confirm-delete').onclick = async () => {
      const { ok, body } = await api(`/api/v1/admin/users/${id}`, { method: 'DELETE' });
      if (!ok) return toast(body?.message || 'Delete failed', 'error');
      toast('Merchant deleted');
      closeModal();
      state.users = [];
      loadUsers();
    };
  }
}


async function loadApps() {
  if (state.role === 'owner') return;
  const root = $('#page-apps');
  root.innerHTML = '<div class="empty">Loading…</div>';
  const [typesRes, listRes, devRes] = await Promise.all([
    api('/api/v1/portal/wallet-types'),
    api('/api/v1/portal/apps'),
    api('/api/v1/portal/devices'),
  ]);
  const types = typesRes.ok ? (typesRes.body.data || []) : [];
  const items = listRes.ok ? (listRes.body.data || []) : [];
  const devices = devRes.ok ? (devRes.body.data || []) : [];
  const deviceOptions = (selected) => {
    const opts = [`<option value="auto">Auto (default)</option>`];
    for (const d of devices) {
      const id = d.device_id;
      const label = (d.device_name || id || 'Device').toString();
      const sel = selected && selected === id ? ' selected' : '';
      opts.push(`<option value="${esc(id)}"${sel}>${esc(label)}</option>`);
    }
    return opts.join('');
  };
  const typeOpts = types.map((w) => `<option value="${esc(w.provider)}">${esc(w.name)}</option>`).join('') || '<option value="bkash">bKash</option>';
  root.innerHTML = `
    <div class="page-toolbar">
      <div>
        <div class="page-toolbar-title">My wallets</div>
        <div class="page-toolbar-sub">Numbers + device binding for status</div>
      </div>
      <button class="btn btn-cta btn-sm" id="btn-open-create-app" type="button">+ Add wallet</button>
    </div>
    <div id="apps-list"></div>`;
  $('#btn-open-create-app')?.addEventListener('click', () => openCreateAppModal(typeOpts));
  const box = $('#apps-list');
  if (!items.length) box.innerHTML = '<div class="empty">No wallets configured</div>';
  else {
    box.innerHTML = items.map((a) => {
      if (String(a.provider || '').toLowerCase() === 'binance') return binanceWalletCardHtml(a);
      const mode = (a.device_bind_mode || 'auto') === 'manual' ? 'manual' : 'auto';
      const bound = a.bound_device_id || '';
      const selectVal = mode === 'manual' && bound ? bound : 'auto';
      return `
      <div class="wallet-type-card" data-app-id="${esc(a.id)}">
        <div class="wtc-body">
          <div class="wtc-logo">
            ${a.logo_url
              ? `<img src="${esc(a.logo_url)}" alt="${esc(a.name)}" onerror="this.remove()" />`
              : `<span class="wtc-fallback">${ICONS.wallet}</span>`}
          </div>
          <div class="wtc-info">
            <div class="wtc-title">${esc(a.name)}</div>
            <div class="wtc-sub">${esc(a.provider)} · ${esc(a.wallet_number || '—')}</div>
            <div class="wtc-meta"><span class="badge badge-${esc(a.status)}">${esc(a.status)}</span>
              <span class="badge badge-${mode === 'manual' ? 'warn' : 'available'}" style="margin-left:6px">${mode === 'manual' ? 'Manual device' : 'Auto device'}</span>
            </div>
            <div class="form-group" style="margin:10px 0 0">
              <label style="font-size:12px">Device for status</label>
              <select class="wallet-device-select" data-id="${esc(a.id)}">
                ${deviceOptions(selectVal === 'auto' ? null : selectVal)}
              </select>
            </div>
          </div>
        </div>
        <div class="wtc-actions">
          <button class="btn btn-danger btn-sm" data-del="${a.id}">Remove</button>
        </div>
      </div>`;
    }).join('');
  }

  box.querySelectorAll('.wallet-device-select').forEach((sel) => {
    sel.addEventListener('change', async () => {
      const id = sel.getAttribute('data-id');
      const v = sel.value;
      const body = v === 'auto'
        ? { device_bind_mode: 'auto', bound_device_id: null }
        : { device_bind_mode: 'manual', bound_device_id: v };
      const { ok, body: b } = await api(`/api/v1/portal/apps/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      });
      if (!ok) return toast(b?.message || 'Failed', 'error');
      toast(v === 'auto' ? 'Device: Auto' : 'Device bound');
      loadApps();
    });
  });

  box.querySelectorAll('[data-bn-sync]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-bn-sync');
      btn.disabled = true; btn.textContent = 'Syncing…';
      const { ok, body } = await api('/api/v1/portal/binance/sync', { method: 'POST' });
      btn.disabled = false; btn.textContent = 'Sync now';
      if (!ok) return toast(body?.message || 'Sync failed', 'error');
      const d = body?.data || {};
      if (d.error && d.error !== 'NOT_LINKED') toast(`Sync warning: ${d.error}`, 'error');
      toast(`Synced — imported ${d.imported ?? 0}, skipped ${d.skipped ?? 0}`);
      loadApps();
    });
  });

  box.querySelectorAll('[data-bn-keys]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const app = items.find((x) => x.id === btn.getAttribute('data-bn-keys'));
      if (app) openBinanceKeysModal(app);
    });
  });

  if (items.some((x) => String(x.provider || '').toLowerCase() === 'binance')) {
    api('/api/v1/portal/binance/link').then(({ ok, body }) => {
      if (!ok) return;
      const d = body?.data || {};
      state.binanceLink = d;
      const el = $('#bn-payid-val');
      if (el) el.textContent = d.payId || '—';
    });
  }

  box.querySelectorAll('[data-bn-payid]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const app = items.find((x) => x.id === btn.getAttribute('data-bn-payid'));
      if (app) openBinancePayIdModal(app);
    });
  });

  box.querySelectorAll('[data-bn-gw]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const app = items.find((x) => x.id === btn.getAttribute('data-bn-gw'));
      if (app) openBinanceGatewayModal(app);
    });
  });

  box.querySelectorAll('[data-bn-orders]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const app = items.find((x) => x.id === btn.getAttribute('data-bn-orders'));
      if (app) openBinanceOrdersModal(app);
    });
  });

  box.querySelectorAll('[data-del]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-del');
      const app = items.find((x) => x.id === id);
      const isBn = String(app?.provider || '').toLowerCase() === 'binance';
      const okDel = await confirmDialog({
        title: isBn ? 'Remove Binance wallet?' : 'Remove wallet?',
        message: isBn
          ? 'The Binance API link will be disconnected. Imported transactions stay in your ledger.'
          : 'This wallet number will be removed from your account.',
        okText: 'Remove',
        danger: true,
      });
      if (!okDel) return;
      const { ok, body } = await api(`/api/v1/portal/apps/${id}`, { method: 'DELETE' });
      if (!ok) return toast(body?.message || 'Failed', 'error');
      toast(isBn ? 'Binance wallet removed' : 'Wallet removed');
      loadApps();
    });
  });

}

function openCreateAppModal(typeOpts) {
  openModal(`
    <h3>Add wallet</h3>
    <p class="modal-lead">Map a number to a wallet type. Bind device under the card after save.</p>
    <form id="create-app-form" class="form-stack" autocomplete="off">
      <div class="form-group"><label>Custom name (optional)</label><input id="app-name" placeholder="Uses wallet name if empty" /></div>
      <div class="form-group"><label>Select wallet</label>
        <select id="app-provider" required>${typeOpts}</select>
      </div>
      <div id="app-fields"></div>
      <div class="modal-actions">
        <button class="btn btn-ghost" type="button" id="modal-cancel">Cancel</button>
        <button class="btn btn-cta" type="submit">Save</button>
      </div>
    </form>`);
  const renderAppFields = () => {
    const prov = String($('#app-provider').value || '').toLowerCase();
    const box = $('#app-fields');
    if (!box) return;
    if (prov === 'binance') {
      box.innerHTML = `
        <div class="form-group"><label>API key *</label><input id="app-bn-key" maxlength="80" required placeholder="64-character read-only API key" autocomplete="off" /></div>
        <div class="form-group"><label>API secret *</label><input id="app-bn-secret" type="password" maxlength="80" required placeholder="64-character secret" autocomplete="new-password" /></div>
        <div class="form-group"><label>BDT per USDT (optional)</label><input id="app-bn-rate" inputmode="decimal" placeholder="122" /></div>
        <div class="form-group"><label>Binance Pay ID (optional)</label><input id="app-bn-payid" inputmode="numeric" placeholder="387912345 — needed for the payment gateway" /></div>
        <p class="bn-note">Binance → Profile → API Management → Create API → enable <b>Enable Reading</b> only. Read-only key — never enable withdrawals. The secret is AES-256-GCM encrypted on the server and never shown again. Pay / P2P / deposits / withdrawals import automatically every 90 seconds as personal ledger entries.</p>`;
    } else {
      box.innerHTML = `<div class="form-group"><label>Number *</label><input id="app-wallet" required placeholder="01XXXXXXXXX" /></div>`;
    }
  };
  renderAppFields();
  $('#modal-cancel')?.addEventListener('click', closeModal);
  $('#app-provider')?.addEventListener('change', renderAppFields);
  $('#create-app-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const prov = String($('#app-provider').value || '').toLowerCase();
    let payload;
    let bnPayId = '';
    if (prov === 'binance') {
      const rate = $('#app-bn-rate')?.value?.trim() || '';
      bnPayId = $('#app-bn-payid')?.value?.trim() || '';
      payload = {
        provider: 'binance',
        name: $('#app-name').value.trim() || undefined,
        api_key: $('#app-bn-key')?.value?.trim() || '',
        api_secret: $('#app-bn-secret')?.value?.trim() || '',
        bdt_rate: rate === '' ? undefined : Number(rate),
      };
    } else {
      payload = {
        name: $('#app-name').value.trim() || undefined,
        provider: $('#app-provider').value,
        wallet_number: $('#app-wallet')?.value?.trim() || '',
      };
    }
    const { ok, body: b } = await api('/api/v1/portal/apps', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!ok) return toast(b?.message || 'Failed', 'error');
    if (prov === 'binance' && bnPayId) {
      const r2 = await api('/api/v1/portal/binance/pay-id', { method: 'POST', body: JSON.stringify({ pay_id: bnPayId }) });
      if (!r2.ok) toast(r2.body?.message || 'Wallet saved, but Pay ID save failed', 'error');
    }
    toast(prov === 'binance' ? 'Binance wallet added — syncing now' : 'Wallet saved');
    closeModal();
    loadApps();
  });
}


async function loadAuthz() {
  if (state.role === 'owner') return;
  const root = $('#page-authz');
  root.innerHTML = '<div class="empty">Loading…</div>';
  const [licRes, devRes] = await Promise.all([
    api('/api/v1/portal/licenses'),
    api('/api/v1/portal/devices'),
  ]);
  if (!licRes.ok) {
    root.innerHTML = `<div class="empty">${esc(licRes.body?.message || 'Failed')}</div>`;
    return;
  }
  const lic = licRes.body.data;
  const devices = devRes.ok ? (devRes.body.data || []) : [];
  const maskKey = (s) => {
    const v = String(s || '');
    if (!v) return '—';
    if (v.length <= 18) return v.slice(0, 6) + '…';
    return v.slice(0, 10) + ' ··· ' + v.slice(-8);
  };
  root.innerHTML = `
    <div class="lt-card">
      <div class="lt-card-title">License &amp; Token</div>
      <p class="lt-card-desc">Two different keys. Do not mix them.</p>
      <div class="lt-item">
        <div class="lt-item-head">
          <div>
            <div class="lt-name">License</div>
            <div class="lt-use">Android app only · activate &amp; SMS</div>
          </div>
          <span class="lt-ver">v${esc(String(lic.app_token_version ?? '1'))}</span>
        </div>
        <div class="lt-mask">${esc(maskKey(lic.app_license))}</div>
        <div class="lt-btns">
          <button class="btn btn-primary btn-sm" id="copy-app-lic" type="button">Copy license</button>
          <button class="btn btn-ghost btn-sm" id="regen-app-lic" type="button">New license</button>
        </div>
      </div>
      <div class="lt-divider"></div>
      <div class="lt-item">
        <div class="lt-item-head">
          <div>
            <div class="lt-name">Token</div>
            <div class="lt-use">Your server only · verify &amp; status API</div>
          </div>
          <span class="lt-ver">v${esc(String(lic.api_token_version ?? '1'))}</span>
        </div>
        <div class="lt-mask">${esc(maskKey(lic.api_license))}</div>
        <div class="lt-btns">
          <button class="btn btn-primary btn-sm" id="copy-api-lic" type="button">Copy token</button>
          <button class="btn btn-ghost btn-sm" id="regen-api-lic" type="button">New token</button>
        </div>
      </div>
    </div>
    <div class="section-card" style="margin-top:14px">
      <div class="sh"><h2>Active devices</h2></div>
      <div class="sb" id="authz-devices"></div>
    </div>
    <div class="section-card">
      <div class="sh"><h2>Laboratory</h2></div>
      <div class="sb">
        <p style="color:var(--muted);font-size:12px;margin-bottom:10px">Test verify with <strong>Token</strong> only (not License).</p>
        <a class="btn btn-primary btn-sm" href="/laboratory.html" target="_blank" rel="noopener">Open laboratory</a>
      </div>
    </div>`;
  const dbox = $('#authz-devices');
  if (!devices.length) {
    dbox.innerHTML = '<div class="empty">No devices on current license</div>';
  } else {
    dbox.innerHTML = devices.map((d) => `
      <div class="user-card" style="margin-bottom:8px">
        <div class="card-top">
          <div>
            <div class="card-title">${esc(d.device_name || d.device_id)}</div>
            <div class="card-sub">${esc(d.app_version || '')} · last ${fmtDate(d.last_seen_at)}</div>
          </div>
          <span class="badge badge-${d.online ? 'active' : 'pending'}">${d.online ? 'online' : 'offline'}</span>
        </div>
        <div style="margin-top:8px;text-align:right">
          <button type="button" class="btn btn-danger btn-sm" data-del-device="${esc(d.device_id)}">Delete</button>
        </div>
      </div>`).join('');
    dbox.querySelectorAll('[data-del-device]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-del-device');
        const okDel = await confirmDialog({
          title: 'Delete device?',
          message: 'Removes this device. Wallets bound to it switch back to Auto.',
          okText: 'Delete',
          danger: true,
        });
        if (!okDel) return;
        const r = await api(`/api/v1/portal/devices/${encodeURIComponent(id)}`, { method: 'DELETE' });
        if (!r.ok) return toast(r.body?.message || 'Failed', 'error');
        toast('Device deleted');
        loadAuthz();
      });
    });
  }
  $('#copy-app-lic').onclick = async () => {
    await navigator.clipboard.writeText(lic.app_license);
    toast('License copied');
  };
  $('#copy-api-lic').onclick = async () => {
    await navigator.clipboard.writeText(lic.api_license);
    toast('Token copied');
  };
  $('#regen-app-lic').onclick = async () => {
    const okLic = await confirmDialog({
      title: 'New license',
      message: 'Issue a new License? Apps must re-activate. Old license stops working.',
      okText: 'Issue new license',
      danger: true,
    });
    if (!okLic) return;
    const { ok, body } = await api('/api/v1/portal/licenses/app/regenerate', { method: 'POST' });
    if (!ok) return toast(body?.message || 'Failed', 'error');
    toast('New license ready');
    loadAuthz();
  };
  $('#regen-api-lic').onclick = async () => {
    const okTok = await confirmDialog({
      title: 'New token',
      message: 'Issue a new Token? Update your server. Old token stops working.',
      okText: 'Issue new token',
      danger: true,
    });
    if (!okTok) return;
    const { ok, body } = await api('/api/v1/portal/licenses/api/regenerate', { method: 'POST' });
    if (!ok) return toast(body?.message || 'Failed', 'error');
    toast('New token ready');
    loadAuthz();
  };
}

async function loadAudit() {
  if (state.role !== 'owner') return;
  const root = $('#page-audit');
  await ensureUsers();
  if (!state.filters.auditMerchant) state.filters.auditMerchant = 'all';
  if (!state.filters.auditAction) state.filters.auditAction = 'all';
  root.innerHTML = `
    <div class="filter-bar">
      <select id="audit-merchant">
        <option value="all">All merchants</option>
        ${state.users.map((u) =>
          `<option value="${u.id}" ${state.filters.auditMerchant === u.id ? 'selected' : ''}>${esc(u.name)}</option>`
        ).join('')}
      </select>
      <select id="audit-action">
        <option value="all">All actions</option>
        <option value="merchant.create">Create</option>
        <option value="merchant.update">Update</option>
        <option value="merchant.suspend">Suspend</option>
        <option value="merchant.activate">Activate</option>
        <option value="merchant.token">License</option>
        <option value="merchant.delete">Delete</option>
      </select>
      <button class="btn btn-ghost btn-sm" id="audit-refresh" type="button">Refresh</button>
    </div>
    <div id="audit-list"><div class="empty">Loading…</div></div>`;
  $('#audit-merchant').addEventListener('change', (e) => {
    state.filters.auditMerchant = e.target.value;
    fetchAudit();
  });
  $('#audit-action').addEventListener('change', (e) => {
    state.filters.auditAction = e.target.value;
    fetchAudit();
  });
  $('#audit-refresh').addEventListener('click', fetchAudit);
  fetchAudit();
}

async function fetchAudit() {
  const box = $('#audit-list');
  if (!box) return;
  box.innerHTML = '<div class="empty">Loading…</div>';
  const qs = new URLSearchParams({ limit: '80' });
  if (state.filters.auditMerchant !== 'all') qs.set('merchant_id', state.filters.auditMerchant);
  if (state.filters.auditAction !== 'all') qs.set('action', state.filters.auditAction);
  const { ok, body } = await api(`/api/v1/admin/audit?${qs}`);
  if (!ok) {
    box.innerHTML = `<div class="empty">${esc(body?.message || 'Failed')}</div>`;
    return;
  }
  const items = body.data || [];
  if (!items.length) {
    box.innerHTML = '<div class="empty">No audit entries</div>';
    return;
  }
  box.innerHTML = items.map((a) => `
    <div class="sms-card pending">
      <div class="card-top">
        <div>
          <div class="card-title">${esc(a.action)}</div>
          <div class="card-sub">${esc(a.actor_name || a.actor_type || '—')} · ${fmtDate(a.created_at)}</div>
        </div>
        <span class="badge badge-pending">${esc(a.actor_type || '')}</span>
      </div>
      <div class="card-meta">
        ${a.target_name ? `<span class="meta-chip">${esc(a.target_name)}</span>` : ''}
        ${a.target_id ? `<span class="meta-chip">${esc(String(a.target_id).slice(0, 8))}…</span>` : ''}
        ${a.ip ? `<span class="meta-chip">${esc(a.ip)}</span>` : ''}
      </div>
    </div>`).join('');
}

function bindActivity() {
  ['click', 'keydown', 'scroll'].forEach((evt) => {
    window.addEventListener(evt, () => { if (isSessionValid()) touchActivity(); }, { passive: true });
  });
  setInterval(() => {
    if (!$('#app-view').classList.contains('hidden') && !isSessionValid()) logout();
  }, 60000);
}

const THEME_KEY = 'paypilot_theme';

function applyTheme(theme) {
  const t = theme === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', t);
  try { localStorage.setItem(THEME_KEY, t); } catch (_) {}
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', t === 'light' ? '#f3f4fb' : '#07080f');
  const moon = document.querySelector('#theme-toggle .icon-moon');
  const sun = document.querySelector('#theme-toggle .icon-sun');
  if (moon && sun) {
    // Dark theme shows the sun (switch to light); light shows the moon
    moon.style.display = t === 'dark' ? 'none' : '';
    sun.style.display = t === 'dark' ? '' : 'none';
  }
}

function initTheme() {
  let t = 'dark';
  try { t = localStorage.getItem(THEME_KEY) || 'dark'; } catch (_) {}
  applyTheme(t);
  $('#theme-toggle')?.addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    applyTheme(cur === 'light' ? 'dark' : 'light');
  });
}

function init() {
  initTheme();
  bindAppAuthPopup();
  $('#login-form').addEventListener('submit', handleLogin);
  $('#pw-toggle')?.addEventListener('click', () => {
    const inp = $('#login-password');
    if (!inp) return;
    const show = inp.type === 'password';
    inp.type = show ? 'text' : 'password';
    $('#pw-toggle').setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  });
  $('#google-btn')?.addEventListener('click', startGoogleLogin);
  $('#forgot-link')?.addEventListener('click', () => {
    $('#forgot-panel')?.classList.toggle('hidden');
  });
  window.addEventListener('paypilot:unauthorized', logout);
  bindActivity();

  if (maybeHandleGoogleRedirect()) {
    return; // Google callback flow drives the UI from here
  }

  // App pairing URL (?pair=…): boot the background UI, then overlay the
  // in-page app-auth popup (login-first → confirmation window).
  const pairPoll = maybeHandleAppPairParam();
  if (pairPoll) {
    if (isSessionValid()) {
      const token = getToken();
      const u = getUser() || {};
      state.role = u.role || roleFromToken(token) || 'user';
      showApp();
      renderShell();
      navigate(readSavedPage(state.role));
    } else {
      showLogin();
    }
    openAppAuthPopup(pairPoll);
    return;
  }

  if (isSessionValid()) {
    const token = getToken();
    const u = getUser() || {};
    state.role = u.role || roleFromToken(token) || 'user';
    // A live impersonation backup means we are inside a merchant account
    try {
      state.impersonating = Boolean(localStorage.getItem(IMP_BACKUP_KEY)) && state.role === 'user';
    } catch (_) { state.impersonating = false; }
    if (!u.role) {
      u.role = state.role;
      setSession(token, u);
    }
    showApp();
    renderShell();
    navigate(readSavedPage(state.role));
    api('/api/v1/auth/me').then(({ ok, body }) => {
      if (ok && body?.data) {
        const d = body.data;
        const role = d.role || roleFromToken(getToken()) || state.role;
        setSession(getToken(), {
          id: d.id,
          username: d.username,
          name: d.name || d.username,
          role,
          avatar_url: d.avatar_url || null,
          business_name: d.business_name || null,
          contact_number: d.contact_number || null,
          email: d.email || null,
          has_password: d.has_password !== false,
          auth_provider: d.auth_provider || 'password',
          support_pin: d.support_pin || null,
          plan: d.plan || null,
        });
        state.role = role;
        if (d.imp && role === 'user') state.impersonating = true;
        renderShell();
        navigate(readSavedPage(state.role));
      }
    });
  } else {
    // expired session while impersonating → drop the backup too
    try { localStorage.removeItem(IMP_BACKUP_KEY); } catch (_) {}
    showLogin();
  }
}

init();
