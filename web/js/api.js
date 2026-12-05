const TOKEN_KEY = 'paypilot_token';
const USER_KEY = 'paypilot_user';
const ACTIVITY_KEY = 'paypilot_activity';
const IDLE_MS = 24 * 60 * 60 * 1000;

function apiBase() {
  return String(window.PAYPILOT_API_BASE || '').replace(/\/$/, '');
}

/** Safe JWT payload decode (base64url + padding) */
export function decodeJwt(token) {
  try {
    const part = String(token || '').split('.')[1];
    if (!part) return null;
    const b64 = part.replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
    return JSON.parse(atob(b64 + pad));
  } catch {
    return null;
  }
}

/** role from JWT type claim */
export function roleFromToken(token) {
  const p = decodeJwt(token);
  if (!p) return null;
  if (p.type === 'owner') return 'owner';
  if (p.type === 'user' || p.type === 'session') return 'user';
  return null;
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setSession(token, user) {
  const role = (user && user.role) || roleFromToken(token);
  const merged = Object.assign({}, user || {}, role ? { role } : {});
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(merged));
  localStorage.setItem(ACTIVITY_KEY, String(Date.now()));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(ACTIVITY_KEY);
}

export function getUser() {
  try {
    const u = JSON.parse(localStorage.getItem(USER_KEY) || 'null');
    if (!u) return null;
    if (!u.role) {
      const r = roleFromToken(getToken());
      if (r) u.role = r;
    }
    return u;
  } catch {
    return null;
  }
}

export function touchActivity() {
  localStorage.setItem(ACTIVITY_KEY, String(Date.now()));
}

export function isSessionValid() {
  const token = getToken();
  if (!token) return false;
  const payload = decodeJwt(token);
  if (!payload) {
    clearSession();
    return false;
  }
  // Prefer JWT expiry — recover activity if deploy/reload wiped activity key
  if (payload.exp && payload.exp * 1000 < Date.now()) {
    clearSession();
    return false;
  }
  const last = parseInt(localStorage.getItem(ACTIVITY_KEY) || '0', 10);
  if (!last) {
    localStorage.setItem(ACTIVITY_KEY, String(Date.now()));
    return true;
  }
  if (Date.now() - last > IDLE_MS) {
    clearSession();
    return false;
  }
  return true;
}

export async function api(path, options = {}) {
  const headers = Object.assign(
    { 'Content-Type': 'application/json' },
    options.headers || {}
  );
  const token = getToken();
  if (token) headers.Authorization = 'Bearer ' + token;

  const res = await fetch(apiBase() + path, Object.assign({}, options, { headers }));
  let body = null;
  try {
    body = await res.json();
  } catch {}

  // Logout only when session JWT itself is dead — never on role/route mismatches
  if (res.status === 401) {
    const code = body && body.code;
    const pathStr = String(path);
    const isLogin = pathStr.includes('/auth/login');
    const kill =
      code === 'TOKEN_REVOKED' ||
      code === 'INVALID_CREDENTIALS' ||
      (pathStr.includes('/auth/me') && code !== 'UNAUTHORIZED');
    if (kill) {
      clearSession();
      if (!isLogin) window.dispatchEvent(new CustomEvent('paypilot:unauthorized'));
    } else if (!isLogin) {
      console.warn('API 401 (session kept):', pathStr, body);
    }
  } else if (res.ok && token) {
    touchActivity();
  }

  return { ok: res.ok, status: res.status, body };
}

export function esc(s) {
  if (s == null) return '';
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function money(n) {
  return (
    '৳' +
    Number(n || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })
  );
}

export function fmtDate(v) {
  if (!v) return '—';
  try {
    return new Date(v).toLocaleString();
  } catch {
    return String(v);
  }
}

/** Compact date without time — for low-noise chips ("Joined 01 Dec 2026"). */
export function fmtDateShort(v) {
  if (!v) return '—';
  try {
    return new Date(v).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return String(v);
  }
}

export function toast(msg, type) {
  type = type || 'success';
  let wrap = document.getElementById('toast-wrap');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.id = 'toast-wrap';
    wrap.className = 'toast-wrap';
    document.body.appendChild(wrap);
  }
  const t = document.createElement('div');
  t.className = 'toast ' + type;
  t.textContent = String(msg || '');
  wrap.appendChild(t);
  setTimeout(() => t.remove(), 3500);
}
