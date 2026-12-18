// The customer's ordering, booking and order-tracking parts of a café's page:
// the bottom action dock, the item, order, booking and status sheets, and the script behind them.

const svg = (d, s = 20) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const IC = {
  bag: svg('<path d="M6 7h12l1 13H5L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/>'),
  cal: svg('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
  chat: svg('<path d="M21 12a8 8 0 0 1-11.8 7L4 20l1.1-4.6A8 8 0 1 1 21 12z"/>'),
  x: svg('<path d="M6 6l12 12M18 6 6 18"/>', 18),
  minus: svg('<path d="M5 12h14"/>', 18),
  plus: svg('<path d="M12 5v14M5 12h14"/>', 18),
  clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  star: '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>',
};

export const orderCss = `
/* dock */
.dock{position:fixed;left:50%;bottom:max(16px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:30;display:flex;gap:6px;padding:6px;border-radius:999px;background:color-mix(in srgb,var(--card) 82%,transparent);backdrop-filter:blur(16px) saturate(1.4);-webkit-backdrop-filter:blur(16px) saturate(1.4);box-shadow:0 18px 44px -18px rgba(0,0,0,.45),inset 0 0 0 1px var(--line);animation:dockIn .6s var(--ease) .2s both}
@keyframes dockIn{from{opacity:0;transform:translate(-50%,24px)}}
.dk{height:50px;padding:0 18px;border-radius:999px;border:0;background:transparent;color:var(--ink);font-weight:600;font-size:15px;display:inline-flex;align-items:center;gap:8px;cursor:pointer;white-space:nowrap;transition:background .2s,transform .2s var(--ease)}
.dk:hover{background:var(--soft)}.dk:active{transform:scale(.96)}
.dk.pri{background:var(--g);color:var(--on)}.dk.pri:hover{background:var(--g);filter:brightness(1.06)}
.dk[hidden]{display:none}
.dk.cart b{min-width:24px;height:24px;padding:0 7px;border-radius:999px;background:var(--on);color:var(--g);font-size:13px;display:inline-grid;place-items:center}
.dk.cart{animation:pop .45s var(--ease)}@keyframes pop{0%{transform:scale(.85)}60%{transform:scale(1.04)}}
.trk{position:sticky;top:66px;z-index:9;display:flex;align-items:center;gap:12px;width:100%;border:0;background:var(--g);color:var(--on);padding:11px clamp(18px,4vw,36px);font-weight:600;font-size:14.5px;cursor:pointer;text-align:left}
.trk[hidden]{display:none}.trk.rate .pulse{animation:none;background:#f0a020;box-shadow:none;width:10px;height:10px}.trk .pulse{width:9px;height:9px;border-radius:50%;background:currentColor;animation:pl 1.6s infinite}
@keyframes pl{50%{opacity:.35}}.trk span:last-child{margin-left:auto;opacity:.85}
/* add to order on menu cards */
.item.can{cursor:pointer;position:relative;padding-bottom:62px}
.item.can:hover{transform:translateY(-2px);box-shadow:inset 0 0 0 1px var(--line),0 16px 30px -24px rgba(0,0,0,.5)}
.buy{position:absolute;right:14px;bottom:14px;display:flex;align-items:center;gap:2px;height:40px;border-radius:999px;background:var(--g);color:var(--on);box-shadow:0 8px 18px -10px rgba(0,0,0,.5);transition:padding .25s var(--ease)}
.buy button{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:inherit;display:grid;place-items:center;cursor:pointer}
.buy .qn{min-width:18px;text-align:center;font-weight:700;font-size:15px}
.buy:not(.has) .bminus,.buy:not(.has) .qn{display:none}
.buy.has{padding:0 2px}
.item.can .inq{position:absolute;left:20px;bottom:22px;font-size:13px;font-weight:600;color:var(--g)}
/* sheets */
dialog.sheet{border:0;padding:0;margin:auto auto 0;width:100%;max-width:100%;max-height:92svh;border-radius:28px 28px 0 0;background:var(--card);color:var(--ink);box-shadow:0 -20px 60px -20px rgba(0,0,0,.35);overflow:hidden}
dialog.sheet[open]{display:flex;flex-direction:column;animation:up .5s var(--ease)}
dialog.sheet.out{animation:down .22s ease-in forwards}
dialog.sheet::backdrop{background:rgba(10,10,10,.42);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}
dialog.sheet[open]::backdrop{animation:fade .3s ease}dialog.sheet.out::backdrop{animation:fade .22s reverse forwards}
@keyframes up{from{transform:translateY(100%)}}@keyframes down{to{transform:translateY(100%)}}@keyframes fade{from{opacity:0}}
@media(min-width:760px){dialog.sheet{margin:auto;width:min(540px,calc(100vw - 40px));max-height:min(860px,calc(100svh - 48px));border-radius:28px}
dialog.sheet[open]{animation:bub .55s cubic-bezier(.2,.9,.3,1)}dialog.sheet.out{animation:bubOut .2s ease-in forwards}
@keyframes bub{0%{opacity:0;transform:scale(.55)}45%{opacity:1}60%{transform:scale(1.03)}80%{transform:scale(.99)}}@keyframes bubOut{to{opacity:0;transform:scale(.85)}}}
.sh{display:flex;align-items:center;gap:12px;padding:20px 22px 12px;position:relative}
.sh::before{content:"";position:absolute;top:8px;left:50%;width:40px;height:5px;margin-left:-20px;border-radius:9px;background:var(--line)}
@media(min-width:760px){.sh::before{display:none}}
.sh h2{font-size:24px;flex:1}
.xb{width:38px;height:38px;border-radius:50%;border:0;background:var(--soft);color:var(--ink);display:grid;place-items:center;cursor:pointer;flex:none}
.sb{overflow:auto;padding:4px 22px 18px;display:grid;gap:18px;overscroll-behavior:contain}
.sf{padding:12px 22px max(18px,env(safe-area-inset-bottom));border-top:1px solid var(--line);background:var(--card)}
.big{width:100%;height:56px;border-radius:999px;border:0;background:var(--g);color:var(--on);font-weight:650;font-size:16.5px;display:flex;align-items:center;justify-content:center;gap:10px;cursor:pointer;transition:transform .2s var(--ease),opacity .2s}
.big:active{transform:scale(.98)}.big:disabled{opacity:.45;cursor:default}
.big.o{background:var(--soft);color:var(--ink)}
.big .sp{width:18px;height:18px;border-radius:50%;border:2.5px solid currentColor;border-right-color:transparent;animation:spin .7s linear infinite;display:none}.big.busy .sp{display:block}
@keyframes spin{to{transform:rotate(360deg)}}
.lab{font-size:13px;font-weight:650;color:var(--mut);margin-bottom:8px;display:block}
.fld{display:grid;gap:10px}
.inp{width:100%;height:52px;border-radius:16px;border:0;background:var(--bg);box-shadow:inset 0 0 0 1px var(--line);padding:0 16px;font:inherit;font-size:16px;color:var(--ink)}
textarea.inp{height:76px;padding:14px 16px;resize:none}
.inp:focus{outline:none;box-shadow:inset 0 0 0 2px var(--g)}
.two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.seg{display:flex;gap:4px;padding:4px;border-radius:999px;background:var(--bg);box-shadow:inset 0 0 0 1px var(--line)}
.seg button{flex:1;height:44px;border-radius:999px;border:0;background:transparent;font-weight:600;cursor:pointer;color:var(--mut);transition:background .25s,color .25s}
.seg button[aria-pressed=true]{background:var(--card);color:var(--ink);box-shadow:0 2px 8px -3px rgba(0,0,0,.25)}
.chips{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 6px;scrollbar-width:none;scroll-snap-type:x proximity}
.chips::-webkit-scrollbar{display:none}
.chips.wrapc{flex-wrap:wrap;overflow:visible}
.ch{flex:none;min-height:44px;padding:0 16px;border-radius:14px;border:0;background:var(--bg);box-shadow:inset 0 0 0 1px var(--line);font-weight:600;font-size:14.5px;cursor:pointer;scroll-snap-align:start;color:var(--ink);transition:background .2s,color .2s,transform .2s var(--ease)}
.ch small{display:block;font-weight:500;font-size:12px;color:var(--mut);margin-top:-2px}
.ch.day{min-width:76px;padding:8px 12px;line-height:1.2}
.ch[aria-pressed=true]{background:var(--g);color:var(--on);box-shadow:none}.ch[aria-pressed=true] small{color:inherit;opacity:.85}
.ch:active{transform:scale(.96)}
.lines{display:grid;gap:2px}
.ln{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line)}
.ln b{font-weight:600}.ln small{grid-column:1;color:var(--mut);font-size:13px}
.ln .pr{grid-column:2;grid-row:1;font-weight:650}
.stp2{grid-column:2;display:flex;align-items:center;gap:4px;justify-self:end;height:36px;border-radius:999px;box-shadow:inset 0 0 0 1px var(--line)}
.stp2 button{width:36px;height:36px;border-radius:50%;border:0;background:transparent;display:grid;place-items:center;cursor:pointer;color:var(--ink)}
.stp2 span{min-width:16px;text-align:center;font-weight:700}
.tot{display:flex;justify-content:space-between;align-items:baseline;font-size:15px}.tot b{font-size:22px;letter-spacing:-.02em}
.pays{display:grid;gap:8px}
.pay{display:flex;align-items:center;gap:12px;padding:14px 16px;border-radius:18px;border:0;background:var(--bg);box-shadow:inset 0 0 0 1px var(--line);text-align:left;cursor:pointer;color:var(--ink)}
.pay i{width:22px;height:22px;border-radius:50%;box-shadow:inset 0 0 0 2px var(--line);flex:none;transition:box-shadow .2s}
.pay[aria-pressed=true]{box-shadow:inset 0 0 0 2px var(--g)}.pay[aria-pressed=true] i{box-shadow:inset 0 0 0 7px var(--g)}
.pay b{display:block;font-weight:600}.pay small{color:var(--mut);font-size:13px}
.pn{margin-left:auto;font-size:11px;font-weight:800;letter-spacing:.02em;padding:4px 8px;border-radius:8px;background:#7c1a78;color:#fff}
.err{background:#fdecea;color:#8a1f11;border-radius:14px;padding:11px 14px;font-size:14px}.err[hidden]{display:none}
.info{background:var(--soft);border-radius:16px;padding:13px 15px;font-size:14.5px}
.party{display:flex;align-items:center;justify-content:space-between;padding:10px 10px 10px 18px;border-radius:20px;background:var(--bg);box-shadow:inset 0 0 0 1px var(--line)}
.party b{font-size:20px}.party .stp2{height:48px;background:var(--card)}.party .stp2 button{width:48px;height:48px}
.itd p{color:var(--mut)}.itd .pr{font-size:20px;font-weight:650;color:var(--ac)}
.hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}
/* status */
.hero2{text-align:center;display:grid;justify-items:center;gap:8px;padding:6px 0 4px}
.badge{width:76px;height:76px;border-radius:50%;display:grid;place-items:center;background:var(--g);color:var(--on)}
.badge.wait{background:var(--soft);color:var(--g)}.badge.bad{background:#fdecea;color:#b3261e}
.badge svg{width:38px;height:38px}
.badge .ck{stroke-dasharray:30;stroke-dashoffset:30;animation:draw .6s .25s var(--ease) forwards}@keyframes draw{to{stroke-dashoffset:0}}
.badge.fresh{animation:pop .6s var(--ease)}
.hero2 h3{font-size:24px}.hero2 p{color:var(--mut)}
.code{display:inline-flex;gap:6px;align-items:center;font-weight:700;font-size:14px;padding:6px 12px;border-radius:999px;background:var(--soft)}
.tl{list-style:none;padding:0;display:grid;gap:0}
.tl li{display:grid;grid-template-columns:28px 1fr;gap:12px;padding-bottom:16px;position:relative;color:var(--mut)}
.tl li::before{content:"";width:14px;height:14px;border-radius:50%;margin:4px 0 0 7px;box-shadow:inset 0 0 0 2px var(--line);background:var(--card);z-index:1}
.tl li::after{content:"";position:absolute;left:13px;top:20px;bottom:-2px;width:2px;background:var(--line)}
.tl li:last-child::after{display:none}
.tl li.done,.tl li.now{color:var(--ink)}
.tl li.done::before{background:var(--g);box-shadow:none}.tl li.done::after{background:var(--g)}
.tl li.now::before{background:var(--g);box-shadow:0 0 0 5px color-mix(in srgb,var(--g) 22%,transparent);animation:pl 1.6s infinite}
.tl b{display:block;font-weight:650}.tl small{font-size:13.5px;color:var(--mut)}
.qrc{display:grid;justify-items:center;gap:10px;padding:18px;border-radius:22px;background:var(--bg);box-shadow:inset 0 0 0 1px var(--line);text-align:center}
.qrc .q{width:220px;height:220px;background:#fff;border-radius:16px;padding:8px}.qrc .q svg{width:100%;height:100%;display:block}
.qrc b{font-size:22px}.qrc small{color:var(--mut)}
.qrc ol{text-align:left;font-size:14px;color:var(--mut);padding-left:20px;display:grid;gap:3px}
.row2{display:flex;gap:8px;flex-wrap:wrap}.row2 .big{flex:1;min-width:140px;height:50px;font-size:15px}
.sum{display:grid;gap:6px;font-size:14.5px}.sum div{display:flex;justify-content:space-between;gap:10px}
.fb{display:grid;gap:12px;padding:18px;border-radius:20px;background:var(--soft);text-align:center}.fb h4{margin:0;font-size:17px}.fb p{margin:-6px 0 0;color:var(--mut);font-size:14px}
.stars{display:flex;justify-content:center;gap:6px}.stars button{width:46px;height:46px;border:0;border-radius:14px;background:var(--card);color:color-mix(in srgb,var(--ink) 22%,transparent);display:grid;place-items:center;cursor:pointer;transition:transform .15s,color .15s}.stars button svg{width:26px;height:26px}.stars button.on{color:#f0a020}.stars button:active{transform:scale(.9)}
.fb textarea{width:100%;min-height:70px;border-radius:14px;border:1px solid var(--line);background:var(--card);color:var(--ink);padding:10px 12px;font:inherit;font-size:15px;resize:vertical}
.rated{display:flex;align-items:center;justify-content:center;gap:8px;padding:12px;border-radius:16px;background:var(--soft);font-size:14.5px}.rated .st{color:#f0a020;letter-spacing:2px}
.btn2{border:0;border-radius:999px;padding:8px 14px;background:var(--ink);color:var(--bg);font:inherit;font-weight:600;font-size:13.5px;cursor:pointer;white-space:nowrap}
.ping{display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:16px;background:var(--soft);font-size:14px;color:var(--mut)}.ping .btn2{margin-left:auto}
.toast{position:fixed;inset:auto auto 96px 50%;margin:0;border:0;transform:translate(-50%,14px) scale(.97);opacity:0;display:flex;align-items:center;gap:12px;width:max-content;max-width:min(420px,calc(100vw - 24px));padding:10px 18px 10px 10px;background:var(--ink);color:var(--bg);border-radius:18px;box-shadow:0 18px 40px -12px rgba(0,0,0,.45),inset 0 0 0 1px rgba(255,255,255,.07);font-size:14.5px;line-height:1.35;text-align:left;transition:opacity .25s,transform .4s var(--ease);z-index:90;pointer-events:none;overflow:visible}.toast .ti{flex:none;width:32px;height:32px;border-radius:11px;display:grid;place-items:center;background:#1f9d62;color:#fff}.toast.err .ti{background:#e5484d}.toast.new .ti{background:#f0a020;color:#1a1200}.toast .tx{display:grid;gap:1px;min-width:0}.toast .tx b{font-weight:600}.toast .tx span{opacity:.72;font-size:13.5px}.toast.on{opacity:1;transform:translate(-50%,0) scale(1)}
@media(prefers-reduced-motion:reduce){dialog.sheet[open],dialog.sheet.out,.dock,.dk.cart,.badge.fresh{animation:none!important}}
`;

// Dock, tracker banner and the four sheets. Everything inside is filled in by the script.
export const trackerBar = `<button type="button" class="trk" id="trk" hidden><span class="pulse"></span><span id="trkT"></span><span>View ›</span></button>`;
export function orderMarkup(p) {
  const o = p.orders;
  return `<nav class="dock" aria-label="Quick actions">
${o.on ? `<button type="button" class="dk pri" id="orderBtn">${IC.bag}Order</button><button type="button" class="dk pri cart" id="cartBtn" hidden>${IC.bag}<span>View order</span><b id="cartN">0</b><span id="cartT"></span></button>` : ""}
${p.bookings ? `<button type="button" class="dk${o.on ? "" : " pri"}" data-book>${IC.cal}Book</button>` : ""}
<button type="button" class="dk${o.on || p.bookings ? "" : " pri"}" data-chat>${IC.chat}Ask</button></nav>
<dialog class="sheet" id="sItem" aria-labelledby="iH"><div class="sh"><h2 id="iH"></h2><button type="button" class="xb" data-x aria-label="Close">${IC.x}</button></div>
<div class="sb itd"><span class="pr" id="iP"></span><p id="iD"></p><div class="tags" id="iA"></div>
<div class="fld"><label class="lab" for="iN">Anything we should know?</label><input class="inp" id="iN" maxlength="120" placeholder="e.g. less sweet, no ice, warm it up"></div>
<div class="party"><b id="iQ">1</b><div class="stp2"><button type="button" id="iMinus" aria-label="One less">${IC.minus}</button><button type="button" id="iPlus" aria-label="One more">${IC.plus}</button></div></div></div>
<div class="sf"><button type="button" class="big" id="iAdd"></button></div></dialog>
<dialog class="sheet" id="sCart" aria-labelledby="cH"><div class="sh"><h2 id="cH">Your order</h2><button type="button" class="xb" data-x aria-label="Close">${IC.x}</button></div>
<div class="sb" id="cBody"></div><div class="sf"><button type="button" class="big" id="cGo"><span class="sp"></span><span id="cGoT">Place order</span></button></div></dialog>
<dialog class="sheet" id="sBook" aria-labelledby="bH"><div class="sh"><h2 id="bH">Book a table</h2><button type="button" class="xb" data-x aria-label="Close">${IC.x}</button></div>
<div class="sb" id="bBody"></div><div class="sf"><button type="button" class="big" id="bGo"><span class="sp"></span><span>Request booking</span></button></div></dialog>
<dialog class="sheet" id="sTrack" aria-labelledby="tH"><div class="sh"><h2 id="tH">Your order</h2><button type="button" class="xb" data-x aria-label="Close">${IC.x}</button></div>
<div class="sb" id="tBody" aria-live="polite"></div></dialog>`;
}

// Runs after the page's main script (which defines D, $, sgNow, DAYS, parseH and fmt).
export const orderScript = String.raw`{
const O=D.orders,BK=D.book,M=D.menu,SL=D.slug,IC=D.ic;
const store=(s,k,v)=>{try{if(v===undefined)return JSON.parse(s.getItem(k)||'null');s.setItem(k,JSON.stringify(v))}catch(e){return null}};
const LS=(k,v)=>{try{return store(localStorage,k,v)}catch(e){return null}},SS=(k,v)=>{try{return store(sessionStorage,k,v)}catch(e){return null}};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const btn=(c,x,fn)=>{const b=el('button',c,x);b.type='button';if(fn)b.onclick=fn;return b};
const money=v=>'$'+(Math.round(v*100)/100).toFixed(2).replace(/\.00$/,'');
const QS=new URLSearchParams(location.search),TABLE=(QS.get('table')||'').replace(/[^\w-]/g,'').slice(0,10);
const TOAST_IC={ok:'<path d="M5.5 12.5l4 4 9-9.5"/>',err:'<path d="M12 7.5v5.5M12 16.6v.4"/><circle cx="12" cy="12" r="9"/>',new:'<path d="M6.5 16v-4.5a5.5 5.5 0 0111 0V16l1.5 2h-14zM10 20.5a2 2 0 004 0"/>'};const toast=(m,k)=>{m=String(m||'');k=k||(/^new (order|booking)/i.test(m)?'new':/^(could not|couldn|the new passwords|add their|add a caf|your current|alerts are blocked|this browser|that )|not right|blocked|failed|isn.t|can.t|don.t|too many|sorry|check the/i.test(m)?'err':'ok');let t=document.querySelector('.toast');if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');t.setAttribute('aria-live','polite');if(t.showPopover)t.popover='manual';document.body.append(t)}const cut=m.indexOf('. '),title=cut>0&&cut<60&&m.length>cut+3?m.slice(0,cut):m.replace(/[.]$/,''),body=cut>0&&cut<60&&m.length>cut+3?m.slice(cut+2):'';t.className='toast '+k;t.textContent='';const ic=document.createElement('span');ic.className='ti';ic.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+TOAST_IC[k]+'</svg>';const tx=document.createElement('span');tx.className='tx';const b=document.createElement('b');b.textContent=title;tx.append(b);if(body){const s=document.createElement('span');s.textContent=body;tx.append(s)}t.append(ic,tx);try{if(t.showPopover){if(t.matches(':popover-open'))t.hidePopover();t.showPopover()}}catch(e){}void t.offsetWidth;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),body||k==='err'?4200:2600)};
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const sheets=[...document.querySelectorAll('dialog.sheet')];
sheets.forEach(d=>{const shut=d.close.bind(d);d.close=()=>{if(!d.open||d.classList.contains('out'))return;if(RM){shut();return}d.classList.add('out');setTimeout(()=>{d.classList.remove('out');shut()},210)};
d.addEventListener('cancel',e=>{e.preventDefault();d.close()});d.addEventListener('click',e=>{if(e.target===d)d.close()});d.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>d.close())});
const show=d=>{sheets.forEach(x=>{if(x!==d&&x.open)x.close()});if(!d.open)setTimeout(()=>d.showModal(),sheets.some(x=>x.open&&x!==d)?220:0)};
const me=LS('hxe-me')||{};
const field=(label,id,attrs,area)=>{const w=el('div','fld');const l=el('label','lab',label);l.htmlFor=id;const i=el(area?'textarea':'input','inp');i.id=id;Object.entries(attrs||{}).forEach(([k,v])=>i.setAttribute(k,v));w.append(l,i);return[w,i]};
const sgT=()=>{const n=sgNow();return{n,mins:n.getHours()*60+n.getMinutes(),day:DAYS[n.getDay()]}};
const nextOpen=()=>{const t=sgT();for(let i=0;i<8;i++){const d=new Date(t.n.getTime()+i*864e5),day=DAYS[d.getDay()],r=parseH(D.hours[day]);if(r&&(i>0||t.mins<r[0]))return(i===0?'today':i===1?'tomorrow':day)+' at '+fmt(r[0])}return''};
/* ---------- cart ---------- */
let cart=(SS('hxe-cart-'+SL)||[]).filter(l=>M[l.i]&&M[l.i].n===l.n&&!M[l.i].sold&&M[l.i].p>0);
const count=()=>cart.reduce((a,l)=>a+l.q,0),total=()=>cart.reduce((a,l)=>a+l.q*M[l.i].p,0);
const qtyOf=i=>cart.filter(l=>l.i===i).reduce((a,l)=>a+l.q,0);
const paint=()=>{SS('hxe-cart-'+SL,cart);document.querySelectorAll('.item[data-i]').forEach(it=>{const b=it.querySelector('.buy');if(!b)return;const q=qtyOf(+it.dataset.i);b.classList.toggle('has',q>0);b.querySelector('.qn').textContent=q});
const n=count(),cb=$('cartBtn');if(cb){cb.hidden=!n;$('orderBtn').hidden=!!n;$('cartN').textContent=n;$('cartT').textContent=money(total())}if($('sCart').open)renderCart()};
const addItem=(i,q,note)=>{const m=M[i];if(!m||m.sold||!(m.p>0))return;note=(note||'').trim();const l=cart.find(x=>x.i===i&&(x.note||'')===note);if(l)l.q=Math.min(20,l.q+q);else cart.push({i,n:m.n,q,note});paint()};
const dec=i=>{const l=cart.filter(x=>x.i===i).sort((a,b)=>(a.note?1:0)-(b.note?1:0))[0];if(!l)return;l.q--;if(l.q<1)cart=cart.filter(x=>x!==l);paint()};
if(O.on)document.querySelectorAll('.item[data-i]').forEach(it=>{const i=+it.dataset.i;
it.onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.inc!=null){addItem(i,1,'');toast('Added '+M[i].n);return}if(b&&b.dataset.dec!=null){dec(i);return}openItem(i)};
it.onkeydown=e=>{if(e.target===it&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openItem(i)}}});
/* item sheet */
let iq=1,ii=0;
const openItem=i=>{const m=M[i];ii=i;iq=1;$('iH').textContent=m.n;$('iP').textContent=money(m.p);$('iD').textContent=m.d||'';$('iD').hidden=!m.d;
const a=$('iA');a.textContent='';(m.a||[]).forEach(x=>a.append(el('span','tag','Contains '+x.toLowerCase())));$('iN').value='';drawItem();show($('sItem'))};
const drawItem=()=>{$('iQ').textContent=iq;$('iAdd').textContent='Add '+iq+' to order · '+money(iq*M[ii].p)};
$('iMinus')&&($('iMinus').onclick=()=>{iq=Math.max(1,iq-1);drawItem()});$('iPlus')&&($('iPlus').onclick=()=>{iq=Math.min(20,iq+1);drawItem()});
$('iAdd')&&($('iAdd').onclick=()=>{addItem(ii,iq,$('iN').value);$('sItem').close();toast(iq+' × '+M[ii].n+' added')});
/* checkout */
let mode=TABLE&&O.dinein?'dinein':(O.pickup?'pickup':'dinein'),pick=null,pay=O.counter?'counter':'paynow';
const win=()=>{const t=sgT(),r=parseH(D.hours[t.day]);if(!r)return{openNow:false,slots:[]};const openNow=t.mins>=r[0]&&t.mins<r[1]-10;const first=Math.ceil((Math.max(t.mins,r[0])+O.prep)/15)*15;const slots=[];for(let m=first;m<=r[1]-10;m+=15)slots.push(m);return{openNow,slots}};
const hh=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const cErr=el('div','err');cErr.hidden=true;cErr.setAttribute('role','alert');
const [nameW,nameI]=field('Your name','cName',{autocomplete:'name',maxlength:'60',placeholder:'e.g. Aisha'});
const [phoneW,phoneI]=field('Phone','cPhone',{autocomplete:'tel',inputmode:'tel',maxlength:'20',placeholder:'e.g. 9123 4567'});
const [noteW,noteI]=field('Note for the café (optional)','cNote',{maxlength:'300',placeholder:'Allergies, cutlery, anything else'},true);
const [tableW,tableI]=field('Table number','cTable',{maxlength:'10',inputmode:'numeric',placeholder:'It’s on the table sign'});
const hp=el('input','hp');hp.tabIndex=-1;hp.autocomplete='off';hp.setAttribute('aria-hidden','true');
nameI.value=me.name||'';phoneI.value=me.phone||'';tableI.value=TABLE;
const renderCart=()=>{const B=$('cBody');B.textContent='';const w=win();
if(!cart.length){const e=el('div','hero2');const bd=el('div','badge wait');bd.innerHTML=IC.bag;e.append(bd,el('h3',null,'Your order is empty'),el('p',null,'Tap + on anything on the menu to add it.'));B.append(e);$('cGo').disabled=false;$('cGoT').textContent='Browse the menu';$('cGo').onclick=()=>{$('sCart').close();location.hash='menu'};return}
const L=el('div','lines');cart.forEach(l=>{const m=M[l.i],r=el('div','ln');r.append(el('b',null,m.n),el('span','pr',money(m.p*l.q)));if(l.note)r.append(el('small',null,l.note));
const s=el('div','stp2');s.append(btn('',null,()=>{l.q--;if(l.q<1)cart=cart.filter(x=>x!==l);paint()}),el('span',null,String(l.q)),btn('',null,()=>{l.q=Math.min(20,l.q+1);paint()}));
s.children[0].innerHTML=IC.minus;s.children[0].setAttribute('aria-label','One less '+m.n);s.children[2].innerHTML=IC.plus;s.children[2].setAttribute('aria-label','One more '+m.n);
r.append(s);L.append(r)});
const more=btn('ch','+ Add more',()=>{$('sCart').close();location.hash='menu'});more.style.justifySelf='start';
B.append(L,more);
/* how */
const how=el('div');how.append(el('span','lab','How would you like it?'));
if(O.pickup&&O.dinein){const sg=el('div','seg');[['pickup','Pickup'],['dinein','At my table']].forEach(([k,t])=>{const b=btn('',t,()=>{mode=k;renderCart()});b.setAttribute('aria-pressed',String(mode===k));sg.append(b)});how.append(sg)}
B.append(how);
if(mode==='pickup'){const box=el('div');box.append(el('span','lab','Pickup time'));
if(!w.slots.length){box.append(el('div','info','We’re not taking pickup orders right now.'+(nextOpen()?' Online orders open again '+nextOpen()+'.':'')))}
else{if(!w.openNow&&pick==='asap')pick=null;if(pick===null||(pick!=='asap'&&!w.slots.includes(pick)))pick=w.openNow?'asap':w.slots[0];
const c=el('div','chips');if(w.openNow){const b=btn('ch','',()=>{pick='asap';renderCart()});b.append('As soon as possible',el('small',null,'about '+O.prep+' min'));b.setAttribute('aria-pressed',String(pick==='asap'));c.append(b)}
w.slots.slice(w.openNow?1:0,40).forEach(m=>{const b=btn('ch',fmt(m),()=>{pick=m;renderCart()});b.setAttribute('aria-pressed',String(pick===m));c.append(b)});box.append(c)}
B.append(box)}else{if(!w.openNow)B.append(el('div','info','We’re closed right now, so table orders are off.'+(nextOpen()?' We open '+nextOpen()+'.':'')));else B.append(tableW)}
/* details */
const det=el('div','fld');det.append(el('span','lab','Your details'));const tw=el('div','two');tw.append(nameW,phoneW);det.append(tw,noteW);B.append(det);
/* pay */
const pw=el('div');pw.append(el('span','lab','Payment'));const ps=el('div','pays');
const opt=(k,t,s,tag)=>{const b=btn('pay',null,()=>{pay=k;renderCart()});b.setAttribute('aria-pressed',String(pay===k));const tx=el('span');tx.append(el('b',null,t),el('small',null,s));b.append(el('i'),tx);if(tag)b.append(el('span','pn','PayNow'));ps.append(b)};
if(O.paynow)opt('paynow','Pay now','Scan a PayNow QR with your banking app',true);
if(O.counter)opt('counter',mode==='dinein'?'Pay at the counter':'Pay when you collect','Cash, card or whatever the café takes');
pw.append(ps);B.append(pw);
const tot=el('div','tot');tot.append(el('span',null,'Total'),el('b',null,money(total())));B.append(tot,cErr,hp);
if(O.paused&&O.paused>Date.now())B.insertBefore(el('div','info','We\u2019re very busy, so online orders are paused until '+new Date(O.paused).toLocaleTimeString('en-SG',{hour:'numeric',minute:'2-digit',timeZone:'Asia/Singapore'}).replace(' ','').toLowerCase()+'. Please order at the counter.'),B.firstChild);
const ok=(mode==='pickup'?w.slots.length>0:w.openNow)&&!(O.paused&&O.paused>Date.now());$('cGo').disabled=!ok;$('cGoT').textContent='Place order · '+money(total());$('cGo').onclick=place};
const openCart=()=>{cErr.hidden=true;prefill(nameI,phoneI);renderCart();show($('sCart'))};
const valid=()=>{const n=nameI.value.trim(),ph=phoneI.value.trim();if(mode==='dinein'&&!tableI.value.trim())return[tableI,'Add your table number.'];if(!n)return[nameI,'Add your name so we know whose order it is.'];if(!/^\+?[\d\s-]{8,16}$/.test(ph))return[phoneI,'Add a phone number we can reach you on.'];return null};
const busy=(b,on)=>{b.classList.toggle('busy',on);b.disabled=on};
const post=async(u,body)=>{try{const r=await fetch(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});return{r,d:await r.json().catch(()=>({}))}}catch(e){return{r:{ok:false,status:0},d:{message:'You seem to be offline. Check your connection and try again.'}}}};
const place=async()=>{const v=valid();if(v){cErr.textContent=v[1];cErr.hidden=false;v[0].focus();return}cErr.hidden=true;
const g=$('cGo');busy(g,true);const {r,d}=await post('/api/order',{cafe:SL,items:cart.map(l=>({i:l.i,n:l.n,q:l.q,note:l.note})),mode,table:tableI.value,pickup:mode==='pickup'?(pick==='asap'?'asap':hh(pick)):null,name:nameI.value,phone:phoneI.value,note:noteI.value,pay,website:hp.value});busy(g,false);
if(!r.ok||!d.token){cErr.textContent=d.message||'Something went wrong. Please try again.';cErr.hidden=false;cErr.scrollIntoView({block:'nearest',behavior:'smooth'});return}
LS('hxe-me',{name:nameI.value.trim(),phone:phoneI.value.trim()});cart=[];paint();remember(d.token,'order',d.code);openTrack(d.token,d,true)};
/* ---------- booking ---------- */
let party=2,bday=null,btime=null;
const bErr=el('div','err');bErr.hidden=true;bErr.setAttribute('role','alert');
const [bnW,bnI]=field('Name for the booking','bName',{autocomplete:'name',maxlength:'60',placeholder:'e.g. Aisha'});
const [bpW,bpI]=field('Phone','bPhone',{autocomplete:'tel',inputmode:'tel',maxlength:'20',placeholder:'e.g. 9123 4567'});
const [bxW,bxI]=field('Anything we should know? (optional)','bNote',{maxlength:'300',placeholder:'Birthday, high chair, allergies…'},true);
bnI.value=me.name||'';bpI.value=me.phone||'';const bhp=el('input','hp');bhp.tabIndex=-1;bhp.autocomplete='off';bhp.setAttribute('aria-hidden','true');
const bookDays=()=>{const t=sgT(),out=[];for(let i=0;i<BK.days;i++){const d=new Date(t.n.getTime()+i*864e5),day=DAYS[d.getDay()],r=parseH(D.hours[day]);if(!r)continue;const times=[];for(let m=Math.ceil(r[0]/30)*30;m<=r[1]-60;m+=30)if(i>0||m>=t.mins+30)times.push(m);
if(times.length)out.push({key:d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),lab:i===0?'Today':i===1?'Tomorrow':d.toLocaleDateString('en-SG',{weekday:'short'}),sub:d.toLocaleDateString('en-SG',{day:'numeric',month:'short'}),times})}return out};
const renderBook=()=>{const B=$('bBody');B.textContent='';const days=bookDays();
const pt=el('div','party');pt.append(el('b',null,party+(party===1?' person':' people')));const s=el('div','stp2');
const m1=btn('',null,()=>{party=Math.max(1,party-1);renderBook()}),p1=btn('',null,()=>{if(party>=BK.max){bErr.textContent='For more than '+BK.max+' people, please call or WhatsApp the café.';bErr.hidden=false;return}party++;renderBook()});
m1.innerHTML=IC.minus;p1.innerHTML=IC.plus;m1.setAttribute('aria-label','Fewer people');p1.setAttribute('aria-label','More people');s.append(m1,p1);pt.append(s);
const pw=el('div');pw.append(el('span','lab','How many?'),pt);B.append(pw);
if(!days.length){B.append(el('div','info','There are no times free to book online right now. Please call or WhatsApp the café.'));$('bGo').disabled=true;return}
if(!days.find(d=>d.key===bday)){bday=days[0].key;btime=null}const dd=days.find(d=>d.key===bday);if(!dd.times.includes(btime))btime=null;
const dw=el('div');dw.append(el('span','lab','Day'));const dc=el('div','chips');days.forEach(d=>{const b=btn('ch day',null,()=>{bday=d.key;renderBook()});b.append(d.lab,el('small',null,d.sub));b.setAttribute('aria-pressed',String(d.key===bday));dc.append(b)});dw.append(dc);B.append(dw);
const tw=el('div');tw.append(el('span','lab','Time'));const tc=el('div','chips wrapc');dd.times.forEach(m=>{const b=btn('ch',fmt(m),()=>{btime=m;renderBook()});b.setAttribute('aria-pressed',String(btime===m));tc.append(b)});tw.append(tc);B.append(tw);
const det=el('div','fld');det.append(el('span','lab','Your details'));const two=el('div','two');two.append(bnW,bpW);det.append(two,bxW);B.append(det,el('div','info','This is a request. The café confirms on WhatsApp, usually within a few hours.'),bErr,bhp);
$('bGo').disabled=false;requestAnimationFrame(()=>{const a=dc.querySelector('[aria-pressed=true]');if(a)a.scrollIntoView({inline:'nearest',block:'nearest'})})};
const prefill=(n,ph)=>{const m=LS('hxe-me')||{};if(!n.value)n.value=m.name||'';if(!ph.value)ph.value=m.phone||''};
const openBook=()=>{bErr.hidden=true;prefill(bnI,bpI);renderBook();show($('sBook'))};
const bFail=(m,f)=>{bErr.textContent=m;bErr.hidden=false;if(f)f.focus();bErr.scrollIntoView({block:'nearest',behavior:'smooth'})};
$('bGo')&&($('bGo').onclick=async()=>{bErr.hidden=true;if(btime===null){bFail('Pick a time.');return}
if(!bnI.value.trim()){bFail('Add your name for the booking.',bnI);return}if(!/^\+?[\d\s-]{8,16}$/.test(bpI.value.trim())){bFail('Add a phone number so the café can confirm.',bpI);return}
const g=$('bGo');busy(g,true);const {r,d}=await post('/api/book',{cafe:SL,day:bday,time:hh(btime),party,name:bnI.value,phone:bpI.value,note:bxI.value,website:bhp.value});busy(g,false);
if(!r.ok||!d.token){if(r.status===400)renderBook();bFail(d.message||'Something went wrong. Please try again.');return}
LS('hxe-me',{name:bnI.value.trim(),phone:bpI.value.trim()});remember(d.token,'booking',d.code);openTrack(d.token,d,true)});
/* ---------- tracking ---------- */
const TK='hxe-track-'+SL;const tracks=()=>(LS(TK)||[]).filter(x=>Date.now()-x.at<3*864e5);
const remember=(t,kind,code)=>LS(TK,[{t,kind,code,at:Date.now()}].concat(tracks().filter(x=>x.t!==t)).slice(0,6));
const forget=t=>LS(TK,tracks().filter(x=>x.t!==t));
let cur=null,last=null,timer=null,cancelArm=false;
const sgTime=ms=>new Date(ms).toLocaleTimeString('en-SG',{hour:'numeric',minute:'2-digit',timeZone:'Asia/Singapore'}).replace(' ','').toLowerCase();
const pickLabel=o=>o.mode==='dinein'?'Table '+o.table:o.pickup==='asap'?'Pickup as soon as possible':'Pickup at '+fmt(+o.pickup.slice(0,2)*60+ +o.pickup.slice(3));
const ORDER_STEPS=o=>[['Order sent','The café has your order'],['Being prepared',o.ready_at?'Ready around '+sgTime(o.ready_at):'The café is making it'],[o.mode==='dinein'?'On its way':'Ready to collect',o.mode==='dinein'?'Coming to table '+o.table:'Show your order number at the counter'],[o.mode==='dinein'?'Served':'Collected','Enjoy!']];
const OIDX={new:0,accepted:1,ready:2,collected:3};
const icon=(cls,path)=>{const b=el('div','badge '+cls);b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>';return b};
const CHECK='<path class="ck" d="M5 12.5l4.5 4.5L19 7.5"/>',CLOCK='<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',CROSS='<path d="M7 7l10 10M17 7 7 17"/>';
const IC_STAR='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>';
let actx=null;document.addEventListener('pointerdown',()=>{try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume()}catch(e){}},{passive:true});
const baseTitle=document.title;let flash=null;
const readyAlert=d=>{try{navigator.vibrate&&navigator.vibrate([220,120,220])}catch(e){}
try{if(actx){[0,.18,.36].forEach((w,i)=>{const o=actx.createOscillator(),g=actx.createGain();o.type='sine';o.frequency.value=[880,1175,1568][i];g.gain.setValueAtTime(.0001,actx.currentTime+w);g.gain.exponentialRampToValueAtTime(.25,actx.currentTime+w+.02);g.gain.exponentialRampToValueAtTime(.0001,actx.currentTime+w+.35);o.connect(g).connect(actx.destination);o.start(actx.currentTime+w);o.stop(actx.currentTime+w+.4)})}}catch(e){}
const msg=d.mode==='dinein'?'Your order is on its way':'Your order is ready to collect';
try{if('Notification' in window&&Notification.permission==='granted'&&document.hidden)new Notification(msg,{body:'Order #'+d.code+' · '+d.cafe.name,tag:'hxe-'+d.code})}catch(e){}
toast(msg+'!');clearInterval(flash);let on=false;flash=setInterval(()=>{on=!on;document.title=on?'● Ready · #'+d.code:baseTitle},1000);setTimeout(()=>{clearInterval(flash);document.title=baseTitle},30000)};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&flash){clearInterval(flash);document.title=baseTitle}});
const seen={};
const renderTrack=(d,fresh)=>{last=d;const B=$('tBody');B.textContent='';if(!d){B.append(el('p','info','Loading…'));return}
const o=d.kind==='order';$('tH').textContent=o?'Order '+'#'+d.code:'Booking '+'#'+d.code;
const bad=['declined','cancelled','no_show'].includes(d.status),done=o?['ready','collected'].includes(d.status):['confirmed','done'].includes(d.status);
const h=el('div','hero2');const bd=bad?icon('bad',CROSS):done||fresh?icon('',CHECK):icon('wait',CLOCK);if(fresh)bd.classList.add('fresh');h.append(bd);
let title,sub;
if(o){title={new:fresh?'Order sent!':'Waiting for the café',accepted:'Being prepared',ready:d.mode==='dinein'?'On its way to your table':'Ready to collect!',collected:'Enjoy!',declined:'The café couldn’t take this order',cancelled:'Order cancelled'}[d.status];
sub={new:'The café will accept it in a moment. Keep this page open, or come back to it.',accepted:d.ready_at?'Ready around '+sgTime(d.ready_at)+'. '+pickLabel(d)+'.':pickLabel(d)+'.',ready:d.mode==='dinein'?'Table '+d.table:'Show order number #'+d.code+' at the counter.',collected:'Thanks for ordering from '+d.cafe.name+'.',declined:'Sorry about that. Please call the café'+(d.cafe.phone?' on '+d.cafe.phone:'')+'.',cancelled:'You haven’t been charged by us.'}[d.status]}
else{title={new:fresh?'Request sent!':'Waiting for the café',confirmed:'You’re booked!',declined:'The café can’t take this booking',cancelled:'Booking cancelled',done:'Thanks for visiting',no_show:'Booking missed'}[d.status];
sub={new:'The café will confirm on WhatsApp. You can also check back here.',confirmed:d.when+' · '+d.party+(d.party===1?' person':' people'),declined:'Sorry, that time is full. Try another time or contact the café.',cancelled:'Your table has been released.',done:'We hope to see you again.',no_show:'Contact the café if this is a mistake.'}[d.status]}
h.append(el('h3',null,title),el('p',null,sub),el('span','code','#'+d.code));B.append(h);
if(o&&!bad){const ol=el('ol','tl');const idx=OIDX[d.status];ORDER_STEPS(d).forEach((s,i)=>{const li=el('li',i<idx||(d.status==='collected')?'done':i===idx?'now':'');const tx=el('div');tx.append(el('b',null,s[0]),el('small',null,s[1]));li.append(tx);ol.append(li)});B.append(ol)}
/* payment */
if(o&&!bad){if(d.paynow&&d.pay_status==='unpaid'){const q=el('div','qrc');q.append(el('small',null,'Pay '+d.paynow.name),el('b',null,money(d.total)));const qq=el('div','q');qq.innerHTML=d.paynow.svg;q.append(qq,el('small',null,'Reference '+d.paynow.ref));
const steps=el('ol');['Save this QR (or screenshot it)','Open your banking app and scan it from your photos','Check the name says '+d.paynow.name+', then pay'].forEach(s=>steps.append(el('li',null,s)));q.append(steps);
const r2=el('div','row2');r2.append(btn('big o','Save QR',()=>saveQr(qq,d.code)),btn('big','I’ve paid',async e=>{const b=e.currentTarget;busy(b,true);const {r,d:x}=await post('/api/track/paid',{t:cur});busy(b,false);if(r.ok)renderTrack(x,false)}));q.append(r2);B.append(q)}
else{const msg=d.pay_status==='paid'?'Paid · '+money(d.total)+'. Thank you!':d.pay_status==='claimed'?'Thanks! The café will check your PayNow payment of '+money(d.total)+'.':(d.mode==='dinein'?'Pay '+money(d.total)+' at the counter.':'Pay '+money(d.total)+' when you collect.');B.append(el('div','info',msg))}}
if(o){const sm=el('div','sum');d.items.forEach(it=>{const r=el('div');r.append(el('span',null,it.q+' × '+it.n+(it.note?' ('+it.note+')':'')),el('span',null,money(it.q*it.p)));sm.append(r)});const tr=el('div');tr.style.fontWeight='650';tr.append(el('span',null,'Total'),el('span',null,money(d.total)));sm.append(tr);B.append(sm)}
else if(!bad){const sm=el('div','sum');[['When',d.when],['People',String(d.party)],['Name',d.name]].concat(d.note?[['Note',d.note]]:[]).forEach(([k,v])=>{const r=el('div');r.append(el('span',null,k),el('b',null,v));sm.append(r)});B.append(sm)}
/* tell me when it's ready */
if(o&&['new','accepted'].includes(d.status)){const pg=el('div','ping');const NT='Notification' in window;
if(NT&&Notification.permission==='granted'){pg.append(el('span',null,'Keep this page open. We’ll alert you when it’s ready.'))}
else{pg.append(el('span',null,'Keep this page open. We’ll play a sound when it’s ready.'));if(NT&&Notification.permission!=='denied'){const nb=btn('btn2','Also notify me',async()=>{try{await Notification.requestPermission()}catch(e){}renderTrack(last,false)});pg.append(nb)}}
B.append(pg)}
/* rate the order */
if(o&&d.status==='collected'){if(d.rating){const r=el('div','rated');r.append(el('span','st','★★★★★'.slice(0,d.rating)+'☆☆☆☆☆'.slice(0,5-d.rating)),el('span',null,'Thanks for your rating!'));B.append(r)}
else{const f=el('div','fb');f.append(el('h4',null,'How was everything?'),el('p',null,'Your rating goes straight to '+d.cafe.name+'.'));let pick=0;const st=el('div','stars');const bs=[];
const paint=()=>bs.forEach((x,i)=>{x.classList.toggle('on',i<pick);x.setAttribute('aria-pressed',String(i<pick))});
for(let i=1;i<=5;i++){const x=btn('',null,()=>{pick=i;paint();send.disabled=false});x.innerHTML=IC_STAR;x.setAttribute('aria-label',i+(i===1?' star':' stars'));bs.push(x);st.append(x)}
const ta=document.createElement('textarea');ta.maxLength=400;ta.placeholder='Anything you’d like the café to know? (optional)';
const send=btn('big','Send rating',async e=>{const b=e.currentTarget;busy(b,true);const {r,d:x}=await post('/api/track/feedback',{t:cur,rating:pick,comment:ta.value});busy(b,false);if(r.ok){toast('Thanks for your rating!');renderTrack(x,false)}else toast(x.message||'Could not send')});send.disabled=true;
f.append(st,ta,send);B.append(f)}}
/* actions */
const acts=el('div','row2');
if(!o&&!bad&&d.day)acts.append(btn('big o','Add to calendar',()=>ics(d)));
const canCancel=o?d.status==='new':['new','confirmed'].includes(d.status);
if(canCancel){const c=btn('big o',cancelArm?'Tap again to cancel':(o?'Cancel order':'Cancel booking'),async e=>{if(!cancelArm){cancelArm=true;renderTrack(last,false);setTimeout(()=>{cancelArm=false;if(last)renderTrack(last,false)},4000);return}cancelArm=false;const {r,d:x}=await post('/api/track/cancel',{t:cur});if(r.ok)renderTrack(x,false);else toast(x.message||'Could not cancel')});acts.append(c)}
acts.append(btn('big o',o?'Back to the menu':'Done',()=>$('sTrack').close()));B.append(acts);
banner()};
const saveQr=(box,code)=>{const s=box.querySelector('svg');if(!s)return;const img=new Image(),c=document.createElement('canvas');c.width=c.height=720;
img.onload=()=>{const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,720,720);x.drawImage(img,20,20,680,680);const a=document.createElement('a');a.href=c.toDataURL('image/png');a.download='paynow-'+code+'.png';document.body.append(a);a.click();a.remove()};
img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(s))};
const ics=d=>{const [y,mo,da]=d.day.split('-').map(Number),[H,Mi]=d.time.split(':').map(Number);const start=new Date(Date.UTC(y,mo-1,da,H-8,Mi)),end=new Date(start.getTime()+90*6e4);
const f=t=>t.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';const txt=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//hXe//booking//EN','BEGIN:VEVENT','UID:'+d.code+'-'+SL+'@hxe','DTSTAMP:'+f(new Date()),'DTSTART:'+f(start),'DTEND:'+f(end),'SUMMARY:Table at '+d.cafe.name+' ('+d.party+')','LOCATION:'+(d.cafe.address||d.cafe.name).replace(/[,;]/g,' '),'DESCRIPTION:Booking #'+d.code+'. Waiting for the café to confirm on WhatsApp.','END:VEVENT','END:VCALENDAR'].join('\r\n');
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/calendar'}));a.download='booking-'+d.code+'.ics';document.body.append(a);a.click();a.remove()};
const refresh=async()=>{if(!cur)return;try{const r=await fetch('/api/track?t='+encodeURIComponent(cur));if(r.status===404){forget(cur);cur=null;banner();return}if(!r.ok)return;const d=await r.json();
if(d.kind==='order'&&d.status==='ready'&&last&&last.status!=='ready')readyAlert(d);seen[cur]=d.status;if(!last||last.status!==d.status||last.pay_status!==d.pay_status)renderTrack(d,false)}catch(e){}};
const openTrack=(t,d,fresh)=>{cur=t;cancelArm=false;renderTrack(d||null,fresh);show($('sTrack'));if(!d)refresh();clearInterval(timer);timer=setInterval(()=>{if($('sTrack').open)refresh()},8000)};
/* banner for things still in progress */
let bannerItem=null;
const banner=async()=>{const b=$('trk');if(!b)return;const a=tracks();if(!a.length){b.hidden=true;return}
let liveOrder=null,rateIt=null,liveBook=null;
for(const x of a.slice(0,4)){try{const r=await fetch('/api/track?t='+encodeURIComponent(x.t));if(r.status===404){forget(x.t);continue}const d=await r.json();
if(d.kind==='order'&&d.status==='ready'&&seen[x.t]&&seen[x.t]!=='ready')readyAlert(d);seen[x.t]=d.status;
if(d.kind==='order'){if(!liveOrder&&['new','accepted','ready'].includes(d.status))liveOrder={t:x.t,d};else if(!rateIt&&d.status==='collected'&&!d.rating&&Date.now()-d.created_at<864e5)rateIt={t:x.t,d}}
else if(!liveBook&&['new','confirmed'].includes(d.status)&&d.day>=new Date().toISOString().slice(0,10))liveBook={t:x.t,d}}catch(e){}}
const pick=liveOrder||rateIt||liveBook;if(!pick){b.hidden=true;return}
const d=pick.d;bannerItem=pick.t;b.classList.toggle('rate',pick===rateIt);
$('trkT').textContent=pick===rateIt?'How was order #'+d.code+'? Tap to rate it':(d.kind==='order'?'Order #':'Booking #')+d.code+' · '+(d.kind==='order'?{new:'Waiting for the café',accepted:'Being prepared',ready:d.mode==='dinein'?'On its way':'Ready to collect!'}[d.status]:{new:'Waiting for the café to confirm',confirmed:'Confirmed for '+d.when}[d.status]);
b.hidden=false};
$('trk')&&($('trk').onclick=()=>bannerItem&&openTrack(bannerItem,null,false));
setInterval(()=>{if(!$('sTrack').open&&tracks().length)banner()},30000);
/* entry points */
/* the ordering page (#order): the menu on its own, with the cart */
let fromSite=false;
const oMode=()=>{const on=!!O.on&&location.hash==='#order';document.body.classList.toggle('ordering',on);if(on){window.scrollTo(0,0);const t=$('ohTable');if(t&&TABLE&&O.dinein){t.hidden=false;t.textContent='Ordering for table '+TABLE}}};
addEventListener('hashchange',oMode);
const goOrder=()=>{if(!O.on)return;if(location.hash!=='#order'){fromSite=true;location.hash='order'}else if(count())openCart();else toast('Tap + to add things to your order')};
$('oBack')&&($('oBack').onclick=()=>{if(fromSite){fromSite=false;history.back()}else{history.pushState(null,'',location.pathname+location.search);oMode()}});
window.HX={order:goOrder,book:openBook,cart:openCart};
$('orderBtn')&&($('orderBtn').onclick=()=>window.HX.order());$('cartBtn')&&($('cartBtn').onclick=openCart);
document.querySelectorAll('[data-book]').forEach(b=>b.onclick=openBook);document.querySelectorAll('[data-order]').forEach(b=>b.onclick=()=>window.HX.order());
const tq=QS.get('t');if(tq&&/^[\w-]{20,64}$/.test(tq)){openTrack(tq,null,false);history.replaceState(null,'',location.pathname+(TABLE?'?table='+TABLE:''))}
else if(location.hash==='#book'&&D.bookings)openBook();
oMode();
if(TABLE&&O.on&&O.dinein)setTimeout(()=>toast('Ordering for table '+TABLE),600);
paint();banner();
}`;
