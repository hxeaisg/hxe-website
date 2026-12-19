// The owner dashboard's data: inbox, bookings, editable info and the weekly report.
// Owners and staff only ever reach their own café; the hXe admin can open any café (support view).
import { now, audit, newId, createInvite, checkPassword, hashPassword, passwordProblem } from "./auth.js";
import { qrSvg } from "./ui.js";
import { buildProfile, ALL_DAYS, deliveryOf } from "./cafe.js";
import { paynowQr, sgNow } from "./orders.js";

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const fail = (message, status = 400) => json({ error: true, message }, status);

// Which café this request is about, or null if the user may not see it.
async function cafeFor(db, me, requested) {
  const id = me.role === "admin" ? String(requested || "") : me.cafe_id;
  if (!id) return null;
  return db.prepare("SELECT id, slug, name, status, plan, info FROM cafes WHERE id = ?").bind(id).first();
}

const BOOKING_STATUSES = ["new", "confirmed", "declined", "cancelled", "no_show", "done"];
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

// The report's period, from the query string: ?days=1 (today, from midnight), 7, 30 or 90 (rolling),
// or ?from=YYYY-MM-DD&to=YYYY-MM-DD (whole Singapore days, up to a year back). since <= created_at < until.
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const sgMidnight = (d) => Date.parse(d + "T00:00:00+08:00");
function periodOf(url, fallback = 7) {
  const t = now(), today = sgNow().date, q = url.searchParams;
  const from = q.get("from"), to = q.get("to");
  if (from || to) {
    if (!DAY_RE.test(from || "") || !DAY_RE.test(to || "") || isNaN(sgMidnight(from)) || isNaN(sgMidnight(to))) return { error: "Pick a start and an end date." };
    if (from > to) return { error: "The start date is after the end date." };
    if (to > today) return { error: "The end date can't be in the future." };
    const since = sgMidnight(from), until = sgMidnight(to) + 86400000;
    if (until - since > 366 * 86400000) return { error: "Pick up to one year at a time." };
    const days = Math.round((until - since) / 86400000);
    return { kind: "range", since, until: Math.min(until, t + 1), from, to, days, hourly: days === 1 };
  }
  const n = Number(q.get("days"));
  if (n === 1) return { kind: "today", since: sgMidnight(today), until: t + 1, from: today, to: today, days: 1, hourly: true };
  const days = [7, 30, 90].includes(n) ? n : fallback;
  return { kind: "rolling", since: t - days * 86400000, until: t + 1, from: new Date(t - days * 86400000 + 8 * 3600000).toISOString().slice(0, 10), to: today, days, hourly: false };
}

export async function ownerApi(req, env, me, path, sessionHash = null) {
  const db = env.DB, url = new URL(req.url);
  let body = null;
  if (req.method === "POST") {
    if (Number(req.headers.get("content-length") || 0) > 60000) return fail("That's too much at once.", 413);
    try { body = await req.json(); } catch { return fail("Bad request."); }
  }
  const cafe = await cafeFor(db, me, req.method === "POST" ? body?.cafe : url.searchParams.get("cafe"));
  if (!cafe) return fail("Café not found.", 404);

  if (path === "/api/owner/data" && req.method === "GET") {
    const per = periodOf(url);
    if (per.error) return fail(per.error);
    const { since, until, days } = per;
    const p = buildProfile(cafe);
    // Inbox: questions the assistant handed to the team, newest first, with the chat around them
    const open = (await db
      .prepare("SELECT id, chat_id, content, topic, created_at FROM messages WHERE cafe_id = ? AND role = 'user' AND handoff = 1 AND resolved = 0 ORDER BY created_at DESC LIMIT 40")
      .bind(cafe.id).all()).results;
    const inbox = [];
    for (const m of open) {
      const ctx = (await db
        .prepare("SELECT role, content, created_at FROM messages WHERE chat_id = ? AND cafe_id = ? ORDER BY created_at DESC LIMIT 8")
        .bind(m.chat_id, cafe.id).all()).results.reverse();
      inbox.push({ id: m.id, chat_id: m.chat_id, question: m.content, topic: m.topic, at: m.created_at, context: ctx });
    }
    // Orders: everything still in progress, plus today's finished ones (Singapore day)
    const dayStart = Date.parse(sgNow().date + "T00:00:00+08:00");
    const orders = (await db
      .prepare("SELECT id, code, items, total_cents, mode, table_no, pickup, name, phone, note, pay_method, pay_status, status, ready_at, created_at, updated_at, rating, feedback FROM orders WHERE cafe_id = ? AND (status IN ('new','accepted','ready') OR created_at > ?) ORDER BY CASE status WHEN 'new' THEN 0 WHEN 'accepted' THEN 1 WHEN 'ready' THEN 2 ELSE 3 END, created_at DESC LIMIT 80")
      .bind(cafe.id, dayStart).all()).results.map((o) => ({ ...o, items: JSON.parse(o.items || "[]"), total: o.total_cents / 100 }));
    const today = await db
      .prepare("SELECT COUNT(*) AS n, SUM(total_cents) AS c FROM orders WHERE cafe_id = ? AND created_at > ? AND status NOT IN ('declined','cancelled')")
      .bind(cafe.id, dayStart).first();
    const ord = await db
      .prepare("SELECT COUNT(*) AS n, SUM(total_cents) AS c FROM orders WHERE cafe_id = ? AND created_at >= ? AND created_at < ? AND status NOT IN ('declined','cancelled')")
      .bind(cafe.id, since, until).first();
    const bookings = (await db
      .prepare("SELECT id, code, name, contact, party, at_text, day, time, source, notes, status, created_at FROM bookings WHERE cafe_id = ? AND (status IN ('new','confirmed') OR created_at > ?) ORDER BY CASE status WHEN 'new' THEN 0 WHEN 'confirmed' THEN 1 ELSE 2 END, created_at DESC LIMIT 100")
      .bind(cafe.id, now() - 30 * 86400000).all()).results;
    // Report for the chosen period
    const r1 = await db
      .prepare("SELECT COUNT(DISTINCT chat_id) AS chats, SUM(role = 'user') AS questions, SUM(role = 'user' AND handoff = 1) AS handoffs FROM messages WHERE cafe_id = ? AND created_at >= ? AND created_at < ?")
      .bind(cafe.id, since, until).first();
    const topics = (await db
      .prepare("SELECT topic, COUNT(*) AS n FROM messages WHERE cafe_id = ? AND role = 'user' AND topic IS NOT NULL AND created_at >= ? AND created_at < ? GROUP BY lower(topic) ORDER BY n DESC LIMIT 10")
      .bind(cafe.id, since, until).all()).results;
    const unanswered = (await db
      .prepare("SELECT content, created_at FROM messages WHERE cafe_id = ? AND role = 'user' AND handoff = 1 AND created_at >= ? AND created_at < ? ORDER BY created_at DESC LIMIT 15")
      .bind(cafe.id, since, until).all()).results;
    const perDay = (await db
      .prepare(`SELECT ${per.hourly ? "strftime('%H:00', created_at / 1000, 'unixepoch', '+8 hours')" : "date(created_at / 1000, 'unixepoch', '+8 hours')"} AS d, COUNT(*) AS n FROM messages WHERE cafe_id = ? AND role = 'user' AND created_at >= ? AND created_at < ? GROUP BY d ORDER BY d`)
      .bind(cafe.id, since, until).all()).results;
    const bk = await db
      .prepare("SELECT COUNT(*) AS total, SUM(status = 'confirmed' OR status = 'done') AS ok, SUM(party) AS people FROM bookings WHERE cafe_id = ? AND created_at >= ? AND created_at < ?")
      .bind(cafe.id, since, until).first();
    // Best sellers from online orders in the period
    const sold = {};
    for (const o of (await db.prepare("SELECT items FROM orders WHERE cafe_id = ? AND created_at >= ? AND created_at < ? AND status NOT IN ('declined','cancelled') ORDER BY created_at DESC LIMIT 1000").bind(cafe.id, since, until).all()).results) {
      for (const it of JSON.parse(o.items || "[]")) { const k = it.n; sold[k] = sold[k] || { n: k, q: 0, sales: 0 }; sold[k].q += it.q; sold[k].sales += it.q * it.p; }
    }
    const topItems = Object.values(sold).sort((a, b) => b.q - a.q).slice(0, 8);
    const rate = await db.prepare("SELECT AVG(rating) AS r, COUNT(rating) AS n FROM orders WHERE cafe_id = ? AND rated_at >= ? AND rated_at < ?").bind(cafe.id, since, until).first();
    const reviews = (await db.prepare("SELECT code, name, rating, feedback, rated_at FROM orders WHERE cafe_id = ? AND rated_at >= ? AND rated_at < ? AND feedback IS NOT NULL ORDER BY rated_at DESC LIMIT 8").bind(cafe.id, since, until).all()).results;
    const team = me.role === "staff" ? [] : (await db
      .prepare("SELECT id, name, email, role, pw_hash IS NULL AS pending, last_login_at FROM users WHERE cafe_id = ? ORDER BY role, created_at")
      .bind(cafe.id).all()).results;
    let raw = {};
    try { raw = JSON.parse(cafe.info || "{}"); } catch {}
    const su = raw.setup || {};
    const tourRow = me.role === "admin" ? null : await db.prepare("SELECT tour_at FROM users WHERE id = ?").bind(me.id).first();
    return json({
      setup: {
        site: !!su.site_at,
        info: !!su.info_at,
        orders: !!raw.settings,
        qr: !!su.qr_at,
        allergens: su.allergens || null,
        test: !!su.test_at,
        live: cafe.status === "pilot" || cafe.status === "active",
        tour: me.role === "admin" ? true : !!tourRow?.tour_at,
      },
      cafe: { id: cafe.id, name: cafe.name, slug: cafe.slug, status: cafe.status, plan: cafe.plan },
      role: me.role,
      canEdit: me.role !== "staff",
      info: { hours: p.hours, menu: p.menu, closures: p.closures, notice: p.notice, bookings: p.bookings, days: ALL_DAYS, faq: p.faq },
      settings: { orders: p.orders, bookings: { on: p.bookings, max: p.book.max, days: p.book.days }, delivery: p.delivery ? p.delivery.url : "" },
      me: { id: me.id, name: me.name, email: me.email, role: me.role },
      team,
      inbox,
      bookings,
      orders,
      today: { orders: today?.n || 0, sales: (today?.c || 0) / 100 },
      report: {
        days,
        period: { kind: per.kind, from: per.from, to: per.to, hourly: per.hourly },
        chats: r1?.chats || 0,
        questions: r1?.questions || 0,
        handoffs: r1?.handoffs || 0,
        topics,
        unanswered,
        perDay,
        bookings: { total: bk?.total || 0, ok: bk?.ok || 0, people: bk?.people || 0 },
        orders: { total: ord?.n || 0, sales: (ord?.c || 0) / 100 },
        topItems,
        rating: { avg: rate?.n ? Math.round(rate.r * 10) / 10 : null, n: rate?.n || 0, reviews: reviews.map((x) => ({ code: x.code, name: String(x.name || "").split(" ")[0], rating: x.rating, text: x.feedback, at: x.rated_at })) },
      },
    });
  }

  // Cheap check the dashboard runs every 20 seconds to spot new orders, bookings and questions
  if (path === "/api/owner/poll" && req.method === "GET") {
    const r = await db
      .prepare("SELECT (SELECT COUNT(*) FROM orders WHERE cafe_id = ?1 AND status = 'new') AS orders, (SELECT COUNT(*) FROM bookings WHERE cafe_id = ?1 AND status = 'new') AS bookings, (SELECT COUNT(*) FROM messages WHERE cafe_id = ?1 AND role = 'user' AND handoff = 1 AND resolved = 0) AS inbox, (SELECT MAX(updated_at) FROM orders WHERE cafe_id = ?1) AS o_at, (SELECT MAX(created_at) FROM bookings WHERE cafe_id = ?1) AS b_at")
      .bind(cafe.id).first();
    return json({ orders: r?.orders || 0, bookings: r?.bookings || 0, inbox: r?.inbox || 0, stamp: [r?.o_at || 0, r?.b_at || 0, r?.inbox || 0].join(".") });
  }

  // A test PayNow code (any amount) so the owner can check the name their bank app shows
  if (path === "/api/owner/paynow-test" && req.method === "GET") {
    const pn = cleanPaynow({ type: url.searchParams.get("type"), id: url.searchParams.get("id"), name: url.searchParams.get("name") });
    if (pn.error) return fail(pn.error);
    return json({ svg: paynowQr(pn, null, null) });
  }

  // Orders as a spreadsheet (CSV) for the owner's accounts
  if (path === "/api/owner/export" && req.method === "GET") {
    if (me.role === "staff") return fail("Only the owner can download orders.", 403);
    const per = periodOf(url, 30);
    if (per.error) return fail(per.error);
    const rows = (await db.prepare("SELECT * FROM orders WHERE cafe_id = ? AND created_at >= ? AND created_at < ? ORDER BY created_at DESC LIMIT 5000").bind(cafe.id, per.since, per.until).all()).results;
    const cell = (v) => { let x = v == null ? "" : String(v); if (/^[=+\-@\t\r]/.test(x)) x = "'" + x; return /[",\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; };
    const sg = (t) => new Date(t + 8 * 3600000).toISOString().replace("T", " ").slice(0, 16);
    const head = ["Date and time", "Order", "Status", "Type", "Table", "Name", "Phone", "Items", "Total (SGD)", "Payment", "Paid", "Rating", "Feedback"];
    const lines = [head.join(",")].concat(rows.map((o) => [sg(o.created_at), "#" + o.code, o.status, o.mode === "dinein" ? "Table" : "Pickup", o.table_no || "", o.name, o.phone, JSON.parse(o.items || "[]").map((i) => i.q + " x " + i.n + (i.note ? " (" + i.note + ")" : "")).join("; "), (o.total_cents / 100).toFixed(2), o.pay_method === "paynow" ? "PayNow" : "Counter", o.pay_status === "paid" ? "Yes" : "No", o.rating || "", o.feedback || ""].map(cell).join(",")));
    await audit(db, me, "orders_exported", per.from + " to " + per.to, cafe.id);
    return new Response("\ufeff" + lines.join("\r\n"), { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="${cafe.slug}-orders-${per.from === per.to ? per.from : per.from + "-to-" + per.to}.csv"`, "cache-control": "no-store" } });
  }

  // QR codes to print: the café's website, and one per table for ordering at the table
  if (path === "/api/owner/qr" && req.method === "GET") {
    const n = Math.min(60, Math.max(0, Math.floor(Number(url.searchParams.get("tables")) || 0)));
    const site = new URL("/c/" + cafe.slug, req.url).toString();
    const tables = [];
    for (let i = 1; i <= n; i++) { const u = site + "?table=" + i; tables.push({ n: i, url: u, svg: qrSvg(u) }); }
    return json({ site: { url: site, svg: qrSvg(site) }, tables });
  }

  if (req.method !== "POST") return fail("Not found.", 404);

  if (path === "/api/owner/booking") {
    const status = String(body.status || "");
    if (!BOOKING_STATUSES.includes(status)) return fail("Unknown status.");
    const r = await db.prepare("UPDATE bookings SET status = ? WHERE id = ? AND cafe_id = ?").bind(status, String(body.id || ""), cafe.id).run();
    if (!r.meta?.changes) return fail("Booking not found.", 404);
    await audit(db, me, "booking_" + status, String(body.id), cafe.id);
    return json({ ok: true });
  }

  if (path === "/api/owner/order") {
    const o = await db.prepare("SELECT id, status, pay_status FROM orders WHERE id = ? AND cafe_id = ?").bind(String(body.id || ""), cafe.id).first();
    if (!o) return fail("Order not found.", 404);
    const act = String(body.action || ""), t = now();
    const move = {
      accept: [["new"], "accepted"], decline: [["new"], "declined"], ready: [["new", "accepted"], "ready"],
      collected: [["accepted", "ready"], "collected"], cancel: [["new", "accepted", "ready"], "cancelled"],
    }[act];
    if (move) {
      if (!move[0].includes(o.status)) return fail("This order has already moved on. Refresh to see the latest.", 409);
      const mins = Math.min(180, Math.max(1, Math.floor(Number(body.mins) || 0)));
      await db.prepare("UPDATE orders SET status = ?, ready_at = CASE WHEN ? THEN ? ELSE ready_at END, updated_at = ? WHERE id = ?")
        .bind(move[1], act === "accept" ? 1 : 0, t + mins * 60000, t, o.id).run();
    } else if (act === "paid" || act === "unpaid") {
      await db.prepare("UPDATE orders SET pay_status = ?, updated_at = ? WHERE id = ?").bind(act, t, o.id).run();
    } else return fail("Unknown action.");
    await audit(db, me, "order_" + act, o.id, cafe.id);
    return json({ ok: true });
  }

  // Busy: stop new online orders for a while (staff can do this too)
  if (path === "/api/owner/pause") {
    let info = {};
    try { info = JSON.parse(cafe.info || "{}"); } catch {}
    info.settings = info.settings || {};
    info.settings.orders = info.settings.orders || {};
    const mins = Math.floor(Number(body.mins) || 0);
    let until = null;
    if (mins === -1) until = Date.parse(sgNow().date + "T23:59:00+08:00");
    else if (mins > 0) until = now() + Math.min(240, mins) * 60000;
    info.settings.orders.paused_until = until;
    await db.prepare("UPDATE cafes SET info = ? WHERE id = ?").bind(JSON.stringify(info), cafe.id).run();
    await audit(db, me, until ? "orders_paused" : "orders_resumed", until ? String(mins) : "", cafe.id);
    return json({ ok: true, paused_until: until });
  }

  // Quick "sold out today" switch from the Orders tab (staff can do this too)
  if (path === "/api/owner/soldout") {
    const p = buildProfile(cafe), i = Number(body.i), m = p.menu[i];
    if (!m || m.n !== body.n) return fail("The menu changed. Refresh and try again.", 409);
    let info = {};
    try { info = JSON.parse(cafe.info || "{}"); } catch {}
    info.overrides = info.overrides || {};
    info.overrides.menu = p.menu.map((x, k) => ({ n: x.n, p: x.p, d: x.d || "", a: x.a || [], sold: k === i ? body.sold === true : !!x.sold }));
    await db.prepare("UPDATE cafes SET info = ? WHERE id = ?").bind(JSON.stringify(info), cafe.id).run();
    return json({ ok: true });
  }

  // The café's own team: the owner adds and removes staff logins
  if (path === "/api/owner/team-invite" || path === "/api/owner/team-link" || path === "/api/owner/team-remove") {
    if (me.role === "staff") return fail("Only the owner can manage the team.", 403);
    if (path === "/api/owner/team-invite") {
      const email = String(body.email || "").trim().toLowerCase(), name = String(body.name || "").trim().slice(0, 80);
      if (!/^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(email)) return fail("Check the email address.");
      if (await db.prepare("SELECT 1 FROM users WHERE email = ?").bind(email).first()) return fail("Someone already has an account with that email.");
      const id = newId();
      await db.prepare("INSERT INTO users (id, email, name, role, cafe_id, created_at) VALUES (?, ?, ?, 'staff', ?, ?)").bind(id, email, name, cafe.id, now()).run();
      const token = await createInvite(db, id, "invite", 72);
      await audit(db, me, "staff_invited", email, cafe.id);
      const link = new URL("/invite?t=" + token, req.url).toString();
      return json({ ok: true, link, qr: qrSvg(link) });
    }
    const u = await db.prepare("SELECT id, email, role, pw_hash IS NULL AS pending FROM users WHERE id = ? AND cafe_id = ?").bind(String(body.user_id || ""), cafe.id).first();
    if (!u) return fail("Person not found.", 404);
    if (u.role !== "staff") return fail("Ask hXe to change the owner's login.", 403);
    if (path === "/api/owner/team-link") {
      const token = await createInvite(db, u.id, u.pending ? "invite" : "reset", u.pending ? 72 : 24);
      await audit(db, me, "staff_link", u.email, cafe.id);
      const link = new URL("/invite?t=" + token, req.url).toString();
      return json({ ok: true, link, qr: qrSvg(link), kind: u.pending ? "invite" : "reset" });
    }
    await db.batch([
      db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(u.id),
      db.prepare("DELETE FROM invites WHERE user_id = ?").bind(u.id),
      db.prepare("DELETE FROM users WHERE id = ?").bind(u.id),
    ]);
    await audit(db, me, "staff_removed", u.email, cafe.id);
    return json({ ok: true });
  }

  // Teach the assistant: the owner answers a question once, and the assistant uses it from then on
  if (path === "/api/owner/teach" || path === "/api/owner/faq-remove") {
    if (me.role === "staff") return fail("Only the owner can change what the assistant says.", 403);
    let info = {};
    try { info = JSON.parse(cafe.info || "{}"); } catch {}
    info.overrides = info.overrides || {};
    const faq = Array.isArray(info.overrides.faq) ? info.overrides.faq : [];
    if (path === "/api/owner/faq-remove") {
      const i = Number(body.i);
      if (!faq[i] || faq[i].q !== body.q) return fail("That answer changed. Refresh and try again.", 409);
      faq.splice(i, 1);
    } else {
      const q = String(body.q || "").replace(/\s+/g, " ").trim().slice(0, 200), a = String(body.a || "").trim().slice(0, 600);
      const q2 = q.charAt(0).toUpperCase() + q.slice(1);
      if (q.length < 3) return fail("Add the question.");
      if (a.length < 2) return fail("Add your answer.");
      const k = q.toLowerCase(), at = faq.findIndex((x) => x.q.toLowerCase() === k);
      if (at >= 0) faq.splice(at, 1);
      faq.unshift({ q: q2, a, at: now() });
      if (faq.length > 80) faq.length = 80;
      if (body.id) await db.prepare("UPDATE messages SET resolved = 1 WHERE id = ? AND cafe_id = ? AND role = 'user'").bind(Number(body.id) || 0, cafe.id).run();
    }
    info.overrides.faq = faq;
    await db.prepare("UPDATE cafes SET info = ? WHERE id = ?").bind(JSON.stringify(info), cafe.id).run();
    await audit(db, me, path === "/api/owner/teach" ? "assistant_taught" : "answer_removed", "", cafe.id);
    return json({ ok: true, faq });
  }

  // Change your own password (signs out your other devices)
  if (path === "/api/owner/password") {
    const row = await db.prepare("SELECT pw_hash FROM users WHERE id = ?").bind(me.id).first();
    if (!(await checkPassword(String(body.current || ""), row?.pw_hash))) return fail("Your current password isn't right.");
    const problem = passwordProblem(body.next);
    if (problem) return fail(problem);
    await db.prepare("UPDATE users SET pw_hash = ? WHERE id = ?").bind(await hashPassword(body.next), me.id).run();
    if (sessionHash) await db.prepare("DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?").bind(me.id, sessionHash).run();
    await audit(db, me, "password_changed", me.email, cafe.id);
    return json({ ok: true });
  }

  if (path === "/api/owner/settings") {
    if (me.role === "staff") return fail("Only the owner can change these settings.", 403);
    let info = {};
    try { info = JSON.parse(cafe.info || "{}"); } catch {}
    const so = body.orders || {}, sb = body.bookings || {};
    let paynow = null;
    if (so.paynow && (so.paynow.id || so.paynow.name)) {
      paynow = cleanPaynow(so.paynow);
      if (paynow.error) return fail(paynow.error);
    }
    const counter = so.counter !== false;
    if (so.on && !counter && !paynow) return fail("Choose at least one way for customers to pay.");
    if (so.on && so.pickup === false && so.dinein !== true) return fail("Choose pickup, dine-in or both.");
    const dlvIn = String(body.delivery ?? info.settings?.delivery ?? "").trim();
    if (dlvIn && !deliveryOf(dlvIn)) return fail("Paste the full delivery link, starting with https://");
    info.settings = {
      delivery: dlvIn,
      orders: { on: so.on === true, pickup: so.pickup !== false, dinein: so.dinein === true, prep: Math.min(90, Math.max(5, Math.floor(Number(so.prep) || 15))), counter, paynow, paused_until: info.settings?.orders?.paused_until || null },
      bookings: { on: sb.on === true, max: Math.min(30, Math.max(1, Math.floor(Number(sb.max) || 8))), days: Math.min(60, Math.max(1, Math.floor(Number(sb.days) || 14))) },
    };
    await db.prepare("UPDATE cafes SET info = ? WHERE id = ?").bind(JSON.stringify(info), cafe.id).run();
    await audit(db, me, "settings_saved", paynow ? "paynow " + paynow.type + " …" + paynow.id.slice(-3) : "no paynow", cafe.id);
    return json({ ok: true });
  }

  if (path === "/api/owner/resolve") {
    const r = await db.prepare("UPDATE messages SET resolved = 1 WHERE id = ? AND cafe_id = ? AND role = 'user'").bind(Number(body.id) || 0, cafe.id).run();
    if (!r.meta?.changes) return fail("Message not found.", 404);
    return json({ ok: true });
  }

  // Getting-started checklist and the first-time tour
  if (path === "/api/owner/progress") {
    const step = String(body.step || "");
    if (step === "tour") {
      if (me.role !== "admin") await db.prepare("UPDATE users SET tour_at = ? WHERE id = ?").bind(now(), me.id).run();
      return json({ ok: true });
    }
    if (!["site", "allergens", "qr"].includes(step)) return fail("Unknown step.");
    if (step === "allergens" && me.role !== "owner") return fail("Only the café owner can confirm the allergen info.", 403);
    if (step === "allergens" && body.confirm !== true) return fail("Tick the box to confirm.");
    let info = {};
    try { info = JSON.parse(cafe.info || "{}"); } catch {}
    info.setup = info.setup || {};
    if (step === "site" || step === "qr") { if (info.setup[step + "_at"]) return json({ ok: true }); info.setup[step + "_at"] = now(); }
    if (step === "allergens") info.setup.allergens = { at: now(), by: me.name || me.email };
    await db.prepare("UPDATE cafes SET info = ? WHERE id = ?").bind(JSON.stringify(info), cafe.id).run();
    if (step === "allergens") await audit(db, me, "allergens_confirmed", me.email, cafe.id);
    return json({ ok: true, allergens: info.setup.allergens || null });
  }

  if (path === "/api/owner/info") {
    if (me.role === "staff") return fail("Only the owner can change the café's info.", 403);
    const str = (v, n) => String(v ?? "").trim().slice(0, n);
    const hours = {};
    for (const d of ALL_DAYS) {
      const h = body.hours?.[d];
      if (!h) continue;
      if (h.closed) hours[d] = "closed";
      else if (TIME_RE.test(h.open) && TIME_RE.test(h.close)) hours[d] = `${h.open} to ${h.close}`;
    }
    const menu = (Array.isArray(body.menu) ? body.menu : []).slice(0, 150).map((m) => ({
      n: str(m.n, 80),
      p: m.p === "" || m.p == null || isNaN(Number(m.p)) ? null : Math.max(0, Math.min(9999, Math.round(Number(m.p) * 100) / 100)),
      d: str(m.d, 300),
      a: (Array.isArray(m.a) ? m.a : []).slice(0, 12).map((a) => str(a, 30)).filter(Boolean),
      sold: !!m.sold,
    })).filter((m) => m.n);
    let info = {};
    try { info = JSON.parse(cafe.info || "{}"); } catch {}
    info.overrides = { ...(info.overrides || {}), hours, menu, closures: str(body.closures, 500), notice: str(body.notice, 200) };
    info.setup = info.setup || {};
    if (!info.setup.info_at) info.setup.info_at = now();
    await db.prepare("UPDATE cafes SET info = ?, updated_at = ? WHERE id = ?").bind(JSON.stringify(info), now(), cafe.id).run();
    await audit(db, me, "info_updated", `${menu.length} menu items`, cafe.id);
    return json({ ok: true });
  }

  return fail("Not found.", 404);
}

// PayNow details as the owner typed them: an 8-digit Singapore mobile or a UEN, plus the name customers should see.
function cleanPaynow(v) {
  const type = v?.type === "uen" ? "uen" : "mobile";
  const id = String(v?.id || "").toUpperCase().replace(/[\s-]/g, "").replace(/^\+?65(?=[89]\d{7}$)/, "");
  const name = String(v?.name || "").trim().slice(0, 25);
  if (type === "mobile" && !/^[89]\d{7}$/.test(id)) return { error: "Enter the 8-digit mobile number registered for PayNow." };
  if (type === "uen" && !/^(\d{8}[A-Z]|\d{9}[A-Z]|[RST]\d{2}[A-Z]{2}\d{4}[A-Z])$/.test(id)) return { error: "Check the UEN, e.g. 201912345K." };
  if (!name) return { error: "Add the name customers will see when they pay." };
  return { type, id, name };
}
