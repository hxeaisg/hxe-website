// The owner dashboard's data: inbox, bookings, editable info and the weekly report.
// Owners and staff only ever reach their own café; the hXe admin can open any café (support view).
import { now, audit } from "./auth.js";
import { buildProfile, ALL_DAYS } from "./cafe.js";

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

export async function ownerApi(req, env, me, path) {
  const db = env.DB, url = new URL(req.url);
  let body = null;
  if (req.method === "POST") {
    if (Number(req.headers.get("content-length") || 0) > 60000) return fail("That's too much at once.", 413);
    try { body = await req.json(); } catch { return fail("Bad request."); }
  }
  const cafe = await cafeFor(db, me, req.method === "POST" ? body?.cafe : url.searchParams.get("cafe"));
  if (!cafe) return fail("Café not found.", 404);

  if (path === "/api/owner/data" && req.method === "GET") {
    const days = [7, 30, 90].includes(Number(url.searchParams.get("days"))) ? Number(url.searchParams.get("days")) : 7;
    const since = now() - days * 86400000;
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
    const bookings = (await db
      .prepare("SELECT id, name, contact, party, at_text, notes, status, created_at FROM bookings WHERE cafe_id = ? AND (status IN ('new','confirmed') OR created_at > ?) ORDER BY CASE status WHEN 'new' THEN 0 WHEN 'confirmed' THEN 1 ELSE 2 END, created_at DESC LIMIT 100")
      .bind(cafe.id, now() - 30 * 86400000).all()).results;
    // Report for the chosen period
    const r1 = await db
      .prepare("SELECT COUNT(DISTINCT chat_id) AS chats, SUM(role = 'user') AS questions, SUM(role = 'user' AND handoff = 1) AS handoffs FROM messages WHERE cafe_id = ? AND created_at > ?")
      .bind(cafe.id, since).first();
    const topics = (await db
      .prepare("SELECT topic, COUNT(*) AS n FROM messages WHERE cafe_id = ? AND role = 'user' AND topic IS NOT NULL AND created_at > ? GROUP BY lower(topic) ORDER BY n DESC LIMIT 10")
      .bind(cafe.id, since).all()).results;
    const unanswered = (await db
      .prepare("SELECT content, created_at FROM messages WHERE cafe_id = ? AND role = 'user' AND handoff = 1 AND created_at > ? ORDER BY created_at DESC LIMIT 15")
      .bind(cafe.id, since).all()).results;
    const perDay = (await db
      .prepare("SELECT date(created_at / 1000, 'unixepoch', '+8 hours') AS d, COUNT(*) AS n FROM messages WHERE cafe_id = ? AND role = 'user' AND created_at > ? GROUP BY d ORDER BY d")
      .bind(cafe.id, since).all()).results;
    const bk = await db
      .prepare("SELECT COUNT(*) AS total, SUM(status = 'confirmed' OR status = 'done') AS ok, SUM(party) AS people FROM bookings WHERE cafe_id = ? AND created_at > ?")
      .bind(cafe.id, since).first();
    let raw = {};
    try { raw = JSON.parse(cafe.info || "{}"); } catch {}
    const su = raw.setup || {};
    const tourRow = me.role === "admin" ? null : await db.prepare("SELECT tour_at FROM users WHERE id = ?").bind(me.id).first();
    return json({
      setup: {
        site: !!su.site_at,
        info: !!(raw.overrides || su.info_at),
        allergens: su.allergens || null,
        test: !!su.test_at,
        live: cafe.status === "pilot" || cafe.status === "active",
        tour: me.role === "admin" ? true : !!tourRow?.tour_at,
      },
      cafe: { id: cafe.id, name: cafe.name, slug: cafe.slug, status: cafe.status, plan: cafe.plan },
      role: me.role,
      canEdit: me.role !== "staff",
      info: { hours: p.hours, menu: p.menu, closures: p.closures, notice: p.notice, bookings: p.bookings, days: ALL_DAYS },
      inbox,
      bookings,
      report: {
        days,
        chats: r1?.chats || 0,
        questions: r1?.questions || 0,
        handoffs: r1?.handoffs || 0,
        topics,
        unanswered,
        perDay,
        bookings: { total: bk?.total || 0, ok: bk?.ok || 0, people: bk?.people || 0 },
      },
    });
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
    if (!["site", "allergens"].includes(step)) return fail("Unknown step.");
    if (step === "allergens" && me.role !== "owner") return fail("Only the café owner can confirm the allergen info.", 403);
    if (step === "allergens" && body.confirm !== true) return fail("Tick the box to confirm.");
    let info = {};
    try { info = JSON.parse(cafe.info || "{}"); } catch {}
    info.setup = info.setup || {};
    if (step === "site") { if (info.setup.site_at) return json({ ok: true }); info.setup.site_at = now(); }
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
    info.overrides = { hours, menu, closures: str(body.closures, 500), notice: str(body.notice, 200) };
    await db.prepare("UPDATE cafes SET info = ?, updated_at = ? WHERE id = ?").bind(JSON.stringify(info), now(), cafe.id).run();
    await audit(db, me, "info_updated", `${menu.length} menu items`, cafe.id);
    return json({ ok: true });
  }

  return fail("Not found.", 404);
}
