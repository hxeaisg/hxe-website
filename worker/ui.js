// Server-rendered pages for logins, invites, the admin area and the owner dashboard.
// Look: hXe's monochrome brand (Geist, black and white, outlined X), calm motion.
// Every page gets a strict Content-Security-Policy with a per-response nonce for its script.
import qrcode from "qrcode-generator";

export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// A QR code as an inline SVG (made here on the server, so no outside service sees the secret).
export const qrSvg = (text) => {
  const q = qrcode(0, "M");
  q.addData(text);
  q.make();
  return q.createSvgTag({ cellSize: 5, margin: 3, scalable: true });
};

// ---------- icons (24px line icons) ----------
const I = {
  bag: '<path d="M6 7h12l1 13H5L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/>',
  inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  chart: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  store: '<path d="M3 9 4.5 4h15L21 9"/><path d="M4 9v11h16V9"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M10 20v-5h4v5"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
  spark: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
};
const icon = (k, s = 20) =>
  `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;

const LOGO = `<a class="logo" href="/" aria-label="hXe home">h<i>X</i>e</a>`;

const CSS = `
@font-face{font-family:Geist;src:url(/fonts/Geist-Variable.woff2) format("woff2");font-weight:100 900;font-display:swap}
@font-face{font-family:"Geist Mono";src:url(/fonts/GeistMono-Medium.woff2) format("woff2");font-weight:500;font-display:swap}
*{box-sizing:border-box;margin:0;min-width:0}
:root{--ink:#0a0a0a;--mut:#6b6b6b;--faint:#a3a3a3;--line:#e8e8e8;--soft:#f5f5f4;--bg:#fafafa;--card:#fff;--bad:#c4321c;--good:#1f7a4d;--ease:cubic-bezier(.16,1,.3,1)}
html{-webkit-text-size-adjust:100%}
body{font:15.5px/1.55 Geist,ui-sans-serif,system-ui,sans-serif;color:var(--ink);background:var(--bg);-webkit-font-smoothing:antialiased;min-height:100vh;min-height:100svh}
a{color:inherit}
button,input,select{font:inherit;color:inherit}
h1,h2,h3{letter-spacing:-.035em;line-height:1.08;font-weight:650;text-wrap:balance}
.logo{font-weight:750;font-size:26px;letter-spacing:-.06em;text-decoration:none;line-height:1}
.logo i{font-style:normal;color:transparent;-webkit-text-stroke:1.4px var(--lc,#0a0a0a);paint-order:stroke}
:focus-visible{outline:2px solid var(--ink);outline-offset:2px}

/* ---------- fields and buttons ---------- */
.field{margin-top:16px}
.field label{display:flex;justify-content:space-between;align-items:baseline;font-size:13.5px;font-weight:550;margin-bottom:7px}
.field label small{font-weight:400;color:var(--mut)}
.inp{position:relative}
input,select{width:100%;height:50px;border:1px solid var(--line);border-radius:14px;padding:0 16px;background:#fff;font-size:15.5px;transition:border-color .2s,box-shadow .2s}
select{appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%236b6b6b' stroke-width='1.6'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 16px center;padding-right:40px}
input:hover,select:hover{border-color:#d4d4d4}
input:focus,select:focus{outline:none;border-color:var(--ink);box-shadow:0 0 0 4px rgba(10,10,10,.07)}
input::placeholder{color:var(--faint)}
.code{font-family:"Geist Mono",ui-monospace,monospace;font-size:22px;letter-spacing:.45em;text-align:center;padding-left:calc(16px + .45em)}
.peek{position:absolute;right:6px;top:6px;height:38px;width:38px;border:0;border-radius:10px;background:none;color:var(--mut);cursor:pointer;display:grid;place-items:center}
.peek:hover{background:var(--soft);color:var(--ink)}
.inp .pw{padding-right:52px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:50px;padding:0 24px;border-radius:999px;border:1px solid var(--ink);background:var(--ink);color:#fff;font-weight:550;font-size:15px;cursor:pointer;text-decoration:none;transition:transform .2s var(--ease),opacity .2s,background .2s}
.btn:hover{transform:translateY(-1px)}
.btn:active{transform:translateY(0) scale(.98)}
.btn.ghost{background:#fff;color:var(--ink);border-color:var(--line)}
.btn.ghost:hover{border-color:#cfcfcf}
.btn.sm{height:38px;padding:0 14px;font-size:13.5px}
.btn.xs{height:30px;padding:0 11px;font-size:12.5px;gap:5px}
.btn[disabled]{opacity:.55;pointer-events:none}
.btn.full{width:100%;margin-top:24px}
.btn .spin{width:16px;height:16px;border:2px solid rgba(255,255,255,.35);border-top-color:#fff;border-radius:50%;animation:spin .7s linear infinite;display:none}
.btn.busy .spin{display:block}.btn.busy .lbl{opacity:.7}
@keyframes spin{to{transform:rotate(360deg)}}
.err{display:none;gap:8px;align-items:flex-start;margin-top:14px;padding:11px 14px;border-radius:12px;background:#fdf1ee;color:var(--bad);font-size:14px}
.err.on{display:flex;animation:pop .3s var(--ease)}
@keyframes pop{from{opacity:0;transform:translateY(-4px)}}
.muted{color:var(--mut)}
.small{font-size:13.5px}

/* ---------- sign-in screens ---------- */
.auth{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);min-height:100vh;min-height:100svh}
.brand{position:relative;overflow:hidden;background:#000;color:#fff;padding:44px clamp(32px,5vw,72px);display:flex;flex-direction:column}
.brand .logo{color:#fff;--lc:#fff;font-size:30px;position:relative}
.brand h1{font-size:clamp(34px,4vw,52px);margin-top:auto;max-width:13ch;position:relative}
.brand p{color:#a3a3a3;margin-top:16px;max-width:38ch;font-size:16.5px;position:relative}
.brand .glow{position:absolute;width:520px;height:520px;border-radius:50%;filter:blur(90px);opacity:.42;pointer-events:none}
.brand .g1{background:#2f6e4c;left:-160px;top:-140px;animation:drift 14s ease-in-out infinite alternate}
.brand .g2{background:#3b3f8f;right:-200px;bottom:-200px;animation:drift 17s ease-in-out infinite alternate-reverse}
@keyframes drift{to{transform:translate(70px,50px) scale(1.12)}}
.bubbles{position:relative;margin:48px 0 52px;display:grid;gap:10px;max-width:360px}
.bub{padding:12px 16px;border-radius:18px;font-size:15px;line-height:1.4;width:max-content;max-width:100%;opacity:0;animation:rise .7s var(--ease) forwards}
.bub.c{background:#1c1c1c;color:#e5e5e5;border-bottom-left-radius:6px}
.bub.a{background:#fff;color:#0a0a0a;justify-self:end;border-bottom-right-radius:6px}
.bub:nth-child(1){animation-delay:.3s}.bub:nth-child(2){animation-delay:1.1s}.bub:nth-child(3){animation-delay:1.9s}
@keyframes rise{from{opacity:0;transform:translateY(12px) scale(.97)}to{opacity:1;transform:none}}
.foot{color:#6b6b6b;font-size:13px;margin-top:28px;display:flex;gap:8px;align-items:center;position:relative}
.panel{display:flex;align-items:center;justify-content:center;padding:48px 24px;background:#fff}
.form{width:100%;max-width:400px;animation:rise .6s var(--ease) both}
.form h2{font-size:32px}
.form .sub{color:var(--mut);margin-top:8px}
.form .chip{display:inline-flex;align-items:center;gap:6px;margin-top:12px;padding:5px 11px;border-radius:999px;background:var(--soft);font-size:13px;font-weight:550}
.help{margin-top:22px;font-size:13.5px;color:var(--mut);text-align:center}
.sect{margin-top:28px;padding-top:24px;border-top:1px solid var(--line)}
.sect h3{font-size:18px;display:flex;align-items:center;gap:8px}
.steps{list-style:none;padding:0;margin:14px 0 0;counter-reset:s;display:grid;gap:10px}
.steps li{counter-increment:s;display:grid;grid-template-columns:26px 1fr;gap:10px;font-size:14.5px;color:#333}
.steps li::before{content:counter(s);width:26px;height:26px;border-radius:50%;background:var(--ink);color:#fff;font-size:12.5px;font-weight:600;display:grid;place-items:center}
.qr{width:208px;margin:16px auto 6px;padding:10px;background:#fff;border:1px solid var(--line);border-radius:18px;box-shadow:0 10px 30px -18px rgba(0,0,0,.35)}
.qr svg{display:block;width:100%;height:auto}
.or{text-align:center;color:var(--mut);font-size:13px;margin:10px 0}
.key{font:500 15px/1.6 "Geist Mono",ui-monospace,monospace;letter-spacing:.06em;text-align:center;background:var(--soft);border-radius:12px;padding:10px 12px}
.key span{white-space:nowrap;margin:0 3px;display:inline-block}
@media(max-width:900px){
 .auth{grid-template-columns:1fr}
 .brand{padding:28px 22px 32px;min-height:auto}
 .brand h1{margin-top:28px;font-size:32px}
 .brand p{font-size:15px}
 .bubbles,.foot{display:none}
 .panel{padding:32px 22px 48px;align-items:flex-start}
}

/* ---------- app screens (admin, dashboard) ---------- */
.bar{position:sticky;top:0;z-index:20;display:flex;align-items:center;gap:12px;padding:14px clamp(18px,4vw,40px);background:rgba(250,250,250,.85);backdrop-filter:saturate(1.4) blur(12px);-webkit-backdrop-filter:saturate(1.4) blur(12px);border-bottom:1px solid var(--line)}
.tag{padding:4px 10px;border-radius:999px;background:var(--ink);color:#fff;font-size:12px;font-weight:600;letter-spacing:.02em}
.who{margin-left:auto;display:flex;align-items:center;gap:10px;font-size:13.5px;color:var(--mut)}
.av{width:34px;height:34px;border-radius:50%;background:var(--ink);color:#fff;display:grid;place-items:center;font-weight:600;font-size:14px;flex:none}
.main{max-width:1120px;margin:0 auto;padding:clamp(24px,4vw,44px) clamp(18px,4vw,40px) 96px}
.hello{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px}
.hello h1{font-size:clamp(30px,4vw,42px)}
.hello p{color:var(--mut);margin-top:6px}
.acts{display:flex;gap:10px;flex-wrap:wrap}.acts .btn{white-space:nowrap}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-top:28px}
.stat{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:18px 20px;animation:rise .6s var(--ease) both}
.stat:nth-child(2){animation-delay:.05s}.stat:nth-child(3){animation-delay:.1s}.stat:nth-child(4){animation-delay:.15s}
.stat .k{display:flex;align-items:center;gap:8px;color:var(--mut);font-size:13.5px}
.stat{display:flex;flex-direction:column}.stat b.n{display:flex;align-items:baseline;font-size:40px;line-height:1;font-weight:600;letter-spacing:-.035em;margin-top:14px;font-variant-numeric:tabular-nums lining-nums;font-feature-settings:'tnum','lnum';white-space:nowrap}
.stat b.n.z{color:color-mix(in srgb,var(--ink) 28%,transparent)}
.stat b .cur{font-size:.5em;font-weight:600;margin-right:.06em;align-self:flex-start;margin-top:.14em;letter-spacing:0}.stat b .cents{font-size:.5em;font-weight:600;color:var(--mut);margin-left:1px;letter-spacing:0}
.stat .sub{margin-top:8px;font-size:13px;color:var(--mut);line-height:1.3}
.head2{display:flex;align-items:center;justify-content:space-between;margin:40px 0 14px}
.head2 h2{font-size:22px}
.cafes{display:grid;grid-template-columns:minmax(0,1fr);gap:10px}
.cafe{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:20px;display:flex;flex-direction:column;gap:16px;transition:box-shadow .3s var(--ease),transform .3s var(--ease);animation:rise .6s var(--ease) both}
.cafe:hover{box-shadow:0 18px 40px -26px rgba(0,0,0,.35)}
.cafe{padding:14px 18px;gap:0}
.crow{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;gap:16px;align-items:center}
.crow .pill{white-space:nowrap;align-self:center;height:auto}
.crow .sub2{color:var(--mut);font-size:13px;margin-top:2px}
.hline{display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:6px;font-size:12.5px;color:var(--mut)}.hline .warn{color:#b3261e;font-weight:600}
.team{border-top:1px solid var(--line);margin-top:12px}
.team summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:8px;min-height:40px;padding-top:4px;font-size:13.5px;font-weight:600}
.team summary::-webkit-details-marker{display:none}.team summary::before,.team[open] summary::before{content:none}
.team summary::after{content:"";width:7px;height:7px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg);margin:-3px 0 0 auto;transition:transform .25s}
.team[open] summary::after{transform:rotate(-135deg);margin-top:3px}
.team summary .muted{font-weight:500}
.team .people{border-top:0;padding:2px 0 6px}
dialog.viewer{width:min(1280px,calc(100vw - 32px));height:calc(100vh - 40px);max-height:none}
dialog.viewer[open]{display:flex;flex-direction:column}
.vh{display:flex;align-items:center;gap:10px;padding:12px 14px 12px 22px;border-bottom:1px solid var(--line)}
.vh h2{flex:1;font-size:18px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vseg[hidden]{display:none}.vseg{display:flex;gap:3px;padding:3px;background:var(--soft);border-radius:12px}
.vseg button{height:34px;padding:0 12px;border:0;border-radius:9px;background:none;font:inherit;font-size:13px;font-weight:600;color:var(--mut);cursor:pointer}
.vseg button[aria-pressed=true]{background:#fff;color:var(--ink);box-shadow:0 1px 3px rgba(0,0,0,.08)}
.vb{flex:1;min-height:0;background:var(--soft);display:flex;justify-content:center}
.vb iframe{width:100%;height:100%;border:0;background:#fff;transition:width .35s var(--ease)}
.viewer.phone .vb{padding:18px 0}
.viewer.phone .vb iframe{width:400px;max-width:calc(100% - 24px);border-radius:28px;box-shadow:0 0 0 10px #0a0a0a,0 30px 60px -30px rgba(0,0,0,.5)}
@media(max-width:860px){.crow{grid-template-columns:auto minmax(0,1fr) auto}.crow .tools{grid-column:1/-1}}
@media(max-width:600px){dialog.viewer{height:94vh}.vseg,#vOpen{display:none}.viewer.phone .vb{padding:0}.viewer.phone .vb iframe{width:100%;max-width:none;border-radius:0;box-shadow:none}}
.framed header.bar,.framed .support{display:none}
.cafe .top{display:flex;gap:14px;align-items:center}
.mono{width:48px;height:48px;border-radius:14px;background:var(--soft);display:grid;place-items:center;font-weight:700;font-size:20px;letter-spacing:-.04em;flex:none}
.cafe h3{font-size:17.5px}
.cafe .slug{color:var(--mut);font-size:13px}
.pill{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;font-size:12.5px;font-weight:600;background:var(--soft);white-space:nowrap}
.pill::before{content:"";width:7px;height:7px;border-radius:50%;background:#a3a3a3}
.pill.pilot::before{background:#d99a1e}.pill.active::before{background:var(--good)}.pill.paused::before{background:var(--bad)}.pill.setup::before{background:#6b6b6b}
.cafe .meta{display:flex;gap:8px;flex-wrap:wrap;margin-left:auto}
.people{display:grid;gap:8px;border-top:1px solid var(--line);padding-top:14px}
.person{display:flex;align-items:center;gap:10px;font-size:14px}
.person .av{width:28px;height:28px;font-size:12px;background:var(--soft);color:var(--ink)}
.person .nm{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.person .rl{color:var(--mut);font-size:12.5px}
.wait{color:#9a6b00;font-size:12px;font-weight:600;white-space:nowrap}
.empty{border:1.5px dashed #d9d9d9;border-radius:22px;padding:44px 24px;text-align:center;color:var(--mut)}
.empty .mono{margin:0 auto 14px;width:56px;height:56px}
.empty b{display:block;color:var(--ink);font-size:17px;margin-bottom:4px}
.skel{height:170px;border-radius:22px;background:linear-gradient(90deg,#f0f0f0,#f7f7f7,#f0f0f0);background-size:200% 100%;animation:sh 1.2s linear infinite}
@keyframes sh{to{background-position:-200% 0}}

/* dialogs: centred on laptops, bottom sheets on phones */
dialog{margin:auto;border:0;padding:0;border-radius:26px;width:min(480px,calc(100vw - 32px));max-height:calc(100vh - 48px);background:#fff;color:var(--ink);box-shadow:0 40px 80px -30px rgba(0,0,0,.45)}
dialog[open]{animation:dlg .55s cubic-bezier(.2,.9,.3,1.0);transform-origin:50% 50%}
dialog.out{animation:dlgOut .2s cubic-bezier(.5,0,.75,0) forwards}
dialog[open]::backdrop{animation:bdIn .35s ease}
dialog.out::backdrop{animation:bdOut .2s ease forwards}
@keyframes dlgOut{to{opacity:0;transform:scale(.82)}}
@keyframes bdIn{from{opacity:0}}
@keyframes bdOut{to{opacity:0}}
dialog::backdrop{background:rgba(10,10,10,.35);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}
@keyframes dlg{0%{opacity:0;transform:scale(.5)}45%{opacity:1}60%{transform:scale(1.04)}80%{transform:scale(.985)}100%{opacity:1;transform:scale(1)}}
.dh{display:flex;align-items:center;justify-content:space-between;padding:22px 24px 0}
.dh h2{font-size:22px}
.xbtn{width:38px;height:38px;border-radius:50%;border:0;background:var(--soft);cursor:pointer;display:grid;place-items:center}
.xbtn:hover{background:#ececec}
.db{padding:4px 24px 26px;overflow:auto}
.seg{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:4px;padding:4px;background:var(--soft);border-radius:14px;position:relative}
.seg input{position:absolute;opacity:0;pointer-events:none;width:1px;height:1px}
.field .seg label{margin:0;justify-content:center;height:40px;align-items:center;border-radius:10px;font-weight:550;font-size:13.5px;cursor:pointer;color:var(--mut);transition:background .2s,color .2s}
.seg input:checked+label{background:#fff;color:var(--ink);box-shadow:0 1px 3px rgba(0,0,0,.08)}
.seg input:focus-visible+label{outline:2px solid var(--ink)}
.result{margin-top:20px;padding:18px;border-radius:18px;background:var(--soft);animation:pop .35s var(--ease)}
.result .ok{display:flex;gap:8px;align-items:center;font-weight:600;color:var(--good)}
.result p{font-size:13.5px;color:var(--mut);margin-top:6px}
.linkrow{display:flex;gap:8px;margin-top:12px}
.linkrow input{height:42px;font-size:13px;background:#fff}
.toast{position:fixed;inset:auto auto 24px 50%;margin:0;border:0;transform:translate(-50%,14px) scale(.97);opacity:0;display:flex;align-items:center;gap:12px;width:max-content;max-width:min(420px,calc(100vw - 24px));padding:10px 18px 10px 10px;background:#141414;color:#fff;border-radius:18px;box-shadow:0 18px 40px -12px rgba(0,0,0,.45),inset 0 0 0 1px rgba(255,255,255,.07);font-size:14.5px;line-height:1.35;text-align:left;transition:opacity .25s,transform .4s var(--ease);z-index:90;pointer-events:none;overflow:visible}.toast .ti{flex:none;width:32px;height:32px;border-radius:11px;display:grid;place-items:center;background:#1f9d62;color:#fff}.toast.err .ti{background:#e5484d}.toast.new .ti{background:#f0a020;color:#1a1200}.toast .tx{display:grid;gap:1px;min-width:0}.toast .tx b{font-weight:600}.toast .tx span{color:rgba(255,255,255,.7);font-size:13.5px}.toast.on{opacity:1;transform:translate(-50%,0) scale(1)}@media(max-width:600px){.toast{bottom:16px}}

.sups{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:14px}
.sup{background:var(--card);border:1px solid var(--line);border-left:4px solid var(--ink);border-radius:20px;padding:18px 20px;display:grid;gap:10px;animation:rise .6s var(--ease) both}
.sup h3{font-size:17px}
.sup .ln{display:flex;gap:8px;align-items:center;font-size:14px;color:#333;overflow:hidden}
.sup .ln span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sup .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:4px}
.count{display:inline-grid;place-items:center;min-width:24px;height:24px;padding:0 7px;border-radius:999px;background:var(--ink);color:#fff;font-size:12.5px;font-weight:600;margin-left:8px;vertical-align:3px}
.ans{display:grid;gap:12px}
.ans section{background:var(--soft);border-radius:16px;padding:14px 16px}
.ans h4{font-size:14px;margin-bottom:6px;letter-spacing:-.01em}
.ans p{font-size:13.5px;color:#333;margin-top:3px;word-break:break-word}
.cafe .tools{display:flex;gap:6px;flex-wrap:wrap}
/* owner dashboard */
.hero{position:relative;overflow:hidden;margin-top:26px;border-radius:26px;background:#000;color:#fff;padding:28px clamp(22px,4vw,36px)}
.hero .glow{position:absolute;width:420px;height:420px;border-radius:50%;filter:blur(80px);opacity:.35;background:#2f6e4c;right:-120px;top:-160px;pointer-events:none}
.hero h2{font-size:24px;position:relative}
.hero p{color:#a3a3a3;margin-top:6px;position:relative;max-width:52ch}
.track{position:relative;display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:22px}
.track div{font-size:13px;color:#8a8a8a}
.track div::before{content:"";display:block;height:5px;border-radius:5px;background:#2a2a2a;margin-bottom:9px;transition:background .6s}
.track div.on{color:#fff}.track div.on::before{background:#fff}
.tiles{display:grid;grid-template-columns:repeat(2,1fr);gap:14px;margin-top:14px}
.tile{position:relative;background:var(--card);border:1px solid var(--line);border-radius:22px;padding:22px;min-height:150px;animation:rise .6s var(--ease) both}
.tile:nth-child(2){animation-delay:.05s}.tile:nth-child(3){animation-delay:.1s}.tile:nth-child(4){animation-delay:.15s}
.tile .ic{width:42px;height:42px;border-radius:13px;background:var(--soft);display:grid;place-items:center;margin-bottom:16px}
.tile h3{font-size:17px}
.tile p{color:var(--mut);font-size:14px;margin-top:4px}
.soon{position:absolute;top:20px;right:20px;font-size:11.5px;font-weight:600;letter-spacing:.04em;color:var(--mut);background:var(--soft);padding:4px 9px;border-radius:999px}

.danger{display:flex;align-items:center;justify-content:space-between;gap:14px;margin-top:20px;padding:14px 16px;border:1px solid #f3c7c3;background:#fff6f5;border-radius:16px}
.danger b{font-size:14.5px}.danger p{margin:2px 0 0;font-size:13px;color:#8a3b33}
.btn.red{background:#c8321f;color:#fff;border-color:#c8321f}.btn.ghost.red{background:#fff;color:#b42a18;border-color:#efb7b0}.btn.red:disabled{opacity:.45}
dialog.wide{width:min(980px,calc(100vw - 32px))}
.kgrid{display:grid;grid-template-columns:1fr 1fr;gap:22px}.kgrid section{display:grid;gap:10px;align-content:start}
.kh{font-size:16px;margin:6px 0 0}
.klog{display:grid;gap:8px;align-content:start;min-height:220px;max-height:46vh;overflow:auto;padding:14px;background:radial-gradient(circle at 1px 1px,rgba(10,10,10,.08) 1px,transparent 1.5px) 0 0/18px 18px,linear-gradient(180deg,#f3f3f1,#fafaf9);border:1px solid var(--line);border-radius:18px}
.tm.hint{box-shadow:none;border-radius:14px;background:none;border:1px dashed var(--line);color:var(--mut);justify-self:center;text-align:center}
.tm.err{background:#fff1ef;color:#8a2a1c;justify-self:stretch;max-width:none}
.kmeta{justify-self:end;font-size:12px;color:var(--mut);margin-top:-4px}
.kform{display:grid;grid-template-columns:1fr auto;gap:8px}.kform input{height:46px}.kform .btn{width:auto;margin:0;height:46px}
#kNew{justify-self:start}
.kstats{display:flex;flex-wrap:wrap;gap:6px}.kstats span{font-size:12.5px;font-weight:600;padding:4px 10px;border-radius:999px;background:var(--soft)}
.klist{display:grid;gap:8px;max-height:56vh;overflow:auto}
.kchat{border:1px solid var(--line);border-radius:16px;padding:10px 12px;background:#fff}
.kchat summary{display:flex;justify-content:space-between;gap:10px;font-size:14px}.kchat summary>span:first-of-type{flex:1;text-align:left}.kchat summary b{font-weight:600}
.kchat .ho{font-size:11.5px;font-weight:600;color:#9a5b00;background:#fff4d6;padding:2px 8px;border-radius:999px;white-space:nowrap}
@media(max-width:760px){.kgrid{grid-template-columns:1fr}}
.getready{margin-top:22px;background:var(--card);border:1px solid var(--line);border-radius:24px;padding:20px 22px 14px;animation:rise .5s var(--ease)}
.getready .sh{display:flex;justify-content:space-between;align-items:flex-end;gap:12px}.getready h2{font-size:19px}
.pct{font-size:14px;font-weight:600;white-space:nowrap}
.pbar{height:10px;border-radius:10px;background:var(--soft);overflow:hidden;margin:14px 0 8px}
.pbar i{display:block;height:100%;width:0;background:var(--ink);border-radius:10px;transition:width .9s cubic-bezier(.2,.9,.3,1)}
.chk{list-style:none;padding:0;margin:0;display:grid;gap:2px}.chk li::before{content:none}
.stp{display:grid;grid-template-columns:30px minmax(0,1fr) auto;gap:12px;align-items:center;padding:10px;border-radius:14px}
.stp.next{background:var(--soft)}
.stp .ck{width:28px;height:28px;border-radius:50%;border:1.5px solid var(--line);display:grid;place-items:center;font-size:12.5px;font-weight:600;color:var(--mut);background:#fff}
.stp.done .ck{background:var(--ink);border-color:var(--ink);color:#fff}
.stp b{font-size:15px;font-weight:600}.stp p{font-size:13.5px;color:var(--mut);margin-top:1px}
.stp.done b{color:var(--mut)}
.stp .btn{width:auto;margin:0}
.tl{list-style:none;padding:0;margin:4px 0 0;display:grid;gap:7px}
.tl li{display:grid;grid-template-columns:20px minmax(0,1fr);gap:8px;font-size:14.5px}
.tl li::before{content:"✓";font-weight:700;font-size:13px;width:20px;height:20px;border-radius:50%;background:var(--soft);display:grid;place-items:center;margin-top:1px}
.tplan{display:grid;grid-template-columns:1fr 1fr;gap:12px}.tplan>p{grid-column:1/-1}
.tg{background:var(--soft);border-radius:16px;padding:12px 14px}.tg h4{font-size:13.5px;margin-bottom:6px}
.tg .tl li{font-size:13.5px}.tg.s .tl li::before{content:"•";background:#fff;color:var(--mut)}
.hfab{position:fixed;right:20px;bottom:max(20px,env(safe-area-inset-bottom));z-index:60;height:56px;padding:0 20px 0 16px;border-radius:999px;border:0;background:var(--ink);color:#fff;font:inherit;font-weight:600;font-size:15px;display:flex;align-items:center;gap:8px;cursor:pointer;box-shadow:0 18px 40px -14px rgba(0,0,0,.55),0 0 0 4px rgba(232,198,74,.35);transition:transform .25s var(--ease),opacity .2s}
.hfab:hover{transform:translateY(-2px)}.hfab[aria-expanded=true],.coach:not([hidden])~.hfab{opacity:0;pointer-events:none}
.hpan{position:fixed;right:20px;bottom:max(20px,env(safe-area-inset-bottom));z-index:61;width:min(390px,calc(100vw - 24px));height:min(600px,calc(100vh - 110px));height:min(600px,calc(100dvh - 110px));background:#fff;border-radius:26px;box-shadow:0 40px 90px -30px rgba(0,0,0,.55),0 0 0 1px rgba(0,0,0,.06);display:flex;flex-direction:column;overflow:hidden;animation:hpIn .35s var(--ease)}
.hpan[hidden]{display:none}@keyframes hpIn{from{opacity:0;transform:translateY(14px) scale(.98)}}
.hph{display:flex;align-items:center;gap:12px;padding:16px 16px 14px;background:radial-gradient(120% 160% at 100% 0%,#3a3a3a 0%,transparent 55%),#0a0a0a;color:#fff}
.hmk{flex:none;width:40px;height:40px;border-radius:50%;background:#fff;color:#0a0a0a;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;box-shadow:0 0 0 3px #e8c64a}.hmk i{font-style:normal}
.hph b{display:block;font-size:15.5px}.hph small{opacity:.75;font-size:12.5px}
.hx{margin-left:auto;width:34px;height:34px;border-radius:50%;border:0;background:rgba(255,255,255,.14);color:#fff;display:grid;place-items:center;cursor:pointer}
.hmsgs{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:8px;background:radial-gradient(circle at 1px 1px,rgba(10,10,10,.08) 1px,transparent 1.5px) 0 0/18px 18px,linear-gradient(180deg,#f3f3f1,#fafaf9)}
.hm{max-width:88%;padding:9px 13px;border-radius:18px;font-size:14.5px;line-height:1.45;white-space:pre-line;box-shadow:0 6px 16px -10px rgba(0,0,0,.25)}
.hm.bot{align-self:flex-start;background:#fff;border:1px solid #ececec;border-bottom-left-radius:6px}.hm.me{align-self:flex-end;background:linear-gradient(135deg,#2a2a2a,#0a0a0a);color:#fff;border-bottom-right-radius:6px}
.hacts{display:flex;flex-wrap:wrap;gap:6px}
.hgo{height:34px;padding:0 13px;border-radius:999px;border:0;background:var(--ink);color:#fff;font:inherit;font-size:13px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px}.hgo::after{content:"→"}
.hsug{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding:10px 12px;border-top:1px solid var(--line);background:#fff}.hsug::-webkit-scrollbar{display:none}.hsug[hidden]{display:none}
.hsug button{flex:none;height:32px;padding:0 12px;border-radius:999px;border:1px solid var(--line);background:#f6f6f5;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer}
.hform{display:flex;gap:8px;padding:10px 12px 12px;background:#fff;border-top:1px solid var(--line)}
.hform input{flex:1;min-width:0;height:44px;border-radius:999px;border:1px solid var(--line);padding:0 16px;font:inherit;font-size:16px;background:#f6f6f5}.hform input:focus{outline:none;border-color:var(--ink);background:#fff}
.hform button{width:44px;height:44px;border-radius:50%;border:0;background:var(--ink);color:#fff;display:grid;place-items:center;cursor:pointer;flex:none}
.hflash{animation:hflash 1.8s var(--ease)}@keyframes hflash{15%,55%{box-shadow:0 0 0 4px rgba(232,198,74,.7)}}
@media(max-width:600px){.hfab{right:14px;height:52px;padding:0 16px 0 14px}.hpan{right:8px;left:8px;width:auto;bottom:8px;height:min(560px,calc(100dvh - 90px))}}
@media print{.hfab,.hpan{display:none!important}}
.coach{position:fixed;inset:0;z-index:90}.coach[hidden]{display:none}
.cspot{position:fixed;border-radius:18px;box-shadow:0 0 0 9999px rgba(10,10,10,.58);outline:3px solid #fff;outline-offset:0;transition:top .4s var(--ease),left .4s var(--ease),width .4s var(--ease),height .4s var(--ease);pointer-events:none}
.cspot.none{outline:0;width:0!important;height:0!important}
.cbub{position:fixed;width:min(370px,calc(100vw - 24px));background:#fff;color:var(--ink);border-radius:20px;padding:14px 18px 14px;box-shadow:0 30px 70px -24px rgba(0,0,0,.55);transition:top .4s var(--ease),left .4s var(--ease);outline:none;max-height:calc(100vh - 24px);max-height:calc(100dvh - 24px);display:flex;flex-direction:column}
.cbub.wide{width:min(560px,calc(100vw - 24px))}.carr{position:absolute;width:16px;height:16px;background:#fff;border-radius:3px;transform:rotate(45deg);transition:left .4s var(--ease)}.carr[hidden]{display:none}
.ctop{display:flex;align-items:center;justify-content:space-between;gap:8px}
.cstep{font-size:12.5px;font-weight:600;color:var(--mut)}.cx{width:32px;height:32px}
.cbody{overflow:auto;display:grid;gap:6px;margin-top:4px}.cbody.in{animation:rise .35s var(--ease)}
.cbody h2{font-size:20px;letter-spacing:-.02em}.cbody p{color:#444;font-size:14.5px;line-height:1.5}.cbody p:empty{display:none}
.cfoot{display:flex;align-items:center;gap:8px;margin-top:14px}.cfoot .btn{width:auto;margin:0}.cfoot .btn[hidden]{display:none}
@media(max-width:600px){.cbub{left:12px!important;right:12px;width:auto;top:auto!important;bottom:12px}.carr{display:none}.tplan{grid-template-columns:1fr}}
.tdots{flex:1;display:flex;gap:5px}.tdots i{width:7px;height:7px;border-radius:7px;background:var(--line);transition:width .3s var(--ease),background .3s}.tdots i.on{width:22px;background:var(--ink)}
.alist{display:grid;gap:6px;max-height:40vh;overflow:auto}
.arow{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:8px 12px;border-radius:12px;background:var(--soft);font-size:14px}
.achips{display:flex;flex-wrap:wrap;gap:4px;justify-content:flex-end}
.ach.on{background:var(--ink);color:#fff;border-color:var(--ink);height:24px;font-size:11.5px;cursor:default}
.ach.none{background:#fff4d6;color:#7a5200;border-color:#f0dba0;height:24px;font-size:11.5px;cursor:default}
.cfm{display:flex;gap:10px;align-items:flex-start;font-size:14.5px;cursor:pointer}.cfm input{width:20px;height:20px;accent-color:#0a0a0a;flex:none;margin-top:1px}
@media(max-width:600px){.getready .sh{flex-wrap:wrap}.hello .acts .pill{flex-basis:100%;background:none;border:0;padding:0}.hello .acts .btn{flex:1 1 40%}.stp{grid-template-columns:30px minmax(0,1fr)}.stp .btn{grid-column:2;justify-self:start}.tplan{grid-template-columns:1fr}.tvis{height:120px}}
.oc .ocode{font-size:22px;font-weight:700;letter-spacing:-.02em;margin-right:10px}.owhen{font-weight:600;font-size:15px}
.otools{display:grid;gap:10px;margin-bottom:14px}.otools[hidden]{display:none}
.tbtns{display:flex;flex-wrap:wrap;gap:8px}.tbtns .btn{width:auto;margin:0}.tbtns .btn[hidden]{display:none}
.tbtns .btn[aria-pressed=true]{background:var(--ink);color:#fff;border-color:var(--ink)}
.pausebar{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px 12px;padding:12px 14px;border-radius:16px;background:#fff4d6;color:#5c4200}.pausebar[hidden],.pausechips[hidden]{display:none}.pausebar .btn{width:auto;margin:0;white-space:nowrap}
#tmAdd,#pwSave,#oSave,#bSave{white-space:nowrap;flex:none}

.pausechips{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.soldq{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:10px 14px}.soldq[hidden]{display:none}.soldq summary{cursor:pointer;font-weight:600;font-size:14.5px}.soldq summary::before,.soldq[open] summary::before{content:none}.soldq p{margin:8px 0}
.chips2{display:flex;flex-wrap:wrap;gap:6px}
.bgrp{font-size:13px;font-weight:700;color:var(--mut);margin:6px 0 -2px;letter-spacing:.01em}
.qrsite{display:flex;gap:16px;align-items:center;flex-wrap:wrap}.qrbox{width:130px;height:130px;background:#fff;border:1px solid var(--line);border-radius:14px;padding:4px}.qrbox svg{width:100%;height:100%;display:block}
.qrsite .btn{width:auto;margin:6px 0 0}
.qrmake{display:flex;align-items:flex-end;gap:10px;flex-wrap:wrap}.qrmake input{width:110px}.qrmake .btn{width:auto;margin:0}.qrmake .btn[hidden]{display:none}.qrmake .lbl2{width:100%}
.qrgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.qcard{display:grid;justify-items:center;gap:4px;padding:12px;border:1px solid var(--line);border-radius:16px;background:#fff;text-align:center}.qcard b{font-size:13px}.qcard strong{font-size:18px}.qq{width:120px;height:120px}.qq svg{width:100%;height:100%;display:block}
.qrprint{display:none}
.tlist{display:grid;gap:8px}.trow{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 12px;border-radius:14px;background:var(--soft)}.trow>div:first-child{display:grid}
.two2>div{display:grid;align-content:start}.two2 select{width:100%}
@media(max-width:560px){.tbtns{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.tbtns .btn{padding:9px 6px;font-size:13px;line-height:1.2;white-space:normal;min-height:44px}.two2{grid-template-columns:1fr}}
@media print{body *{visibility:hidden!important}#qrPrintArea,#qrPrintArea *{visibility:visible!important}#qrPrintArea{display:grid!important;position:absolute;left:0;top:0;width:100%;grid-template-columns:repeat(3,1fr);gap:8mm}#qrPrintArea .qcard{break-inside:avoid;border:1px solid #999;padding:6mm}#qrPrintArea .qq{width:45mm;height:45mm}}
.icard.oc.new{border-left:4px solid #d99a1e}
.rtop{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.rrange{display:flex;align-items:flex-end;gap:8px;flex-wrap:wrap;margin-top:12px;padding:12px;border:1px solid var(--line);border-radius:18px;background:#fff}.rrange[hidden]{display:none}
.rrange .lbl2{margin:0 0 10px;font-size:13.5px}.rrange input{height:42px;border:1px solid var(--line);border-radius:12px;padding:0 10px;font:inherit;font-size:15px;background:#fff}
.rlab{margin-top:10px;font-size:13.5px;font-weight:600;color:var(--mut)}.rlab:empty{display:none}
@media(max-width:600px){.rtop .seg.per{grid-auto-flow:row!important;grid-template-columns:repeat(3,1fr);width:100%}.rrange{display:grid;grid-template-columns:auto 1fr;align-items:center}.rrange .lbl2{margin:0}.rrange input{width:100%;min-width:0}.rrange button{grid-column:1/-1}}.rtop .per{flex:1 1 300px;max-width:420px;display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:4px;padding:4px;background:var(--soft);border-radius:14px;position:relative}
.rtop .per input{position:absolute;opacity:0;pointer-events:none;width:1px;height:1px}
.rtop .per label{display:flex;margin:0;justify-content:center;align-items:center;height:38px;border-radius:10px;font-weight:600;font-size:13.5px;cursor:pointer;color:var(--mut);transition:background .2s,color .2s}
.rtop .per input:checked+label{background:#fff;color:var(--ink);box-shadow:0 1px 3px rgba(0,0,0,.08)}.rtop .per input:focus-visible+label{outline:2px solid var(--ink)}
#faqCard .ehd{flex-wrap:wrap;gap:8px}#faqAdd{white-space:nowrap;flex:none}
.mq .ok{color:#1f9d62;font-weight:600;font-size:13px;white-space:nowrap}.rtop .btn{width:auto;margin:0}.rtop .btn[hidden]{display:none}
.stat b .rstar{font-size:.55em;color:#f0a020;margin-left:4px;align-self:center}
.revs{display:grid;gap:10px}.rev{padding:12px 14px;border-radius:14px;background:var(--soft)}.revh{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.rst{color:#f0a020;letter-spacing:1px}.rev p{margin:6px 0 0}
.faql{display:grid;gap:8px}.faqi{border-radius:14px;background:var(--soft);padding:10px 14px}.faqi summary{cursor:pointer;font-weight:600}.faqi p{margin:8px 0}
.appc{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.appc img{border-radius:14px;flex:none}.appc>div{flex:1;min-width:200px}.appc h3{margin:0 0 2px}.appc .btn{width:auto;margin:0}.appc .btn[hidden]{display:none}
.oc .rated{color:#f0a020;font-size:13px}
#dTe textarea{width:100%;resize:vertical;font:inherit;font-size:15.5px;line-height:1.45;padding:12px 16px;border:1px solid var(--line);border-radius:14px;background:#fff;color:inherit}#dTe textarea:focus{outline:none;border-color:var(--ink);box-shadow:0 0 0 4px rgba(10,10,10,.06)}.oc .irow .pill{flex:none}.icard.oc.ready{border-left:4px solid #1f9d55}
.oitems{list-style:none;padding:0;margin:0;display:grid;gap:4px;font-size:15px}.oitems em{color:var(--mut);font-style:normal}
.onote{background:#fff4d6;border-radius:10px;padding:8px 10px;font-size:14px;margin:0}
.ofoot{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.ofoot b{font-size:18px}
.rdy{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.ch2{height:38px;padding:0 13px;border-radius:999px;border:1px solid var(--line);background:#fff;font:inherit;font-size:13.5px;font-weight:600;cursor:pointer;transition:border-color .2s}
.ch2:hover{border-color:var(--ink)}.ch2.def{background:var(--ink);color:#fff;border-color:var(--ink)}
.ofilt{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:16px 0 14px}.ofilt>span{margin-right:4px}
.fch{height:36px;padding:0 14px;border-radius:999px;border:1px solid var(--line);background:#fff;font:inherit;font-size:13.5px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:7px;transition:background .2s,border-color .2s,color .2s}
.fch::after{content:attr(data-n);min-width:20px;height:20px;padding:0 6px;border-radius:999px;background:var(--soft);font-size:12px;display:grid;place-items:center}
.fch[aria-pressed=true]{background:var(--ink);border-color:var(--ink);color:#fff}.fch[aria-pressed=true]::after{background:rgba(255,255,255,.2)}
.lanes{display:grid;gap:16px;align-items:start}
.lane{--lc:#8a8a8a;--lt:#f6f6f5;border:1px solid color-mix(in srgb,var(--lc) 28%,var(--line));border-radius:24px;background:var(--lt);padding:14px;display:grid;gap:10px}
.lane.l-new{--lc:#d99a1e;--lt:#fdf8ee}.lane.l-prep{--lc:#2f7de1;--lt:#f2f7fe}.lane.l-done{--lc:#2e9e5b;--lt:#f3faf5}
.lane header{display:flex;align-items:center;justify-content:space-between;gap:8px}
.lane h3{display:flex;align-items:center;gap:8px;font-size:16px;letter-spacing:-.01em}
.lane h3 i{width:10px;height:10px;border-radius:50%;background:var(--lc);box-shadow:0 0 0 4px color-mix(in srgb,var(--lc) 18%,transparent)}
.lane.l-new h3 i{animation:pulse 1.8s infinite}
.lc{min-width:28px;height:28px;padding:0 9px;border-radius:999px;background:#fff;border:1px solid color-mix(in srgb,var(--lc) 35%,var(--line));color:var(--lc);font-weight:700;font-size:14px;display:grid;place-items:center}
.lhint{font-size:12.5px;color:var(--mut);margin-top:-6px}
.lbody{display:grid;gap:10px}
.lempty{border:1.5px dashed color-mix(in srgb,var(--lc) 30%,var(--line));border-radius:16px;padding:18px 14px;text-align:center;color:var(--mut);font-size:13.5px;background:rgba(255,255,255,.55)}
.lane .icard{border-radius:18px;box-shadow:0 1px 2px rgba(0,0,0,.04),0 10px 24px -18px rgba(0,0,0,.3)}
.lane .icard.oc.new{border-left:4px solid #d99a1e}.lane.l-done .icard{opacity:.85}
@keyframes pulse{50%{box-shadow:0 0 0 7px color-mix(in srgb,var(--lc) 8%,transparent)}}
@media(min-width:1000px){.lanes{grid-template-columns:repeat(3,minmax(0,1fr))}.lane{min-height:220px}.lane .rdy .ch2{height:34px;padding:0 10px}}
.ohd{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
.live{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600;color:#1f7a45;white-space:nowrap;margin-top:2px}.live i{width:8px;height:8px;border-radius:50%;background:#1f9d55;animation:lv 1.6s infinite}@keyframes lv{50%{opacity:.3}}
.sw{position:relative;width:52px;height:30px;flex:none}.sw input{position:absolute;inset:0;opacity:0;width:100%!important;height:100%!important;margin:0;cursor:pointer;z-index:1}
.sw i{position:absolute;inset:0;border-radius:999px;background:var(--line);transition:background .2s}.sw i::after{content:"";position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .25s var(--ease)}
.sw input:checked+i{background:var(--ink)}.sw input:checked+i::after{transform:translateX(22px)}.sw input:focus-visible+i{outline:2px solid var(--ink);outline-offset:2px}
.omore{display:grid;gap:10px}.omore[hidden],.pnbox[hidden]{display:none}
.ck2{display:flex;gap:10px;align-items:center;font-size:14.5px;cursor:pointer}.ecard .ck2 input{width:20px;height:20px;accent-color:#0a0a0a;flex:none}
.pnbox{display:grid;gap:8px;padding:14px;border-radius:16px;background:var(--soft)}.pnbox .vseg{justify-self:start}.pnbox .btn{justify-self:start;width:auto;margin:4px 0 0}
.pnq{width:200px;height:200px;background:#fff;border-radius:14px;padding:6px}.pnq svg{width:100%;height:100%;display:block}
.ecard select{height:46px;border:1px solid var(--line);border-radius:14px;padding:0 12px;font:inherit;background:#fff;max-width:260px}
.ecard .ehd .btn{width:auto;margin:0}
.savebar.on{display:flex;animation:rise .35s var(--ease)}

.two2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.two2 input{width:100%}
.err2{color:#b42a18;font-size:13.5px}
/* owner dashboard sections */
.support{background:#fff4d6;color:#5c4200;text-align:center;font-size:14px;padding:10px 16px}.support.demo{background:#0a0a0a;color:#fff}.who .btn{white-space:nowrap}@media(max-width:520px){.who a.btn .lbl{display:none}.who a.btn{padding:0 12px}}.btn.dark{background:var(--ink);color:#fff}.support a{font-weight:600}
.tabs2{position:sticky;top:63px;z-index:15;display:flex;gap:4px;margin:30px 0 0;padding:5px;background:var(--soft);border-radius:16px;overflow-x:auto;scrollbar-width:none}
.tabs2 button{flex:1;min-width:max-content;height:42px;padding:0 16px;border:0;border-radius:12px;background:none;font-weight:550;font-size:14.5px;color:var(--mut);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px;transition:background .2s,color .2s}
.tabs2 button[hidden]{display:none}.tabs2 button[aria-selected=true]{background:#fff;color:var(--ink);box-shadow:0 1px 3px rgba(0,0,0,.08)}
.bdg[hidden]{display:none}.bdg{min-width:20px;height:20px;padding:0 6px;border-radius:999px;background:var(--ink);color:#fff;font-size:11.5px;display:inline-grid;place-items:center}
.tp{padding-top:18px;animation:rise .4s var(--ease)}
.intro{margin-bottom:14px}
.list{display:grid;gap:12px}
.icard{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:16px 18px;display:grid;gap:8px;transition:opacity .25s}
.icard.bk.new{border-left:4px solid #d99a1e}
.irow{display:flex;justify-content:space-between;gap:12px;align-items:flex-start}
.iq{font-size:16px;font-weight:600;letter-spacing:-.01em}
.when{font-size:14.5px;margin-top:2px}
.tagx{justify-self:start;font-size:12px;font-weight:600;padding:3px 10px;border-radius:999px;background:var(--soft)}
details summary{cursor:pointer;font-size:13.5px;color:var(--mut);list-style:none}details summary::before{content:"▸ ";}details[open] summary::before{content:"▾ "}
.thread{display:grid;gap:6px;margin-top:8px;padding:10px;background:var(--bg);border-radius:14px}
.tm{max-width:85%;padding:9px 13px;border-radius:18px;font-size:14px;white-space:pre-wrap;box-shadow:0 6px 16px -10px rgba(0,0,0,.25)}.tm.u{background:#fff;border:1px solid var(--line);border-bottom-left-radius:6px}.tm.a{background:linear-gradient(135deg,#2a2a2a,var(--ink));color:#fff;justify-self:end;border-bottom-right-radius:6px}
.acts2{display:flex;gap:8px;flex-wrap:wrap}
.ecard{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:20px;margin-bottom:14px;display:grid;gap:10px}
.ecard h3{font-size:17px}.ehd{display:flex;justify-content:space-between;align-items:center;gap:10px}
.ecard input,.ecard textarea{height:46px}.ecard textarea{width:100%;height:auto;min-height:70px;border:1px solid var(--line);border-radius:14px;padding:12px 14px;font:inherit;resize:vertical}
.ecard textarea:focus{outline:none;border-color:var(--ink);box-shadow:0 0 0 4px rgba(10,10,10,.07)}
.lbl2{font-size:13.5px;font-weight:550;margin-top:6px}
.hrs{display:grid;gap:8px}
.hr{display:grid;grid-template-columns:110px 1fr auto 1fr auto;gap:8px;align-items:center}
.hr input[type=time]{height:42px;padding:0 10px}.hr input:disabled{opacity:.4}
.cl,.sold{display:inline-flex;align-items:center;gap:6px;font-size:13.5px;cursor:pointer;white-space:nowrap}
.cl input,.sold input{width:18px;height:18px;accent-color:#0a0a0a}
.menued{display:grid;gap:10px}
.mi{border:1px solid var(--line);border-radius:16px;padding:12px;display:grid;gap:8px;background:var(--bg)}
.mrow{display:grid;grid-template-columns:1fr 110px 38px;gap:8px}.mi input{height:42px;background:#fff}
.algs{display:flex;flex-wrap:wrap;gap:6px}
.ach{height:30px;padding:0 11px;border-radius:999px;border:1px solid var(--line);background:#fff;font-size:12.5px;cursor:pointer}.ach[aria-pressed=true]{background:var(--ink);color:#fff;border-color:var(--ink)}
.savebar{position:sticky;bottom:12px;display:none;align-items:center;justify-content:space-between;gap:12px;padding:10px 10px 10px 18px;background:rgba(255,255,255,.92);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid var(--line);border-radius:999px;box-shadow:0 18px 40px -26px rgba(0,0,0,.4)}
.savebar .btn{width:auto;margin:0}
body:has(#p-info:not([hidden]) .savebar.on) .toast{bottom:124px!important}
#saveInfo{white-space:nowrap;flex:none}
@media(max-width:600px){#saveMsg{font-size:12.5px;line-height:1.3}}
.per{max-width:340px}.per label{display:flex}
.rgrid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:14px}
.bars{display:grid;gap:9px}.rbar{display:grid;grid-template-columns:minmax(90px,38%) 1fr 34px;gap:10px;align-items:center;font-size:14px}
.rbar .tr{height:10px;border-radius:10px;background:var(--soft);overflow:hidden}.rbar i{display:block;height:100%;background:var(--ink);border-radius:10px}.rbar b{text-align:right;font-variant-numeric:tabular-nums}
.cols{display:flex;align-items:flex-end;gap:6px;height:170px;padding-top:6px;overflow-x:auto}
.col{flex:1;min-width:26px;height:100%;display:grid;grid-template-rows:auto 1fr auto;justify-items:center;gap:4px;font-size:11.5px;color:var(--mut)}
.col i{align-self:end;width:70%;max-width:34px;background:var(--ink);border-radius:6px 6px 2px 2px}.col b{font-size:11.5px;color:var(--ink)}
.miss{display:grid;gap:8px}.mq{display:flex;justify-content:space-between;gap:12px;padding:10px 12px;background:var(--soft);border-radius:12px;font-size:14px}
@media(max-width:860px){.stats{grid-template-columns:repeat(2,1fr)}.tiles{grid-template-columns:1fr}.rgrid{grid-template-columns:1fr}}
@media(max-width:600px){.hr{grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);row-gap:4px}.hr .dn{grid-column:1/-1;font-weight:600;font-size:14px}.hr .cl{grid-column:1/-1}.mrow{grid-template-columns:1fr 90px 38px}.savebar{border-radius:20px}.tabs2{top:62px}}
@media(max-width:600px){
 .who>span:first-child{display:none}
 .cafes{grid-template-columns:1fr}
 .acts{width:100%}.acts .btn{flex:1;padding:0 14px;font-size:14px}
 dialog{width:calc(100vw - 20px);max-width:calc(100vw - 20px);margin:auto;border-radius:24px;max-height:calc(100dvh - 24px)}
 dialog[open]{animation:sheet .45s var(--ease)}
}
@keyframes sheet{from{transform:translateY(40px);opacity:0}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}.bub{opacity:1}}

/* dropdowns: styled lists where the browser allows it (Chrome, Edge); phones keep their own picker */
@supports (appearance:base-select){
select,select::picker(select){appearance:base-select}
select{display:flex;align-items:center;gap:8px;cursor:pointer;background-image:none!important}
select::picker-icon{content:"";flex:none;margin-left:auto;width:12px;height:8px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%236b6b6b' stroke-width='1.6'/%3E%3C/svg%3E") no-repeat center/12px 8px;transition:rotate .2s}
select:open::picker-icon{rotate:180deg}
select:open{border-color:#0a0a0a}
select::picker(select){border:1px solid #e6e6e6;border-radius:16px;padding:6px;margin-block:6px;background:#fff;color:#0a0a0a;box-shadow:0 18px 48px rgba(0,0,0,.14),0 2px 6px rgba(0,0,0,.05);max-height:min(340px,60vh);overflow-y:auto;opacity:1;translate:0 0;transition:opacity .16s,translate .16s,overlay .16s allow-discrete,display .16s allow-discrete}
@starting-style{select:open::picker(select){opacity:0;translate:0 -4px}}
select option{display:flex;align-items:center;gap:10px;min-height:42px;padding:9px 12px;border-radius:10px;font-size:15px;line-height:1.3;cursor:pointer;outline:none;color:#0a0a0a;background:transparent}
select option:hover,select option:focus-visible{background:#f2f2ef}
select option:checked{font-weight:600}
select option::checkmark{order:2;margin-left:auto;content:"";width:16px;height:16px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%230a0a0a' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12.5l4.5 4.5L19 7.5'/%3E%3C/svg%3E") no-repeat center/16px}
select option[value=""]{color:#8a8a8a}
select option[value=""]::checkmark{display:none}
select option:disabled{opacity:.45;cursor:default}
}
@media (prefers-reduced-motion:reduce){select::picker(select),select::picker-icon{transition:none}}
`;

export function page({ title, body, script, nonce }) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex"><meta name="theme-color" content="#0a0a0a"><title>${esc(title)} · hXe</title>
<link rel="preload" href="/fonts/Geist-Variable.woff2" as="font" type="font/woff2" crossorigin>
<link rel="icon" href="/icon-180.png"><link rel="manifest" href="/app.webmanifest"><link rel="apple-touch-icon" href="/icons/app-192.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="hXe"><meta name="apple-mobile-web-app-status-bar-style" content="default"><style>${CSS}</style></head><body>
${body}
${script ? `<script nonce="${nonce}">${script}</script>` : ""}
</body></html>`;
}

export const securityHeaders = (nonce) => ({
  "content-type": "text/html; charset=utf-8",
  "cache-control": "no-store",
  "content-security-policy": `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self'; manifest-src 'self'; form-action 'self'; base-uri 'none'; frame-src 'self'; frame-ancestors 'self'`,
  "x-frame-options": "SAMEORIGIN",
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
});

// ---------- shared client helpers ----------
const JS_BASE = `const $=id=>document.getElementById(id);
const post=async(u,b)=>{try{const r=await fetch(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b||{}),credentials:'same-origin'});let d={};try{d=await r.json()}catch(e){}return{ok:r.ok,status:r.status,d}}catch(e){return{ok:false,status:0,d:{message:'No connection. Check your internet and try again.'}}}};
const busy=(b,on)=>{b.classList.toggle('busy',on);b.disabled=on};
const showErr=(el,msg)=>{el.querySelector('span').textContent=msg||'';el.classList.toggle('on',!!msg)};
document.querySelectorAll('.peek').forEach(p=>p.onclick=()=>{const i=p.parentNode.querySelector('input');const s=i.type==='password';i.type=s?'text':'password';p.setAttribute('aria-label',s?'Hide password':'Show password')});
document.querySelectorAll('.code').forEach(c=>c.addEventListener('input',()=>{c.value=c.value.replace(/\\D/g,'').slice(0,6)}));`;
const ERR = (id) => `<div class="err" id="${id}" role="alert">${icon("x", 16)}<span></span></div>`;
const PEEK = `<button type="button" class="peek" aria-label="Show password">${icon("eye", 18)}</button>`;
const BTN = (id, label, cls = "full") => `<button class="btn ${cls}" id="${id}"><span class="spin"></span><span class="lbl">${label}</span></button>`;
const greet = `const h=new Date().getHours();const g=h<5?'Working late':h<12?'Good morning':h<18?'Good afternoon':'Good evening';`;

const brandSide = (title, text, bubbles = true) => `<aside class="brand"><span class="glow g1"></span><span class="glow g2"></span>
${LOGO}
<h1>${title}</h1><p>${text}</p>
${bubbles ? `<div class="bubbles" aria-hidden="true"><div class="bub c">Hi! Are you open tomorrow? Can I book for 4?</div><div class="bub a">Yes, 8am to 6pm! Booked you a table for 4 at 11am.</div><div class="bub c">Amazing, thank you!</div></div>` : ""}
<p class="foot">${icon("shield", 16)} Secure sign-in. Your café's data is only ever shown to your team.</p></aside>`;

// ---------- sign-in screens ----------
export const loginPage = (nonce) =>
  page({
    title: "Log in",
    nonce,
    body: `<div class="auth">${brandSide("Your café, answering 24/7.", "Log in to see what customers asked, manage bookings and keep your info up to date.")}
<main class="panel"><form class="form" id="f" novalidate>
<h2>Welcome back</h2><p class="sub">Log in to your hXe account.</p>
<div class="field"><label for="email">Email</label><input id="email" type="email" autocomplete="username" placeholder="you@yourcafe.com" required></div>
<div class="field"><label for="pw">Password</label><div class="inp"><input class="pw" id="pw" type="password" autocomplete="current-password" required>${PEEK}</div></div>
<div class="field"><label for="code">Authenticator code <small>hXe team only</small></label><input class="code" id="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="······"></div>
${BTN("go", "Log in")}${ERR("err")}
<p class="help">Forgot your password? Message hXe and we'll send you a reset link.</p></form></main></div>`,
    script: `${JS_BASE}const f=$('f'),go=$('go'),err=$('err');
f.onsubmit=async e=>{e.preventDefault();showErr(err,'');
if(!f.email.value.trim()||!f.pw.value){showErr(err,'Enter your email and password.');return}
busy(go,true);const r=await post('/auth/login',{email:f.email.value.trim(),password:f.pw.value,code:f.code.value.trim()});
if(r.ok){location.href=r.d.next||'/';return}busy(go,false);showErr(err,r.d.message||'Something went wrong. Try again.')};`,
  });

export const messagePage = (nonce, title, text) =>
  page({
    title,
    nonce,
    body: `<div class="auth">${brandSide("Your café, answering 24/7.", "hXe builds café websites with an AI assistant built in.", false)}
<main class="panel"><div class="form"><h2>${esc(title)}</h2><p class="sub">${esc(text)}</p><a class="btn full" href="/login">Go to log in</a></div></main></div>`,
  });

export function invitePage(nonce, inv, secret, uri) {
  const isReset = inv.purpose === "reset";
  const needTotp = inv.role === "admin";
  const newTotp = needTotp && !inv.totp_secret;
  const roleName = { admin: "hXe admin", owner: "Café owner", staff: "Café staff" }[inv.role] || inv.role;
  const totpBlock = !needTotp
    ? ""
    : newTotp
      ? `<div class="sect"><h3>${icon("shield", 18)} 2-step verification</h3>
<p class="muted small" style="margin-top:6px">Admins need a code from their phone to log in, so a stolen password alone can't get in.</p>
<ol class="steps"><li><span>Install <b>Google Authenticator</b> (or any authenticator app) on your phone.</span></li>
<li><span>In the app, tap <b>+</b>, then <b>Scan a QR code</b>, and scan this:</span></li></ol>
<div class="qr" role="img" aria-label="QR code for your authenticator app">${qrSvg(uri)}</div>
<p class="or">On this phone? <a href="${esc(uri)}">Add to authenticator app</a>, or type this key:</p>
<p class="key">${secret.match(/.{1,4}/g).map((g) => `<span>${esc(g)}</span>`).join("")}</p>
<div class="field"><label for="code">Enter the 6-digit code the app shows</label><input class="code" id="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="······" required></div></div>`
      : `<div class="field"><label for="code">Authenticator code</label><input class="code" id="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="······" required></div>`;
  return page({
    title: isReset ? "Reset your password" : "Set up your account",
    nonce,
    body: `<div class="auth">${brandSide(isReset ? "Back in, in a minute." : "Welcome to hXe.", isReset ? "Choose a new password. You'll be logged out everywhere else." : "Set up your account to manage your café's website and assistant.")}
<main class="panel"><form class="form" id="f" novalidate>
<h2>${isReset ? "Reset your password" : "Set up your account"}</h2>
<p class="sub">${esc(inv.email)}</p><span class="chip">${icon(inv.role === "admin" ? "shield" : "store", 14)} ${esc(roleName)}</span>
<div class="field"><label for="pw">${isReset ? "New password" : "Choose a password"} <small>10+ characters</small></label><div class="inp"><input class="pw" id="pw" type="password" autocomplete="new-password" required>${PEEK}</div></div>
<div class="field"><label for="pw2">Type it again</label><div class="inp"><input class="pw" id="pw2" type="password" autocomplete="new-password" required>${PEEK}</div></div>
${totpBlock}
${BTN("go", isReset ? "Save new password" : "Create my account")}${ERR("err")}</form></main></div>`,
    script: `${JS_BASE}const f=$('f'),go=$('go'),err=$('err');const t=new URLSearchParams(location.search).get('t');
f.onsubmit=async e=>{e.preventDefault();showErr(err,'');
if(f.pw.value.length<10){showErr(err,'Use at least 10 characters.');return}
if(f.pw.value!==f.pw2.value){showErr(err,'The two passwords don\\'t match.');return}
busy(go,true);const r=await post('/auth/invite',{t,password:f.pw.value,code:f.code?f.code.value.trim():'',secret:${newTotp ? JSON.stringify(secret) : "''"}});
if(r.ok){location.href=r.d.next||'/';return}busy(go,false);showErr(err,r.d.message||'Something went wrong. Try again.')};`,
  });
}

// ---------- app shell ----------
const appBar = (user, tag) => `<header class="bar">${LOGO}${tag ? `<span class="tag">${tag}</span>` : ""}
<div class="who"><span>${esc(user.email)}</span><span class="av" aria-hidden="true">${esc((user.name || user.email || "?").trim()[0].toUpperCase())}</span>
<button class="btn ghost sm" id="out" type="button">${icon("out", 16)}<span class="lbl">Log out</span></button></div></header>`;
const LOGOUT_JS = `if($('out'))$('out').onclick=async()=>{await post('/auth/logout');location.href='/login'};
const TOAST_IC={ok:'<path d="M5.5 12.5l4 4 9-9.5"/>',err:'<path d="M12 7.5v5.5M12 16.6v.4"/><circle cx="12" cy="12" r="9"/>',new:'<path d="M6.5 16v-4.5a5.5 5.5 0 0111 0V16l1.5 2h-14zM10 20.5a2 2 0 004 0"/>'};const toast=(m,k)=>{m=String(m||'');k=k||(/^new (order|booking)/i.test(m)?'new':/^(could not|couldn|the new passwords|add their|add a caf|your current|alerts are blocked|this browser|that )|not right|blocked|failed|isn.t|can.t|don.t|too many|sorry|check the/i.test(m)?'err':'ok');let t=document.querySelector('.toast');if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');t.setAttribute('aria-live','polite');if(t.showPopover)t.popover='manual';document.body.append(t)}const cut=m.indexOf('. '),title=cut>0&&cut<60&&m.length>cut+3?m.slice(0,cut):m.replace(/[.]$/,''),body=cut>0&&cut<60&&m.length>cut+3?m.slice(cut+2):'';t.className='toast '+k;t.textContent='';const ic=document.createElement('span');ic.className='ti';ic.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+TOAST_IC[k]+'</svg>';const tx=document.createElement('span');tx.className='tx';const b=document.createElement('b');b.textContent=title;tx.append(b);if(body){const s=document.createElement('span');s.textContent=body;tx.append(s)}t.append(ic,tx);try{if(t.showPopover){if(t.matches(':popover-open'))t.hidePopover();t.showPopover()}}catch(e){}void t.offsetWidth;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),body||k==='err'?4200:2600)};`;
const PLUS14 = icon("plus", 14);

export const adminPage = (nonce, user) =>
  page({
    title: "Admin",
    nonce,
    body: `${appBar(user, "Admin")}
<main class="main">
<div class="hello"><div><h1 id="hi">Hello</h1><p>Every café on hXe, in one place. Only the hXe team can see this.</p></div>
<div class="acts"><button class="btn ghost" id="openU" type="button">${icon("mail", 18)}<span class="lbl">Invite someone</span></button><button class="btn" id="openC" type="button">${icon("plus", 18)}<span class="lbl">Add café</span></button></div></div>
<div class="stats">
<div class="stat"><span class="k">${icon("store", 16)} Cafés</span><b id="sCafes">–</b></div>
<div class="stat"><span class="k">${icon("spark", 16)} On a pilot</span><b id="sPilot">–</b></div>
<div class="stat"><span class="k">${icon("users", 16)} People</span><b id="sPeople">–</b></div>
<div class="stat"><span class="k">${icon("link", 16)} Invites waiting</span><b id="sWait">–</b></div></div>
<div id="supWrap" hidden><div class="head2"><h2>New sign-ups<span class="count" id="supN">0</span></h2></div><div class="sups" id="sups"></div></div>
<div class="head2"><h2>Cafés</h2></div>
<div class="cafes" id="cafes"><div class="skel"></div><div class="skel"></div></div>
</main>
<template id="plusIcon">${PLUS14}</template>
<dialog id="dA" aria-labelledby="dAt"><div class="dh"><h2 id="dAt">Answers</h2><button class="xbtn" type="button" data-close aria-label="Close">${icon("x", 18)}</button></div><div class="db"><div class="ans" id="ansBody"></div></div></dialog>
<dialog id="dR" aria-labelledby="dRt"><div class="dh"><h2 id="dRt">Café added</h2><button class="xbtn" type="button" data-close aria-label="Close">${icon("x", 18)}</button></div><div class="db">
<p class="muted" id="rNote"></p>
<div class="result" id="rOut" hidden><div class="ok">${icon("link", 18)} <span>Owner invite ready</span></div><p>Send this to the owner. It works once, for 3 days.</p>
<div class="linkrow"><input id="rLnk" readonly aria-label="Invite link"><button type="button" class="btn sm" id="rCp">${icon("copy", 16)}<span class="lbl">Copy</span></button></div><div class="qr" id="rQr" role="img" aria-label="QR code of the invite link"></div></div></div></dialog>
<dialog id="dV" class="viewer" aria-labelledby="dVt"><div class="vh"><h2 id="dVt"></h2><div class="vseg" id="vSize" role="group" aria-label="Preview size"><button type="button" data-v="phone" aria-pressed="true">Phone</button><button type="button" data-v="wide" aria-pressed="false">Wide</button></div><a class="btn ghost xs" id="vOpen" target="_blank" rel="noopener">Open in new tab</a><button class="xbtn" type="button" data-close aria-label="Close">${icon("x", 18)}</button></div><div class="vb"><iframe id="vFrame" title="Preview"></iframe></div></dialog>
<dialog id="dE" aria-labelledby="dEt"><div class="dh"><h2 id="dEt">Edit café</h2><button class="xbtn" type="button" data-close aria-label="Close">${icon("x", 18)}</button></div>
<form class="db" id="fe" novalidate><input type="hidden" id="eid">
<div class="field"><label for="en">Café name</label><input id="en" maxlength="80" required></div>
<div class="field"><label>Status</label><div class="seg" role="radiogroup" aria-label="Status">
<input type="radio" name="es" id="es1" value="setup"><label for="es1">Setting up</label>
<input type="radio" name="es" id="es2" value="pilot"><label for="es2">Pilot</label>
<input type="radio" name="es" id="es3" value="active"><label for="es3">Active</label>
<input type="radio" name="es" id="es4" value="paused"><label for="es4">Paused</label></div></div>
<div class="field"><label for="ep">Plan</label><select id="ep"><option value="starter">Starter · S$69/mo</option><option value="growth">Growth · S$109/mo</option><option value="pro">Pro · S$169/mo</option><option value="custom">Build your own</option></select></div>
${BTN("ge", "Save changes")}${ERR("ee")}
<div class="danger"><div><b>Delete this café</b><p>Removes its website, chats, orders, bookings and logins for good.</p></div><button type="button" class="btn ghost sm red" id="delOpen"><span class="lbl">Delete</span></button></div></form></dialog>
<dialog id="dD" aria-labelledby="dDt"><div class="dh"><h2 id="dDt">Delete café?</h2><button class="xbtn" type="button" data-close aria-label="Close">${icon("x", 18)}</button></div>
<form class="db" id="fd" novalidate><p class="muted">This permanently deletes <b id="dDn"></b>: its website, every chat and booking, and the owner and staff logins. It can't be undone. To only hide it, set its status to Paused instead.</p>
<div class="field"><label for="dc">Type <b id="dDn2"></b> to confirm</label><input id="dc" autocomplete="off" spellcheck="false"></div>
${BTN("gd", "Delete forever", "full red")}${ERR("ed")}</form></dialog>
<dialog id="dK" class="wide" aria-labelledby="dKt"><div class="dh"><h2 id="dKt">Chats</h2><button class="xbtn" type="button" data-close aria-label="Close">${icon("x", 18)}</button></div>
<div class="db"><div class="kgrid"><section><h3 class="kh">Try the assistant</h3><p class="muted small">Ask what a customer would. Test chats aren't saved and don't reach the café's inbox or report.</p>
<div class="klog" id="kLog" aria-live="polite"></div>
<form class="kform" id="kF" novalidate><input id="kIn" maxlength="500" placeholder="Do you have halal food?" aria-label="Your test question" autocomplete="off"><button class="btn sm" id="kGo"><span class="spin"></span><span class="lbl">Send</span></button></form>
<button type="button" class="btn ghost xs" id="kNew">Start over</button></section>
<section><h3 class="kh">Customer chats</h3><div class="kstats" id="kStats"></div><div class="klist" id="kList"></div></section></div></div></dialog>

<dialog id="dC" aria-labelledby="dCt"><div class="dh"><h2 id="dCt">Add a café</h2><button class="xbtn" type="button" data-close aria-label="Close">${icon("x", 18)}</button></div>
<form class="db" id="fc" novalidate>
<div class="field"><label for="cn">Café name</label><input id="cn" maxlength="80" placeholder="e.g. Pandan &amp; Co." required></div>
<div class="field"><label>Status</label><div class="seg" role="radiogroup" aria-label="Status">
<input type="radio" name="cs" id="cs1" value="setup" checked><label for="cs1">Setting up</label>
<input type="radio" name="cs" id="cs2" value="pilot"><label for="cs2">Pilot</label>
<input type="radio" name="cs" id="cs3" value="active"><label for="cs3">Active</label>
<input type="radio" name="cs" id="cs4" value="paused"><label for="cs4">Paused</label></div></div>
<div class="field"><label for="cp">Plan</label><select id="cp"><option value="starter">Starter · S$69/mo</option><option value="growth">Growth · S$109/mo</option><option value="pro">Pro · S$169/mo</option><option value="custom">Build your own</option></select></div>
${BTN("gc", "Add café")}${ERR("ec")}</form></dialog>

<dialog id="dU" aria-labelledby="dUt"><div class="dh"><h2 id="dUt">Invite someone</h2><button class="xbtn" type="button" data-close aria-label="Close">${icon("x", 18)}</button></div>
<form class="db" id="fu" novalidate>
<div class="field"><label for="uc">Café</label><select id="uc" required></select></div>
<div class="field"><label for="un">Name <small>optional</small></label><input id="un" maxlength="80" placeholder="e.g. Mei"></div>
<div class="field"><label for="ue">Email</label><input id="ue" type="email" placeholder="owner@theircafe.com" required></div>
<div class="field"><label>Role</label><div class="seg" role="radiogroup" aria-label="Role">
<input type="radio" name="ur" id="ur1" value="owner" checked><label for="ur1">Owner</label>
<input type="radio" name="ur" id="ur2" value="staff"><label for="ur2">Staff</label></div></div>
${BTN("gu", "Create invite link")}${ERR("eu")}
<div class="result" id="out1" hidden><div class="ok">${icon("link", 18)} <span id="okTitle">Invite link ready</span></div>
<p>It works once, for 3 days. Send it on WhatsApp or Instagram, or let them scan the QR code with their phone camera.</p>
<div class="linkrow"><input id="lnk" readonly aria-label="Invite link"><button type="button" class="btn sm" id="cp1">${icon("copy", 16)}<span class="lbl">Copy</span></button></div>
<div class="qr" id="lqr" role="img" aria-label="QR code of the invite link"></div></div></form></dialog>`,
    script: `${JS_BASE}${LOGOUT_JS}${greet}
$('hi').textContent=g+', '+${JSON.stringify((user.name || "").split(" ")[0] || "there").replace(/</g, "\\u003c")};
const el=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e};
const STATUS={setup:'Setting up',pilot:'Pilot',active:'Active',paused:'Paused'};
const PLAN={starter:'Starter plan',growth:'Growth plan',pro:'Pro plan',custom:'Build your own'};
const dC=$('dC'),dU=$('dU'),dA=$('dA'),dR=$('dR'),dE=$('dE'),dD=$('dD'),dK=$('dK'),dV=$('dV');
document.querySelectorAll('dialog').forEach(d=>{const shut=d.close.bind(d);d.close=()=>{if(!d.open||d.classList.contains('out'))return;if(matchMedia('(prefers-reduced-motion: reduce)').matches){shut();return}d.classList.add('out');setTimeout(()=>{d.classList.remove('out');shut()},190)};d.addEventListener('cancel',e=>{e.preventDefault();d.close()})});
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
[dC,dU,dA,dR,dE,dD,dK,dV].forEach(d=>d.addEventListener('click',e=>{if(e.target===d)d.close()}));
const ago=t=>{const m=Math.round((Date.now()-t)/60000);return m<1?'just now':m<60?m+' min ago':m<1440?Math.round(m/60)+' h ago':Math.round(m/1440)+' d ago'};
const showAnswers=(title,answers)=>{$('dAt').textContent=title;const b=$('ansBody');b.textContent='';(answers||[]).forEach(sc=>{if(!sc.lines||!sc.lines.length)return;const sec=el('section');sec.append(el('h4',sc.title==='Choose your plan'?'Plan':sc.title));sc.lines.forEach(l=>sec.append(el('p',l)));b.append(sec)});if(!b.children.length)b.append(el('p','No answers saved.','muted'));dA.showModal()};
const openEdit=c=>{showErr($('ee'),'');$('eid').value=c.id;$('en').value=c.name;$('fe').querySelector('[name=es][value='+c.status+']').checked=true;$('ep').value=c.plan;dE.showModal()};
let data={cafes:[],users:[],signups:[]};
const openInvite=(cafeId)=>{showErr($('eu'),'');$('out1').hidden=true;$('fu').reset();if(cafeId)$('uc').value=cafeId;if(!dU.open)dU.showModal();setTimeout(()=>$('ue').focus(),50)};
$('openC').onclick=()=>{showErr($('ec'),'');$('fc').reset();dC.showModal();setTimeout(()=>$('cn').focus(),50)};
$('openU').onclick=()=>{if(!data.cafes.length){toast('Add a café first');return}openInvite()};
const showLink=(d,title)=>{$('okTitle').textContent=title;$('lnk').value=d.link;$('lqr').innerHTML=d.qr||'';$('lqr').hidden=!d.qr;$('out1').hidden=false;$('cp1').querySelector('.lbl').textContent='Copy';$('out1').scrollIntoView({block:'nearest',behavior:'smooth'})};
const renderSups=()=>{const sp=data.signups||[],w=$('sups');w.textContent='';$('supWrap').hidden=!sp.length;$('supN').textContent=sp.length;
sp.forEach((g,i)=>{const c=el('article',null,'sup');c.style.animationDelay=(i*40)+'ms';let ans=[];try{ans=JSON.parse(g.answers)}catch(e){}
const h=el('div');h.style.cssText='display:flex;justify-content:space-between;gap:10px;align-items:baseline';h.append(el('h3',g.cafe_name),el('span',ago(g.created_at),'muted small'));c.append(h);
if(g.contact_name)c.append(el('div',g.contact_name,'ln'));
[g.email,g.phone].filter(Boolean).forEach(v=>{const l=el('div',null,'ln');l.append(el('span',v));c.append(l)});
if(g.plan_text)c.append(el('div',g.plan_text,'muted small'));
const row=el('div',null,'row');const v=el('button','View answers','btn ghost xs');v.type='button';v.onclick=()=>showAnswers(g.cafe_name,ans);
const ok=el('button','Approve','btn xs');ok.type='button';ok.onclick=async()=>{ok.disabled=true;const r=await post('/api/admin/signups/approve',{id:g.id});ok.disabled=false;
if(!r.ok){toast(r.d.message||'Could not approve');return}$('dRt').textContent=g.cafe_name+' added';$('rNote').textContent=r.d.link?'The café is set up. Next, send the owner their invite.':(r.d.note||'');
$('rOut').hidden=!r.d.link;if(r.d.link){$('rLnk').value=r.d.link;$('rQr').innerHTML=r.d.qr||'';$('rCp').querySelector('.lbl').textContent='Copy'}dR.showModal();load()};
const no=el('button','Dismiss','btn ghost xs');no.type='button';no.onclick=async()=>{if(!confirm('Dismiss the sign-up from '+g.cafe_name+'? It will disappear from this list.'))return;const r=await post('/api/admin/signups/dismiss',{id:g.id});if(r.ok){toast('Dismissed');load()}else toast(r.d.message||'Could not dismiss')};
row.append(ok,v,no);c.append(row);w.append(c)})};
const render=()=>{renderSups();const {cafes,users}=data,box=$('cafes');box.textContent='';
$('sCafes').textContent=cafes.length;$('sPilot').textContent=cafes.filter(c=>c.status==='pilot').length;
$('sPeople').textContent=users.length;$('sWait').textContent=users.filter(u=>u.pending).length;
if(!cafes.length){const e=el('div',null,'empty');e.style.gridColumn='1/-1';e.append(el('div','+','mono'),el('b','No cafés yet'),el('p','Add your first café, then invite its owner.'));box.append(e);return}
cafes.forEach((c,i)=>{const card=el('article',null,'cafe');card.style.animationDelay=(i*40)+'ms';
const us=users.filter(u=>u.cafe_id===c.id),waiting=us.filter(u=>u.pending).length;
const row=el('div',null,'crow');const t=el('div');t.append(el('h3',c.name),el('div','/'+c.slug+' · '+(PLAN[c.plan]||c.plan),'sub2'));{const H=(window.HEALTH||{})[c.id];if(H&&c.status!=='setup'){const hl=el('div',null,'hline');const bit=(txt,warn)=>{const x=el('span',txt);if(warn)x.className='warn';hl.append(x)};bit('7 days: '+H.orders+(H.orders===1?' order':' orders')+' · $'+H.sales.toFixed(2).replace(/[.]00$/,''));bit(H.chats+(H.chats===1?' chat':' chats'));if(H.rating)bit('★ '+H.rating.toFixed(1));if(H.open)bit(H.open+' unanswered',true);if(H.bookings)bit(H.bookings+(H.bookings===1?' booking':' bookings')+' waiting',true);t.append(hl)}}
const tools=el('div',null,'tools');let info={};try{info=JSON.parse(c.info||'{}')}catch(e){}
const btn=(label,title,fn)=>{const x=el('button',label,'btn ghost xs');x.type='button';if(title)x.title=title;x.onclick=fn;tools.append(x);return x};
btn('Site',c.status==='setup'?'Preview the website (not public yet)':'Open the café website',()=>openView(c.name+' · website','/c/'+c.slug,'site'));
btn('Dashboard','See what the owner sees',()=>openView(c.name+' · owner dashboard','/dashboard?cafe='+encodeURIComponent(c.id),'dash'));
btn('Chats','Try the assistant and read customer chats',()=>openChats(c));
if(info.answers&&info.answers.length)btn('Answers','Their onboarding answers',()=>showAnswers(c.name,info.answers));
btn('Edit','Name, status, plan, or delete',()=>openEdit(c));
btn('Embed','Copy the chat button code for their existing website',async()=>{const code='<script src="'+location.origin+'/embed.js" data-cafe="'+c.slug+'" async><\\/script>';try{await navigator.clipboard.writeText(code);toast('Chat button code copied')}catch(e){prompt('Copy this into their website:',code)}});
const add=el('button',null,'btn ghost xs');add.type='button';add.append($('plusIcon').content.cloneNode(true),el('span','Invite','lbl'));add.onclick=()=>openInvite(c.id);tools.append(add);
row.append(el('div',(c.name.trim()[0]||'?').toUpperCase(),'mono'),t,el('span',STATUS[c.status]||c.status,'pill '+c.status),tools);
const team=el('details',null,'team');const sm=el('summary');sm.append(el('span','Team'),el('span',us.length?us.length+(us.length==1?' person':' people'):'No one yet','muted'));if(waiting)sm.append(el('span',waiting+' invite'+(waiting==1?'':'s')+' waiting','wait'));team.append(sm);
const ppl=el('div',null,'people');
if(!us.length)ppl.append(el('div','No one invited yet. Tap Invite to add the owner.','muted small'));
us.forEach(u=>{const r=el('div',null,'person');r.append(el('span',(u.name||u.email).trim()[0].toUpperCase(),'av'));
const nm=el('span',null,'nm');nm.append(document.createTextNode((u.name||u.email)+' '),el('span',u.role,'rl'));r.append(nm);
if(u.pending)r.append(el('span','Invite sent','wait'));
const b=el('button',u.pending?'New invite':'Reset link','btn ghost xs');b.type='button';
b.onclick=async()=>{b.disabled=true;const res=await post('/api/admin/reset',{user_id:u.id});b.disabled=false;
if(res.ok){openInvite(c.id);showLink(res.d,(u.pending?'New invite link for ':'Password reset link for ')+(u.name||u.email))}else toast(res.d.message||'Could not make a link')};
r.append(b);ppl.append(r)});
team.append(ppl);card.append(row,team);box.append(card)});
const sel=$('uc');const v=sel.value;sel.textContent='';cafes.forEach(c=>{const o=el('option',c.name);o.value=c.id;sel.append(o)});if(v)sel.value=v};
const load=async()=>{const r=await fetch('/api/admin/overview',{credentials:'same-origin'});if(r.status===401){location.href='/login';return}data=await r.json();window.HEALTH=data.health||{};render()};
$('fc').onsubmit=async e=>{e.preventDefault();showErr($('ec'),'');const name=$('cn').value.trim();if(!name){showErr($('ec'),'Give the café a name.');return}
busy($('gc'),true);const r=await post('/api/admin/cafes',{name,status:$('fc').querySelector('[name=cs]:checked').value,plan:$('cp').value});busy($('gc'),false);
if(r.ok){dC.close();toast(name+' added');await load()}else showErr($('ec'),r.d.message||'Could not add the café.')};
$('fu').onsubmit=async e=>{e.preventDefault();showErr($('eu'),'');$('out1').hidden=true;busy($('gu'),true);
const r=await post('/api/admin/users',{cafe_id:$('uc').value,name:$('un').value.trim(),email:$('ue').value.trim(),role:$('fu').querySelector('[name=ur]:checked').value});busy($('gu'),false);
if(r.ok){showLink(r.d,'Invite link ready');$('un').value='';$('ue').value='';load()}else showErr($('eu'),r.d.message||'Could not create the invite.')};
$('fe').onsubmit=async e=>{e.preventDefault();showErr($('ee'),'');busy($('ge'),true);
const r=await post('/api/admin/cafes/update',{id:$('eid').value,name:$('en').value.trim(),status:$('fe').querySelector('[name=es]:checked').value,plan:$('ep').value});busy($('ge'),false);
if(r.ok){dE.close();toast('Saved');load()}else showErr($('ee'),r.d.message||'Could not save.')};
let vKind='';
const vSize=v=>{dV.classList.toggle('phone',v==='phone');$('vSize').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===v)))};
$('vSize').querySelectorAll('button').forEach(b=>b.onclick=()=>vSize(b.dataset.v));
const openView=(title,url,kind)=>{vKind=kind;$('dVt').textContent=title;$('vOpen').href=url;$('vSize').hidden=kind!=='site';vSize(kind==='site'?'phone':'wide');$('vFrame').src=url;dV.showModal()};
dV.addEventListener('close',()=>{$('vFrame').src='about:blank';if(vKind==='dash')load()});
let delC=null;
$('delOpen').onclick=()=>{const c=data.cafes.find(x=>x.id===$('eid').value);if(!c)return;delC=c;$('dDn').textContent=c.name;$('dDn2').textContent=c.name;$('dc').value='';showErr($('ed'),'');$('gd').disabled=true;dE.close();dD.showModal();setTimeout(()=>$('dc').focus(),50)};
$('dc').oninput=()=>{$('gd').disabled=!delC||$('dc').value.trim().toLowerCase()!==delC.name.trim().toLowerCase()};
$('fd').onsubmit=async e=>{e.preventDefault();if(!delC||$('gd').disabled)return;showErr($('ed'),'');busy($('gd'),true);const r=await post('/api/admin/cafes/delete',{id:delC.id,confirm:$('dc').value});busy($('gd'),false);
if(r.ok){dD.close();toast(delC.name+' deleted');delC=null;load()}else{showErr($('ed'),r.d.message||'Could not delete.');$('dc').oninput()}};
let kc=null,kMsgs=[];
const kLog=$('kLog');
const kHello=()=>{kMsgs=[];kLog.textContent='';kLog.append(el('div','Try: "Are you open on Sunday?" or "Can I book a table for 4?"','tm a hint'))};
const kScroll=()=>{kLog.scrollTop=kLog.scrollHeight};
$('kNew').onclick=()=>{kHello();$('kIn').focus()};
const renderChats=d=>{const st=$('kStats'),ls=$('kList');st.textContent='';ls.textContent='';const t=d.totals||{};
[[t.chats||0,'chat','chats'],[t.questions||0,'question','questions'],[t.handoffs||0,'handed to owner','handed to owner']].forEach(([n,a,b])=>st.append(el('span',n+' '+(n==1?a:b))));
if(!d.chats||!d.chats.length){ls.append(el('p','No customer chats yet. They appear here once the café is live and customers use the chat.','muted small'));return}
d.chats.forEach(c=>{const det=el('details',null,'kchat');const sm=el('summary');const first=(c.messages.find(m=>m.role==='user')||{}).content||'';
const left=el('span');left.append(el('b',first.length>60?first.slice(0,60)+'…':first));sm.append(left);const right=el('span');right.style.cssText='display:flex;gap:6px;align-items:center;flex:none';
if(c.handoff)right.append(el('span','Handed over','ho'));right.append(el('span',ago(c.started_at),'muted small'));sm.append(right);det.append(sm);
const th=el('div',null,'thread');c.messages.forEach(m=>th.append(el('div',m.content,'tm '+(m.role==='user'?'u':'a'))));det.append(th);ls.append(det)})};
const openChats=async c=>{kc=c;$('dKt').textContent='Chats · '+c.name;kHello();$('kIn').value='';$('kStats').textContent='';$('kList').textContent='';$('kList').append(el('p','Loading…','muted small'));dK.showModal();
const r=await fetch('/api/admin/chats?cafe='+encodeURIComponent(c.id),{credentials:'same-origin'});let d={chats:[]};try{if(r.ok)d=await r.json()}catch(e){}renderChats(d)};
$('kF').onsubmit=async e=>{e.preventDefault();const q=$('kIn').value.trim();if(!q||!kc)return;if(!kMsgs.length)kLog.textContent='';
kMsgs.push({role:'user',content:q});kLog.append(el('div',q,'tm u'));$('kIn').value='';const w=el('div','Thinking…','tm a');kLog.append(w);kScroll();busy($('kGo'),true);
const r=await post('/api/chat',{cafe:kc.slug,messages:kMsgs.slice(-12),test:true});busy($('kGo'),false);
if(r.ok&&r.d.reply){w.textContent=r.d.reply;kMsgs.push({role:'assistant',content:r.d.reply});const tags=[];if(r.d.topic)tags.push('Topic: '+r.d.topic);if(r.d.handoff)tags.push("Would go to the owner's inbox");if(r.d.booking_requested)tags.push('Would save a booking request');if(tags.length)kLog.append(el('div',tags.join(' · '),'kmeta'))}
else{kMsgs.pop();w.className='tm err';w.textContent=r.status===503?"The AI key isn't added yet, so the assistant can't answer. Add ANTHROPIC_API_KEY as a secret in Cloudflare, then try again.":r.status===429?'Too many messages. Wait a minute and try again.':'Something went wrong. Try again.'}
kScroll();$('kIn').focus()};
$('rCp').onclick=async()=>{try{await navigator.clipboard.writeText($('rLnk').value)}catch(e){$('rLnk').select()}$('rCp').querySelector('.lbl').textContent='Copied';toast('Link copied')};
$('cp1').onclick=async()=>{try{await navigator.clipboard.writeText($('lnk').value)}catch(e){$('lnk').select()}$('cp1').querySelector('.lbl').textContent='Copied';toast('Link copied')};
load();`,
  });


// demo: { seed, assets, shim } turns this into the sample dashboard at /demo/dashboard (see demo.js)
export const dashboardPage = (nonce, user, supportCafe = null, demo = null) =>
  page({
    title: "Dashboard",
    nonce,
    body: `${demo ? `<header class="bar">${LOGO}<span class="tag">Sample</span><div class="who"><a class="btn ghost sm" href="/demo" aria-label="The café's site">${icon("store", 16)}<span class="lbl">The café's site</span></a><a class="btn sm dark" href="/#get-started">Get started</a></div></header>
<div class="support demo">A sample dashboard for Pandan &amp; Co., a pretend café. Tap anything: nothing here is real, saved or sent. New orders arrive while you look around.</div>` : appBar(user, supportCafe ? "Support view" : "")}
${supportCafe ? `<div class="support">You're seeing this café's dashboard as its owner does. <a href="/admin">Back to admin</a></div>` : ""}
<main class="main">
<div class="hello"><div><p id="hi" class="muted" style="margin:0 0 4px">Hello</p><h1 id="cn">Your café</h1></div>
<div class="acts"><span class="pill" id="st">Loading</span><a class="btn ghost sm" id="site" href="#" target="_blank" rel="noopener" hidden>${icon("store", 16)}<span class="lbl">My website</span></a><button type="button" class="btn ghost sm" id="tryBtn">${icon("inbox", 16)}<span class="lbl">Try your assistant</span></button><button type="button" class="btn ghost sm" id="tourBtn">${icon("spark", 16)}<span class="lbl">Tour</span></button></div></div>
<section class="hero" id="hero" hidden><span class="glow"></span><h2 id="hh"></h2><p id="hp"></p>
<div class="track" aria-label="Progress"><div id="t1">Setting up</div><div id="t2">Free pilot</div><div id="t3">Live</div></div></section>
<section class="getready" id="setup" hidden aria-labelledby="setupH"><div class="sh"><div><h2 id="setupH">Get your café ready</h2><p class="muted small">Finish these and hXe switches your website on for customers.</p></div><b class="pct" id="pctN"></b></div>
<div class="pbar" role="progressbar" aria-labelledby="setupH" aria-valuemin="0" aria-valuemax="7" id="pbarW"><i id="pbar"></i></div><ol class="chk" id="steps"></ol></section>
<div class="stats" id="qstats">
<div class="stat"><span class="k">${icon("inbox", 16)} Needs your reply</span><b id="kIn" class="n">–</b><span class="sub" id="kInS">&nbsp;</span></div>
<div class="stat"><span class="k">${icon("cal", 16)} Bookings waiting</span><b id="kBk" class="n">–</b><span class="sub" id="kBkS">&nbsp;</span></div>
<div class="stat"><span class="k">${icon("bag", 16)} New orders</span><b id="kOr" class="n">–</b><span class="sub" id="kOrS">&nbsp;</span></div>
<div class="stat"><span class="k">${icon("chart", 16)} Sales today</span><b id="kTd" class="n">–</b><span class="sub" id="kTdS">&nbsp;</span></div></div>
<nav class="tabs2" role="tablist" aria-label="Dashboard sections">
<button role="tab" data-t="orders" aria-selected="false">Orders <span class="bdg" id="bOr" hidden></span></button>
<button role="tab" data-t="inbox" aria-selected="true">Inbox <span class="bdg" id="bIn" hidden></span></button>
<button role="tab" data-t="bookings" aria-selected="false">Bookings <span class="bdg" id="bBk" hidden></span></button>
<button role="tab" data-t="info" aria-selected="false" id="tabInfo">Your info</button>
<button role="tab" data-t="report" aria-selected="false">Report</button>
<button role="tab" data-t="settings" aria-selected="false">Settings</button></nav>

<section class="tp" id="p-orders" role="tabpanel" hidden><div class="ohd"><p class="muted small intro" id="orIntro"></p><span class="live" title="This page checks for new orders every 20 seconds"><i></i>Live</span></div><div class="otools" id="oTools"><div class="pausebar" id="pauseBar" hidden><b id="pauseT"></b><button type="button" class="btn xs" id="resumeBtn">Resume orders</button></div>
<div class="tbtns"><button type="button" class="btn ghost sm" id="pauseBtn"><span class="lbl">Pause orders</span></button><button type="button" class="btn ghost sm" id="wakeBtn" aria-pressed="false"><span class="lbl">Keep screen on</span></button><button type="button" class="btn ghost sm" id="notifBtn" aria-pressed="false"><span class="lbl">Alerts off</span></button></div>
<div class="pausechips" id="pauseChips" hidden><span class="muted small">Pause for</span><button type="button" class="ch2" data-m="15">15 min</button><button type="button" class="ch2" data-m="30">30 min</button><button type="button" class="ch2" data-m="60">1 hour</button><button type="button" class="ch2" data-m="-1">Rest of today</button></div>
<details class="soldq" id="soldQ"><summary>Sold out today <span class="muted" id="soldN"></span></summary><p class="muted small">Tap an item to mark it sold out or back on. Customers see it straight away.</p><div class="chips2" id="soldChips"></div></details></div>
<div class="ofilt" id="oFilt" role="group" aria-label="Show orders by payment"><span class="muted small">Show</span><button type="button" class="fch" data-pay="all" aria-pressed="true">All</button><button type="button" class="fch" data-pay="paynow" aria-pressed="false">PayNow</button><button type="button" class="fch" data-pay="counter" aria-pressed="false">At the counter</button><button type="button" class="fch" data-pay="unpaid" aria-pressed="false">Not paid yet</button></div>
<div id="ordersList" class="lanes"><section class="lane l-new" aria-labelledby="lnH"><header><h3 id="lnH"><i></i>New</h3><span class="lc" id="lnN">0</span></header><p class="lhint">Accept and pick when it'll be ready</p><div class="lbody" id="oNew"></div></section>
<section class="lane l-prep" aria-labelledby="lpH"><header><h3 id="lpH"><i></i>Preparing</h3><span class="lc" id="lpN">0</span></header><p class="lhint">Mark ready, then collected or served</p><div class="lbody" id="oPrep"></div></section>
<section class="lane l-done" aria-labelledby="ldH"><header><h3 id="ldH"><i></i>Done today</h3><span class="lc" id="ldN">0</span></header><p class="lhint">Collected, served, declined or cancelled</p><div class="lbody" id="oDone"></div></section></div></section>
<section class="tp" id="p-inbox" role="tabpanel"><p class="muted small intro">Questions your assistant couldn't answer, handed over to you. Reply to the customer if they left a contact, then tick it off.</p><div id="inboxList" class="list"></div></section>
<section class="tp" id="p-bookings" role="tabpanel" hidden><p class="muted small intro" id="bkIntro">Booking requests from your website. Confirm, then message the customer on WhatsApp.</p><div id="bookingsList" class="list"></div></section>
<section class="tp" id="p-info" role="tabpanel" hidden>
<p class="muted small intro">Changes show on your website and in your assistant's answers straight away.</p>
<div class="ecard"><h3>Notice at the top of your website</h3><p class="muted small">For example: "Closed 24 to 26 Dec. Merry Christmas!" Leave empty for none.</p><input id="iNotice" maxlength="200" placeholder="No notice"></div>
<div class="ecard"><h3>Opening hours</h3><div id="iHours" class="hrs"></div>
<label class="lbl2" for="iClose">Planned closures or changes</label><textarea id="iClose" maxlength="500" rows="2" placeholder="e.g. Closed on public holidays"></textarea></div>
<div class="ecard"><div class="ehd"><h3>Menu</h3><button type="button" class="btn ghost sm" id="addItem">${icon("plus", 16)}<span class="lbl">Add item</span></button></div>
<p class="muted small">Tap allergens to mark what each item contains. "Sold out" hides the price and tells customers it's not available.</p><div id="iMenu" class="menued"></div></div>
<div class="ecard" id="faqCard"><div class="ehd"><h3>Answers your assistant knows</h3><button type="button" class="btn ghost sm" id="faqAdd">${icon("plus", 16)}<span class="lbl">Add an answer</span></button></div><p class="muted small">Your assistant uses these word for word. They also show on your website under Questions people ask.</p><div id="faqList" class="faql"></div></div>
<div class="savebar"><span class="muted small" id="saveMsg">No unsaved changes</span><button type="button" class="btn" id="saveInfo"><span class="spin"></span><span class="lbl">Save changes</span></button></div>
</section>
<section class="tp" id="p-settings" role="tabpanel" hidden>
<p class="muted small intro">How your website takes orders and bookings, your QR codes, your team and your login.</p>
<div class="ecard" id="setOrders"><div class="ehd"><h3>Online orders</h3><label class="sw" title="Online orders on or off"><input type="checkbox" id="oOn" aria-label="Take orders online"><i></i></label></div>
<p class="muted small">Customers order from your website for pickup or to their table, and pay at the counter or by PayNow. New orders appear in the Orders tab.</p>
<div id="oMore" class="omore"><span class="lbl2">Order types</span><label class="ck2"><input type="checkbox" id="oPick"> Pickup</label><label class="ck2"><input type="checkbox" id="oDine"> At the table (customers type their table number)</label>
<label class="lbl2" for="oPrep">Usual time to get an order ready</label><select id="oPrep"><option value="5">5 minutes</option><option value="10">10 minutes</option><option value="15">15 minutes</option><option value="20">20 minutes</option><option value="30">30 minutes</option><option value="45">45 minutes</option></select>
<span class="lbl2">How customers pay</span><label class="ck2"><input type="checkbox" id="oCounter"> At the counter</label><label class="ck2"><input type="checkbox" id="oPn"> PayNow, when they order</label>
<div id="pnBox" class="pnbox"><div class="vseg" id="pnSeg" role="group" aria-label="PayNow type"><button type="button" data-v="mobile">Mobile number</button><button type="button" data-v="uen">Business UEN</button></div>
<label class="lbl2" for="oPnId" id="pnLbl">Mobile number registered for PayNow</label><input id="oPnId" maxlength="14" autocomplete="off">
<label class="lbl2" for="oPnName">Name customers see when they pay</label><input id="oPnName" maxlength="25" placeholder="As your bank shows it">
<button type="button" class="btn ghost sm" id="pnTestBtn"><span class="lbl">Test this PayNow code</span></button><div id="pnTest"></div></div></div>
<div class="ehd"><span class="muted small"></span><button type="button" class="btn sm" id="oSave"><span class="spin"></span><span class="lbl">Save</span></button></div></div>
<div class="ecard" id="setBook"><div class="ehd"><h3>Table bookings</h3><label class="sw" title="Bookings on or off"><input type="checkbox" id="bOn" aria-label="Take bookings online"><i></i></label></div>
<p class="muted small">Customers pick a day and time on your website. You confirm each request in the Bookings tab.</p>
<div id="bMore" class="omore"><div class="two2"><div><label class="lbl2" for="bMax">Biggest group online</label><input type="number" id="bMax" min="1" max="30"></div><div><label class="lbl2" for="bDays">How far ahead</label><select id="bDays"><option value="7">1 week</option><option value="14">2 weeks</option><option value="30">1 month</option><option value="60">2 months</option></select></div></div></div>
<div class="ehd"><span class="muted small"></span><button type="button" class="btn sm" id="bSave"><span class="spin"></span><span class="lbl">Save</span></button></div></div>
<div class="ecard" id="setDlv"><div class="ehd"><h3>Delivery apps</h3></div>
<p class="muted small">On GrabFood, foodpanda or Deliveroo? Paste your shop link. Your website gets a Delivery button, and your assistant sends people there when they ask about delivery. Leave it empty if you don't deliver.</p>
<label class="lbl2" for="dlvUrl">Your delivery shop link</label><input type="url" id="dlvUrl" inputmode="url" placeholder="https://food.grab.com/sg/en/restaurant/…" autocomplete="off">
<div class="ehd"><span class="muted small"></span><button type="button" class="btn sm" id="dSave"><span class="spin"></span><span class="lbl">Save</span></button></div></div>
<div class="ecard" id="qrCard"><h3>QR codes</h3><p class="muted small">Put these on your counter and tables. Table codes fill in the table number, so customers can order straight to their table.</p>
<div class="qrsite"><div class="qrbox" id="qrSite"></div><div><b>Your website</b><p class="muted small" id="qrSiteUrl"></p><button type="button" class="btn ghost sm" id="qrCopy"><span class="lbl">Copy link</span></button></div></div>
<div class="qrmake"><label class="lbl2" for="qrN">How many tables?</label><input type="number" id="qrN" min="1" max="60" value="10"><button type="button" class="btn sm" id="qrMake"><span class="spin"></span><span class="lbl">Make table codes</span></button><button type="button" class="btn ghost sm" id="qrPrint" hidden><span class="lbl">Print</span></button></div>
<div id="qrGrid" class="qrgrid"></div></div>
<div class="ecard" id="teamCard"><h3>Your team</h3><p class="muted small">Give each staff member their own login. Staff can handle orders, bookings and the inbox, but can't change your info or these settings.</p>
<div id="teamList" class="tlist"></div>
<div class="two2"><div><label class="lbl2" for="tmName">Name</label><input id="tmName" maxlength="80" placeholder="e.g. Ben"></div><div><label class="lbl2" for="tmEmail">Email</label><input id="tmEmail" type="email" maxlength="200" placeholder="ben@email.com"></div></div>
<div class="ehd"><span class="muted small">They get a one-time link (valid 3 days) to set their password.</span><button type="button" class="btn sm" id="tmAdd"><span class="spin"></span><span class="lbl">Add staff</span></button></div></div>
<div class="ecard" id="appCard"><div class="appc"><img src="/icons/app-192.png" alt="" width="56" height="56"><div><h3>Put hXe on your home screen</h3><p class="muted small" id="appHow">Open this page in Safari, tap Share, then Add to Home Screen. hXe then opens like an app, straight to your dashboard.</p></div><button type="button" class="btn sm" id="appBtn" hidden><span class="lbl">Install</span></button></div></div>
<div class="ecard" id="acctCard"><h3>Your login</h3><p class="muted small" id="acctWho"></p>
<label class="lbl2" for="pwCur">Current password</label><input id="pwCur" type="password" autocomplete="current-password">
<div class="two2"><div><label class="lbl2" for="pwNew">New password</label><input id="pwNew" type="password" autocomplete="new-password"></div><div><label class="lbl2" for="pwNew2">Type it again</label><input id="pwNew2" type="password" autocomplete="new-password"></div></div>
<div class="ehd"><span class="muted small">At least 10 characters. Your other devices will be logged out.</span><button type="button" class="btn sm" id="pwSave"><span class="spin"></span><span class="lbl">Change password</span></button></div></div>
<div class="qrprint" id="qrPrintArea" aria-hidden="true"></div>
</section>
<section class="tp" id="p-report" role="tabpanel" hidden>
<div class="rtop"><div class="seg per" role="radiogroup" aria-label="Period"><input type="radio" name="per" id="per1" value="1"><label for="per1">Today</label><input type="radio" name="per" id="per7" value="7" checked><label for="per7">7 days</label><input type="radio" name="per" id="per30" value="30"><label for="per30">30 days</label><input type="radio" name="per" id="per90" value="90"><label for="per90">90 days</label><input type="radio" name="per" id="perC" value="custom"><label for="perC">Pick dates</label></div><a class="btn ghost sm" id="csvBtn" href="#" download>${icon("chart", 16)}<span class="lbl">Download orders</span></a></div>
<form class="rrange" id="rRange" hidden novalidate><label class="lbl2" for="rFrom">From</label><input type="date" id="rFrom" required><label class="lbl2" for="rTo">to</label><input type="date" id="rTo" required><button type="submit" class="btn sm" id="rGo">Show</button></form><p class="rlab" id="rLab" aria-live="polite"></p>
<div class="stats" style="margin-top:16px">
<div class="stat"><span class="k">Chats</span><b id="rC" class="n">–</b></div><div class="stat"><span class="k">Questions</span><b id="rQ" class="n">–</b></div>
<div class="stat"><span class="k">Handed to you</span><b id="rH" class="n">–</b></div><div class="stat"><span class="k">Booking requests</span><b id="rB" class="n">–</b></div>
<div class="stat"><span class="k">Online orders</span><b id="rO" class="n">–</b></div><div class="stat"><span class="k">Online sales</span><b id="rS" class="n">–</b></div>
<div class="stat"><span class="k">Average order</span><b id="rA" class="n">–</b></div><div class="stat"><span class="k">Customer rating</span><b id="rR" class="n">–</b><span class="sub" id="rRS">&nbsp;</span></div></div>
<div class="rgrid"><div class="ecard"><h3>What customers asked about</h3><div id="rTopics" class="bars"></div></div>
<div class="ecard"><h3>Questions per day</h3><div id="rDays" class="cols"></div></div></div>
<div class="ecard" id="rTopW"><h3>Best sellers online</h3><div id="rTop" class="bars"></div></div>
<div class="ecard" id="rRevW"><h3>What customers said</h3><p class="muted small">Ratings customers left after collecting their order.</p><div id="rRev" class="revs"></div></div>
<div class="ecard"><h3>Questions your assistant couldn't answer</h3><p class="muted small">Things customers wanted to know that your assistant didn't. Tap Answer once and it will know next time.</p><div id="rMiss" class="miss"></div></div>
</section>
</main>
<div class="coach" id="coach" hidden><div class="cspot" id="cSpot"></div><div class="cbub" id="cBub" role="dialog" aria-modal="true" aria-labelledby="cH" tabindex="-1"><i class="carr" id="cArr"></i>
<div class="ctop"><span class="cstep" id="cStep"></span><button class="xbtn cx" type="button" id="cX" aria-label="Close the tour">${icon("x", 16)}</button></div>
<div class="cbody" id="cBody"><h2 id="cH"></h2><p id="cP"></p><div class="tplan" id="cPlan" hidden></div></div>
<div class="cfoot"><div class="tdots" id="cDots"></div><button type="button" class="btn ghost sm" id="cBack">Back</button><button type="button" class="btn sm" id="cNext">Next</button></div></div></div>
<button type="button" class="hfab" id="hfab" aria-label="Open the hXe helper" aria-expanded="false"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.8 7L4 20l1.1-4.6A8 8 0 1 1 21 12z"/><path d="M9 10.5h.01M12 10.5h.01M15 10.5h.01"/></svg><span>Help</span></button>
<div class="hpan" id="hpan" role="dialog" aria-modal="false" aria-labelledby="hpT" hidden><div class="hph"><span class="hmk">h<i>X</i></span><div><b id="hpT">hXe helper</b><small>Sums up your day and takes you anywhere</small></div><button type="button" class="hx" id="hpX" aria-label="Close the helper">${icon("x", 16)}</button></div>
<div class="hmsgs" id="hMsgs" aria-live="polite"></div><div class="hsug" id="hSug"></div>
<form class="hform" id="hF" novalidate><input id="hIn" maxlength="200" autocomplete="off" placeholder="e.g. where do I change my hours?" aria-label="Ask the helper"><button type="submit" aria-label="Send"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form></div>
<dialog id="dT" aria-labelledby="dTt"><div class="dh"><h2 id="dTt">Try your assistant</h2><button class="xbtn" type="button" data-close aria-label="Close">${icon("x", 18)}</button></div>
<div class="db" style="display:grid;gap:10px"><p class="muted small">Ask what your customers usually ask. Test chats aren't saved and don't show in your Inbox or Report.</p>
<div class="klog" id="tLog" aria-live="polite"></div><form class="kform" id="tF" novalidate><input id="tIn" maxlength="500" placeholder="Do you have halal food?" aria-label="Your test question" autocomplete="off"><button class="btn sm" id="tGo"><span class="spin"></span><span class="lbl">Send</span></button></form></div></dialog>
<dialog id="dL" aria-labelledby="dLt"><div class="dh"><h2 id="dLt">Confirm your allergen info</h2><button class="xbtn" type="button" data-close aria-label="Close">${icon("x", 18)}</button></div>
<div class="db" style="display:grid;gap:12px"><p class="muted small">Your website and assistant show these allergens to customers. If anything is wrong, close this and fix it under Your info first.</p>
<div class="alist" id="aList"></div><label class="cfm"><input type="checkbox" id="aOk"> I've checked the allergens for every item on my menu</label>${BTN("aGo", "Confirm allergen info")}${ERR("aErr")}</div></dialog>
<dialog id="dTe" aria-labelledby="dTet"><div class="dh"><h2 id="dTet">Teach your assistant</h2><button class="xbtn" type="button" data-close aria-label="Close">${icon("x", 18)}</button></div>
<div class="db" style="display:grid;gap:12px"><p class="muted small" id="teSub">Answer once. Your assistant will use your answer whenever someone asks this.</p>
<label class="lbl2" for="teQ">Question</label><input id="teQ" maxlength="200">
<label class="lbl2" for="teA">Your answer</label><textarea id="teA" rows="4" maxlength="600" placeholder="e.g. Yes, dogs are welcome at our outdoor tables."></textarea>
<button type="button" class="btn" id="teSave"><span class="spin"></span><span class="lbl">Save answer</span></button></div></dialog>
<dialog id="dLk" aria-labelledby="dLkt"><div class="dh"><h2 id="dLkt">Login link</h2><button class="xbtn" type="button" data-close aria-label="Close">${icon("x", 18)}</button></div>
<div class="db" style="display:grid;gap:12px;justify-items:center;text-align:center"><p class="muted small" id="lkSub"></p><div class="pnq" id="lkQr"></div><input id="lkUrl" readonly style="width:100%"><button type="button" class="btn" id="lkCopy"><span class="lbl">Copy link</span></button></div></dialog>
<dialog id="dV" class="viewer" aria-labelledby="dVt"><div class="vh"><h2 id="dVt">Your website</h2><div class="vseg" id="vSize" role="group" aria-label="Preview size"><button type="button" data-v="phone" aria-pressed="true">Phone</button><button type="button" data-v="wide" aria-pressed="false">Wide</button></div><a class="btn ghost xs" id="vOpen" target="_blank" rel="noopener">Open in new tab</a><button class="xbtn" type="button" data-close aria-label="Close">${icon("x", 18)}</button></div><div class="vb"><iframe id="vFrame" title="Your website"></iframe></div></dialog>`,
    script: `try{if(window.top!==window)document.documentElement.classList.add('framed')}catch(e){document.documentElement.classList.add('framed')}
${demo ? `window.__DEMO=${JSON.stringify({ seed: demo.seed, assets: demo.assets }).replace(/</g, "\\u003c")};(()=>{${demo.shim}})();` : ""}
${JS_BASE}${LOGOUT_JS}${greet}
const SITE=s=>${demo ? "'/demo'" : "'/c/'+s"};
$('hi').textContent=g+${JSON.stringify(user.name ? ", " + user.name.split(" ")[0] : "").replace(/</g, "\\u003c")};
const CAFE=${JSON.stringify(supportCafe || "")};const Q=CAFE?'&cafe='+encodeURIComponent(CAFE):'';
const el=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e};
const ago=t=>{const m=Math.round((Date.now()-t)/60000);return m<1?'just now':m<60?m+' min ago':m<1440?Math.round(m/60)+' h ago':Math.round(m/1440)+' d ago'};
const ALG=['Gluten','Dairy','Egg','Nuts','Peanuts','Soy','Sesame','Shellfish','Fish'];
let D=null,days=7,rng=null,dirty=false;
const perQ=()=>rng?'from='+rng.from+'&to='+rng.to:'days='+days;
/* tabs */
const tabs=[...document.querySelectorAll('[role=tab]')];
const show=t=>{tabs.forEach(b=>b.setAttribute('aria-selected',b.dataset.t===t));document.querySelectorAll('.tp').forEach(p=>p.hidden=p.id!=='p-'+t);try{history.replaceState(null,'','#'+t)}catch(e){}};
tabs.forEach(b=>b.onclick=()=>show(b.dataset.t));
/* inbox */
const renderInbox=()=>{const box=$('inboxList');box.textContent='';
if(!D.inbox.length){const e=el('div',null,'empty');e.append(el('div','✓','mono'),el('b','All caught up'),el('p','When your assistant cannot answer something, it will show up here.'));box.append(e);return}
D.inbox.forEach(m=>{const c=el('article',null,'icard');const top=el('div',null,'irow');top.append(el('b',m.question,'iq'),el('span',ago(m.at),'muted small'));c.append(top);
if(m.topic)c.append(el('span',m.topic,'tagx'));
const det=el('details');det.append(el('summary','Show the chat'));const th=el('div',null,'thread');m.context.forEach(x=>th.append(el('div',x.content,'tm '+(x.role==='user'?'u':'a'))));det.append(th);c.append(det);
const b=el('button','Mark done','btn ghost xs');b.type='button';b.onclick=async()=>{b.disabled=true;const r=await post('/api/owner/resolve',{id:m.id,cafe:CAFE||undefined});if(r.ok){c.style.opacity='.4';setTimeout(()=>{D.inbox=D.inbox.filter(x=>x.id!==m.id);renderInbox();counts()},250)}else{b.disabled=false;toast(r.d.message||'Could not update')}};
const row=el('div',null,'acts2');if(D.role==='owner'){const t=el('button','Answer and teach','btn xs');t.type='button';t.onclick=()=>teach(m.question,m.id);row.append(t)}row.append(b);c.append(row);box.append(c)})};
/* bookings */
const BS={new:'Waiting for you',confirmed:'Confirmed',declined:'Declined',cancelled:'Cancelled',no_show:'No-show',done:'Done'};
const wa=(b,msg)=>{let n=String(b.contact||'').replace(/[^0-9+]/g,'');if(!n)return null;if(n.startsWith('+'))n=n.slice(1);else if(n.length===8)n='65'+n;return 'https://wa.me/'+n+'?text='+encodeURIComponent(msg)};
const renderBookings=()=>{const box=$('bookingsList');box.textContent='';
if(!D.info.bookings)$('bkIntro').textContent='Online bookings are off, so customers are told to walk in. Turn them on in Settings.';
if(!D.bookings.length){const e=el('div',null,'empty');e.append(el('div','0','mono'),el('b','No booking requests yet'),el('p','Requests from your website will appear here.'));box.append(e);return}
const todayK=new Date(Date.now()+288e5).toISOString().slice(0,10),tomK=new Date(Date.now()+288e5+864e5).toISOString().slice(0,10);
const dayLab=k=>k===todayK?'Today':k===tomK?'Tomorrow':new Date(k+'T00:00:00Z').toLocaleDateString('en-SG',{weekday:'long',day:'numeric',month:'short',timeZone:'UTC'});
const rank=b=>b.status==='new'?0:b.status==='confirmed'?1:2;
const list=D.bookings.slice().sort((x,y)=>rank(x)-rank(y)||(rank(x)===1?((x.day||'9')+(x.time||'')).localeCompare((y.day||'9')+(y.time||'')):y.created_at-x.created_at));
let lastG='';
list.forEach(b=>{const g=b.status==='new'?'Waiting for you':b.status==='confirmed'?(b.day?dayLab(b.day):'Confirmed'):'Earlier';if(g!==lastG){lastG=g;box.append(el('h4',g,'bgrp'))}
const c=el('article',null,'icard bk '+b.status);const top=el('div',null,'irow');const who=el('div');who.append(el('b',b.name+' · '+b.party+(b.party==1?' person':' people'),'iq'),el('div',b.at_text,'when'));top.append(who,el('span',BS[b.status]||b.status,'pill '+(b.status==='new'?'pilot':b.status==='confirmed'||b.status==='done'?'active':'paused')));c.append(top);
const meta=el('div',null,'muted small');meta.textContent=(b.code?'#'+b.code+' · ':'')+b.contact+' · '+(b.source==='web'?'booked online':'from the chat')+' · '+ago(b.created_at);c.append(meta);if(b.notes)c.append(el('p','Note: '+b.notes,'onote'));
const row=el('div',null,'acts2');const act=(label,st,cls)=>{const x=el('button',label,'btn xs '+(cls||'ghost'));x.type='button';x.onclick=async()=>{x.disabled=true;const r=await post('/api/owner/booking',{id:b.id,status:st,cafe:CAFE||undefined});if(r.ok){b.status=st;renderBookings();counts();toast(BS[st]||'Saved')}else{x.disabled=false;toast(r.d.message||'Could not update')}};row.append(x)};
const cafeName=D.cafe.name;
if(b.status==='new'){act('Confirm','confirmed','');act('Decline','declined')}
if(b.status==='confirmed'){act('Came','done');act('No-show','no_show');act('Cancel','cancelled')}
const msg=b.status==='declined'?'Hi '+b.name+', sorry, we are fully booked for '+b.at_text+' at '+cafeName+'. Hope to see you another time!':'Hi '+b.name+', your booking at '+cafeName+' for '+b.party+' on '+b.at_text+' is confirmed. See you then!';
const link=(b.status==='confirmed'||b.status==='declined')?wa(b,msg):null;if(link){const a=el('a','Message on WhatsApp','btn ghost xs');a.href=link;a.target='_blank';a.rel='noopener';row.append(a)}
c.append(row);box.append(c)})};
/* your info */
const hoursOf=v=>{const m=String(v||'').match(/(\\d{1,2}):(\\d{2})\\s*to\\s*(\\d{1,2}):(\\d{2})/);return m?{open:m[1].padStart(2,'0')+':'+m[2],close:m[3].padStart(2,'0')+':'+m[4]}:null};
const markDirty=()=>{dirty=true;$('saveMsg').textContent='Unsaved changes';document.querySelector('.savebar').classList.add('on')};
const renderInfo=()=>{$('iNotice').value=D.info.notice||'';$('iClose').value=D.info.closures||'';
const h=$('iHours');h.textContent='';D.info.days.forEach(d=>{const v=D.info.hours[d],t=hoursOf(v),closed=!t&&/closed/i.test(v||'');const r=el('div',null,'hr');r.dataset.d=d;
const lab=el('span',d,'dn');const o=el('input');o.type='time';o.value=t?t.open:'';const c=el('input');c.type='time';c.value=t?t.close:'';
const cl=el('label',null,'cl');const cb=el('input');cb.type='checkbox';cb.checked=closed;cl.append(cb,document.createTextNode(' Closed'));
const sync=()=>{o.disabled=c.disabled=cb.checked};cb.onchange=()=>{sync();markDirty()};o.oninput=c.oninput=markDirty;sync();
o.setAttribute('aria-label',d+' opens');c.setAttribute('aria-label',d+' closes');r.append(lab,o,el('span','to','muted small'),c,cl);h.append(r)});
const mbox=$('iMenu');mbox.textContent='';D.info.menu.forEach(addItem)};
const addItem=(m)=>{m=m||{n:'',p:null,d:'',a:[],sold:false};const w=el('div',null,'mi');
const r1=el('div',null,'mrow');const n=el('input');n.placeholder='Item name';n.value=m.n||'';n.className='mn';n.maxLength=80;const pr=el('input');pr.placeholder='Price';pr.inputMode='decimal';pr.value=m.p!=null?m.p:'';pr.className='mp';
const del=el('button','×','xbtn');del.type='button';del.setAttribute('aria-label','Remove item');del.onclick=()=>{w.remove();markDirty()};r1.append(n,pr,del);
const d=el('input');d.placeholder='Short description (optional)';d.value=m.d||'';d.maxLength=300;
const al=el('div',null,'algs');ALG.concat((m.a||[]).filter(x=>!ALG.includes(x))).forEach(a=>{const b=el('button',a,'ach');b.type='button';b.dataset.a=a;b.setAttribute('aria-pressed',(m.a||[]).includes(a)?'true':'false');b.onclick=()=>{b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')==='true'?'false':'true');markDirty()};al.append(b)});
const so=el('label',null,'sold');const sc=el('input');sc.type='checkbox';sc.checked=!!m.sold;sc.onchange=markDirty;so.append(sc,document.createTextNode(' Sold out'));
[n,pr,d].forEach(x=>x.oninput=markDirty);w.append(r1,d,al,so);$('iMenu').append(w);return w};
$('addItem').onclick=()=>{const w=addItem();markDirty();w.querySelector('.mn').focus()};
$('iNotice').oninput=markDirty;$('iClose').oninput=markDirty;
$('saveInfo').onclick=async()=>{const hours={};document.querySelectorAll('.hr').forEach(r=>{const [o,c]=r.querySelectorAll('input[type=time]');const cb=r.querySelector('input[type=checkbox]');if(cb.checked)hours[r.dataset.d]={closed:true};else if(o.value&&c.value)hours[r.dataset.d]={open:o.value,close:c.value}});
const menu=[...document.querySelectorAll('.mi')].map(w=>({n:w.querySelector('.mn').value.trim(),p:w.querySelector('.mp').value.trim().replace('$',''),d:w.querySelectorAll('input')[2].value.trim(),a:[...w.querySelectorAll('.ach[aria-pressed=true]')].map(b=>b.dataset.a),sold:w.querySelector('.sold input').checked})).filter(m=>m.n);
busy($('saveInfo'),true);const r=await post('/api/owner/info',{cafe:CAFE||undefined,hours,menu,closures:$('iClose').value,notice:$('iNotice').value});busy($('saveInfo'),false);
if(r.ok){dirty=false;$('saveMsg').textContent='Saved. Your website and assistant are updated.';toast('Saved');if(!D.setup.info){D.setup.info=true;renderSetup()}load(false);setTimeout(()=>{if(!dirty)document.querySelector('.savebar').classList.remove('on')},2500)}else toast(r.d.message||'Could not save')};
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
/* report */
const renderReport=()=>{const R=D.report;{const tb=$('rTop');tb.textContent='';$('rTopW').hidden=!R.topItems.length;const mx=Math.max(1,...R.topItems.map(x=>x.q));R.topItems.forEach(x=>{const r=el('div',null,'rbar');const tr=el('span',null,'tr');const f=el('i');f.style.width=(x.q/mx*100)+'%';tr.append(f);r.append(el('span',x.n),tr,el('b',String(x.q)));tb.append(r)})}$('rO').textContent=R.orders.total;setMoney($('rS'),R.orders.sales);if(R.orders.total)setMoney($('rA'),R.orders.sales/R.orders.total);else $('rA').textContent='–';{const rt=R.rating;$('rR').textContent='';if(rt.avg){$('rR').append(document.createTextNode(rt.avg.toFixed(1)),el('span','★','rstar'));$('rRS').textContent=rt.n+(rt.n===1?' rating':' ratings')}else{$('rR').textContent='–';$('rRS').textContent='No ratings yet'}const rv=$('rRev');rv.textContent='';$('rRevW').hidden=!rt.reviews.length;rt.reviews.forEach(x=>{const r=el('div',null,'rev');const h=el('div',null,'revh');h.append(el('span','★★★★★'.slice(0,x.rating)+'☆☆☆☆☆'.slice(0,5-x.rating),'rst'),el('b',x.name||'A customer'),el('span','#'+x.code+' · '+ago(x.at),'muted small'));r.append(h,el('p',x.text));rv.append(r)})}$('csvBtn').href='/api/owner/export?'+perQ()+Q;$('csvBtn').hidden=D.role!=='owner';$('rC').textContent=R.chats;$('rQ').textContent=R.questions;$('rH').textContent=R.handoffs;$('rB').textContent=R.bookings.total;
const t=$('rTopics');t.textContent='';const max=Math.max(1,...R.topics.map(x=>x.n));if(!R.topics.length)t.append(el('p','No questions yet in this period.','muted small'));
R.topics.forEach(x=>{const r=el('div',null,'rbar');const lab=el('span',x.topic);const tr=el('span',null,'tr');const f=el('i');f.style.width=(x.n/max*100)+'%';tr.append(f);r.append(lab,tr,el('b',String(x.n)));t.append(r)});
{const P=R.period||{},fd=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-SG',{day:'numeric',month:'short',year:P.from&&P.from.slice(0,4)!==P.to.slice(0,4)?'numeric':undefined,timeZone:'UTC'});
$('rLab').textContent=P.kind==='today'?'Today so far, since midnight':P.kind==='range'?(P.from===P.to?new Date(P.from+'T12:00:00Z').toLocaleDateString('en-SG',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}):fd(P.from)+' to '+fd(P.to)+' · '+R.days+' days'):'Last '+R.days+' days, up to now';
const dh=$('rDays').closest('.ecard,.card,section');const h3=dh&&dh.querySelector('h3');if(h3)h3.textContent=P.hourly?'Questions by hour':'Questions per day'}
const c=$('rDays');c.textContent='';const dm=Math.max(1,...R.perDay.map(x=>x.n));if(!R.perDay.length)c.append(el('p','No questions yet in this period.','muted small'));
R.perDay.forEach(x=>{const col=el('div',null,'col');const f=el('i');f.style.height=Math.max(4,x.n/dm*100)+'%';f.title=x.d+': '+x.n;const hr=(R.period||{}).hourly,hh=hr?+x.d.slice(0,2):0;col.append(el('b',String(x.n)),f,el('span',hr?((hh+11)%12+1)+(hh<12?'am':'pm'):new Date(x.d+'T00:00:00').toLocaleDateString('en-SG',{day:'numeric',month:'short'})));c.append(col)});
const ms=$('rMiss');ms.textContent='';if(!R.unanswered.length)ms.append(el('p','Nothing missed. Your assistant answered everything.','muted small'));
R.unanswered.forEach(x=>{const r=el('div',null,'mq');r.append(el('span',x.content),el('span',ago(x.created_at),'muted small'));const known=(D.info.faq||[]).some(f=>f.q.toLowerCase().replace(/[?!. ]+$/,'')===String(x.content).toLowerCase().replace(/[?!. ]+$/,''));if(known)r.append(el('span','✓ Answered','ok'));else if(D.role==='owner'){const t=el('button','Answer','btn ghost xs');t.type='button';t.onclick=()=>teach(x.content,null);r.append(t)}ms.append(r)})};
const sgDay=(off=0)=>new Date(Date.now()+288e5+off*864e5).toISOString().slice(0,10);
document.querySelectorAll('[name=per]').forEach(r=>r.onchange=()=>{const rr=$('rRange');
if(r.value==='custom'){rr.hidden=false;$('rTo').max=$('rFrom').max=sgDay();$('rTo').min=$('rFrom').min=sgDay(-365);if(!$('rFrom').value){$('rFrom').value=sgDay(-13);$('rTo').value=sgDay()}$('rFrom').focus();return}
rr.hidden=true;rng=null;days=+r.value;load(false)});
$('rRange').onsubmit=e=>{e.preventDefault();const f=$('rFrom').value,t=$('rTo').value;
if(!f||!t){toast('Pick a start and an end date.');return}if(f>t){toast('The start date is after the end date.');return}if(t>sgDay()){toast('The end date can’t be in the future.');return}
rng={from:f,to:t};load(false)};
const sub=(k,t)=>{$(k+'S').textContent=t};
const setMoney=(e,v)=>{const p=(Math.round(v*100)/100).toFixed(2).split('.');e.textContent='';e.append(el('span','$','cur'),document.createTextNode(Number(p[0]).toLocaleString('en-SG')),el('span','.'+p[1],'cents'))};
const counts=()=>{const nOr=D.orders.filter(o=>o.status==='new').length;$('kOr').textContent=nOr;$('bOr').textContent=nOr;$('bOr').hidden=!nOr;setMoney($('kTd'),D.today.sales);sub('kTd',D.today.orders?D.today.orders+(D.today.orders===1?' order today':' orders today'):'No orders yet');$('kTd').classList.toggle('z',!D.today.orders);sub('kOr',nOr?'To accept':'None waiting');$('kOr').classList.toggle('z',!nOr);
const nIn=D.inbox.length,nBk=D.bookings.filter(b=>b.status==='new').length;$('kIn').textContent=nIn;$('kBk').textContent=nBk;sub('kIn',nIn?'To answer':'All caught up');sub('kBk',nBk?'To confirm':'None waiting');$('kIn').classList.toggle('z',!nIn);$('kBk').classList.toggle('z',!nBk);$('bIn').textContent=nIn;$('bIn').hidden=!nIn;$('bBk').textContent=nBk;$('bBk').hidden=!nBk};
const load=async(all=true)=>{const r=await fetch('/api/owner/data?'+perQ()+Q,{credentials:'same-origin'});if(r.status===401){location.href='/login';return}
if(!r.ok){const e=await r.json().catch(()=>({}));toast(e.message||'Could not load your dashboard');return}D=await r.json();const c=D.cafe;
$('cn').textContent=c.name;const S={setup:'Being set up',pilot:'Free pilot',active:'Live',paused:'Paused'},P={starter:'Starter',growth:'Growth',pro:'Pro',custom:'Build your own'};
$('st').textContent=(S[c.status]||c.status)+' · '+(P[c.plan]||c.plan);$('st').className='pill '+c.status;$('site').href=SITE(c.slug);$('site').hidden=false;
const step={setup:1,pilot:2,active:3,paused:2}[c.status]||1;['t1','t2','t3'].forEach((id,i)=>$(id).classList.toggle('on',i<step));
const H={setup:["We're setting up your assistant","Check your website and info below. We'll switch it on for customers when you're happy."],paused:["Your assistant is paused","Message hXe when you'd like to turn it back on."]}[c.status];
$('hero').hidden=!H;if(H){$('hh').textContent=H[0];$('hp').textContent=H[1]}

renderSetup();if(!D.setup.tour&&D.role!=='admin'&&!tourAuto){tourAuto=true;setTimeout(openTour,600)}
renderPause();renderSold();renderTeam();counts();renderOrders();renderInbox();renderBookings();renderReport();if(all||!dirty)renderInfo();if(all){renderSettings();renderAcct();renderFaq()}const staff=D.role==='staff';['setOrders','setBook','setDlv','qrCard','teamCard','faqCard'].forEach(id=>$(id).hidden=staff);$('acctCard').hidden=D.role==='admin';if(!D.canEdit){$('tabInfo').hidden=true}
if(all&&!firstShown){firstShown=true;if(!hadHash&&(D.settings.orders.on||D.orders.length))show('orders')}};
document.querySelectorAll('dialog').forEach(d=>{const shut=d.close.bind(d);d.close=()=>{if(!d.open||d.classList.contains('out'))return;if(matchMedia('(prefers-reduced-motion: reduce)').matches){shut();return}d.classList.add('out');setTimeout(()=>{d.classList.remove('out');shut()},190)};d.addEventListener('cancel',e=>{e.preventDefault();d.close()});d.addEventListener('click',e=>{if(e.target===d)d.close()})});
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
const prog=step=>post('/api/owner/progress',{step,cafe:CAFE||undefined});
const dT=$('dT'),dL=$('dL'),dV=$('dV');
/* website pop-up */
const vSize=v=>{dV.classList.toggle('phone',v==='phone');$('vSize').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===v)))};
$('vSize').querySelectorAll('button').forEach(b=>b.onclick=()=>vSize(b.dataset.v));
const openSite=()=>{const u=SITE(D.cafe.slug);$('vOpen').href=u;$('vFrame').src=u;vSize('phone');dV.showModal();if(!D.setup.site){D.setup.site=true;renderSetup();prog('site')}};
dV.addEventListener('close',()=>{$('vFrame').src='about:blank'});
$('site').onclick=e=>{e.preventDefault();openSite()};
/* allergen sign-off */
const openAllergens=()=>{const L=$('aList');L.textContent='';$('aOk').checked=false;showErr($('aErr'),'');
if(!D.info.menu.length){L.append(el('p','Your menu is empty. Add your items under Your info first.','muted small'));$('aGo').disabled=true}else{$('aGo').disabled=false;
D.info.menu.forEach(m=>{const r=el('div',null,'arow');r.append(el('span',m.n,'an'));const c=el('span',null,'achips');if(m.a&&m.a.length)m.a.forEach(a=>c.append(el('span',a,'ach on')));else c.append(el('span','No allergens marked','ach none'));r.append(c);L.append(r)})}
dL.showModal()};
$('aGo').onclick=async()=>{if(!$('aOk').checked){showErr($('aErr'),'Tick the box to confirm.');return}busy($('aGo'),true);const r=await post('/api/owner/progress',{step:'allergens',confirm:true,cafe:CAFE||undefined});busy($('aGo'),false);
if(r.ok){D.setup.allergens=r.d.allergens;dL.close();renderSetup();toast('Allergen info confirmed')}else showErr($('aErr'),r.d.message||'Could not save.')};
/* test chat */
let tMsgs=[];const tLog=$('tLog');
const tHello=()=>{tMsgs=[];tLog.textContent='';tLog.append(el('div','Try: "Are you open on Sunday?" or "Is there anything without nuts?"','tm a hint'))};
const openTest=()=>{tHello();$('tIn').value='';dT.showModal();setTimeout(()=>$('tIn').focus(),80)};$('tryBtn').onclick=openTest;
$('tF').onsubmit=async e=>{e.preventDefault();const q=$('tIn').value.trim();if(!q)return;if(!tMsgs.length)tLog.textContent='';
tMsgs.push({role:'user',content:q});tLog.append(el('div',q,'tm u'));$('tIn').value='';const w=el('div','Thinking…','tm a');tLog.append(w);tLog.scrollTop=tLog.scrollHeight;busy($('tGo'),true);
const r=await post('/api/chat',{cafe:D.cafe.slug,messages:tMsgs.slice(-12),test:true});busy($('tGo'),false);
if(r.ok&&r.d.reply){w.textContent=r.d.reply;tMsgs.push({role:'assistant',content:r.d.reply});const tags=[];if(r.d.handoff)tags.push('This would go to your Inbox');if(r.d.booking_requested)tags.push('This would save a booking request');if(tags.length)tLog.append(el('div',tags.join(' · '),'kmeta'));if(!D.setup.test){D.setup.test=true;renderSetup()}}
else{tMsgs.pop();w.className='tm err';w.textContent=r.status===503?"Your assistant isn't switched on yet. hXe will turn it on soon, then you can try it here.":r.status===429?'Too many messages. Wait a minute and try again.':'Something went wrong. Try again.'}
tLog.scrollTop=tLog.scrollHeight;$('tIn').focus()};
/* getting-started checklist */
const renderSetup=()=>{const S=D.setup,box=$('setup');if(D.role==='staff'){box.hidden=true;return}
{const sb=document.querySelector('.savebar');if(sb&&!S.info&&!dirty){sb.classList.add('on');$('saveMsg').textContent='Everything right? Tap Save to confirm.'}}
const fmt=t=>new Date(t).toLocaleDateString('en-SG',{day:'numeric',month:'short'});
const st=[
{t:'Set up your login',d:'Done when you opened your invite link.',done:true},
{t:'Take the 1-minute tour',d:'See what each part of your dashboard does.',done:S.tour,b:'Start tour',f:()=>openTour()},
{t:'Check your website',d:'Look through it the way a customer would.',done:S.site,b:'Open website',f:openSite},
{t:'Check your hours and menu',d:'Fix anything wrong or missing under Your info, then tap Save.',done:S.info,b:'Open Your info',f:()=>{show('info');$('p-info').scrollIntoView({behavior:'smooth',block:'start'})}},
{t:'Confirm your allergen info',d:S.allergens?'Confirmed by '+S.allergens.by+' on '+fmt(S.allergens.at)+'.':'Customers rely on this. Check every item before you go live.',done:!!S.allergens,b:'Confirm',f:openAllergens,own:true},
{t:'Set up orders, payments and bookings',d:'Choose pickup or table orders, how customers pay, and table bookings. Test your PayNow code with your own bank app.',done:S.orders,b:'Open Settings',f:()=>{show('settings');qrSite();$('p-settings').scrollIntoView({behavior:'smooth',block:'start'})},own:true},
{t:'Print your QR codes',d:'One for the counter and one for each table, so customers can order from their seat.',done:S.qr,b:'Make QR codes',f:()=>{show('settings');qrSite();setTimeout(()=>$('qrCard').scrollIntoView({behavior:'smooth',block:'start'}),60)},own:true},
{t:'Try your assistant',d:'Ask it a few things your customers usually ask.',done:S.test,b:'Try it',f:openTest},
{t:'Go live',d:S.live?'Your website is live for customers.':'hXe switches your website on once the steps above are done.',done:S.live}];
const n=st.filter(x=>x.done).length;if(n===st.length){box.hidden=true;return}
box.hidden=false;$('pctN').textContent=n+' of '+st.length+' done';$('pbar').style.width=(n/st.length*100)+'%';$('pbarW').setAttribute('aria-valuenow',n);
const nx=st.findIndex(x=>!x.done&&x.f);const ol=$('steps');ol.textContent='';
st.forEach((x,i)=>{const li=el('li',null,'stp'+(x.done?' done':'')+(i===nx?' next':''));li.append(el('span',x.done?'✓':String(i+1),'ck'));const tx=el('div');tx.append(el('b',x.t),el('p',x.d));li.append(tx);
if(!x.done&&x.f&&!(x.own&&D.role!=='owner')){const bt=el('button',x.b,'btn xs'+(i===nx?'':' ghost'));bt.type='button';bt.onclick=x.f;li.append(bt)}ol.append(li)})};
/* first-time tour */
const PLAN_N={starter:'Starter',growth:'Growth',pro:'Pro',custom:'Build your own'};
const READY=['Your café website with the AI chat built in','Menu with allergen filter and sold-out tags','Online orders for pickup or at the table, paid by PayNow or at the counter','Table bookings with a day and time picker','QR codes for your counter and tables','Inbox for questions handed to you','Report on questions, orders and best sellers','Change hours, menu and notices yourself','Staff logins you manage yourself'];
const S1=['Email alerts for new orders, bookings and questions'],S2=S1.concat(['WhatsApp auto-replies','WhatsApp booking reminders','Google reviews in your report']);
const SOON={starter:S1,growth:S2,pro:S2.concat(['Sales reports from your POS','Monthly check-in with hXe']),custom:S1};
/* each step points at a real part of the dashboard: t = what to highlight (first one found), tab = the tab to open first */
const steps=()=>{const own=D.role!=='staff',c=D.cafe.name,first=(document.getElementById('hi').textContent.split(', ')[1]||'');return [
{h:'Welcome to hXe'+(first?', '+first:''),p:'This is where you run '+c+'’s website and AI assistant. We’ll point out each part. It takes about a minute.'},
{t:['#qstats'],h:'Your day at a glance',p:'Questions waiting for you, booking requests, new orders and today’s sales. They update by themselves.'},
...(D.settings.orders.on?[{tab:'orders',t:['#ordersList .icard.new','#ordersList .icard','#p-orders'],h:'Orders',p:'New orders pop up here with a sound. Tap how long it’ll take to accept, then mark it ready and collected.'},
{tab:'orders',t:['#oTools'],h:'Busy at the counter?',p:'Pause new orders for a while, keep the screen on, and turn on alerts so you never miss one.'}]:[]),
{tab:'inbox',t:['#inboxList .icard','#p-inbox'],h:'Inbox',p:'Questions your assistant couldn’t answer, with the chat. Tap Answer and teach and it knows the answer from then on.'},
{tab:'bookings',t:['#bookingsList .icard.new','#bookingsList .icard','#p-bookings'],h:'Bookings',p:'Requests from your website. Nothing is booked until you confirm. Message on WhatsApp is already written for you.'},
...(own?[{tab:'info',t:['#p-info .ecard','#p-info'],h:'Your info',p:'Change opening hours, add a holiday notice, and edit prices and allergens. Your website and assistant update straight away.'}]:[]),
{tab:'report',t:['#p-report .rstats','#p-report .stats','#p-report .rtop','#p-report'],h:'Report',p:'Orders, sales, best sellers, ratings and what customers ask most, over 7, 30 or 90 days.'},
...(own?[{tab:'settings',t:['[data-t=settings]'],h:'Settings',p:'In this tab: turn orders and bookings on or off, set up PayNow, print QR codes and add your staff.'}]:[]),
{t:['#tryBtn'],h:'Try your assistant',p:'Chat with it the way a customer would. Test chats aren’t saved.'},
{t:['#site'],h:'Your website',p:'Open '+c+'’s website any time, to see what customers see.'},
{h:'What you get on '+(PLAN_N[D.cafe.plan]||'your')+' plan',plan:true},
own&&!D.setup.live?{t:['#setup'],h:'Last step: your checklist',p:'Work through these. When they’re done, hXe switches your website on for customers.',end:'Got it'}
:{t:['#tourBtn'],h:'You’re all set',p:'Replay this tour here any time. Need something changed? Message hXe on Instagram @hxeai.sg or email hxeai.sg@gmail.com.',end:'Done'}]};
let ti=0,TS=[],tourAuto=false,tPrevTab=null,tPrevFocus=null,tEl=null;
const coach=$('coach'),cSpot=$('cSpot'),cBub=$('cBub'),cArr=$('cArr');
const narrow=()=>innerWidth<=600;
const placeT=()=>{if(coach.hidden)return;const pad=8,vw=innerWidth,vh=innerHeight;
if(!tEl){cSpot.classList.add('none');cSpot.style.left=vw/2+'px';cSpot.style.top=vh/2+'px';cArr.hidden=true;
 if(!narrow()){cBub.style.left=Math.max(12,(vw-cBub.offsetWidth)/2)+'px';cBub.style.top=Math.max(12,(vh-cBub.offsetHeight)/2)+'px'}return}
const r=tEl.getBoundingClientRect(),top=Math.max(r.top-pad,6),bot=Math.min(r.bottom+pad,vh-6);
cSpot.classList.remove('none');cSpot.style.left=(r.left-pad)+'px';cSpot.style.top=top+'px';cSpot.style.width=(r.width+pad*2)+'px';cSpot.style.height=Math.max(0,bot-top)+'px';
if(narrow())return;const bw=cBub.offsetWidth,bh=cBub.offsetHeight,gap=16;
let y=bot+gap,below=true;if(y+bh>vh-12){y=top-gap-bh;below=false}if(y<12){y=Math.min(vh-bh-12,Math.max(12,top+12));below=null}
const x=Math.min(vw-bw-12,Math.max(12,r.left+r.width/2-bw/2));cBub.style.left=x+'px';cBub.style.top=y+'px';
cArr.hidden=below===null;cArr.style.left=Math.min(bw-28,Math.max(12,r.left+r.width/2-x-8))+'px';cArr.style.top=below?'-7px':'';cArr.style.bottom=below===false?'-7px':''};
const findT=s=>{for(const q of s.t||[]){const e=document.querySelector(q);if(e&&e.offsetParent!==null)return e}return null};
const drawT=()=>{const s=TS[ti];if(s.tab)show(s.tab);tEl=findT(s);
$('cStep').textContent=(ti+1)+' of '+TS.length;$('cH').textContent=s.h;$('cP').textContent=s.p||'';
const P=$('cPlan');P.hidden=!s.plan;P.textContent='';if(s.plan){[['Ready now',READY,'r'],['Coming soon',SOON[D.cafe.plan]||S1,'s']].forEach(([t,a,k])=>{const g=el('div',null,'tg '+k);g.append(el('h4',t));const u=el('ul',null,'tl');a.forEach(x=>u.append(el('li',x)));g.append(u);P.append(g)});P.append(el('p','Want something else? Ask hXe and we’ll see what we can build.','muted small'))}
const dots=$('cDots');dots.textContent='';TS.forEach((_,i)=>dots.append(el('i',null,i===ti?'on':'')));
$('cBack').hidden=ti===0;$('cNext').textContent=ti===TS.length-1?(s.end||'Done'):'Next';
cBub.classList.toggle('wide',!!s.plan);const b=$('cBody');b.classList.remove('in');void b.offsetWidth;b.classList.add('in');
if(tEl){tEl.style.scrollMarginTop=narrow()?'150px':'';tEl.style.scrollMarginBottom=narrow()?(cBub.offsetHeight+30)+'px':'';tEl.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:narrow()?'start':'center'})}
placeT();setTimeout(placeT,450)};
const openTour=()=>{TS=steps();ti=0;tPrevTab=(tabs.find(b=>b.getAttribute('aria-selected')==='true')||{}).dataset;tPrevTab=tPrevTab&&tPrevTab.t;tPrevFocus=document.activeElement;
document.querySelectorAll('dialog[open]').forEach(d=>d.close());coach.hidden=false;drawT();cBub.focus()};
const closeTour=()=>{if(coach.hidden)return;coach.hidden=true;if(tPrevTab)show(tPrevTab);
if(D&&!D.setup.tour){D.setup.tour=true;renderSetup();prog('tour')}if(tPrevFocus&&tPrevFocus.focus)try{tPrevFocus.focus({preventScroll:true})}catch(e){}};
$('tourBtn').onclick=openTour;$('cX').onclick=closeTour;
$('cNext').onclick=()=>{if(ti<TS.length-1){ti++;drawT()}else closeTour()};
$('cBack').onclick=()=>{if(ti>0){ti--;drawT()}};
coach.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();closeTour()}else if(e.key==='ArrowRight')$('cNext').click();else if(e.key==='ArrowLeft')$('cBack').click();
else if(e.key==='Tab'){const f=[...cBub.querySelectorAll('button')].filter(x=>!x.hidden);const i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus()}});
addEventListener('resize',placeT);addEventListener('scroll',placeT,{passive:true});
/* hXe helper: answers from the dashboard's own data and takes people to the right place (no AI needed) */
const HP=$('hpan'),HM=$('hMsgs'),hfab=$('hfab');let hStarted=false;
const hsay=(t,who)=>{const m=el('div',t,'hm '+(who||'bot'));HM.append(m);HM.scrollTop=HM.scrollHeight;return m};
const hOpen=()=>{HP.hidden=false;hfab.setAttribute('aria-expanded','true');if(!hStarted){hStarted=true;const first=($('hi').textContent.split(', ')[1]||'').trim();hsay('Hi'+(first?' '+first:'')+'! I can sum up your day and take you to any part of your dashboard. What do you need?');hSugg()}setTimeout(()=>$('hIn').focus(),200)};
const hClose=()=>{HP.hidden=true;hfab.setAttribute('aria-expanded','false')};
hfab.onclick=hOpen;$('hpX').onclick=hClose;HP.addEventListener('keydown',e=>{if(e.key==='Escape'){hClose();hfab.focus()}});
const flash=c=>{if(!c)return;if(c.tagName==='DETAILS')c.open=true;c.style.scrollMarginTop='140px';c.scrollIntoView({behavior:'smooth',block:c.offsetHeight>innerHeight*.6?'start':'center'});c.classList.remove('hflash');void c.offsetWidth;c.classList.add('hflash');setTimeout(()=>c.classList.remove('hflash'),1900)};
const cardOf=(tab,txt)=>{const h=[...document.querySelectorAll('#p-'+tab+' h3')].find(x=>x.textContent.includes(txt));return h&&h.closest('.ecard')};
const goTo=(tab,find)=>()=>{show(tab);setTimeout(()=>flash(typeof find==='string'?document.querySelector(find):find&&find()),90)};
const can=sel=>{const e=typeof sel==='string'?document.querySelector(sel):sel;return !!e&&!e.hidden};
const nOf=st=>D.orders.filter(o=>st.includes(o.status)).length;
const unpaidOf=()=>D.orders.filter(o=>o.pay_status!=='paid'&&['new','accepted','ready','collected'].includes(o.status));
const money=v=>'$'+Number(v||0).toFixed(2);
const ownerOnly='Only the café owner can change that. Ask them, or they can do it from their login.';
const HELP=[
[/(set ?up|setting|change|add|connect|number|uen).{0,20}(pay ?now|payment)|(pay ?now|payment).{0,20}(set ?up|setting|number|uen|change)/i,()=>can('#setOrders')?['PayNow is set up in Settings, under Online orders. You can test it with your own bank app there.',[['PayNow settings',goTo('settings','#setOrders')]]]:[ownerOnly]],
[/(unpaid|not paid|haven.?t paid|who.{0,10}paid|owe|check.{0,10}(bank|payment)|pay ?now)/i,()=>{const u=unpaidOf();return [u.length?u.length+' order'+(u.length>1?'s':'')+' not paid yet, '+money(u.reduce((a,o)=>a+o.total,0))+' in total.'+(u.some(o=>o.pay_status==='claimed')?' Some customers say they paid by PayNow: check your bank, then tap Mark paid.':''):'Everything is paid. Nice.',[['Show unpaid orders',()=>{show('orders');oPay='unpaid';renderOrders();setTimeout(()=>flash($('oFilt')),90)}],['Show PayNow orders',()=>{show('orders');oPay='paynow';renderOrders();setTimeout(()=>flash($('oFilt')),90)}]]]}],
[/(pause|busy|stop (taking )?orders|too many|slow down|overwhelm)/i,()=>['You can pause new orders for 15 minutes up to the rest of today. Customers see that you’re busy.',[['Pause orders',()=>{show('orders');setTimeout(()=>{flash($('oTools'));$('pauseBtn').click()},120)}]]]],
[/(sold ?out|run out|ran out|no more|finished (the|all))/i,()=>['Tap an item under Sold out today and customers see it straight away.',[['Sold out today',goTo('orders','#soldQ')]]]],
[/(deliver|grab|foodpanda|deliveroo)/i,()=>can('#setDlv')?[D.settings.delivery?'Your website’s Delivery button goes to your delivery shop link. You can change it in Settings.':'Add your GrabFood, foodpanda or Deliveroo shop link in Settings. Your website then gets a Delivery button.',[['Delivery apps',goTo('settings','#setDlv')]]]:[ownerOnly]],
[/(qr|print|sticker|table code)/i,()=>can('#qrCard')?['Your QR codes are in Settings. Pick how many tables, then Print.',[['QR codes',goTo('settings','#qrCard')]]]:[ownerOnly]],
[/(staff|team|employee|worker|invite|add (someone|a person|my)|remove (someone|staff))/i,()=>can('#teamCard')?['Add or remove staff in Settings, under Your team. Each person gets their own link to set a password.',[['Your team',goTo('settings','#teamCard')]]]:[ownerOnly]],
[/(password|log ?in|sign ?in|log ?out)/i,()=>['Change your password in Settings, under Your login.',[['Your login',goTo('settings','#acctCard')]]]],
[/(home ?screen|install|\\bapp\\b)/i,()=>['You can add this dashboard to your phone’s home screen, so it opens like an app.',[['How to',goTo('settings',()=>cardOf('settings','home screen'))]]]],
[/(alert|sound|notif|beep|miss(ed)? (an )?order|screen (off|sleep|on))/i,()=>['In the Orders tab, turn on Alerts and Keep screen on, and keep the page open at the counter. New orders play a sound.',[['Orders tools',goTo('orders','#oTools')]]]],
[/(hour|opening|closing|open (on|at|till|until)|close (on|at|early)|holiday|public holiday|\\bph\\b|closed|notice|announcement|banner)/i,()=>{const ok=!!cardOf('info','Opening hours');return ['Opening hours and closures are in Your info. For a one-off, like a holiday, add a notice: it shows at the top of your website.'+(D.canEdit?'':' Only the owner can change them.'),[['Opening hours',goTo('info',()=>cardOf('info','Opening hours'))],['Notice for customers',goTo('info',()=>cardOf('info','Notice'))]]]}],
[/(menu|price|item|dish|drink|food|allergen|add (a )?(new )?(drink|food|item|cake))/i,()=>['Your menu, prices and allergens are in Your info. Changes show on your website straight away.'+(D.canEdit?'':' Only the owner can change them.'),[['Edit menu',goTo('info',()=>cardOf('info','Menu'))]]]],
[/(inbox|question|customer.{0,10}ask|teach|answer|reply|message)/i,()=>{const n=D.inbox.length;return [n?n+' question'+(n>1?'s':'')+' waiting in your Inbox. Tap Answer and teach and your assistant knows it from then on.':'Your Inbox is clear.',[['Open Inbox',goTo('inbox','#inboxList')],...(can('#faqCard')?[['Answers it knows',goTo('info','#faqCard')]]:[])]]}],
[/(book|reserv|table for)/i,()=>{const w=D.bookings.filter(b=>b.status==='new').length,c=D.bookings.filter(b=>b.status==='confirmed').length;return [(w?w+' booking request'+(w>1?'s':'')+' waiting for you':'No booking requests waiting')+(c?', and '+c+' confirmed coming up.':'.'),[['Open Bookings',goTo('bookings','#bookingsList')],...(can('#setBook')?[['Booking settings',goTo('settings','#setBook')]]:[])]]}],
[/(sales|revenue|earn|made|money|takings|how much)/i,()=>{const t=D.today||{};return ['Today: '+money(t.sales)+' from '+(t.orders||0)+' order'+(t.orders===1?'':'s')+'. For the week or month, see Report.',[['Open Report',goTo('report','#p-report .stats')]]]}],
[/(download|csv|excel|spreadsheet|account(s|ing|ant)|export)/i,()=>['Download your orders as a spreadsheet from Report. Pick Today, 7, 30 or 90 days, or your own dates, first.',[['Download orders',goTo('report','#csvBtn')]]]],
[/(best ?sell|popular|rating|review|feedback|report|stat|trend|busiest|yesterday|last (week|month)|this (week|month)|date|period|from .* to)/i,()=>['Report shows best sellers, ratings, what customers said and what they ask about most. Pick Today, 7, 30 or 90 days, or your own dates.',[['Report periods',goTo('report','.rtop')],['Best sellers',goTo('report','#rTopW')],['Reviews',goTo('report','#rRevW')]]]],
[/(order|accept|preparing|ready|collect|kitchen)/i,()=>{const a=nOf(['new']),b=nOf(['accepted']),c=nOf(['ready']);return [a+b+c?[a&&a+' new',b&&b+' being prepared',c&&c+' ready for pickup'].filter(Boolean).join(', ')+'.':'No open orders right now. New ones pop up with a sound.',[['Open Orders',goTo('orders','#ordersList')]]]}],
[/(website|\\bsite\\b|link|share|instagram|customers see)/i,()=>['Open your website to see what customers see. Share the link on Instagram or print the QR code.',[['My website',()=>$('site').click()],...(can('#qrCard')?[['QR codes',goTo('settings','#qrCard')]]:[])]]],
[/(test|try).{0,20}(assistant|bot|chat|ai)|assistant|chatbot|\\bai\\b/i,()=>['Try your assistant the way a customer would. Test chats aren’t saved.',[['Try your assistant',()=>openTest()]]]],
[/(tour|how (do i |to )?use|new here|show me around|get started|confus|lost)/i,()=>['The tour points out each part of the dashboard. It takes about a minute.',[['Start the tour',()=>openTour()]]]],
[/(contact|hxe|support|human|call|whatsapp you|bug|broken|not working)/i,()=>['Message hXe on Instagram @hxeai.sg or email hxeai.sg@gmail.com. We usually reply the same day.']],
[/(how.{0,12}(going|today|doing)|summary|what.?s (new|up|happening)|overview|catch me up|today)/i,()=>{const t=D.today||{},a=nOf(['new']),b=nOf(['accepted','ready']),u=unpaidOf().length,w=D.bookings.filter(x=>x.status==='new').length,q=D.inbox.length;
 return ['Here’s today so far:\\n• '+a+' new order'+(a===1?'':'s')+', '+b+' being prepared\\n• '+u+' not paid yet\\n• '+w+' booking request'+(w===1?'':'s')+' waiting\\n• '+q+' question'+(q===1?'':'s')+' in your Inbox\\n• Sales: '+money(t.sales)+' from '+(t.orders||0)+' order'+(t.orders===1?'':'s'),
 [a+b?['Open Orders',goTo('orders','#ordersList')]:null,w?['Open Bookings',goTo('bookings','#bookingsList')]:null,q?['Open Inbox',goTo('inbox','#inboxList')]:null].filter(Boolean)]}]];
const hAnswer=t=>{for(const [re,f] of HELP){if(re.test(t)){const [msg,acts]=f();hsay(msg);if(acts&&acts.length){const r=el('div',null,'hacts');acts.forEach(([l,fn])=>{const b=el('button',l,'hgo');b.type='button';b.onclick=()=>{if(innerWidth<=600)hClose();fn()};r.append(b)});HM.append(r);HM.scrollTop=HM.scrollHeight}return}}
 hsay('I’m not sure about that one. I can sum up your day, or take you to orders, payments, hours, the menu, bookings, staff, QR codes or your report. Or message hXe on Instagram @hxeai.sg.');hSugg()};
const hSugg=()=>{const S=$('hSug');S.textContent='';S.hidden=false;["How’s today going?",'Show unpaid orders','Change my hours','Pause orders','Print QR codes','Add a staff member','Download my orders'].forEach(x=>{const b=el('button',x);b.type='button';b.onclick=()=>hAsk(x);S.append(b)})};
const hAsk=t=>{t=t.trim();if(!t)return;hsay(t,'me');setTimeout(()=>hAnswer(t),250)};
$('hF').onsubmit=e=>{e.preventDefault();const v=$('hIn').value;$('hIn').value='';hAsk(v)};
/* orders */
let firstShown=false;
const OS={new:'New',accepted:'Preparing',ready:'Ready',collected:'Done',declined:'Declined',cancelled:'Cancelled'};
const t12=ms=>new Date(ms).toLocaleTimeString('en-SG',{hour:'numeric',minute:'2-digit',timeZone:'Asia/Singapore'}).replace(' ','').toLowerCase();
const hm12=v=>{const h=+v.slice(0,2),m=v.slice(3);return ((h+11)%12+1)+(m!=='00'?':'+m:'')+(h>=12?'pm':'am')};
const whenOf=o=>o.mode==='dinein'?'Table '+o.table_no:o.pickup==='asap'?'Pickup · as soon as possible':'Pickup · '+hm12(o.pickup);
const payOf=o=>o.pay_status==='paid'?['Paid','active']:o.pay_method==='paynow'?(o.pay_status==='claimed'?['PayNow · customer says paid, check your bank','pilot']:['PayNow · not paid yet','paused']):['Pays at the counter','setup'];
const oact=async(o,action,mins)=>{const r=await post('/api/owner/order',{id:o.id,action,mins,cafe:CAFE||undefined});if(r.ok)toast({accept:'Accepted',decline:'Declined',ready:'Marked ready',collected:'Done',cancel:'Cancelled',paid:'Marked paid'}[action]);else toast(r.d.message||'Could not update');load(false)};
const orderCard=o=>{const c=el('article',null,'icard oc '+o.status);const top=el('div',null,'irow');const l=el('div');l.append(el('b','#'+o.code,'ocode'),el('span',whenOf(o),'owhen'));
top.append(l,el('span',OS[o.status],'pill '+({new:'pilot',accepted:'active',ready:'active',collected:'setup'}[o.status]||'paused')));c.append(top);
c.append(el('div',o.name+' · '+o.phone+' · '+ago(o.created_at)+(o.ready_at&&o.status==='accepted'?' · ready by '+t12(o.ready_at):''),'muted small'));
const ul=el('ul',null,'oitems');o.items.forEach(it=>{const li=el('li');li.append(el('b',it.q+' ×'),document.createTextNode(' '+it.n));if(it.note)li.append(el('em',' · '+it.note));ul.append(li)});c.append(ul);
if(o.note)c.append(el('p','Note: '+o.note,'onote'));
const pv=payOf(o),ft=el('div',null,'ofoot');ft.append(el('b','$'+o.total.toFixed(2)),el('span',pv[0],'pill '+pv[1]));c.append(ft);if(o.rating){const rr=el('p',null,'onote');rr.append(el('span','★★★★★'.slice(0,o.rating)+'☆☆☆☆☆'.slice(0,5-o.rating),'rated'),document.createTextNode(o.feedback?' “'+o.feedback+'”':' Rated by the customer'));c.append(rr)}
if(o.status==='new'){const pick=el('div',null,'rdy');pick.append(el('span','Accept · ready in','muted small'));[5,10,15,20,30,45].forEach(m=>{const x=el('button',m+' min','ch2'+(m===D.settings.orders.prep?' def':''));x.type='button';x.onclick=()=>oact(o,'accept',m);pick.append(x)});c.append(pick)}
const row=el('div',null,'acts2');const b=(t,fn,cls)=>{const x=el('button',t,'btn xs '+(cls||'ghost'));x.type='button';x.onclick=fn;row.append(x)};
if(o.status==='new')b('Decline',()=>oact(o,'decline'));
if(o.status==='accepted'){b('Mark ready',()=>oact(o,'ready'),'');b('Cancel',()=>oact(o,'cancel'))}
if(o.status==='ready')b(o.mode==='dinein'?'Served':'Collected',()=>oact(o,'collected'),'');
if(['new','accepted','ready','collected'].includes(o.status)&&o.pay_status!=='paid')b('Mark paid',()=>oact(o,'paid'));
const cn=D.cafe.name,msg=o.status==='ready'?'Hi '+o.name+', your order #'+o.code+' from '+cn+(o.mode==='dinein'?' is on its way.':' is ready for pickup!'):o.status==='declined'?'Hi '+o.name+', sorry, '+cn+' can’t take your order #'+o.code+' right now.':'Hi '+o.name+', thanks for your order #'+o.code+' at '+cn+(o.ready_at?'. It will be ready around '+t12(o.ready_at)+'.':'.');
const link=['accepted','ready','declined'].includes(o.status)?wa({contact:o.phone},msg):null;if(link){const a=el('a','Message on WhatsApp','btn ghost xs');a.href=link;a.target='_blank';a.rel='noopener';row.append(a)}
if(row.children.length)c.append(row);return c};
let oPay='all';
const PAYF={all:()=>true,paynow:o=>o.pay_method==='paynow',counter:o=>o.pay_method!=='paynow',unpaid:o=>o.pay_status!=='paid'&&!['declined','cancelled'].includes(o.status)};
const LANES=[['oNew','lnN',o=>o.status==='new','No new orders. They pop up here with a sound.'],['oPrep','lpN',o=>o.status==='accepted'||o.status==='ready','Nothing being prepared.'],['oDone','ldN',o=>!['new','accepted','ready'].includes(o.status),'Finished orders show here.']];
const renderOrders=()=>{const on=D.settings.orders.on;
$('orIntro').textContent=on?'New orders appear here by themselves, with a sound. Accept each one, then mark it ready.':'Online ordering is off. Turn it on in Settings.';
document.querySelectorAll('#oFilt .fch').forEach(b=>{const k=b.dataset.pay;b.setAttribute('aria-pressed',k===oPay);const n=D.orders.filter(o=>PAYF[k](o)&&o.status!=='declined'&&o.status!=='cancelled').length;b.dataset.n=n});
const vis=D.orders.filter(PAYF[oPay]);
LANES.forEach(([id,nid,f,empty])=>{const box=$(id),list=vis.filter(f);box.textContent='';$(nid).textContent=list.length;
if(!list.length)box.append(el('p',oPay==='all'?(id==='oNew'&&!on?'Ordering is off. Customers can still see your menu, book and ask questions.':empty):'None with this payment.','lempty'));list.forEach(o=>box.append(orderCard(o)))})};
document.querySelectorAll('#oFilt .fch').forEach(b=>b.onclick=()=>{oPay=b.dataset.pay;renderOrders()});
/* ordering and booking settings */
let pnType='mobile';
const syncSet=()=>{$('oMore').hidden=!$('oOn').checked;$('pnBox').hidden=!$('oPn').checked;$('bMore').hidden=!$('bOn').checked;
$('pnSeg').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===pnType)));$('oPnId').placeholder=pnType==='mobile'?'e.g. 91234567':'e.g. 201912345K';$('pnLbl').textContent=pnType==='mobile'?'Mobile number registered for PayNow':'Business UEN registered for PayNow'};
const renderSettings=()=>{const S=D.settings;$('oOn').checked=S.orders.on;$('oPick').checked=S.orders.pickup;$('oDine').checked=S.orders.dinein;$('oPrep').value=String(S.orders.prep);$('oCounter').checked=S.orders.counter;
const pn=S.orders.paynow;$('oPn').checked=!!pn;pnType=pn?pn.type:'mobile';$('oPnId').value=pn?pn.id:'';$('oPnName').value=pn?pn.name:'';$('bOn').checked=S.bookings.on;$('bMax').value=S.bookings.max;$('bDays').value=String(S.bookings.days);$('dlvUrl').value=S.delivery||'';$('pnTest').textContent='';syncSet()};
['oOn','oPn','bOn'].forEach(id=>$(id).onchange=syncSet);
$('pnSeg').querySelectorAll('button').forEach(b=>b.onclick=()=>{pnType=b.dataset.v;$('pnTest').textContent='';syncSet()});
$('pnTestBtn').onclick=async()=>{const box=$('pnTest');box.textContent='';const r=await fetch('/api/owner/paynow-test?type='+pnType+'&id='+encodeURIComponent($('oPnId').value)+'&name='+encodeURIComponent($('oPnName').value)+Q,{credentials:'same-origin'});const d=await r.json().catch(()=>({}));
if(!r.ok){box.append(el('p',d.message||'Check the details.','err2'));return}const q=el('div',null,'pnq');q.innerHTML=d.svg;box.append(q,el('p','Scan this with your own banking app. It should show '+$('oPnName').value.trim()+' as who you are paying. Don’t finish the payment: just check the name, then cancel.','muted small'))};
const saveSettings=async e=>{const b=e.currentTarget;busy(b,true);const r=await post('/api/owner/settings',{cafe:CAFE||undefined,orders:{on:$('oOn').checked,pickup:$('oPick').checked,dinein:$('oDine').checked,prep:+$('oPrep').value,counter:$('oCounter').checked,paynow:$('oPn').checked?{type:pnType,id:$('oPnId').value,name:$('oPnName').value}:null},bookings:{on:$('bOn').checked,max:+$('bMax').value,days:+$('bDays').value},delivery:$('dlvUrl').value.trim()});
busy(b,false);if(r.ok){toast('Saved. Your website is updated.');load(false)}else toast(r.d.message||'Could not save')};
$('oSave').onclick=saveSettings;$('bSave').onclick=saveSettings;$('dSave').onclick=saveSettings;
/* live: check for new orders, bookings and questions every 20 seconds */
let stamp=null,prevO=null,prevB=null;const baseTitle=document.title;
const chime=()=>{try{const a=new (window.AudioContext||window.webkitAudioContext)();[0,.18].forEach((t,i)=>{const o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=i?1046:784;o.connect(g);g.connect(a.destination);const s=a.currentTime+t;g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(.25,s+.02);g.gain.exponentialRampToValueAtTime(.0001,s+.4);o.start(s);o.stop(s+.45)})}catch(e){}};
const poll=async()=>{try{const r=await fetch('/api/owner/poll?x=1'+Q,{credentials:'same-origin'});if(!r.ok)return;const p=await r.json();
if(stamp!==null&&p.stamp!==stamp){if(p.orders>prevO){chime();toast('New order. It’s waiting in the Orders tab.');notify('New order')}else if(p.bookings>prevB){chime();toast('New booking request. Confirm it in the Bookings tab.');notify('New booking request')}load(false)}
stamp=p.stamp;prevO=p.orders;prevB=p.bookings;const n=p.orders+p.bookings;document.title=(n?'('+n+') ':'')+baseTitle}catch(e){}};
setInterval(poll,20000);setTimeout(poll,1500);
/* busy: pause new orders */
const renderPause=()=>{const pu=D.settings.orders.pausedUntil,on=!!(pu&&pu>Date.now());$('oTools').hidden=!D.settings.orders.on&&!D.info.menu.length;$('pauseBar').hidden=!on;$('pauseBtn').hidden=on||!D.settings.orders.on;$('pauseChips').hidden=true;if(on)$('pauseT').textContent='New online orders are paused until '+t12(pu)+'.'};
$('pauseBtn').onclick=()=>{$('pauseChips').hidden=!$('pauseChips').hidden};
const setPause=async m=>{const r=await post('/api/owner/pause',{mins:m,cafe:CAFE||undefined});if(r.ok){toast(m?'Online orders paused':'Online orders are back on');load(false)}else toast(r.d.message||'Could not update')};
$('pauseChips').querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>setPause(+b.dataset.m));$('resumeBtn').onclick=()=>setPause(0);
/* keep the screen awake at the counter */
let wl=null,wantWake=false;
const paintWake=()=>{$('wakeBtn').setAttribute('aria-pressed',String(!!wl));$('wakeBtn').querySelector('.lbl').textContent=wl?'Screen stays on':'Keep screen on'};
const wake=async on=>{wantWake=on;try{if(on&&!wl){wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>{wl=null;paintWake()})}else if(!on&&wl){await wl.release();wl=null}}catch(e){wantWake=false;toast('This browser can’t keep the screen on')}paintWake()};
if(!('wakeLock' in navigator))$('wakeBtn').hidden=true;$('wakeBtn').onclick=()=>wake(!wl);
document.addEventListener('visibilitychange',()=>{if(wantWake&&!wl&&!document.hidden)wake(true)});
/* alerts when this tab is in the background */
const paintNotif=()=>{const b=$('notifBtn');if(!('Notification' in window)){b.hidden=true;return}const on=Notification.permission==='granted';b.setAttribute('aria-pressed',String(on));b.querySelector('.lbl').textContent=on?'Alerts on':'Alerts off'};
$('notifBtn').onclick=async()=>{try{await Notification.requestPermission()}catch(e){}paintNotif();if(window.Notification&&Notification.permission==='denied')toast('Alerts are blocked. Allow notifications for this site in your browser settings.')};paintNotif();
const notify=t=>{try{if(window.Notification&&Notification.permission==='granted'&&document.hidden)new Notification(t,{body:D.cafe.name,tag:'hxe-'+t})}catch(e){}};
/* quick sold out */
const renderSold=()=>{const box=$('soldChips');box.textContent='';$('soldQ').hidden=!D.info.menu.length;D.info.menu.forEach((m,i)=>{const b=el('button',m.n,'ch2'+(m.sold?' def':''));b.type='button';b.setAttribute('aria-pressed',String(!!m.sold));
b.onclick=async()=>{b.disabled=true;const r=await post('/api/owner/soldout',{i,n:m.n,sold:!m.sold,cafe:CAFE||undefined});b.disabled=false;if(r.ok){m.sold=!m.sold;renderSold();toast(m.n+(m.sold?' is sold out':' is back on'))}else toast(r.d.message||'Could not update')};box.append(b)});
const n=D.info.menu.filter(m=>m.sold).length;$('soldN').textContent=n?'· '+n:''};
/* QR codes */
const qrLoad=async n=>{const r=await fetch('/api/owner/qr?tables='+n+Q,{credentials:'same-origin'});return r.ok?r.json():null};
let qrDone=false;const qrSite=async()=>{if(qrDone)return;qrDone=true;const d=await qrLoad(0);if(!d)return;$('qrSite').innerHTML=d.site.svg;$('qrSiteUrl').textContent=d.site.url;$('qrCopy').onclick=async()=>{try{await navigator.clipboard.writeText(d.site.url);toast('Link copied')}catch(e){toast(d.site.url)}}};
$('qrMake').onclick=async()=>{const n=Math.min(60,Math.max(1,+$('qrN').value||1));busy($('qrMake'),true);const d=await qrLoad(n);busy($('qrMake'),false);if(!d){toast('Could not make the codes');return}
const g=$('qrGrid'),pa=$('qrPrintArea');g.textContent='';pa.textContent='';if(!D.setup.qr&&D.role==='owner'){post('/api/owner/progress',{step:'qr',cafe:CAFE||undefined});D.setup.qr=true;renderSetup()}d.tables.forEach(t=>{const mk=()=>{const c=el('div',null,'qcard');const q=el('div',null,'qq');q.innerHTML=t.svg;c.append(el('b',D.cafe.name),q,el('span','Scan to order','muted small'),el('strong','Table '+t.n));return c};g.append(mk());pa.append(mk())});$('qrPrint').hidden=false};
$('qrPrint').onclick=()=>window.print();
/* team */
const showLink=(title,sub,d)=>{$('dLkt').textContent=title;$('lkSub').textContent=sub;$('lkQr').innerHTML=d.qr;$('lkUrl').value=d.link;$('dLk').showModal()};
$('lkCopy').onclick=async()=>{try{await navigator.clipboard.writeText($('lkUrl').value);toast('Link copied')}catch(e){$('lkUrl').select()}};
const renderTeam=()=>{const box=$('teamList');box.textContent='';(D.team||[]).forEach(u=>{const r=el('div',null,'trow');const tx=el('div');tx.append(el('b',(u.name||u.email)+(u.id===D.me.id?' (you)':'')),el('span',u.email+' · '+(u.role==='owner'?'Owner':'Staff')+' · '+(u.pending?'invite not used yet':u.last_login_at?'last in '+ago(u.last_login_at):'set up'),'muted small'));r.append(tx);
if(u.role==='staff'){const lk=el('button',u.pending?'New invite link':'Password reset link','btn ghost xs');lk.type='button';lk.onclick=async()=>{const x=await post('/api/owner/team-link',{user_id:u.id,cafe:CAFE||undefined});if(x.ok)showLink(x.d.kind==='invite'?'Invite link':'Password reset link','For '+(u.name||u.email)+'. Send it to them, or let them scan the code. It works once.',x.d);else toast(x.d.message||'Could not make a link')};
let arm=false;const rm=el('button','Remove','btn ghost xs');rm.type='button';rm.onclick=async()=>{if(!arm){arm=true;rm.textContent='Tap again to remove';setTimeout(()=>{arm=false;rm.textContent='Remove'},4000);return}const x=await post('/api/owner/team-remove',{user_id:u.id,cafe:CAFE||undefined});if(x.ok){toast('Removed');load(false)}else toast(x.d.message||'Could not remove')};const a=el('div',null,'acts2');a.append(lk,rm);r.append(a)}box.append(r)})};
$('tmAdd').onclick=async()=>{const name=$('tmName').value.trim(),email=$('tmEmail').value.trim();if(!email){toast('Add their email');$('tmEmail').focus();return}busy($('tmAdd'),true);const r=await post('/api/owner/team-invite',{name,email,cafe:CAFE||undefined});busy($('tmAdd'),false);
if(r.ok){$('tmName').value='';$('tmEmail').value='';showLink('Invite link','For '+(name||email)+'. Send it to them on WhatsApp, or let them scan the code. It works once and lasts 3 days.',r.d);load(false)}else toast(r.d.message||'Could not add them')};
/* your login */
const renderAcct=()=>{$('acctWho').textContent='Logged in as '+(D.me.name?D.me.name+' · ':'')+D.me.email};
$('pwSave').onclick=async()=>{const a=$('pwNew').value;if(a!==$('pwNew2').value){toast('The new passwords don’t match');return}busy($('pwSave'),true);const r=await post('/api/owner/password',{current:$('pwCur').value,next:a,cafe:CAFE||undefined});busy($('pwSave'),false);
if(r.ok){['pwCur','pwNew','pwNew2'].forEach(id=>$(id).value='');toast('Password changed')}else toast(r.d.message||'Could not change it')};
tabs.forEach(b=>{if(b.dataset.t==='settings')b.addEventListener('click',qrSite)});if(location.hash==='#settings')setTimeout(qrSite,800);
/* teach the assistant */
let teId=null;
const teach=(q,id)=>{teId=id;$('teQ').value=q||'';$('teA').value='';$('teSub').textContent=id?'Answer once. Your assistant will use your answer next time, and this question leaves your Inbox.':'Answer once. Your assistant will use your answer whenever someone asks this.';$('dTe').showModal();setTimeout(()=>$(q?'teA':'teQ').focus(),50)};
$('teSave').onclick=async()=>{busy($('teSave'),true);const r=await post('/api/owner/teach',{q:$('teQ').value,a:$('teA').value,id:teId||undefined,cafe:CAFE||undefined});busy($('teSave'),false);
if(r.ok){$('dTe').close();D.info.faq=r.d.faq.map(x=>({q:x.q,a:x.a}));if(teId){D.inbox=D.inbox.filter(x=>x.id!==teId);renderInbox();counts()}renderFaq();if(D.report)renderReport();toast('Saved. Your assistant knows this now.')}else toast(r.d.message||'Could not save')};
$('faqAdd').onclick=()=>teach('',null);
const renderFaq=()=>{const box=$('faqList');box.textContent='';const F=D.info.faq||[];
if(!F.length){box.append(el('p','Nothing yet. When you answer a question from your Inbox, it shows up here.','muted small'));return}
F.forEach((x,i)=>{const r=el('details',null,'faqi');r.append(el('summary',x.q));const a=el('p',x.a);const acts=el('div',null,'acts2');
const ed=el('button','Edit','btn ghost xs');ed.type='button';ed.onclick=()=>{teach(x.q,null);$('teA').value=x.a};
let arm=false;const rm=el('button','Remove','btn ghost xs');rm.type='button';rm.onclick=async()=>{if(!arm){arm=true;rm.textContent='Tap again to remove';setTimeout(()=>{arm=false;rm.textContent='Remove'},4000);return}
const z=await post('/api/owner/faq-remove',{i,q:x.q,cafe:CAFE||undefined});if(z.ok){D.info.faq=z.d.faq.map(y=>({q:y.q,a:y.a}));renderFaq();toast('Removed')}else toast(z.d.message||'Could not remove')};
acts.append(ed,rm);r.append(a,acts);box.append(r)})};
/* put hXe on the home screen */
let installEv=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEv=e;$('appBtn').hidden=false;$('appHow').textContent='Install hXe so it opens like an app, straight to your dashboard.'});
$('appBtn').onclick=async()=>{if(!installEv)return;installEv.prompt();try{const c=await installEv.userChoice;if(c.outcome==='accepted'){$('appBtn').hidden=true;toast('hXe is on your home screen')}}catch(e){}installEv=null};
if(matchMedia('(display-mode: standalone)').matches||navigator.standalone){$('appCard').hidden=true}
else if(!/iphone|ipad|ipod/i.test(navigator.userAgent)&&!/android/i.test(navigator.userAgent)){$('appHow').textContent='On your phone, open this page and add it to your home screen. On iPhone: Share, then Add to Home Screen. On Android: menu, then Install app.'}
else if(/android/i.test(navigator.userAgent)){$('appHow').textContent='Tap your browser menu, then Install app or Add to Home screen. hXe then opens like an app, straight to your dashboard.'}
const hadHash=!!location.hash;const start=(location.hash||'#inbox').slice(1);show(['orders','inbox','bookings','info','report','settings'].includes(start)?start:'inbox');
load();`,
  });
