// Accounts, passwords, sessions, 2-step codes and invite links for the hXe platform.
// Passwords: PBKDF2-SHA256 with a random salt. Sessions and invite links: random tokens;
// only their SHA-256 hashes are stored, so a database leak can't be used to log in.

const enc = new TextEncoder();
const PBKDF2_ITERATIONS = 100000; // the most Cloudflare Workers allow
export const SESSION_COOKIE = "hxe_s";
const SESSION_DAYS = { admin: 0.5, owner: 14, staff: 14 }; // admins: 12 hours
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS_PER_EMAIL = 5;
const MAX_FAILS_PER_IP = 20;

export const now = () => Date.now();

const b64url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64url = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const hex = (bytes) => [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");

export const randomToken = (n = 32) => b64url(crypto.getRandomValues(new Uint8Array(n)));
export const newId = () => randomToken(12);
export const sha256 = async (s) => hex(await crypto.subtle.digest("SHA-256", enc.encode(s)));

const sameBytes = (a, b) => {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i];
  return d === 0;
};

// ---------- passwords ----------
async function pbkdf2(password, salt, iterations) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, 256));
}
export async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const h = await pbkdf2(password, salt, PBKDF2_ITERATIONS);
  return `pbkdf2$${PBKDF2_ITERATIONS}$${b64url(salt)}$${b64url(h)}`;
}
export async function checkPassword(password, stored) {
  if (!stored || !stored.startsWith("pbkdf2$")) return false;
  const [, it, salt, h] = stored.split("$");
  const got = await pbkdf2(password, fromB64url(salt), Number(it));
  return sameBytes(got, fromB64url(h));
}
export const passwordProblem = (pw) => {
  if (typeof pw !== "string" || pw.length < 10) return "Use at least 10 characters.";
  if (pw.length > 200) return "That password is too long.";
  if (/^(.)\1+$/.test(pw) || /^(password|1234567890|qwertyuiop)/i.test(pw)) return "That password is too easy to guess.";
  return null;
};

// ---------- 2-step codes (TOTP, works with Google Authenticator and similar apps) ----------
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
export const newTotpSecret = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(20));
  let bits = "", out = "";
  for (const b of bytes) bits += b.toString(2).padStart(8, "0");
  for (let i = 0; i + 5 <= bits.length; i += 5) out += B32[parseInt(bits.slice(i, i + 5), 2)];
  return out;
};
const b32decode = (s) => {
  let bits = "";
  for (const c of s.replace(/=+$/, "").toUpperCase()) {
    const v = B32.indexOf(c);
    if (v < 0) throw new Error("bad base32");
    bits += v.toString(2).padStart(5, "0");
  }
  const out = new Uint8Array(Math.floor(bits.length / 8));
  for (let i = 0; i < out.length; i++) out[i] = parseInt(bits.slice(i * 8, i * 8 + 8), 2);
  return out;
};
async function totpAt(secret, counter) {
  const key = await crypto.subtle.importKey("raw", b32decode(secret), { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const msg = new ArrayBuffer(8);
  new DataView(msg).setUint32(4, counter);
  new DataView(msg).setUint32(0, Math.floor(counter / 2 ** 32));
  const h = new Uint8Array(await crypto.subtle.sign("HMAC", key, msg));
  const o = h[19] & 15;
  const n = ((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
  return String(n % 1e6).padStart(6, "0");
}
export async function checkTotp(secret, code) {
  if (!secret || !/^\d{6}$/.test(String(code || "").trim())) return false;
  const c = Math.floor(now() / 30000);
  for (const d of [-1, 0, 1]) if ((await totpAt(secret, c + d)) === String(code).trim()) return true;
  return false;
}
export const totpUri = (secret, email) =>
  `otpauth://totp/${encodeURIComponent("hXe:" + email)}?secret=${secret}&issuer=hXe&digits=6&period=30`;

// ---------- login attempt limits ----------
export async function tooManyFails(db, email, ip) {
  const since = now() - LOGIN_WINDOW_MS;
  const r = await db
    .prepare("SELECT SUM(key = ?1) AS e, SUM(key = ?2) AS i FROM login_attempts WHERE at > ?3 AND key IN (?1, ?2)")
    .bind("email:" + email.toLowerCase(), "ip:" + ip, since)
    .first();
  return (r?.e || 0) >= MAX_FAILS_PER_EMAIL || (r?.i || 0) >= MAX_FAILS_PER_IP;
}
export async function recordFail(db, email, ip) {
  const t = now();
  await db.batch([
    db.prepare("INSERT INTO login_attempts (key, at) VALUES (?, ?)").bind("email:" + email.toLowerCase(), t),
    db.prepare("INSERT INTO login_attempts (key, at) VALUES (?, ?)").bind("ip:" + ip, t),
    db.prepare("DELETE FROM login_attempts WHERE at < ?").bind(t - 24 * 3600 * 1000),
  ]);
}

// ---------- sessions ----------
export async function createSession(db, user, ip) {
  const token = randomToken();
  const days = SESSION_DAYS[user.role] || 1;
  const exp = now() + days * 86400 * 1000;
  await db.batch([
    db.prepare("INSERT INTO sessions (token_hash, user_id, created_at, expires_at, ip) VALUES (?, ?, ?, ?, ?)").bind(await sha256(token), user.id, now(), exp, ip),
    db.prepare("UPDATE users SET last_login_at = ? WHERE id = ?").bind(now(), user.id),
    db.prepare("DELETE FROM sessions WHERE expires_at < ?").bind(now()),
  ]);
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${Math.round(days * 86400)}`;
}
export const clearCookie = () => `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;

const readCookie = (req, name) => {
  const c = req.headers.get("cookie") || "";
  for (const part of c.split(/;\s*/)) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i) === name) return part.slice(i + 1);
  }
  return null;
};

// Returns {user, tokenHash} for a valid session, or null.
export async function currentUser(db, req) {
  const token = readCookie(req, SESSION_COOKIE);
  if (!token || token.length > 100) return null;
  const th = await sha256(token);
  const row = await db
    .prepare(
      `SELECT u.id, u.email, u.name, u.role, u.cafe_id, u.disabled, s.expires_at
       FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?`
    )
    .bind(th)
    .first();
  if (!row || row.disabled || row.expires_at < now()) return null;
  return { user: { id: row.id, email: row.email, name: row.name, role: row.role, cafe_id: row.cafe_id }, tokenHash: th };
}

export async function audit(db, user, action, detail, cafeId) {
  await db
    .prepare("INSERT INTO audit (user_id, cafe_id, action, detail, at) VALUES (?, ?, ?, ?, ?)")
    .bind(user ? user.id : null, cafeId || (user ? user.cafe_id : null), action, detail ? String(detail).slice(0, 500) : null, now())
    .run();
}

// ---------- invites and password resets ----------
export async function createInvite(db, userId, purpose = "invite", hours = 72) {
  const token = randomToken();
  await db
    .prepare("INSERT INTO invites (token_hash, user_id, purpose, expires_at) VALUES (?, ?, ?, ?)")
    .bind(await sha256(token), userId, purpose, now() + hours * 3600 * 1000)
    .run();
  return token;
}
export async function findInvite(db, token) {
  if (!token || token.length > 100) return null;
  const row = await db
    .prepare(
      `SELECT i.token_hash, i.purpose, i.expires_at, i.used_at, u.id AS user_id, u.email, u.name, u.role, u.cafe_id, u.totp_secret, u.disabled
       FROM invites i JOIN users u ON u.id = i.user_id WHERE i.token_hash = ?`
    )
    .bind(await sha256(token))
    .first();
  if (!row || row.used_at || row.expires_at < now() || row.disabled) return null;
  return row;
}
