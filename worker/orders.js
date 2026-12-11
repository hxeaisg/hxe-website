// Customer actions on a café's website: placing an order, requesting a table, and following
// either one on a status page. Prices, opening hours and sold-out items are always checked here,
// never trusted from the browser.
import { now, newId, randomToken, sha256 } from "./auth.js";
import { buildProfile, ALL_DAYS } from "./cafe.js";
import { qrSvg } from "./ui.js";

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const fail = (message, status = 400) => json({ error: true, message }, status);
const str = (v, n) => String(v ?? "").trim().slice(0, n);
const CODE_CHARS = "ACDEFHJKMNPRTUVWXY3479";
const code4 = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => CODE_CHARS[b % CODE_CHARS.length]).join("");
const PHONE_RE = /^\+?[\d\s-]{8,16}$/;

// ---------- Singapore time and opening hours ----------
export const sgNow = () => {
  const d = new Date(now() + 8 * 3600 * 1000); // read with getUTC* = Singapore wall clock
  return { date: d.toISOString().slice(0, 10), day: ALL_DAYS[(d.getUTCDay() + 6) % 7], mins: d.getUTCHours() * 60 + d.getUTCMinutes(), d };
};
export const parseHours = (v) => {
  const m = String(v || "").match(/(\d{1,2}):(\d{2})\s*to\s*(\d{1,2}):(\d{2})/);
  return m ? [+m[1] * 60 + +m[2], +m[3] * 60 + +m[4]] : null;
};
const hhmm = (m) => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
const label12 = (m) => { const h = Math.floor(m / 60), mm = m % 60; return ((h + 11) % 12) + 1 + (mm ? ":" + String(mm).padStart(2, "0") : "") + (h >= 12 ? "pm" : "am"); };

// Pickup times the café can still take today: from (now or opening) + prep time, every 15 minutes, until 10 minutes before closing.
export function pickupWindow(p, t = sgNow()) {
  const r = parseHours(p.hours[t.day]);
  if (!r) return { openNow: false, slots: [] };
  const openNow = t.mins >= r[0] && t.mins < r[1] - 10;
  const first = Math.ceil((Math.max(t.mins, r[0]) + p.orders.prep) / 15) * 15;
  const slots = [];
  for (let m = first; m <= r[1] - 10; m += 15) slots.push(m);
  return { openNow, slots, close: r[1] };
}

// Booking times: every 30 minutes from opening until an hour before closing, for the next N days.
export function bookingDays(p, t = sgNow()) {
  const out = [];
  for (let i = 0; i < p.book.days; i++) {
    const d = new Date(t.d.getTime() + i * 86400000), day = ALL_DAYS[(d.getUTCDay() + 6) % 7], r = parseHours(p.hours[day]);
    if (!r) continue;
    const times = [];
    for (let m = Math.ceil(r[0] / 30) * 30; m <= r[1] - 60; m += 30) if (i > 0 || m >= t.mins + 30) times.push(m);
    if (times.length) out.push({ date: d.toISOString().slice(0, 10), day, times });
  }
  return out;
}

// ---------- PayNow (SGQR / EMVCo) ----------
const tlv = (id, v) => id + String(v.length).padStart(2, "0") + v;
const crc16 = (s) => {
  let c = 0xffff;
  for (let i = 0; i < s.length; i++) {
    c ^= s.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xffff : (c << 1) & 0xffff;
  }
  return c.toString(16).toUpperCase().padStart(4, "0");
};
const ascii = (s, n) => String(s || "").normalize("NFKD").replace(/[^A-Za-z0-9 .&'-]/g, "").trim().slice(0, n);
export function paynowPayload({ type, id, name }, amount, ref) {
  const proxy = type === "mobile" ? "+65" + id : id;
  const acct = tlv("00", "SG.PAYNOW") + tlv("01", type === "mobile" ? "0" : "2") + tlv("02", proxy) + tlv("03", amount == null ? "1" : "0");
  const s =
    tlv("00", "01") + tlv("01", amount == null ? "11" : "12") + tlv("26", acct) + tlv("52", "0000") + tlv("53", "702") +
    (amount == null ? "" : tlv("54", amount.toFixed(2))) + tlv("58", "SG") + tlv("59", ascii(name, 25) || "NA") + tlv("60", "Singapore") +
    (ref ? tlv("62", tlv("01", ascii(ref, 25))) : "") + "6304";
  return s + crc16(s);
}
export const paynowQr = (pn, amount, ref) => qrSvg(paynowPayload(pn, amount, ref));

// ---------- helpers ----------
const ipKey = async (req) => (await sha256("ip:" + (req.headers.get("cf-connecting-ip") || "unknown"))).slice(0, 24);
const cents = (dollars) => Math.round(Number(dollars) * 100);
const orderView = (o, p, withQr) => {
  const items = JSON.parse(o.items || "[]");
  const v = {
    kind: "order", code: o.code, status: o.status, mode: o.mode, table: o.table_no, pickup: o.pickup, ready_at: o.ready_at,
    pay_method: o.pay_method, pay_status: o.pay_status, total: o.total_cents / 100, items, name: o.name, note: o.note, created_at: o.created_at,
    rating: o.rating || null,
    cafe: { name: p.name, slug: p.slug, phone: p.phone },
  };
  if (withQr && o.pay_method === "paynow" && o.pay_status !== "paid" && !["declined", "cancelled"].includes(o.status) && p.orders.paynow)
    v.paynow = { svg: paynowQr(p.orders.paynow, o.total_cents / 100, "HXE " + o.code), name: p.orders.paynow.name, ref: "HXE " + o.code };
  return v;
};
const bookingView = (b, p) => ({
  kind: "booking", code: b.code, status: b.status, party: b.party, when: b.at_text, day: b.day, time: b.time, name: b.name, note: b.notes, created_at: b.created_at,
  cafe: { name: p.name, slug: p.slug, phone: p.phone, address: p.address.split("\n")[0] },
});

// ---------- the public endpoints ----------
// POST /api/order, POST /api/book, GET /api/track?t=, POST /api/track/paid, POST /api/track/cancel
export async function customerApi(req, env, path, visibleCafe) {
  const db = env.DB;
  if (req.method === "POST") {
    const o = req.headers.get("origin");
    if (!o || new URL(o).host !== new URL(req.url).host) return fail("Forbidden.", 403);
    if (Number(req.headers.get("content-length") || 0) > 20000) return fail("That's too much.", 413);
  }
  let b = {};
  if (req.method === "POST") { try { b = await req.json(); } catch { return fail("Bad request."); } }

  if (path === "/api/order" && req.method === "POST") {
    if (b.website) return json({ ok: true }); // honeypot
    const v = await visibleCafe(env, req, String(b.cafe || ""));
    if (!v) return fail("This café isn't taking orders online.", 404);
    const p = buildProfile(v.cafe);
    if (!p.orders.on) return fail("This café isn't taking orders online right now.");
    if (p.orders.pausedUntil) return fail("We've paused online orders for a bit because we're busy. Please order at the counter or try again after " + new Date(p.orders.pausedUntil).toLocaleTimeString("en-SG", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Singapore" }) + ".", 409);
    const ip = await ipKey(req), t = now();
    const recent = await db.prepare("SELECT COUNT(*) AS n FROM orders WHERE ip = ? AND created_at > ?").bind(ip, t - 3600000).first();
    if ((recent?.n || 0) >= 6) return fail("You've placed a few orders already. Please call the café if you need more.", 429);
    // items: [{i: menu index, n: name, q: quantity, note}]
    const lines = (Array.isArray(b.items) ? b.items : []).slice(0, 30);
    if (!lines.length) return fail("Your order is empty.");
    const items = [];
    let total = 0;
    for (const l of lines) {
      const m = p.menu[Number(l?.i)];
      if (!m || m.n !== l.n) return fail("The menu just changed. Please check your order again.", 409);
      if (m.sold) return fail(m.n + " just sold out. Please remove it from your order.", 409);
      if (m.p == null || !(Number(m.p) > 0)) return fail(m.n + " can't be ordered online. Please ask at the counter.", 409);
      const q = Math.min(20, Math.max(1, Math.floor(Number(l.q) || 1)));
      items.push({ n: m.n, q, p: Number(m.p), note: str(l.note, 120) });
      total += cents(m.p) * q;
    }
    const mode = b.mode === "dinein" ? "dinein" : "pickup";
    const win = pickupWindow(p);
    let pickup = null, table = null;
    if (mode === "dinein") {
      if (!p.orders.dinein) return fail("This café only takes pickup orders online.");
      if (!win.openNow) return fail("We're closed right now, so table orders are off.");
      table = str(b.table, 10);
      if (!table) return fail("Add your table number.");
    } else {
      if (!p.orders.pickup) return fail("This café only takes table orders online.");
      if (b.pickup === "asap") {
        if (!win.openNow || !win.slots.length) return fail("We can't take an order for right now. Pick a later time.");
        pickup = "asap";
      } else {
        const m = /^(\d{2}):(\d{2})$/.exec(String(b.pickup || ""));
        const mins = m ? +m[1] * 60 + +m[2] : -1;
        if (!win.slots.includes(mins)) return fail("That pickup time isn't available any more. Please pick another.");
        pickup = hhmm(mins);
      }
    }
    const name = str(b.name, 60), phone = str(b.phone, 20);
    if (!name) return fail("Add your name so we know whose order it is.");
    if (!PHONE_RE.test(phone)) return fail("Add a phone number we can reach you on.");
    const pay = b.pay === "paynow" && p.orders.paynow ? "paynow" : "counter";
    if (pay === "counter" && !p.orders.counter) return fail("Please pay with PayNow for online orders.");
    const token = randomToken(24), id = newId();
    let code = code4();
    for (let k = 0; k < 5 && (await db.prepare("SELECT 1 FROM orders WHERE cafe_id = ? AND code = ?").bind(v.cafe.id, code).first()); k++) code = code4();
    await db
      .prepare("INSERT INTO orders (id, cafe_id, code, token_hash, items, total_cents, mode, table_no, pickup, name, phone, note, pay_method, ip, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
      .bind(id, v.cafe.id, code, await sha256(token), JSON.stringify(items), total, mode, table, pickup, name, phone, str(b.note, 300) || null, pay, ip, t, t)
      .run();
    const row = await db.prepare("SELECT * FROM orders WHERE id = ?").bind(id).first();
    return json({ token, ...orderView(row, p, true) });
  }

  if (path === "/api/book" && req.method === "POST") {
    if (b.website) return json({ ok: true });
    const v = await visibleCafe(env, req, String(b.cafe || ""));
    if (!v) return fail("This café isn't taking bookings online.", 404);
    const p = buildProfile(v.cafe);
    if (!p.bookings) return fail("This café doesn't take bookings. Just walk in!");
    const ip = await ipKey(req), t = now();
    const recent = await db.prepare("SELECT COUNT(*) AS n FROM bookings WHERE ip = ? AND created_at > ?").bind(ip, t - 3600000).first();
    if ((recent?.n || 0) >= 5) return fail("You've sent a few requests already. Please call the café.", 429);
    const day = bookingDays(p).find((d) => d.date === String(b.day));
    const m = /^(\d{2}):(\d{2})$/.exec(String(b.time || ""));
    const mins = m ? +m[1] * 60 + +m[2] : -1;
    if (!day || !day.times.includes(mins)) return fail("That time isn't available any more. Please pick another.");
    const party = Math.floor(Number(b.party));
    if (!(party >= 1 && party <= p.book.max)) return fail(`For more than ${p.book.max} people, please call the café.`);
    const name = str(b.name, 60), phone = str(b.phone, 20);
    if (!name) return fail("Add your name for the booking.");
    if (!PHONE_RE.test(phone)) return fail("Add a phone number so the café can confirm.");
    const d = new Date(day.date + "T00:00:00Z");
    const atText = d.toLocaleDateString("en-SG", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }) + ", " + label12(mins);
    const token = randomToken(24), id = newId(), code = code4();
    await db
      .prepare("INSERT INTO bookings (id, cafe_id, name, contact, party, at_text, notes, status, created_at, token_hash, code, day, time, source, ip) VALUES (?, ?, ?, ?, ?, ?, ?, 'new', ?, ?, ?, ?, ?, 'web', ?)")
      .bind(id, v.cafe.id, name, phone, party, atText, str(b.note, 300) || null, t, await sha256(token), code, day.date, hhmm(mins), ip)
      .run();
    const row = await db.prepare("SELECT * FROM bookings WHERE id = ?").bind(id).first();
    return json({ token, ...bookingView(row, p) });
  }

  if (path === "/api/track" || path === "/api/track/paid" || path === "/api/track/cancel" || path === "/api/track/feedback") {
    const token = String(req.method === "GET" ? new URL(req.url).searchParams.get("t") || "" : b.t || "");
    if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return fail("Not found.", 404);
    const h = await sha256(token);
    const order = await db.prepare("SELECT * FROM orders WHERE token_hash = ?").bind(h).first();
    const booking = order ? null : await db.prepare("SELECT * FROM bookings WHERE token_hash = ?").bind(h).first();
    const row = order || booking;
    if (!row) return fail("Not found.", 404);
    const cafe = await db.prepare("SELECT id, slug, name, status, plan, info FROM cafes WHERE id = ?").bind(row.cafe_id).first();
    if (!cafe) return fail("Not found.", 404);
    const p = buildProfile(cafe), t = now();
    if (path === "/api/track/paid" && req.method === "POST") {
      if (!order || order.pay_method !== "paynow") return fail("Not found.", 404);
      if (order.pay_status === "unpaid") await db.prepare("UPDATE orders SET pay_status = 'claimed', updated_at = ? WHERE id = ?").bind(t, order.id).run();
    }
    if (path === "/api/track/feedback" && req.method === "POST") {
      if (!order || order.status !== "collected") return fail("You can rate an order once you have it.", 409);
      if (order.rating) return fail("Thanks, you've already rated this order.", 409);
      const rating = Math.floor(Number(b.rating));
      if (!(rating >= 1 && rating <= 5)) return fail("Pick 1 to 5 stars.");
      const comment = String(b.comment || "").replace(/\s+/g, " ").trim().slice(0, 400);
      await db.prepare("UPDATE orders SET rating = ?, feedback = ?, rated_at = ? WHERE id = ?").bind(rating, comment || null, t, order.id).run();
    }
    if (path === "/api/track/cancel" && req.method === "POST") {
      if (order) {
        if (order.status !== "new") return fail("The café has started on your order, so it can't be cancelled here. Please call them.", 409);
        await db.prepare("UPDATE orders SET status = 'cancelled', updated_at = ? WHERE id = ?").bind(t, order.id).run();
      } else {
        if (!["new", "confirmed"].includes(booking.status)) return fail("This booking can't be cancelled any more.", 409);
        await db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").bind(booking.id).run();
      }
    }
    if (req.method === "POST" || req.method === "GET") {
      const fresh = order ? await db.prepare("SELECT * FROM orders WHERE id = ?").bind(order.id).first() : await db.prepare("SELECT * FROM bookings WHERE id = ?").bind(booking.id).first();
      return json(order ? orderView(fresh, p, true) : bookingView(fresh, p));
    }
  }
  return fail("Not found.", 404);
}
