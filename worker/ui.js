// Server-rendered pages for logins, invites, the admin area and the owner dashboard.
import qrcode from "qrcode-generator";

// A QR code as an inline SVG (made here on the server, so no outside service sees the secret).
export const qrSvg = (text) => {
  const q = qrcode(0, "M");
  q.addData(text);
  q.make();
  return q.createSvgTag({ cellSize: 5, margin: 3, scalable: true });
};
// Every page gets a strict Content-Security-Policy with a per-response nonce for its script.

export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const CSS = `
*{box-sizing:border-box;margin:0}
:root{--ink:#0a0a0a;--mut:#6b6b6b;--line:#e7e7e4;--bg:#f6f6f3;--card:#fff;--g:#2f5e46;--bad:#b3261e}
body{font:16px/1.5 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--ink);background:var(--bg);-webkit-font-smoothing:antialiased}
a{color:inherit}
.top{display:flex;align-items:center;justify-content:space-between;padding:18px 24px;border-bottom:1px solid var(--line);background:#fff}
.logo{font-weight:800;letter-spacing:-.04em;font-size:22px;text-decoration:none}.logo i{font-style:normal;color:var(--g)}
.wrap{max-width:1040px;margin:0 auto;padding:32px 24px 80px}
.narrow{max-width:440px;margin:8vh auto 0;padding:0 20px}
.card{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:28px}
h1{font-size:28px;letter-spacing:-.03em;line-height:1.15;margin-bottom:6px}
h2{font-size:19px;letter-spacing:-.02em;margin-bottom:12px}
.sub{color:var(--mut);margin-bottom:22px}
label{display:block;font-size:14px;font-weight:600;margin:14px 0 6px}
label small{font-weight:400;color:var(--mut)}
input,select{width:100%;min-height:46px;border:1px solid #d6d6d2;border-radius:12px;padding:0 14px;font:inherit;background:#fff}
input:focus,select:focus{outline:2px solid var(--ink);outline-offset:1px;border-color:var(--ink)}
button{min-height:46px;border:0;border-radius:999px;padding:0 22px;font:600 15px/1 inherit;font-family:inherit;background:var(--ink);color:#fff;cursor:pointer}
button.ghost{background:#fff;color:var(--ink);border:1px solid #d6d6d2}
button:disabled{opacity:.5;cursor:default}
.full{width:100%;margin-top:22px}
.err{color:var(--bad);font-size:14px;margin-top:12px;min-height:20px}
.ok{color:var(--g);font-size:14px;margin-top:12px}
.key span{white-space:nowrap}.key{font:600 17px/1.5 ui-monospace,Menlo,monospace;letter-spacing:.06em;background:var(--bg);border:1px dashed #cfcfca;border-radius:12px;padding:12px 14px;word-break:break-all}
.steps{padding-left:20px;color:#333;font-size:15px}.steps li{margin:6px 0}
.qr{display:block;width:220px;max-width:100%;margin:14px auto;padding:10px;background:#fff;border:1px solid var(--line);border-radius:16px}.qr svg{display:block;width:100%;height:auto}
.or{text-align:center;color:var(--mut);font-size:13px;margin:6px 0}
.grid{display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(300px,1fr))}
table{width:100%;border-collapse:collapse;font-size:14.5px}
th,td{text-align:left;padding:10px 8px;border-bottom:1px solid var(--line);vertical-align:top}
th{font-size:12.5px;text-transform:uppercase;letter-spacing:.05em;color:var(--mut)}
.pill{display:inline-block;padding:2px 10px;border-radius:999px;font-size:12.5px;font-weight:600;background:#eef0ec}
.pill.pilot{background:#fff4d6}.pill.active{background:#e3f1e8}.pill.paused{background:#f3e3e3}
.link{display:flex;gap:8px;margin-top:10px}.link input{font-size:13px}
.tiles{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));margin-top:18px}
.tile{background:#fff;border:1px solid var(--line);border-radius:16px;padding:18px}
.tile b{display:block;margin-bottom:4px}.tile span{color:var(--mut);font-size:14px}
.soon{font-size:12px;font-weight:600;color:var(--mut);text-transform:uppercase;letter-spacing:.06em}
.muted{color:var(--mut);font-size:14px}
`;

export function page({ title, body, script, nonce, bar }) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${esc(title)} · hXe</title><style nonce="${nonce}">${CSS}</style></head><body>
<header class="top"><a class="logo" href="/">h<i>X</i>e</a>${bar || ""}</header>
${body}
${script ? `<script nonce="${nonce}">${script}</script>` : ""}
</body></html>`;
}

export const securityHeaders = (nonce) => ({
  "content-type": "text/html; charset=utf-8",
  "cache-control": "no-store",
  "content-security-policy": `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'`,
  "x-frame-options": "DENY",
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
});

// Shared client helper: POST JSON to our own API.
const POST = `const post=async(u,b)=>{const r=await fetch(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b||{}),credentials:'same-origin'});let d={};try{d=await r.json()}catch(e){}return{ok:r.ok,status:r.status,d}};`;
const LOGOUT_BAR = `<button class="ghost" id="out" type="button">Log out</button>`;
const LOGOUT_JS = `document.getElementById('out').onclick=async()=>{await post('/auth/logout');location.href='/login'};`;

export const loginPage = (nonce) =>
  page({
    title: "Log in",
    nonce,
    body: `<main class="narrow"><div class="card"><h1>Log in</h1><p class="sub">For café owners, staff and the hXe team.</p>
<form id="f" novalidate>
<label for="email">Email</label><input id="email" type="email" autocomplete="username" required>
<label for="pw">Password</label><input id="pw" type="password" autocomplete="current-password" required>
<label for="code">Authenticator code <small>(hXe team only)</small></label><input id="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="6 digits">
<button class="full" id="go">Log in</button><p class="err" id="err" role="alert"></p></form>
<p class="muted" style="margin-top:14px">Forgot your password? Message hXe and we'll send you a reset link.</p></div></main>`,
    script: `${POST}const f=document.getElementById('f'),err=document.getElementById('err'),go=document.getElementById('go');
f.onsubmit=async e=>{e.preventDefault();err.textContent='';go.disabled=true;
const r=await post('/auth/login',{email:f.email.value.trim(),password:f.pw.value,code:f.code.value.trim()});
go.disabled=false;if(r.ok){location.href=r.d.next||'/';return}
err.textContent=r.d.message||'Something went wrong. Try again.'};`,
  });

export const messagePage = (nonce, title, text) =>
  page({ title, nonce, body: `<main class="narrow"><div class="card"><h1>${esc(title)}</h1><p class="sub">${esc(text)}</p><a href="/login">Go to log in</a></div></main>` });

export function invitePage(nonce, inv, secret, uri) {
  const isReset = inv.purpose === "reset";
  const needTotp = inv.role === "admin";
  const newTotp = needTotp && !inv.totp_secret;
  const totpBlock = !needTotp
    ? ""
    : newTotp
      ? `<h2 style="margin-top:26px">2-step verification</h2>
<ol class="steps"><li>Install <b>Google Authenticator</b> (or any authenticator app) on your phone.</li>
<li>In the app, tap <b>+</b> then <b>Scan a QR code</b>, and scan this:</li></ol>
<div class="qr" role="img" aria-label="QR code for your authenticator app">${qrSvg(uri)}</div>
<p class="or">Opened this page on your phone? <a href="${esc(uri)}">Add to authenticator app</a> instead, or type in this key:</p>
<p class="key">${secret.match(/.{1,4}/g).map((g) => `<span>${esc(g)}</span>`).join(" ")}</p>
<label for="code">Enter the 6-digit code the app shows</label><input id="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required>`
      : `<label for="code">Authenticator code</label><input id="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required>`;
  return page({
    title: isReset ? "Reset your password" : "Set up your account",
    nonce,
    body: `<main class="narrow"><div class="card"><h1>${isReset ? "Reset your password" : "Welcome to hXe"}</h1>
<p class="sub">${esc(inv.email)}${inv.role === "admin" ? " · hXe admin" : ""}</p>
<form id="f" novalidate>
<label for="pw">${isReset ? "New password" : "Choose a password"} <small>(at least 10 characters)</small></label><input id="pw" type="password" autocomplete="new-password" required>
<label for="pw2">Type it again</label><input id="pw2" type="password" autocomplete="new-password" required>
${totpBlock}
<button class="full" id="go">${isReset ? "Save new password" : "Create my account"}</button><p class="err" id="err" role="alert"></p></form></div></main>`,
    script: `${POST}const f=document.getElementById('f'),err=document.getElementById('err'),go=document.getElementById('go');
const t=new URLSearchParams(location.search).get('t');
f.onsubmit=async e=>{e.preventDefault();err.textContent='';
if(f.pw.value!==f.pw2.value){err.textContent='The two passwords don\\'t match.';return}
go.disabled=true;const r=await post('/auth/invite',{t,password:f.pw.value,code:f.code?f.code.value.trim():'',secret:${newTotp ? JSON.stringify(secret) : "''"}});
go.disabled=false;if(r.ok){location.href=r.d.next||'/';return}err.textContent=r.d.message||'Something went wrong. Try again.'};`,
  });
}

export const adminPage = (nonce, user) =>
  page({
    title: "Admin",
    nonce,
    bar: `<span class="muted" style="margin-left:auto;margin-right:14px">${esc(user.email)}</span>${LOGOUT_BAR}`,
    body: `<main class="wrap"><h1>Admin</h1><p class="sub">Every café on hXe. Only the hXe team can see this page.</p>
<div class="card"><h2>Cafés</h2><table><thead><tr><th>Café</th><th>Status</th><th>Plan</th><th>People</th></tr></thead><tbody id="cafes"><tr><td colspan="4" class="muted">Loading…</td></tr></tbody></table></div>
<div class="grid" style="margin-top:18px">
<div class="card"><h2>Add a café</h2><form id="fc" novalidate>
<label for="cn">Café name</label><input id="cn" required maxlength="80">
<label for="cs">Status</label><select id="cs"><option value="setup">Setting up</option><option value="pilot">Pilot</option><option value="active">Active</option><option value="paused">Paused</option></select>
<label for="cp">Plan</label><select id="cp"><option value="starter">Starter</option><option value="growth">Growth</option><option value="pro">Pro</option><option value="custom">Custom</option></select>
<button class="full" id="gc">Add café</button><p class="err" id="ec" role="alert"></p></form></div>
<div class="card"><h2>Invite an owner or staff member</h2><form id="fu" novalidate>
<label for="uc">Café</label><select id="uc" required></select>
<label for="un">Name</label><input id="un" maxlength="80">
<label for="ue">Email</label><input id="ue" type="email" required>
<label for="ur">Role</label><select id="ur"><option value="owner">Owner</option><option value="staff">Staff</option></select>
<button class="full" id="gu">Create invite link</button><p class="err" id="eu" role="alert"></p>
<div id="out1" hidden><p class="ok">Invite link ready. It works once, for 3 days. Send it to them on WhatsApp or Instagram:</p><div class="link"><input id="lnk" readonly><button type="button" class="ghost" id="cp1">Copy</button></div><p class="or">Or, in person, let them scan this with their phone camera:</p><div class="qr" id="lqr" role="img" aria-label="QR code of the invite link"></div></div></form></div>
</div></main>`,
    script: `${POST}${LOGOUT_JS}
const $=id=>document.getElementById(id);
const el=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e};
const showLink=d=>{$('lnk').value=d.link;$('lqr').innerHTML=d.qr||'';$('lqr').hidden=!d.qr;$('out1').hidden=false;$('out1').scrollIntoView({block:'nearest',behavior:'smooth'});$('lnk').select()};
const STATUS={setup:'Setting up',pilot:'Pilot',active:'Active',paused:'Paused'};
const load=async()=>{const r=await fetch('/api/admin/overview',{credentials:'same-origin'});if(r.status===401){location.href='/login';return}
const d=await r.json();const tb=$('cafes');tb.textContent='';
if(!d.cafes.length){const tr=el('tr');const td=el('td','No cafés yet. Add the first one below.','muted');td.colSpan=4;tr.append(td);tb.append(tr)}
d.cafes.forEach(c=>{const tr=el('tr');const n=el('td');n.append(el('b',c.name),el('div','/'+c.slug,'muted'));
const s=el('td');s.append(el('span',STATUS[c.status]||c.status,'pill '+c.status));
const ppl=el('td');const us=d.users.filter(u=>u.cafe_id===c.id);
if(!us.length)ppl.append(el('span','No one yet','muted'));
us.forEach(u=>{const row=el('div');row.append(el('span',(u.name||u.email)+' · '+u.role+(u.pending?' (invite sent)':'')));
const b=el('button','New link','ghost');b.type='button';b.style.cssText='min-height:28px;padding:0 10px;font-size:12px;margin-left:8px';
b.onclick=async()=>{const r=await post('/api/admin/reset',{user_id:u.id});if(r.ok){showLink(r.d)}else alert(r.d.message||'Could not make a link')};row.append(b);ppl.append(row)});
tr.append(n,s,el('td',c.plan),ppl);tb.append(tr)});
const sel=$('uc');sel.textContent='';d.cafes.forEach(c=>{const o=el('option',c.name);o.value=c.id;sel.append(o)})};
$('fc').onsubmit=async e=>{e.preventDefault();$('ec').textContent='';$('gc').disabled=true;
const r=await post('/api/admin/cafes',{name:$('cn').value.trim(),status:$('cs').value,plan:$('cp').value});$('gc').disabled=false;
if(r.ok){$('cn').value='';load()}else $('ec').textContent=r.d.message||'Could not add the café.'};
$('fu').onsubmit=async e=>{e.preventDefault();$('eu').textContent='';$('out1').hidden=true;$('gu').disabled=true;
const r=await post('/api/admin/users',{cafe_id:$('uc').value,name:$('un').value.trim(),email:$('ue').value.trim(),role:$('ur').value});$('gu').disabled=false;
if(r.ok){showLink(r.d);$('un').value='';$('ue').value='';load()}else $('eu').textContent=r.d.message||'Could not create the invite.'};
$('cp1').onclick=()=>{$('lnk').select();navigator.clipboard&&navigator.clipboard.writeText($('lnk').value);$('cp1').textContent='Copied'};
load();`,
  });

export const dashboardPage = (nonce, user) =>
  page({
    title: "Dashboard",
    nonce,
    bar: `<span class="muted" style="margin-left:auto;margin-right:14px">${esc(user.email)}</span>${LOGOUT_BAR}`,
    body: `<main class="wrap"><h1 id="cn">Your café</h1><p class="sub" id="meta">Loading…</p>
<div class="tiles">
<div class="tile"><span class="soon">Coming soon</span><b>Inbox</b><span>Questions handed to your staff and new booking requests.</span></div>
<div class="tile"><span class="soon">Coming soon</span><b>Bookings</b><span>Confirm, decline and see who's coming.</span></div>
<div class="tile"><span class="soon">Coming soon</span><b>Edit your info</b><span>Menu, prices, sold out, hours and closures.</span></div>
<div class="tile"><span class="soon">Coming soon</span><b>Reports</b><span>Top questions, missed demand and bookings each week.</span></div>
</div></main>`,
    script: `${POST}${LOGOUT_JS}
(async()=>{const r=await fetch('/api/me',{credentials:'same-origin'});if(r.status===401){location.href='/login';return}
const d=await r.json();document.getElementById('cn').textContent=d.cafe?d.cafe.name:'Your café';
const S={setup:'Being set up',pilot:'Free pilot',active:'Active',paused:'Paused'};
document.getElementById('meta').textContent=d.cafe?(S[d.cafe.status]||d.cafe.status)+' · '+d.cafe.plan+' plan · logged in as '+d.user.role:''})();`,
  });
