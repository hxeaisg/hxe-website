// The sample café (Pandan & Co.) used by /demo, and the sample owner dashboard at /demo/dashboard.
// The sample dashboard is the real dashboard page; a small script in the page answers its
// /api/owner/* calls from sample data in the browser, so nothing is ever saved or sent.
import { buildProfile, ALL_DAYS, deliveryOf } from "./cafe.js";
import { sgNow, paynowQr } from "./orders.js";
import { qrSvg } from "./ui.js";

// The sample café on hXe's own website, built with the same page every café gets.
export const DEMO_INFO = JSON.stringify({
  answers: [
    { title: "Business details", lines: ["Type: Café", "Address: 12 Sample Street, #01-01, Singapore", "Phone / WhatsApp: 91234567", "Website / Instagram: @pandanandco"] },
    { title: "Your café's vibe", lines: ["Ambience: Green and tropical, Cosy and warm", "Crowd: Office crowd, People working on laptops, Families with kids", "Known for: Coffee, Local favourites (kaya toast, kopi), Cakes and bakes", "Signature item: Pandan latte", "Our story: Started by friends", "Home page leads with: Order online",
      "Site intro: We're a neighbourhood café that started as two friends and a pandan plant. Come for a pandan latte and kaya toast, stay for a slice of ondeh-ondeh cake."] },
    { title: "Website and branding", lines: ["Theme: Pandan (green and cream)", "Font style: Classic (elegant serif headings)", "Assistant name: Pandan & Co."] },
    { title: "Opening hours and location", lines: ["Monday: closed", "Tuesday: 08:00 to 18:00", "Wednesday: 08:00 to 18:00", "Thursday: 08:00 to 18:00", "Friday: 08:00 to 18:00", "Saturday: 08:00 to 18:00", "Sunday: 08:00 to 18:00", "Nearest MRT: 2 minutes' walk from the MRT", "Parking: Street parking nearby"] },
    { title: "Menu and allergens", lines: [
      "- Pandan latte ($7): Espresso, house-made pandan syrup, steamed milk | Allergens: Dairy",
      "- Flat white ($6.5): Double shot with silky milk | Allergens: Dairy",
      "- Kaya toast set ($6): Kaya and butter toast, two soft-boiled eggs, kopi | Allergens: Gluten, Dairy, Egg, Soy",
      "- Chicken pesto sandwich ($13.9): Grilled chicken, basil pesto, sourdough | Allergens: Nuts, Dairy, Gluten",
      "- Ondeh-ondeh cake slice ($7.5): Pandan sponge, gula melaka, coconut | Allergens: Gluten, Egg, Dairy",
      "- Prawn laksa pasta ($16.9): Spicy laksa cream with tiger prawns | Allergens: Shellfish, Fish, Gluten, Dairy, Soy",
      "- Sesame peanut noodle salad ($12.5): Cold noodles, cucumber, peanut sauce | Allergens: Peanuts, Sesame, Soy, Gluten"] },
    { title: "Policies, tone and handover", lines: ["Halal status: Not halal-certified, no pork or lard", "Pets: Welcome at outdoor tables", "Wi-Fi: Free", "Laptops: Welcome on weekdays", "Payment methods: Cash, PayNow, Visa / Mastercard, Apple Pay / Google Pay", "Milk alternatives: Oat", "Milk alternative charge: +$0.80"] },
    { title: "Reservations", lines: ["Takes reservations: Yes"] },
  ],
  settings: { orders: { on: true, pickup: true, dinein: true, counter: true, paynow: { type: "mobile", id: "91234567", name: "Pandan and Co" } }, bookings: { on: true } },
  overrides: { faq: [
    { q: "Can I bring my dog?", a: "Yes, dogs are welcome at our outdoor tables, and we'll bring a water bowl." },
    { q: "Do you have oat milk?", a: "Yes, any coffee can be made with oat milk for +$0.80." },
    { q: "Can I order a whole cake?", a: "Yes, our 8-inch ondeh-ondeh cake serves 10 to 12. Order 3 days ahead." },
  ] },
});

export const demoProfile = () => {
  const p = buildProfile({ name: "Pandan & Co.", slug: "pandan-and-co", info: DEMO_INFO });
  p.popular = ["Pandan latte", "Kaya toast set"];
  p.delivery = deliveryOf("https://food.grab.com/sg/en/");
  return p;
};

// Small seeded random numbers, so the sample report looks the same on every visit.
const rng = (seed) => () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);

const item = (menu, n, q, note = "") => { const m = menu.find((x) => x.n === n); return { n, q, p: Number(m.p), note }; };
const total = (items) => Math.round(items.reduce((s, i) => s + i.q * i.p, 0) * 100) / 100;

function report(days, menu, t) {
  const r = rng(days * 7919);
  const chats = Math.round(days * (8 + r() * 2)), questions = Math.round(chats * 1.6), handoffs = Math.max(1, Math.round(questions * 0.035));
  const TOPICS = ["Opening hours", "Menu", "Bookings", "Allergens", "Halal", "Oat milk", "Parking", "Whole cakes", "Pets", "Wi-Fi"];
  const w = [0.24, 0.19, 0.14, 0.1, 0.08, 0.07, 0.06, 0.05, 0.04, 0.03];
  const topics = TOPICS.map((topic, i) => ({ topic, n: Math.max(1, Math.round(questions * w[i] * (0.85 + r() * 0.3))) }));
  const perDay = [];
  if (days === 1) {
    const h = Math.max(8, new Date(t + 8 * 3600000).getUTCHours());
    for (let k = 8; k <= Math.min(h, 18); k++) perDay.push({ d: String(k).padStart(2, "0") + ":00", n: Math.round((k === 12 || k === 13 ? 4 : 1) + r() * 3) });
  } else for (let i = days - 1; i >= 0; i--) {
    const d = new Date(t - i * 86400000 + 8 * 3600000), wd = d.getUTCDay();
    perDay.push({ d: d.toISOString().slice(0, 10), n: wd === 1 ? Math.round(2 + r() * 3) : Math.round((wd === 0 || wd === 6 ? 13 : 8) + r() * 6) });
  }
  const unanswered = [
    ["Do you do catering for 30 people?", 2], ["Can I bring my own birthday cake?", 4], ["Is there a corkage fee?", 9],
    ["Are you open on Christmas Day?", 12], ["Do you sell gift cards?", 20], ["Can we hold a small event after closing?", 33],
  ].filter(([, d]) => d < days).slice(0, handoffs).map(([content, d]) => ({ content, created_at: t - d * 86400000 - 3600000 * 3 }));
  const orders = Math.round(days * (14 + r() * 4));
  const mix = { "Pandan latte": 0.3, "Kaya toast set": 0.22, "Flat white": 0.18, "Ondeh-ondeh cake slice": 0.12, "Chicken pesto sandwich": 0.08, "Prawn laksa pasta": 0.06, "Sesame peanut noodle salad": 0.04 };
  const topItems = Object.entries(mix).map(([n, f]) => { const q = Math.round(orders * 1.6 * f); return { n, q, sales: Math.round(q * Number(menu.find((m) => m.n === n).p) * 100) / 100 }; });
  const sales = Math.round(topItems.reduce((s, x) => s + x.sales, 0) * 100) / 100;
  const reviews = [
    ["Rachel", 5, "Best pandan latte in the east. Staff remembered my oat milk!", 1],
    ["Marcus", 5, "Ordered from the table QR, food came in 10 minutes. So easy.", 2],
    ["Aisyah", 4, "Kaya toast set was lovely. A bit crowded at lunch.", 4],
    ["Ben", 5, "Picked up on the way to work, ready when I arrived.", 6],
    ["Priya", 3, "Laksa pasta was a little too spicy for me.", 11],
    ["Wei Ling", 5, "The ondeh-ondeh cake is a must.", 19],
  ].filter((x) => x[3] < days).map(([name, rating, text, d], i) => ({ code: "K" + (7 + i) + "Q" + (2 + i), name, rating, text, at: t - d * 86400000 - 5400000 }));
  const rn = Math.round(orders * 0.3);
  return {
    days, chats, questions, handoffs, topics, unanswered, perDay,
    bookings: { total: Math.round(days * 1.4), ok: Math.round(days * 1.2), people: Math.round(days * 4.3) },
    orders: { total: orders, sales }, topItems,
    rating: { avg: 4.7, n: rn, reviews },
  };
}

// Everything /api/owner/data would return for a busy, live sample café, with times around "now".
export function demoSeed() {
  const p = demoProfile(), t = Date.now(), m = p.menu, sg = sgNow();
  const day = (k) => new Date(t + k * 86400000 + 8 * 3600000).toISOString().slice(0, 10);
  const label = (k, time) => new Date(day(k) + "T12:00:00Z").toLocaleDateString("en-SG", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }) + ", " + time;
  const min = 60000, hm = (ms) => new Date(ms + 8 * 3600000).toISOString().slice(11, 16);
  const o = (code, items, x) => ({ id: "o" + code, code, items, total: total(items), total_cents: Math.round(total(items) * 100), mode: "pickup", table_no: null, pickup: "asap", note: "", pay_method: "counter", pay_status: "unpaid", ready_at: null, rating: null, feedback: null, ...x, updated_at: x.created_at });
  const orders = [
    o("H4QZ", [item(m, "Pandan latte", 2, "Oat milk, less sweet"), item(m, "Kaya toast set", 1)], { name: "Daniel Lim", phone: "91230001", pay_method: "paynow", status: "new", created_at: t - 2 * min }),
    o("M7RT", [item(m, "Prawn laksa pasta", 1), item(m, "Flat white", 1)], { mode: "dinein", table_no: "4", name: "Nurul", phone: "91230002", status: "accepted", ready_at: t + 8 * min, created_at: t - 9 * min }),
    o("C2PX", [item(m, "Ondeh-ondeh cake slice", 2)], { pickup: hm(t + 25 * min), name: "Grace Ong", phone: "91230003", pay_method: "paynow", pay_status: "paid", status: "ready", created_at: t - 22 * min }),
    o("B9WK", [item(m, "Chicken pesto sandwich", 1), item(m, "Pandan latte", 1)], { name: "Arjun", phone: "91230004", pay_status: "paid", status: "collected", created_at: t - 75 * min, rating: 5, feedback: "Super quick, thanks!" }),
    o("F3LD", [item(m, "Kaya toast set", 2)], { mode: "dinein", table_no: "2", name: "Mei", phone: "91230005", pay_status: "paid", status: "collected", created_at: t - 140 * min }),
    o("T6NA", [item(m, "Flat white", 3)], { name: "Office run (Jas)", phone: "91230006", pay_method: "paynow", pay_status: "paid", status: "collected", created_at: t - 190 * min }),
  ];
  const ctx = (q, at, a) => [{ role: "assistant", content: "Hi! I'm the Pandan & Co. assistant. Ask me about the menu, allergens, hours or bookings.", created_at: at - 60000 }, { role: "user", content: q, created_at: at }, { role: "assistant", content: a, created_at: at + 4000 }];
  const inbox = [
    { id: 9001, chat_id: "c1", question: "Do you do catering for 30 people next Friday?", topic: "Catering", at: t - 38 * min, context: ctx("Do you do catering for 30 people next Friday?", t - 38 * min, "I'm not sure about catering, so I've passed your question to the team. If you leave a phone number or email, they'll get back to you.").concat([{ role: "user", content: "Sure, 98765432. Thanks!", created_at: t - 37 * min }]) },
    { id: 9002, chat_id: "c2", question: "Can I bring my own birthday cake?", topic: "Cakes", at: t - 3 * 60 * min, context: ctx("Can I bring my own birthday cake?", t - 3 * 60 * min, "Good question! I'll check with the team and they'll reply here or by message.") },
  ];
  const bookings = [
    { id: "b1", code: "P2KD", name: "Hui Min", contact: "91234500", party: 6, at_text: label(1, "11:00am"), day: day(1), time: "11:00", source: "web", notes: "Birthday, one baby chair please", status: "new", created_at: t - 25 * min },
    { id: "b2", code: "R8XN", name: "Kumar", contact: "kumar@example.com", party: 2, at_text: label(2, "9:30am"), day: day(2), time: "09:30", source: "chat", notes: "", status: "new", created_at: t - 70 * min },
    { id: "b3", code: "J5TW", name: "Lisa", contact: "91234511", party: 4, at_text: label(1, "2:00pm"), day: day(1), time: "14:00", source: "web", notes: "Outdoor table, bringing our dog", status: "confirmed", created_at: t - 26 * 60 * min },
    { id: "b4", code: "W3QM", name: "Tan family", contact: "91234522", party: 5, at_text: label(3, "10:00am"), day: day(3), time: "10:00", source: "web", notes: "", status: "confirmed", created_at: t - 40 * 60 * min },
  ];
  const team = [
    { id: "u1", name: "Sam Tan", email: "sam@pandanandco.sg", role: "owner", pending: 0, last_login_at: t - 5 * min },
    { id: "u2", name: "Jia Hui", email: "jiahui@pandanandco.sg", role: "staff", pending: 0, last_login_at: t - 3 * 3600000 },
    { id: "u3", name: "Farid", email: "farid@pandanandco.sg", role: "staff", pending: 1, last_login_at: null },
  ];
  return {
    setup: { site: true, info: true, orders: true, qr: true, allergens: { at: t - 9 * 86400000, by: "Sam Tan" }, test: true, live: true, tour: true },
    cafe: { id: "demo", name: p.name, slug: p.slug, status: "pilot", plan: "growth" },
    role: "owner", canEdit: true,
    info: { hours: p.hours, menu: p.menu, closures: p.closures, notice: p.notice, bookings: p.bookings, days: ALL_DAYS, faq: p.faq },
    settings: { orders: p.orders, bookings: { on: p.bookings, max: p.book.max, days: p.book.days }, delivery: p.delivery ? p.delivery.url : "" },
    me: { id: "u1", name: "Sam Tan", email: "sam@pandanandco.sg", role: "owner" },
    team, inbox, bookings, orders,
    today: { orders: 0, sales: 0 },
    reports: { 1: report(1, m, t), 7: report(7, m, t), 30: report(30, m, t), 90: report(90, m, t) },
    sgDate: sg.date,
  };
}

// The pictures the sample needs that only the server can draw: QR codes and a PayNow test code.
export function demoAssets(origin) {
  const site = origin + "/demo";
  const tables = [];
  for (let i = 1; i <= 12; i++) { const u = site + "?table=" + i; tables.push({ n: i, url: u, svg: qrSvg(u) }); }
  return { site: { url: site, svg: qrSvg(site) }, tables, paynow: paynowQr({ type: "mobile", id: "91234567", name: "Pandan and Co" }, null, null), invite: qrSvg(origin + "/demo/dashboard") };
}

// Runs in the sample dashboard before its own script: answers /api/owner/* from sample data.
// Mirrors the rules in owner.js so the sample behaves like the real thing. No backticks or ${ here.
export const DEMO_SHIM = `const DM=window.__DEMO;const S=DM.seed;const A=DM.assets;
const jr=(d,st)=>Promise.resolve(new Response(JSON.stringify(d),{status:st||200,headers:{'content-type':'application/json'}}));
const bad=(m,st)=>jr({error:true,message:m},st||400);
const sgDay=()=>new Date(Date.now()+288e5).toISOString().slice(0,10);
const todayOf=()=>{const st=Date.parse(sgDay()+'T00:00:00+08:00');let n=0,c=0;S.orders.forEach(o=>{if(o.created_at>st&&o.status!=='declined'&&o.status!=='cancelled'){n++;c+=o.total}});return{orders:n,sales:Math.round(c*100)/100}};
const RANK={new:0,accepted:1,ready:2};
const dataOf=days=>{const d=JSON.parse(JSON.stringify(S));delete d.reports;delete d.sgDate;d.report=S.reports[days]||S.reports[7];d.today=todayOf();
d.orders.sort((a,b)=>((RANK[a.status]??3)-(RANK[b.status]??3))||(b.created_at-a.created_at));
d.bookings.sort((a,b)=>({new:0,confirmed:1}[a.status]??2)-({new:0,confirmed:1}[b.status]??2)||(b.created_at-a.created_at));return d};
let stamp=1;const bump=()=>{stamp++};
const MOVE={accept:[['new'],'accepted'],decline:[['new'],'declined'],ready:[['new','accepted'],'ready'],collected:[['accepted','ready'],'collected'],cancel:[['new','accepted','ready'],'cancelled']};
const H={
'/api/owner/data':(q)=>{const f=q.get('from'),t=q.get('to'),today=sgDay();
if(f||t){if(!f||!t)return bad('Pick a start and an end date.');if(f>t)return bad('The start date is after the end date.');if(t>today)return bad('The end date can\\'t be in the future.');
const n=Math.round((Date.parse(t)-Date.parse(f))/864e5)+1;if(n>366)return bad('Pick up to one year at a time.');const d=dataOf(n===1?1:n<=7?7:n<=30?30:90);d.report=Object.assign({},d.report,{days:n,period:{kind:'range',from:f,to:t,hourly:n===1}});return jr(d)}
const n=Number(q.get('days'));const d=dataOf([1,7,30,90].includes(n)?n:7);const k=n===1?'today':'rolling';d.report=Object.assign({},d.report,{period:{kind:k,from:k==='today'?today:new Date(Date.now()+288e5-d.report.days*864e5).toISOString().slice(0,10),to:today,hourly:n===1}});
if(n===1){const td=todayOf();d.report.orders={total:td.orders,sales:td.sales}}return jr(d)},
'/api/owner/poll':()=>jr({orders:S.orders.filter(o=>o.status==='new').length,bookings:S.bookings.filter(b=>b.status==='new').length,inbox:S.inbox.length,stamp:String(stamp)}),
'/api/owner/paynow-test':()=>jr({svg:A.paynow}),
'/api/owner/qr':(q)=>{const n=Math.min(12,Math.max(0,Math.floor(Number(q.get('tables'))||0)));return jr({site:A.site,tables:A.tables.slice(0,n)})},
'/api/owner/booking':(b)=>{const x=S.bookings.find(k=>k.id===b.id);if(!x)return bad('Booking not found.',404);x.status=b.status;bump();return jr({ok:true})},
'/api/owner/order':(b)=>{const o=S.orders.find(k=>k.id===b.id);if(!o)return bad('Order not found.',404);const mv=MOVE[b.action];
if(mv){if(!mv[0].includes(o.status))return bad('This order has already moved on. Refresh to see the latest.',409);o.status=mv[1];if(b.action==='accept')o.ready_at=Date.now()+Math.min(180,Math.max(1,Math.floor(Number(b.mins)||0)))*6e4}
else if(b.action==='paid'||b.action==='unpaid')o.pay_status=b.action;else return bad('Unknown action.');o.updated_at=Date.now();bump();return jr({ok:true})},
'/api/owner/pause':(b)=>{const m=Math.floor(Number(b.mins)||0);const u=m===-1?Date.parse(sgDay()+'T23:59:00+08:00'):m>0?Date.now()+Math.min(240,m)*6e4:null;S.settings.orders.paused_until=u;return jr({ok:true,paused_until:u})},
'/api/owner/soldout':(b)=>{const m=S.info.menu[Number(b.i)];if(!m||m.n!==b.n)return bad('The menu changed. Refresh and try again.',409);m.sold=b.sold===true;return jr({ok:true})},
'/api/owner/team-invite':(b)=>{const e=String(b.email||'').trim().toLowerCase();if(!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(e))return bad('Check the email address.');if(S.team.some(u=>u.email===e))return bad('Someone already has an account with that email.');S.team.push({id:'u'+Date.now(),name:String(b.name||'').trim(),email:e,role:'staff',pending:1,last_login_at:null});return jr({ok:true,link:location.origin+'/demo/dashboard#sample-invite-link',qr:A.invite})},
'/api/owner/team-link':(b)=>{const u=S.team.find(x=>x.id===b.user_id);if(!u)return bad('Person not found.',404);if(u.role!=='staff')return bad('Ask hXe to change the owner\\'s login.',403);return jr({ok:true,link:location.origin+'/demo/dashboard#sample-'+(u.pending?'invite':'reset')+'-link',qr:A.invite,kind:u.pending?'invite':'reset'})},
'/api/owner/team-remove':(b)=>{const i=S.team.findIndex(x=>x.id===b.user_id);if(i<0)return bad('Person not found.',404);if(S.team[i].role!=='staff')return bad('Ask hXe to change the owner\\'s login.',403);S.team.splice(i,1);return jr({ok:true})},
'/api/owner/teach':(b)=>{const q=String(b.q||'').replace(/\\s+/g,' ').trim().slice(0,200),a=String(b.a||'').trim().slice(0,600);if(q.length<3)return bad('Add the question.');if(a.length<2)return bad('Add your answer.');const f=S.info.faq;const k=f.findIndex(x=>x.q.toLowerCase()===q.toLowerCase());if(k>=0)f.splice(k,1);f.unshift({q:q.charAt(0).toUpperCase()+q.slice(1),a:a,at:Date.now()});if(b.id)S.inbox=S.inbox.filter(x=>x.id!==Number(b.id));bump();return jr({ok:true,faq:f})},
'/api/owner/faq-remove':(b)=>{const f=S.info.faq,i=Number(b.i);if(!f[i]||f[i].q!==b.q)return bad('That answer changed. Refresh and try again.',409);f.splice(i,1);return jr({ok:true,faq:f})},
'/api/owner/password':()=>bad('This is a sample dashboard, so there\\'s no password to change.'),
'/api/owner/settings':(b)=>{const so=b.orders||{},sb=b.bookings||{};const counter=so.counter!==false;const pn=so.paynow&&(so.paynow.id||so.paynow.name)?so.paynow:null;if(so.on&&!counter&&!pn)return bad('Choose at least one way for customers to pay.');if(so.on&&so.pickup===false&&so.dinein!==true)return bad('Choose pickup, dine-in or both.');
const dl=String(b.delivery==null?S.settings.delivery:b.delivery).trim();if(dl&&!/^https:\\/\\/\\S{4,300}$/.test(dl))return bad('Paste the full delivery link, starting with https://');
S.settings={delivery:dl,orders:Object.assign({},S.settings.orders,{on:so.on===true,pickup:so.pickup!==false,dinein:so.dinein===true,prep:Math.min(90,Math.max(5,Math.floor(Number(so.prep)||15))),counter:counter,paynow:pn}),bookings:{on:sb.on===true,max:Math.min(30,Math.max(1,Math.floor(Number(sb.max)||8))),days:Math.min(60,Math.max(1,Math.floor(Number(sb.days)||14)))}};S.info.bookings=S.settings.bookings.on;return jr({ok:true})},
'/api/owner/resolve':(b)=>{const n=S.inbox.length;S.inbox=S.inbox.filter(x=>x.id!==Number(b.id));if(S.inbox.length===n)return bad('Message not found.',404);bump();return jr({ok:true})},
'/api/owner/progress':()=>jr({ok:true,allergens:S.setup.allergens}),
'/api/owner/info':(b)=>{const h={};(S.info.days||[]).forEach(d=>{const v=b.hours&&b.hours[d];if(!v)return;if(v.closed)h[d]='closed';else if(/^\\d\\d:\\d\\d$/.test(v.open)&&/^\\d\\d:\\d\\d$/.test(v.close))h[d]=v.open+' to '+v.close});
S.info.hours=h;S.info.menu=(b.menu||[]).slice(0,150).map(m=>({n:String(m.n||'').trim().slice(0,80),p:m.p===''||m.p==null||isNaN(Number(m.p))?null:Math.round(Number(m.p)*100)/100,d:String(m.d||'').trim().slice(0,300),a:(m.a||[]).slice(0,12),sold:!!m.sold})).filter(m=>m.n);S.info.closures=String(b.closures||'').slice(0,500);S.info.notice=String(b.notice||'').slice(0,200);return jr({ok:true})},
'/auth/logout':()=>{location.href='/demo';return jr({ok:true})}};
const realFetch=window.fetch.bind(window);
window.fetch=(u,o)=>{const url=new URL(typeof u==='string'?u:u.url,location.href);const f=H[url.pathname];
let b={};if(o&&o.body){try{b=JSON.parse(o.body)}catch(e){}}
if(f)return f(o&&o.method==='POST'?b:url.searchParams);
if(url.pathname==='/api/chat'&&b.cafe){delete b.cafe;delete b.test;return realFetch('/api/chat',Object.assign({},o,{body:JSON.stringify(b)}))}
if(url.pathname.startsWith('/api/'))return bad('Not in the sample.',404);
return realFetch(u,o)};
/* a few customers order and book while the sample is open */
const NEXT=[[45,'order',{code:'Z5GE',items:[['Pandan latte',1,''],['Ondeh-ondeh cake slice',1,'']],name:'Hannah',phone:'91230007',mode:'pickup',pickup:'asap',pay_method:'paynow'}],
[110,'booking',{code:'V7HB',name:'Siti',contact:'91230008',party:3,time:'12:30',source:'chat',notes:'Near the window if possible'}],
[170,'order',{code:'Q8MS',items:[['Kaya toast set',2,''],['Flat white',2,'Extra hot']],name:'Table 6',phone:'91230009',mode:'dinein',table_no:'6',pickup:'asap',pay_method:'counter'}]];
NEXT.forEach(([s,kind,x])=>setTimeout(()=>{const t=Date.now();
if(kind==='order'){const items=x.items.map(([n,q,note])=>{const m=S.info.menu.find(k=>k.n===n);return{n:n,q:q,p:Number(m.p),note:note}});const tot=Math.round(items.reduce((a,i)=>a+i.q*i.p,0)*100)/100;
S.orders.push(Object.assign({},x,{id:'o'+x.code,items:items,total:tot,total_cents:Math.round(tot*100),table_no:x.table_no||null,note:'',pay_status:'unpaid',status:'new',ready_at:null,rating:null,feedback:null,created_at:t,updated_at:t}))}
else{const d=new Date(t+288e5+2*864e5);S.bookings.push(Object.assign({},x,{id:'b'+x.code,day:d.toISOString().slice(0,10),at_text:d.toLocaleDateString('en-SG',{weekday:'short',day:'numeric',month:'short'})+', '+x.time,status:'new',created_at:t}))}
bump()},s*1000));
/* orders download, built in the browser */
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('#csvBtn');if(!a)return;e.preventDefault();
const c=v=>{v=v==null?'':String(v);return/[",\\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
const rows=[['Date and time','Order','Status','Type','Table','Name','Items','Total (SGD)','Payment','Paid']].concat(S.orders.map(o=>[new Date(o.created_at+288e5).toISOString().replace('T',' ').slice(0,16),'#'+o.code,o.status,o.mode==='dinein'?'Table':'Pickup',o.table_no||'',o.name,o.items.map(i=>i.q+' x '+i.n).join('; '),o.total.toFixed(2),o.pay_method==='paynow'?'PayNow':'Counter',o.pay_status==='paid'?'Yes':'No']));
const u=URL.createObjectURL(new Blob(['\\ufeff'+rows.map(r=>r.map(c).join(',')).join('\\r\\n')],{type:'text/csv'}));const l=document.createElement('a');l.href=u;l.download='pandan-and-co-sample-orders.csv';document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)},true);
`;
