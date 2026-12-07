// cr: Abdul MD
// lib/webadmin-ui.js — Modern Top-Nav Admin Panel & /status UI (No Sidebar, No Slide Bar, ZIP Updater Removed)
// Zero inline user-data JS interpolation (uses E() HTML escaping + data-* delegated handlers).
'use strict'

const CSS = `<style>
/* ===== ABDUL MD BLUE — MODERN GLASSMORPHIC DARK & LIGHT THEME (NO SIDEBAR, NO SLIDE BAR) ===== */
:root{
  --bg:#060c1a;--bg2:#0a1328;--card:rgba(13,23,46,0.88);--card-solid:#0d172e;
  --in:#091124;--b:rgba(59,130,246,0.22);--b2:rgba(96,165,250,0.45);
  --t:#eaf2ff;--m:#8ba4cc;--a:#3b82f6;--a2:#1d4ed8;--cyan:#06b6d4;
  --ok:#22c55e;--bad:#ef4444;--w:#f59e0b;
  --shadow:0 10px 30px rgba(0,0,0,0.35);
  --navbg:rgba(7,13,28,0.90);
  --tbl-hover:rgba(59,130,246,0.08);
  --pre-bg:#050a16;
}
html[data-t="light"]{
  --bg:#eef4ff;--bg2:#e2ecff;--card:rgba(255,255,255,0.94);--card-solid:#ffffff;
  --in:#f7faff;--b:rgba(26,111,232,0.18);--b2:rgba(26,111,232,0.44);
  --t:#0d1b3e;--m:#4b6796;--a:#1a6fe8;--a2:#0a4db8;--cyan:#0891b2;
  --ok:#16a34a;--bad:#dc2626;--w:#d97706;
  --shadow:0 8px 26px rgba(26,111,232,0.10);
  --navbg:rgba(255,255,255,0.92);
  --tbl-hover:rgba(26,111,232,0.05);
  --pre-bg:#f0f6ff;
}
@keyframes fadeInUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
@keyframes dotPing{0%{transform:scale(1);opacity:.9}75%,100%{transform:scale(2.1);opacity:0}}
*{box-sizing:border-box}
body{
  margin:0;background:var(--bg);color:var(--t);
  font:14px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
  background-image:
    radial-gradient(ellipse 65% 45% at 10% 0%,rgba(59,130,246,0.18),transparent 60%),
    radial-gradient(ellipse 55% 40% at 90% 100%,rgba(6,182,212,0.12),transparent 55%);
  min-height:100vh;padding-bottom:44px;
}
.shell{max-width:1180px;margin:0 auto;padding:0 16px;}
.topbar-wrap{
  position:sticky;top:0;z-index:50;
  background:var(--navbg);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);
  border-bottom:1px solid var(--b);margin-bottom:18px;
}
.admin-header{
  max-width:1180px;margin:0 auto;padding:12px 16px;
  display:flex;align-items:center;gap:12px;
}
.admin-header-logo{
  width:40px;height:40px;border-radius:12px;flex-shrink:0;
  background:linear-gradient(135deg,var(--a),var(--cyan));
  display:flex;align-items:center;justify-content:center;font-size:19px;
  box-shadow:0 6px 18px rgba(59,130,246,0.35);color:#fff;
}
.brand-title{display:flex;flex-direction:column;line-height:1.15;}
.brand-title h1{
  font-size:17px;margin:0;font-weight:800;letter-spacing:-.2px;
  background:linear-gradient(90deg,var(--a),var(--cyan));
  -webkit-background-clip:text;-webkit-text-fill-color:transparent;
}
.brand-sub{font-size:11px;color:var(--m);font-weight:600;}
h3{margin:0 0 12px;font-size:15px;font-weight:700;color:var(--t);display:flex;align-items:center;gap:8px;}

/* Wrapped Pill Grid Navigation — NO Sidebar, NO Horizontal Slide Bar */
.tabs-bar{
  max-width:1180px;margin:0 auto;padding:0 16px 14px;
}
.tabs{
  display:flex;flex-wrap:wrap;gap:7px;align-items:center;
}
.tabs button{
  background:var(--in);border:1px solid var(--b);color:var(--m);
  padding:7px 13px;font-size:12.5px;font-weight:600;
  border-radius:11px;box-shadow:none;transition:all .16s ease;
  display:inline-flex;align-items:center;gap:5px;
}
.tabs button:hover:not(.on){border-color:var(--b2);color:var(--t);transform:translateY(-1px);}
.tabs button.on{
  background:linear-gradient(135deg,var(--a),var(--a2));
  color:#fff;border-color:transparent;
  box-shadow:0 5px 16px rgba(59,130,246,0.35);
}

.card{
  background:var(--card);border:1px solid var(--b);border-radius:18px;
  padding:18px;margin:12px 0;box-shadow:var(--shadow);
  backdrop-filter:blur(10px);animation:fadeInUp .24s ease both;
  transition:border-color .2s,box-shadow .2s;
}
.card:hover{border-color:var(--b2);}
.subbox{
  background:var(--in);border:1px solid var(--b);border-radius:12px;
  padding:12px 14px;margin:10px 0;
}
.row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.sp{flex:1;min-width:140px}
.m{color:var(--m);font-size:12px}
.warn-ban{
  background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.45);
  color:var(--w);border-radius:14px;padding:12px 14px;margin:12px 0;font-size:13px;
}
button,input,select,textarea{
  font:inherit;border-radius:11px;border:1px solid var(--b);
  background:var(--in);color:var(--t);padding:9px 13px;
  transition:all .15s ease;
}
input,select,textarea{max-width:100%}
input:focus,select:focus,textarea:focus{
  border-color:var(--a);outline:none;box-shadow:0 0 0 3px rgba(59,130,246,0.18);
}
textarea{width:100%;min-height:86px;resize:vertical}
button{
  background:linear-gradient(135deg,var(--a),var(--a2));
  color:#fff;border:0;cursor:pointer;font-weight:700;
  box-shadow:0 4px 14px rgba(59,130,246,0.28);
}
button:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 7px 20px rgba(59,130,246,0.38);}
button:active:not(:disabled){transform:translateY(0);}
button:disabled{opacity:.5;cursor:not-allowed;transform:none}
button.g{
  background:var(--in);border:1px solid var(--b);color:var(--t);box-shadow:none;
}
button.g:hover:not(:disabled){border-color:var(--a);color:var(--a);box-shadow:none;}
button.r{background:linear-gradient(135deg,#ef4444,#b91c1c);color:#fff;box-shadow:0 4px 14px rgba(239,68,68,0.28);}
button.ok{background:linear-gradient(135deg,#22c55e,#15803d);color:#fff;box-shadow:0 4px 14px rgba(34,197,94,0.28);}
.badge{
  display:inline-block;padding:1px 7px;border-radius:999px;font-size:10.5px;
  font-weight:800;background:var(--bad);color:#fff;margin-left:3px;
}
.pill{
  display:inline-block;padding:3px 10px;border-radius:999px;font-size:11px;font-weight:700;
  background:rgba(59,130,246,0.15);color:var(--a);border:1px solid rgba(59,130,246,0.28);
  text-decoration:none;
}
.pill.ok{background:rgba(34,197,94,0.14);color:var(--ok);border-color:rgba(34,197,94,0.3);}
.pill.bad{background:rgba(239,68,68,0.14);color:var(--bad);border-color:rgba(239,68,68,0.3);}
.pill.w{background:rgba(245,158,11,0.14);color:var(--w);border-color:rgba(245,158,11,0.3);}
.dot{width:9px;height:9px;border-radius:50%;display:inline-block;background:var(--bad);margin-right:7px;position:relative;vertical-align:middle;}
.dot.ok{background:var(--ok);}
.dot.ok::after{content:'';position:absolute;inset:0;border-radius:50%;background:var(--ok);animation:dotPing 1.6s cubic-bezier(0,0,.2,1) infinite;}
.dot.w{background:var(--w);}
.g2{display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:12px;margin:10px 0;}
.k{
  background:var(--card);border:1px solid var(--b);border-radius:15px;padding:14px 16px;
  box-shadow:var(--shadow);transition:transform .16s,border-color .16s;
}
.k:hover{border-color:var(--a);transform:translateY(-2px);}
.k b{display:block;font-size:18px;margin-top:5px;color:var(--t);font-weight:800;word-break:break-word;}
.tbl-wrap{overflow-x:auto;}
table{width:100%;border-collapse:collapse}
th,td{padding:10px 8px;border-bottom:1px solid var(--b);text-align:left;vertical-align:middle;word-break:break-word;font-size:13px}
th{color:var(--m);font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;}
tr:hover td{background:var(--tbl-hover);}
pre{
  white-space:pre-wrap;word-break:break-word;font-size:12px;
  background:var(--pre-bg);border:1px solid var(--b);color:var(--t);
  padding:13px;border-radius:12px;max-height:380px;overflow:auto;margin:8px 0;
}
.bar{display:flex;align-items:flex-end;gap:3px;height:58px;padding-top:8px}
.bar i{flex:1;background:linear-gradient(to top,var(--a2),var(--cyan));border-radius:4px 4px 1px 1px;min-height:3px;transition:height .3s ease;}
.msg{padding:10px 14px;border-radius:11px;font-size:13px;margin-top:10px;display:none;}
.msg.ok{display:block;background:rgba(34,197,94,0.13);border:1px solid rgba(34,197,94,0.4);color:var(--ok);}
.msg.err{display:block;background:rgba(239,68,68,0.13);border:1px solid rgba(239,68,68,0.4);color:var(--bad);}
.qr{max-width:220px;border-radius:14px;background:#fff;padding:10px;margin-top:10px;box-shadow:var(--shadow);}
.codebig{
  font-size:28px;font-weight:900;letter-spacing:5px;margin:8px 0;cursor:pointer;
  background:linear-gradient(90deg,var(--a),var(--cyan));
  -webkit-background-clip:text;-webkit-text-fill-color:transparent;
}
.modal-bg{
  position:fixed;inset:0;background:rgba(3,7,18,0.72);backdrop-filter:blur(8px);
  display:none;align-items:center;justify-content:center;padding:16px;z-index:99;
}
.modal{
  background:var(--card-solid);border:1px solid var(--b2);border-radius:20px;
  padding:22px;width:100%;max-width:420px;box-shadow:0 24px 60px rgba(0,0,0,0.45);
  animation:fadeInUp .22s ease;
}
.stat-chip{
  display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:999px;
  font-size:11.5px;font-weight:700;background:rgba(59,130,246,0.14);color:var(--a);
  border:1px solid rgba(59,130,246,0.28);
}
#login.card{max-width:440px;margin:40px auto;padding:26px;}
#v > *{animation:fadeInUp .22s ease both;}
@media(max-width:640px){
  .admin-header{padding:10px 12px;}
  .tabs-bar{padding:0 12px 12px;}
  .tabs{display:grid;grid-template-columns:repeat(auto-fill,minmax(108px,1fr));gap:6px;}
  .tabs button{justify-content:center;padding:8px 6px;font-size:11.5px;}
  .shell{padding:0 12px;}
  .card{padding:14px;}
  .g2{grid-template-columns:repeat(2,1fr);}
}
.inbox-grid{display:grid;grid-template-columns:280px 1fr;gap:12px;align-items:stretch}
.inbox-list{max-height:430px;overflow-y:auto;display:flex;flex-direction:column;gap:6px}
.inbox-item{
  padding:10px 12px;border-radius:12px;border:1px solid var(--b);background:var(--in);
  cursor:pointer;transition:border-color .15s,background .15s;text-align:left;width:100%;
  box-shadow:none;color:var(--t);font-weight:400;
}
.inbox-item:hover,.inbox-item.on{border-color:var(--a);background:rgba(59,130,246,0.12);transform:none;box-shadow:none}
.inbox-chat{display:flex;flex-direction:column;min-height:430px;max-height:480px}
.inbox-msgs{
  flex:1;overflow-y:auto;padding:12px;border-radius:12px;background:var(--pre-bg);
  border:1px solid var(--b);display:flex;flex-direction:column;gap:8px;margin-bottom:10px;
}
.bubble{max-width:82%;padding:9px 12px;border-radius:13px;font-size:13px;line-height:1.45;word-break:break-word}
.bubble.in{align-self:flex-start;background:var(--card-solid);border:1px solid var(--b);color:var(--t)}
.bubble.out{align-self:flex-end;background:linear-gradient(135deg,var(--a),var(--a2));color:#fff}
.bubble .bm{font-size:10.5px;opacity:.75;margin-bottom:3px;display:block}
@media(max-width:760px){.inbox-grid{grid-template-columns:1fr}.inbox-list{max-height:220px}}
</style>`

const BASE = (title, inner, js) => `<!doctype html>
<html lang="en" data-t="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
${CSS}
</head>
<body>
${inner}
<script>
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function theme(){const r=document.documentElement;const t=r.dataset.t==='light'?'dark':'light';r.dataset.t=t;try{localStorage.t=t}catch{}}
try{const saved=localStorage.t;if(saved==='light'||saved==='dark')document.documentElement.dataset.t=saved;}catch{}
const up=s=>{s=+s||0;const d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);return(d?d+'d ':'')+h+'h '+m+'m'};
const dt=t=>t?new Date(t).toLocaleString():'-';
${js}
</script>
</body>
</html>`

const STATUS_HTML = () => BASE(
  'Abdul MD — Bot Status',
  `<div class="topbar-wrap">
     <div class="admin-header">
       <div class="admin-header-logo">🤖</div>
       <div class="brand-title sp">
         <h1 id="n">Abdul MD — Status</h1>
         <span class="brand-sub">Live Service Monitor</span>
       </div>
       <button class="g" id="thBtn" style="padding:7px 12px;font-size:12.5px;">◑ Theme</button>
     </div>
   </div>
   <div class="shell">
     <div id="ban"></div>
     <div class="card" id="o">Status load ho raha hai...</div>
     <div class="card">
       <h3>🖥️ Pairing Servers</h3>
       <div id="s"></div>
     </div>
     <p class="m" style="text-align:center;margin-top:16px;">
       <span class="stat-chip">🔄 Auto-refresh har 20 second</span>
     </p>
   </div>`,
  `$('#thBtn').onclick=theme;
   const D=c=>'<span class="dot '+c+'"></span>';
   async function L(){
     try{
       const j=await (await fetch('/api/public-status',{cache:'no-store'})).json();
       $('#n').textContent=(j.bot||'Abdul MD')+' — Status';
       const isOk=j.main==='connected'||j.main==='open';
       $('#o').innerHTML=
         '<div style="display:flex;align-items:center;gap:8px;margin-bottom:12px;">'+
           D(isOk?'ok':'w')+
           '<span style="font-weight:800;font-size:13px;color:'+(isOk?'var(--ok)':'var(--w)')+'">'+(isOk?'ONLINE':'CONNECTING')+'</span>'+
         '</div>'+
         '<div class="g2">'+
           '<div class="k"><span class="m">Main Bot</span><b>'+E(j.main)+'</b></div>'+
           '<div class="k"><span class="m">Public Pairing</span><b style="color:'+(j.publicPairing?'var(--ok)':'var(--w)')+'">'+(j.publicPairing?'ON':'OFF')+'</b></div>'+
           (j.api?'<div class="k"><span class="m">API</span><b style="color:'+(j.api.ok?'var(--ok)':'var(--bad)')+'">'+(j.api.ok?'Online · '+E(j.api.ms)+'ms':'Offline')+'</b></div>':'<div class="k"><span class="m">API</span><b class="m">N/A</b></div>')+
           '<div class="k"><span class="m">Uptime</span><b>'+up(j.uptime)+'</b></div>'+
           '<div class="k"><span class="m">Pairings (24h)</span><b>'+E(j.pairs24)+'</b></div>'+
         '</div>';
       $('#ban').innerHTML=j.maintenance?'<div class="warn-ban">🛠️ Maintenance Mode: '+E(j.maintenance)+'</div>':'';
       $('#s').innerHTML=j.servers&&j.servers.length
         ? j.servers.map(s=>{
             const pct=s.max>0?Math.min(100,Math.round(s.used/s.max*100)):100;
             const clr=pct>=100?'var(--bad)':pct>=80?'var(--w)':'var(--ok)';
             return '<div style="display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--b);">'+
               D(s.enabled?(s.used<s.max?'ok':'w'):'')+
               '<span style="flex:1;font-weight:600;">'+E(s.name)+'</span>'+
               '<span class="pill">'+E(s.used)+'/'+E(s.max)+'</span>'+
               '<div style="width:72px;height:6px;border-radius:99px;background:var(--in);border:1px solid var(--b);overflow:hidden;"><div style="height:100%;width:'+pct+'%;background:'+clr+';border-radius:99px;"></div></div>'+
             '</div>';
           }).join('')
         : '<span class="m">Abhi koi server nahi bana.</span>';
     }catch{$('#o').textContent='Status load nahi ho saka.'}
   }
   L();setInterval(L,20000);`
)

const ADMIN_JS = `
let CSRF='', tab='overview', unreadCount=0, openTicketsCount=0;
let pendingBcToken='', CL=[], inboxSession='main', inboxChat='';

function toast(id, text, isErr){
  const el=typeof id==='string'?$(id):id;
  if(!el) return;
  el.textContent=text;
  el.className='msg '+(isErr?'err':'ok');
}

async function A(path, bodyObj, method){
  const m = method || (bodyObj!==undefined ? 'POST' : 'GET');
  const headers = {};
  if(m!=='GET' && m!=='HEAD'){
    headers['Content-Type']='application/json';
    if(CSRF) headers['x-csrf-token']=CSRF;
  }
  const r = await fetch('/admin/api/'+path, {
    method: m,
    credentials: 'same-origin',
    headers,
    body: (m!=='GET' && m!=='HEAD') ? JSON.stringify(bodyObj||{}) : undefined,
    cache: 'no-store'
  });
  const j = await r.json().catch(()=>({ok:false,error:'Server se ghalat jawab mila (HTTP '+r.status+')'}));
  if(r.status===401 && path!=='login' && path!=='me'){
    showLogin('Session expire ho gaya. Dobara login karein.');
    throw new Error('Unauthorized');
  }
  return { status: r.status, ...j };
}

let modalResolve=null;
function askConfirmPassword(title, desc){
  return new Promise(resolve=>{
    modalResolve=resolve;
    $('#mTitle').textContent=title;
    $('#mDesc').textContent=desc;
    $('#mPw').value='';
    $('#mBg').style.display='flex';
    setTimeout(()=>$('#mPw').focus(), 40);
  });
}
function closeModal(val){
  $('#mBg').style.display='none';
  if(modalResolve){ const fn=modalResolve; modalResolve=null; fn(val); }
}
$('#mCancel').onclick=()=>closeModal(null);
$('#mOk').onclick=()=>closeModal($('#mPw').value);
$('#mPw').onkeydown=e=>{ if(e.key==='Enter') closeModal($('#mPw').value); };

function showLogin(errMsg){
  CSRF='';
  $('#app').style.display='none';
  $('#tabsBar').style.display='none';
  $('#lo').style.display='none';
  $('#login').style.display='';
  $('#pw').value='';
  if(errMsg) toast('#le', errMsg, true);
}

async function doLogin(){
  const pw=$('#pw').value;
  if(!pw) return toast('#le','Password darj karein.',true);
  const j=await A('login',{password:pw},'POST');
  if(!j.ok) return toast('#le',j.error||'Login fail ho gaya.',true);
  CSRF=j.csrf||'';
  $('#pw').value='';
  $('#le').className='msg';
  showApp(j.weakPassword);
}

async function doLogout(){
  try{ await A('logout',{},'POST'); }catch{}
  showLogin('');
}

const TABS = [
  ['overview','📊 Overview'],
  ['pairing','🔗 Pairing'],
  ['servers','🖥️ Servers'],
  ['users','👥 Users'],
  ['inbox','💬 Mini Inbox'],
  ['messaging','📢 Broadcast'],
  ['branding','🎨 Branding'],
  ['apis','⚡ APIs'],
  ['commands','🧩 Commands'],
  ['admins','👑 Admins'],
  ['watchdog','🩺 Watchdog & Voice'],
  ['system','🛠️ System'],
  ['env','🔐 .env'],
  ['alerts','🔔 Alerts'],
  ['security','🛡️ Security']
];

function renderTabs(){
  $('#tb').innerHTML = TABS.map(([id,lbl])=>{
    let extra='';
    if(id==='alerts' && (unreadCount>0 || openTicketsCount>0)){
      extra='<span class="badge">'+E(unreadCount+openTicketsCount)+'</span>';
    }
    return '<button class="'+(id===tab?'on':'')+'" data-tab="'+E(id)+'">'+E(lbl)+extra+'</button>';
  }).join('');
}

function showApp(weak){
  $('#login').style.display='none';
  $('#tabsBar').style.display='';
  $('#app').style.display='';
  $('#lo').style.display='';
  $('#weakBan').style.display=weak?'':'none';
  renderTabs();
  loadTab();
}

const K=(a,b)=>'<div class="k"><span class="m">'+E(a)+'</span><b>'+E(b)+'</b></div>';
const D=c=>'<span class="dot '+c+'"></span>';

async function loadTab(){
  $('#v').innerHTML='<div class="card"><span class="m">Data load ho raha hai...</span></div>';
  try{
    if(V[tab]) await V[tab]();
  }catch(e){
    if(e.message!=='Unauthorized') $('#v').innerHTML='<div class="card"><div class="msg err" style="display:block">Load error: '+E(e.message)+'</div></div>';
  }
}

const V = {
  async overview(){
    const o=await A('overview');
    unreadCount=o.unreadAlerts||0; openTicketsCount=o.openTickets||0;
    $('#weakBan').style.display=o.weakPassword?'':'none';
    renderTabs();
    const mx=Math.max(1,...(o.pairs?.perHour||[1]));
    $('#v').innerHTML=
      '<div class="g2">'+
        K('Main Bot', o.main+(o.mainPhone?' (+'+o.mainPhone+')':''))+
        K('Uptime', up(o.uptime))+
        K('RAM Usage', o.memMB+' MB (Free '+o.freeGB+' GB)')+
        K('Sub-Bots Online', o.active+' / '+o.capacity)+
        K('Commands Run', o.commandsRun)+
        K('Pairs 24h (OK/Fail)', (o.pairs?.ok24||0)+' / '+(o.pairs?.fail24||0))+
        K('Plugins Loaded', o.plugins)+
        K('Alerts / Tickets', unreadCount+' / '+openTicketsCount)+
      '</div>'+
      '<div class="card"><h3>📈 Pichle 24 Ghante ke Successful Pairings</h3><div class="bar">'+(o.pairs?.perHour||[]).map(n=>'<i title="'+E(n)+'" style="height:'+Math.round(n/mx*100)+'%"></i>').join('')+'</div></div>'+
      '<div class="card"><h3>⚡ Public Pairing & Maintenance Controls</h3>'+
        '<div class="row" style="margin-bottom:12px">'+
          '<span class="sp">🌐 Public Pairing Site: <b class="pill '+(o.publicPairing?'ok':'bad')+'">'+(o.publicPairing?'ON':'OFF')+'</b></span>'+
          '<button class="'+(o.publicPairing?'r':'ok')+'" data-act="tog-pubpair" data-val="'+(!o.publicPairing)+'">'+(o.publicPairing?'Public Pairing OFF Karein':'Public Pairing ON Karein')+'</button>'+
        '</div>'+
        '<div class="row">'+
          '<input id="mr" class="sp" placeholder="Maintenance reason" value="'+E(o.maint?.reason||'')+'">'+
          '<button class="'+(o.maint?.enabled?'ok':'r')+'" data-act="tog-maint" data-val="'+(!o.maint?.enabled)+'">'+(o.maint?.enabled?'Maintenance OFF':'Maintenance ON')+'</button>'+
        '</div>'+
        '<p class="m" style="margin-top:10px">Public Status Page: <a href="/status" target="_blank" style="color:var(--a)">/status</a> · Pairing Portal: <a href="/" target="_blank" style="color:var(--a)">/</a> · Deploy Mode: <b style="color:var(--ok)">Clean Git Sync</b></p>'+
      '</div>';
  },

  async pairing(){
    const j=await A('pairing');
    const srvOpts=(j.servers||[]).map(s=>'<option value="'+E(s.id)+'">#'+E(s.id)+' '+E(s.name)+' ('+E(s.used)+'/'+E(s.max)+')</option>').join('');
    const listHtml=(j.list||[]).map(s=>
      '<tr><td>'+D(s.status==='connected'?'ok':'w')+'<b>+'+E(s.phone)+'</b> '+
      (s.verified?'<span class="pill ok">Verified</span>':'<span class="pill w">Pending</span>')+
      '<div class="m">'+E(s.serverName)+' · '+E(s.status)+(s.connectedAt?' · '+E(dt(s.connectedAt)):'')+
      '<br>Expiry: '+(s.expiry?E(new Date(s.expiry).toLocaleDateString()):'Never')+'</div></td>'+
      '<td><div class="row">'+
        '<button class="g" data-act="sb-restart" data-phone="'+E(s.phone)+'">Restart</button>'+
        '<button class="g" data-act="sb-expiry" data-phone="'+E(s.phone)+'">Expiry</button>'+
        '<button class="g" data-act="'+(s.verified?'v-unverify':'v-verify')+'" data-phone="'+E(s.phone)+'">'+(s.verified?'Unverify':'Verify')+'</button>'+
        '<button class="r" data-act="sb-unpair" data-phone="'+E(s.phone)+'">Unpair</button>'+
      '</div></td></tr>'
    ).join('') || '<tr><td colspan="2" class="m">Abhi koi paired user session nahi hai.</td></tr>';

    const chHtml=(j.forcejoin?.channels||[]).map((c,i)=>
      '<div class="row subbox"><span class="sp">'+E(c.url||c.jid||c.code)+'</span><button class="r" data-act="fj-delch" data-idx="'+E(i)+'">Delete</button></div>'
    ).join('')||'<div class="m">Koi channel add nahi hai.</div>';
    const gcHtml=(j.forcejoin?.groups||[]).map((g,i)=>
      '<div class="row subbox"><span class="sp">'+E(g.url||g.code)+'</span><button class="r" data-act="fj-delgc" data-idx="'+E(i)+'">Delete</button></div>'
    ).join('')||'<div class="m">Koi group add nahi hai.</div>';

    $('#v').innerHTML=
      '<div class="card"><h3>🤖 Main Bot Pairing</h3>'+
        '<div class="m" style="margin-bottom:8px">Status: <b>'+E(j.main?.status||'unknown')+'</b>'+(j.main?.phone?' · +'+E(j.main.phone):'')+'</div>'+
        '<div class="row">'+
          '<input id="mpPhone" class="sp" placeholder="Owner WhatsApp Number (923XXXXXXXXX)">'+
          '<button data-act="main-pair" data-mode="code">Code Pair</button>'+
          '<button class="g" data-act="main-pair" data-mode="qr">QR Pair</button>'+
        '</div><div id="mpOut"></div>'+
      '</div>'+
      '<div class="card"><h3>📱 User Pairing (Code & QR)</h3>'+
        '<div class="row">'+
          '<input id="upPhone" class="sp" placeholder="User Number (923XXXXXXXXX)">'+
          '<select id="upSrv"><option value="0">Auto Server</option>'+srvOpts+'</select>'+
          '<button data-act="user-pair" data-mode="code">Code</button>'+
          '<button class="g" data-act="user-pair" data-mode="qr">QR</button>'+
        '</div><div id="upOut"></div>'+
      '</div>'+
      '<div class="card"><div class="row" style="margin-bottom:8px"><h3 class="sp" style="margin:0">🔗 Linked Sub-Bots ('+(j.list||[]).length+')</h3><button class="g" data-act="sb-restart-all">Restart All</button></div>'+
        '<div class="tbl-wrap"><table>'+listHtml+'</table></div>'+
      '</div>'+
      '<div class="card"><h3>🔐 Number Verification Gate</h3>'+
        '<div class="row" style="margin-bottom:8px">'+
          '<span class="sp">Status: <b class="pill '+(j.verify?.enabled?'ok':'w')+'">'+(j.verify?.enabled?'ON':'OFF')+'</b> · Verified: '+E(j.verify?.verifiedCount||0)+' · Pending: '+E(j.verify?.pendingCount||0)+'</span>'+
          '<button class="g" data-act="v-toggle" data-val="'+(!j.verify?.enabled)+'">'+(j.verify?.enabled?'Gate OFF Karein':'Gate ON Karein')+'</button>'+
        '</div>'+
        '<div class="row">'+
          '<input id="vPhone" class="sp" placeholder="Number (923XXXXXXXXX)">'+
          '<button class="ok" data-act="v-verify-input">Verify</button>'+
          '<button class="r" data-act="v-unverify-input">Unverify</button>'+
        '</div><div id="vMsg" class="msg"></div>'+
      '</div>'+
      '<div class="card"><h3>📢 Auto-Follow Channels & Auto-Join Groups</h3>'+
        '<div class="row" style="margin-bottom:8px">'+
          '<span class="sp">Auto-Join Status: <b class="pill '+(j.forcejoin?.enabled?'ok':'bad')+'">'+(j.forcejoin?.enabled?'ON':'OFF')+'</b></span>'+
          '<button class="g" data-act="fj-toggle" data-val="'+(!j.forcejoin?.enabled)+'">'+(j.forcejoin?.enabled?'OFF Karein':'ON Karein')+'</button>'+
        '</div>'+
        '<div class="row" style="margin-bottom:8px"><input id="fjCh" class="sp" placeholder="Channel URL / code / JID"><button data-act="fj-addch">Add Channel</button></div>'+chHtml+
        '<div class="row" style="margin:10px 0 8px"><input id="fjGc" class="sp" placeholder="WhatsApp Group Invite URL"><button data-act="fj-addgc">Add Group</button></div>'+gcHtml+
        '<div id="fjMsg" class="msg"></div>'+
      '</div>';
  },

  async servers(){
    const j=await A('servers');
    const rows=(j.servers||[]).map(s=>
      '<tr><td>'+D(s.enabled?(s.used<s.max?'ok':'w'):'')+'<b>#'+E(s.id)+' '+E(s.name)+'</b><div class="m">Region: '+E(s.region||'Global')+' · Slots: <b>'+E(s.used)+'/'+E(s.max)+'</b></div></td>'+
      '<td><div class="row">'+
        '<button class="g" data-act="srv-edit" data-id="'+E(s.id)+'" data-name="'+E(s.name)+'" data-slots="'+E(s.max)+'" data-region="'+E(s.region||'Global')+'">Edit</button>'+
        '<button class="g" data-act="srv-toggle" data-id="'+E(s.id)+'" data-val="'+(!s.enabled)+'">'+(s.enabled?'OFF':'ON')+'</button>'+
        '<button class="g" data-act="srv-health" data-id="'+E(s.id)+'">Reset Health</button>'+
        '<button class="r" data-act="srv-del" data-id="'+E(s.id)+'">Delete</button>'+
      '</div></td></tr>'
    ).join('')||'<tr><td colspan="2" class="m">Koi server nahi mila.</td></tr>';

    $('#v').innerHTML=
      '<div class="card"><h3>➕ Naya Server Banayein (0–50 Slots)</h3>'+
        '<div class="row">'+
          '<input id="sn" class="sp" placeholder="Server Name (e.g. Abdul PK-1)">'+
          '<input id="ss" type="number" min="0" max="50" value="50" style="width:90px" placeholder="Slots">'+
          '<input id="sr" style="width:130px" value="Global" placeholder="Region">'+
          '<button data-act="srv-add">Add Server</button>'+
        '</div><div id="srvMsg" class="msg"></div>'+
      '</div>'+
      '<div class="card"><h3>🖥️ Pairing Servers ('+(j.servers||[]).length+' · Total Capacity: '+E(j.capacity||0)+')</h3><div class="tbl-wrap"><table>'+rows+'</table></div></div>';
  },

  async users(){
    const j=await A('users');
    const banRows=(j.bans||[]).map(b=>
      '<tr><td><b>+'+E(b.id)+'</b><div class="m">Reason: '+E(b.reason||'-')+'</div></td><td><button class="g" data-act="u-unban" data-phone="'+E(b.id)+'">Unban</button></td></tr>'
    ).join('')||'<tr><td colspan="2" class="m">Koi banned user nahi hai.</td></tr>';

    const premRows=(j.premiums||[]).map(x=>
      '<tr><td><b>+'+E(x.id)+'</b><div class="m">Baqi: '+E(x.left)+'</div></td><td><button class="r" data-act="u-rmprem" data-phone="'+E(x.id)+'">Remove</button></td></tr>'
    ).join('')||'<tr><td colspan="2" class="m">Koi active premium user nahi hai.</td></tr>';

    const promoRows=(j.promos||[]).map(c=>
      '<tr><td><b>'+E(c.code)+'</b><div class="m">'+E(c.days)+' din · Uses: '+E((c.usedBy||[]).length)+'/'+E(c.maxUses)+'</div></td><td><button class="r" data-act="promo-del" data-code="'+E(c.code)+'">Delete</button></td></tr>'
    ).join('')||'<tr><td colspan="2" class="m">Koi promo code nahi bana.</td></tr>';

    $('#v').innerHTML=
      '<div class="card"><h3>🔍 User Search & Dossier (Total DB Users: '+E(j.totalUsers||0)+')</h3>'+
        '<div class="row"><input id="uq" class="sp" placeholder="WhatsApp Number (923XXXXXXXXX)"><button data-act="u-search">Search</button></div>'+
        '<div id="uDossier"></div>'+
      '</div>'+
      '<div class="card"><h3>⚡ Quick User Actions (Ban / Premium / Limit)</h3>'+
        '<div class="row" style="margin-bottom:8px">'+
          '<input id="uaPh" class="sp" placeholder="Phone (923XXXXXXXXX)">'+
          '<input id="uaVal" style="width:160px" placeholder="Days / Limit / Reason">'+
        '</div>'+
        '<div class="row">'+
          '<button class="r" data-act="ua-ban">WA Ban</button>'+
          '<button class="g" data-act="ua-unban">WA Unban</button>'+
          '<button class="ok" data-act="ua-prem">Add Premium (Days)</button>'+
          '<button class="g" data-act="ua-rmprem">Remove Premium</button>'+
          '<button class="g" data-act="ua-limit">Set Limit</button>'+
          '<button class="g" data-act="u-premsweep">Sweep Expired</button>'+
        '</div><div id="uMsg" class="msg"></div>'+
      '</div>'+
      '<div class="card"><h3>🎁 Promo Codes</h3>'+
        '<div class="row" style="margin-bottom:8px">'+
          '<input id="pcCode" class="sp" placeholder="Custom Code (optional)">'+
          '<input id="pcDays" type="number" min="1" max="3650" value="7" style="width:90px" placeholder="Days">'+
          '<input id="pcMax" type="number" min="1" max="1000" value="1" style="width:90px" placeholder="Max Uses">'+
          '<button data-act="promo-add">Create</button>'+
        '</div><div class="tbl-wrap"><table>'+promoRows+'</table></div>'+
      '</div>'+
      '<div class="card"><h3>💎 Active Premium Users ('+(j.premiums||[]).length+')</h3><div class="tbl-wrap"><table>'+premRows+'</table></div></div>'+
      '<div class="card"><h3>🔨 WhatsApp Banned Users ('+(j.bans||[]).length+')</h3><div class="tbl-wrap"><table>'+banRows+'</table></div></div>';
  },

  async inbox(){
    const sRes = await A('inbox/sessions');
    const sessions = sRes.sessions || [];
    if(!sessions.some(s => s.key === inboxSession) && sessions.length) inboxSession = sessions[0].key;
    const tRes = await A('inbox/threads?session=' + encodeURIComponent(inboxSession));
    const threads = tRes.threads || [];
    if(inboxChat && !threads.some(t => t.jid === inboxChat)) inboxChat = threads[0]?.jid || '';
    if(!inboxChat && threads.length) inboxChat = threads[0].jid;

    let mRes = { thread: null, messages: [] };
    if(inboxChat){
      mRes = await A('inbox/messages?session=' + encodeURIComponent(inboxSession) + '&chat=' + encodeURIComponent(inboxChat));
    }

    const sOpts = sessions.map(s =>
      '<option value="'+E(s.key)+'" '+(s.key===inboxSession?'selected':'')+'>'+E(s.label)+' · '+(s.online?'Online':'Offline')+' ('+E(s.threads)+' chats'+(s.unread?', '+E(s.unread)+' new':'')+')</option>'
    ).join('') || '<option value="main">Main Bot</option>';

    const tHtml = threads.map(t =>
      '<button type="button" class="inbox-item '+(t.jid===inboxChat?'on':'')+'" data-act="ib-open" data-jid="'+E(t.jid)+'">'+
        '<div class="row" style="justify-content:space-between;gap:4px"><b>'+E(t.title)+'</b>'+(t.unread?'<span class="badge">'+E(t.unread)+'</span>':'')+'</div>'+
        '<div class="m" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:3px">'+E(t.lastText||'')+'</div>'+
      '</button>'
    ).join('') || '<div class="m" style="padding:10px">Is session par abhi koi recent message nahi aaya.</div>';

    const mHtml = (mRes.messages||[]).map(m =>
      '<div class="bubble '+(m.fromMe?'out':'in')+'">'+
        '<span class="bm">'+E(m.name)+' · '+E(new Date(m.ts).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}))+'</span>'+
        E(m.text)+
      '</div>'
    ).join('') || '<div class="m" style="margin:auto">Chat select karein ya naye messages ka intezar karein.</div>';

    $('#v').innerHTML =
      '<div class="card">'+
        '<div class="row" style="margin-bottom:12px">'+
          '<h3 class="sp" style="margin:0">💬 Live Sub-Bot Mini Inbox</h3>'+
          '<select id="ibSess" style="min-width:220px" data-act="ib-sess">'+sOpts+'</select>'+
          '<button class="g" data-act="ib-refresh">↻ Refresh</button>'+
        '</div>'+
        '<div class="inbox-grid">'+
          '<div class="inbox-list">'+tHtml+'</div>'+
          '<div class="inbox-chat">'+
            '<div class="m" style="margin-bottom:6px">Selected Chat: <b>'+E(mRes.thread?.title || inboxChat || 'None')+'</b>'+(inboxChat?' <span class="pill">'+E(inboxChat)+'</span>':'')+'</div>'+
            '<div class="inbox-msgs" id="ibMsgs">'+mHtml+'</div>'+
            '<div class="row">'+
              '<input id="ibReply" class="sp" placeholder="Direct WhatsApp reply likhein..." '+(inboxChat?'':'disabled')+'>'+
              '<button data-act="ib-send" '+(inboxChat?'':'disabled')+'>Send ➤</button>'+
            '</div>'+
            '<div id="ibMsg" class="msg"></div>'+
          '</div>'+
        '</div>'+
      '</div>';
    const box = $('#ibMsgs');
    if(box) box.scrollTop = box.scrollHeight;
  },

  async watchdog(){
    const j = await A('watchdog');
    const w = j.watchdog || { config: {}, snapshot: {}, events: [] };
    const c = w.config || {};
    const s = w.snapshot || {};
    const va = j.voiceai || {};

    const evRows = (w.events||[]).map(ev =>
      '<tr><td class="m">'+E(dt(ev.t))+'</td><td><b>'+E(ev.title)+'</b><div class="m">'+E(ev.message)+'</div></td><td>'+(ev.waSent?'<span class="pill ok">WA Sent</span>':'<span class="pill">Logged</span>')+'</td></tr>'
    ).join('') || '<tr><td colspan="3" class="m">Abhi koi watchdog alert trigger nahi hua (sab theek chal raha hai).</td></tr>';

    $('#v').innerHTML =
      '<div class="g2">'+
        K('RAM Usage', (s.ramPct ?? 0) + '% (' + (s.rssMB ?? 0) + '/' + (s.limitMB ?? 0) + ' MB)')+
        K('Online Sub-Bots', s.onlineSubbots ?? 0)+
        K('ABDUL X TECH API', s.apiConfigured ? (s.apiOk ? 'Online ('+s.apiMs+' ms)' : 'DOWN ('+(s.apiError||'Err')+')') : 'Not Configured')+
        K('Last Checked', s.checkedAt ? new Date(s.checkedAt).toLocaleTimeString() : 'Pending')+
      '</div>'+
      '<div class="card">'+
        '<div class="row" style="margin-bottom:10px">'+
          '<h3 class="sp" style="margin:0">🩺 Automated Watchdog Alerts</h3>'+
          '<button class="g" data-act="wd-check">🔍 Check Now</button>'+
          '<button class="ok" data-act="wd-test">📲 Send Test WA Alert</button>'+
        '</div>'+
        '<div class="row" style="margin-bottom:10px">'+
          '<label class="m"><input type="checkbox" id="wdEn" '+(c.enabled?'checked':'')+'> Watchdog Active</label>'+
          '<label class="m"><input type="checkbox" id="wdWa" '+(c.notifyWhatsApp?'checked':'')+'> WhatsApp Owner Alert</label>'+
          '<label class="m"><input type="checkbox" id="wdRam" '+(c.alertRam?'checked':'')+'> RAM Alert</label>'+
          '<label class="m"><input type="checkbox" id="wdSb" '+(c.alertSubbot?'checked':'')+'> Sub-Bot Offline</label>'+
          '<label class="m"><input type="checkbox" id="wdApi" '+(c.alertApi?'checked':'')+'> API Down</label>'+
        '</div>'+
        '<div class="row" style="margin-bottom:10px">'+
          '<div class="sp"><div class="m">RAM Threshold (%)</div><input id="wdThresh" type="number" min="50" max="99" value="'+E(c.ramThresholdPct||85)+'" style="width:100%"></div>'+
          '<div class="sp"><div class="m">Cooldown (Minutes)</div><input id="wdCool" type="number" min="1" max="180" value="'+E(c.cooldownMin||15)+'" style="width:100%"></div>'+
          '<div class="sp"><div class="m">Owner WA Number</div><input id="wdOwner" value="'+E(c.ownerPhone||c.effectiveOwner||'')+'" placeholder="923079908206" style="width:100%"></div>'+
        '</div>'+
        '<button data-act="wd-save">💾 Save Watchdog Settings</button>'+
        '<div id="wdMsg" class="msg"></div>'+
      '</div>'+
      '<div class="card">'+
        '<h3>🎙️ Voice-Note AI Controls (Urdu · English · Hindi · Arabic)</h3>'+
        '<p class="m" style="margin-bottom:10px">WhatsApp chats mein <code>.voiceai on/off</code> ya <code>.transcribe</code> use karein, ya yahan se global defaults control karein.</p>'+
        '<div class="row" style="margin-bottom:10px">'+
          '<label class="m"><input type="checkbox" id="vaGlobal" '+(va.globalDm?'checked':'')+'> Global Auto-DM Voice AI</label>'+
          '<label class="m"><input type="checkbox" id="vaVoice" '+(va.replyAsVoice!==false?'checked':'')+'> Reply as Voice Note (PTT)</label>'+
          '<label class="m"><input type="checkbox" id="vaTr" '+(va.sendTranscript!==false?'checked':'')+'> Show Transcript Caption</label>'+
          '<span class="pill">Active Chats: '+E(va.enabledChats||0)+'</span>'+
        '</div>'+
        '<button data-act="va-save">💾 Save Voice-Note AI Defaults</button>'+
        '<div id="vaMsg" class="msg"></div>'+
      '</div>'+
      '<div class="card"><h3>📜 Recent Watchdog Events</h3><div class="tbl-wrap"><table><tr><th>Time</th><th>Alert</th><th>Delivery</th></tr>'+evRows+'</table></div></div>';
  },

  async messaging(){
    pendingBcToken='';
    $('#v').innerHTML=
      '<div class="card"><h3>✉️ Single WhatsApp Message (Rate limit: 10/min)</h3>'+
        '<div class="row" style="margin-bottom:8px"><input id="waTo" class="sp" placeholder="Number (923XXXXXXXXX)"></div>'+
        '<textarea id="waTxt" placeholder="WhatsApp message likhein..."></textarea>'+
        '<div class="row" style="margin-top:8px"><button data-act="wa-send">Send Message</button></div>'+
        '<div id="waMsg" class="msg"></div>'+
      '</div>'+
      '<div class="card"><h3>📢 Sub-Bots Broadcast (Confirm Step + 60s Rate Limit)</h3>'+
        '<p class="m">Pehle Preview par click karein, recipients count check karein, phir Confirm & Send dabayein.</p>'+
        '<textarea id="bcTxt" placeholder="Announcement text jo sab connected sub-bots ko jayega..."></textarea>'+
        '<div class="row" style="margin-top:8px"><button data-act="bc-preview">Step 1: Preview Broadcast</button></div>'+
        '<div id="bcBox"></div><div id="bcMsg" class="msg"></div>'+
      '</div>';
  },

  async branding(){
    const j=await A('branding');
    const b=j.branding||{};
    $('#v').innerHTML=
      '<div class="card"><h3>🎨 Bot Branding</h3>'+
        '<div class="subbox"><label class="m">Bot Name</label><input id="brBot" style="width:100%;margin-top:4px" value="'+E(b.botname||'')+'"></div>'+
        '<div class="subbox"><label class="m">Owner Name</label><input id="brOwn" style="width:100%;margin-top:4px" value="'+E(b.ownername||'')+'"></div>'+
        '<div class="subbox"><label class="m">Bio / Description</label><input id="brBio" style="width:100%;margin-top:4px" value="'+E(b.bio||'')+'"></div>'+
        '<div class="subbox"><label class="m">Footer</label><input id="brFoot" style="width:100%;margin-top:4px" value="'+E(b.footer||'')+'"></div>'+
        '<div class="subbox"><label class="m">Promo Line</label><input id="brPromo" style="width:100%;margin-top:4px" value="'+E(b.menuPromo||'')+'"></div>'+
        '<button data-act="br-save">Save Branding</button><div id="brMsg" class="msg"></div>'+
      '</div>';
  },

  async apis(){
    const j=await A('api');
    const epRows=(j.endpoints||[]).map(e=>
      '<tr><td><b>.'+E(e.name)+'</b> <span class="pill '+(e.public?'ok':'w')+'">'+(e.public?'Public':'Owner')+'</span><div class="m">'+E(e.host)+(e.hasKey?' · Key saved':'')+'</div></td>'+
      '<td><div class="row">'+
        '<button class="g" data-act="api-test" data-name="'+E(e.name)+'">Test</button>'+
        '<button class="g" data-act="api-pub" data-name="'+E(e.name)+'" data-val="'+(!e.public)+'">'+(e.public?'Make Private':'Make Public')+'</button>'+
        '<button class="r" data-act="api-del" data-name="'+E(e.name)+'">Delete</button>'+
      '</div></td></tr>'
    ).join('')||'<tr><td colspan="2" class="m">Koi custom URL command add nahi hai.</td></tr>';

    const keyRows=(j.keys||[]).map(x=>
      '<tr><td><b>'+E(x.name)+'</b> <span class="m">'+E(x.masked)+'</span></td><td><button class="r" data-act="api-del" data-name="'+E(x.name)+'">Delete</button></td></tr>'
    ).join('')||'<tr><td colspan="2" class="m">Koi custom API key saved nahi hai.</td></tr>';

    $('#v').innerHTML=
      '<div class="card"><h3>'+D(j.ok?'ok':'')+'Private ABDUL X TECH API</h3>'+
        (!j.configured
          ? '<p class="m">Railway Variables mein <b>ABDUL_API_URL</b> aur <b>ABDUL_API_KEY</b> set karein.</p>'
          : '<div class="m">'+E(j.url)+' · '+E(j.ms)+' ms'+(j.error?' · '+E(j.error):'')+'</div>'+
            (j.ok?'<div class="g2" style="margin-top:8px">'+K('Tools',j.total)+K('Ready',j.ready)+K('Need Key',j.needKey)+K('Bot Cmds',j.addedCommands)+'</div>':'')+
            '<div style="margin-top:8px"><button class="g" data-act="api-recheck">Re-check API Now</button></div>')+
      '</div>'+
      '<div class="card"><h3>➕ URL se WhatsApp Command Banayein</h3>'+
        '<div class="row" style="margin-bottom:8px">'+
          '<input id="epName" style="width:160px" placeholder="Command (e.g. joke2)">'+
          '<input id="epUrl" class="sp" placeholder="https://api.example.com/run?q={q}">'+
        '</div>'+
        '<div class="row">'+
          '<input id="epKey" class="sp" placeholder="Optional API Key (header/token)">'+
          '<label class="m"><input id="epPub" type="checkbox" checked> Public</label>'+
          '<button data-act="api-addep">Save Command</button>'+
        '</div><div id="apiMsg" class="msg"></div><pre id="apiOut" style="display:none"></pre>'+
      '</div>'+
      '<div class="card"><h3>🔑 Custom API Key Add Karein</h3>'+
        '<div class="row">'+
          '<input id="akName" style="width:200px" placeholder="KEY_NAME (e.g. GROQ_API_KEY)">'+
          '<input id="akVal" type="password" class="sp" placeholder="Secret Key Value">'+
          '<button data-act="api-addkey">Save Key</button>'+
        '</div>'+
      '</div>'+
      '<div class="card"><h3>⚡ Custom URL Commands ('+(j.endpoints||[]).length+')</h3><div class="tbl-wrap"><table>'+epRows+'</table></div></div>'+
      '<div class="card"><h3>🗝️ Saved API Keys ('+(j.keys||[]).length+')</h3><div class="tbl-wrap"><table>'+keyRows+'</table></div></div>';
  },

  async commands(){
    const j=await A('commands');
    CL=j.list||[];
    const cats=[...new Set(CL.map(c=>c.category))].sort();
    const offSet=new Set(j.offCat||[]);
    $('#v').innerHTML=
      '<div class="card"><h3>🧩 Commands Control ('+E(CL.length)+')</h3>'+
        '<div class="row"><input id="cq" class="sp" placeholder="Command ya category search karein..."></div>'+
        '<div class="row" style="margin-top:10px">'+cats.map(c=>'<button class="'+(offSet.has(c)?'r':'g')+'" data-act="cmd-cat" data-cat="'+E(c)+'" data-off="'+(!offSet.has(c))+'">'+E(c)+'</button>').join('')+'</div>'+
        '<p class="m" style="margin-top:8px">Red = poori category non-owners ke liye OFF hai.</p>'+
      '</div>'+
      '<div class="card" id="cl"></div>'+
      '<div class="card"><h3>⚠️ Recent Command Errors</h3>'+((j.errs||[]).map(e=>'<div class="m">'+E(new Date(e.t).toLocaleTimeString())+' <b>.'+E(e.cmd)+'</b> '+E(e.msg)+'</div>').join('')||'<span class="m">Koi error nahi hai.</span>')+'</div>';
    renderCmdList();
    $('#cq').oninput=renderCmdList;
  },

  async admins(){
    const j=await A('admins');
    const fixed=new Set(j.fixed||[]);
    const admRows=(j.all||[]).map(id=>
      '<tr><td><b>+'+E(id)+'</b> '+(fixed.has(id)?'<span class="pill ok">Primary Owner</span>':'<span class="pill">Admin</span>')+'</td>'+
      '<td>'+(fixed.has(id)?'<span class="m">Locked</span>':'<button class="r" data-act="adm-del" data-phone="'+E(id)+'">Remove</button>')+'</td></tr>'
    ).join('');
    const audRows=(j.audit||[]).map(a=>
      '<tr><td class="m">'+E(dt(a.t))+'</td><td><span class="pill '+(a.ok?'ok':'bad')+'">'+E(a.action)+'</span></td><td>'+E(a.detail)+'</td><td class="m">'+E(a.ip)+'</td></tr>'
    ).join('')||'<tr><td colspan="4" class="m">Abhi koi audit record nahi hai.</td></tr>';
    $('#v').innerHTML=
      '<div class="card"><h3>👑 WhatsApp Admins / Owners</h3>'+
        '<div class="row" style="margin-bottom:8px"><input id="admPh" class="sp" placeholder="Number (923XXXXXXXXX)"><button data-act="adm-add">Add Admin</button></div>'+
        '<div id="admMsg" class="msg"></div><div class="tbl-wrap"><table>'+admRows+'</table></div>'+
      '</div>'+
      '<div class="card"><div class="row" style="margin-bottom:8px"><h3 class="sp" style="margin:0">🧾 Audit Log (Latest 200)</h3>'+
        '<a href="/admin/api/export?type=audit&fmt=csv" class="pill">Export CSV</a> <a href="/admin/api/export?type=audit&fmt=txt" class="pill">Export TXT</a></div>'+
        '<div class="tbl-wrap"><table><tr><th>Time</th><th>Action</th><th>Detail</th><th>IP</th></tr>'+audRows+'</table></div>'+
      '</div>';
  },

  async system(){
    const [an, lg] = await Promise.all([A('analytics'), A('logs')]);
    const topRows=(an.topCommands||[]).map((c,i)=>
      '<tr><td>#'+(i+1)+'</td><td><b>.'+E(c.cmd)+'</b></td><td>'+E(c.count)+'</td></tr>'
    ).join('')||'<tr><td colspan="3" class="m">Abhi koi command stats nahi hain.</td></tr>';
    $('#v').innerHTML=
      '<div class="g2">'+
        K('Node.js', an.node||'-')+K('Uptime', up(an.uptime))+
        K('RAM / Heap', an.memMB+' / '+an.heapMB+' MB')+K('DB Users / Banned', (an.totalUsers||0)+' / '+(an.bannedUsers||0))+
      '</div>'+
      '<div class="card"><h3>📦 Backup, Exports & Restart</h3>'+
        '<div class="row">'+
          '<a href="/admin/api/backup"><button class="ok" type="button">Download Backup JSON</button></a>'+
          '<a href="/admin/api/export?type=pairs&fmt=csv"><button class="g" type="button">Pairs CSV</button></a>'+
          '<a href="/admin/api/export?type=pairs&fmt=txt"><button class="g" type="button">Pairs TXT</button></a>'+
          '<a href="/admin/api/export?type=users&fmt=csv"><button class="g" type="button">Users CSV</button></a>'+
          '<a href="/admin/api/export?type=logs&fmt=txt"><button class="g" type="button">Logs TXT</button></a>'+
          '<button class="r" data-act="sys-restart">Restart Bot (Password Required)</button>'+
        '</div><div id="sysMsg" class="msg"></div>'+
      '</div>'+
      '<div class="card"><div class="row" style="margin-bottom:8px"><h3 class="sp" style="margin:0">📜 Live & Error Logs</h3>'+
        '<button class="g" data-act="logs-load" data-err="0">All Logs</button>'+
        '<button class="g" data-act="logs-load" data-err="1">Errors Only</button>'+
        '<button class="r" data-act="logs-clear">Clear</button></div>'+
        '<pre id="logPre">'+((lg.lines||[]).map(l=>E(l.t+' ['+l.level+'] '+l.line)).join('\\n')||'Koi log line nahi hai.')+'</pre>'+
      '</div>'+
      '<div class="card"><h3>📊 Top Commands Analytics</h3><div class="tbl-wrap"><table><tr><th>#</th><th>Command</th><th>Uses</th></tr>'+topRows+'</table></div></div>';
  },

  async env(){
    const j=await A('env');
    const rows=(j.vars||[]).map(v=>
      '<tr><td><b>'+E(v.name)+'</b></td><td class="m"><code>'+E(v.shown)+'</code></td><td><button class="r" data-act="env-del" data-name="'+E(v.name)+'">Delete</button></td></tr>'
    ).join('')||'<tr><td colspan="3" class="m">Koi custom .env variable saved nahi hai.</td></tr>';
    $('#v').innerHTML=
      '<div class="card"><h3>🔐 .env Variables (Secrets Masked · Password Required)</h3>'+
        '<p class="m">Secret values kabhi poori show nahi hotin. Add/Edit/Delete ke liye admin password dubara manga jayega.</p>'+
        '<div class="row" style="margin-bottom:8px">'+
          '<input id="evName" style="width:200px" placeholder="VAR_NAME">'+
          '<input id="evVal" type="password" class="sp" placeholder="Value">'+
          '<button data-act="env-add">Save Variable</button>'+
        '</div>'+
        '<textarea id="evRaw" placeholder="Ya multiple lines paste karein:&#10;KEY1=value1&#10;KEY2=value2"></textarea>'+
        '<div class="row" style="margin-top:8px"><button class="g" data-act="env-paste">Save Pasted Lines</button></div>'+
        '<div id="envMsg" class="msg"></div>'+
      '</div>'+
      '<div class="card"><h3>Saved .env Overrides ('+(j.vars||[]).length+')</h3><div class="tbl-wrap"><table><tr><th>Name</th><th>Masked Value</th><th>Action</th></tr>'+rows+'</table></div></div>';
  },

  async alerts(){
    const j=await A('alerts');
    const cfg=j.alertCfg||{};
    const tks=(j.tickets||[]).map(t=>
      '<div class="subbox">'+
        '<div class="row"><b class="sp">🎫 '+E(t.id)+' — '+E(t.subject)+'</b><span class="pill '+(t.status==='open'?'w':'ok')+'">'+E(t.status)+'</span></div>'+
        '<div class="m">'+E(dt(t.t))+(t.phone?' · +'+E(t.phone):'')+'</div>'+
        '<div style="margin:6px 0">'+E(t.message)+'</div>'+
        ((t.replies||[]).map(r=>'<div class="m">↳ '+E(dt(r.t))+': '+E(r.text)+(r.waSent?' (WA Sent)':'')+'</div>').join(''))+
        '<div class="row" style="margin-top:8px">'+
          '<button class="g" data-act="tk-reply" data-id="'+E(t.id)+'" data-phone="'+E(t.phone||'')+'">Reply</button>'+
          '<button class="g" data-act="tk-status" data-id="'+E(t.id)+'" data-val="'+(t.status==='open'?'resolved':'open')+'">'+(t.status==='open'?'Resolve':'Reopen')+'</button>'+
          '<button class="r" data-act="tk-del" data-id="'+E(t.id)+'">Delete</button>'+
        '</div>'+
      '</div>'
    ).join('')||'<div class="m">Koi support ticket nahi hai.</div>';

    const alRows=(j.alerts||[]).map(a=>
      '<tr><td><span class="pill '+(a.read?'':'ok')+'">'+E(a.kind)+'</span> <b>'+E(a.title)+'</b><div class="m">'+E(a.message)+' · '+E(dt(a.t))+'</div></td></tr>'
    ).join('')||'<tr><td class="m">Koi alert nahi hai.</td></tr>';

    $('#v').innerHTML=
      '<div class="card"><div class="row" style="margin-bottom:8px"><h3 class="sp" style="margin:0">🔔 Alerts & Pair Notifications</h3>'+
        '<button class="g" data-act="al-read">Mark All Read</button><button class="r" data-act="al-clear">Clear</button></div>'+
        '<div class="row" style="margin-bottom:10px">'+
          ['newPair','verified','disconnect','tickets'].map(k=>'<label class="m"><input type="checkbox" data-act="al-cfg" data-key="'+E(k)+'" '+(cfg[k]?'checked':'')+'> '+E(k)+'</label>').join(' ')+
        '</div><div class="tbl-wrap"><table>'+alRows+'</table></div>'+
      '</div>'+
      '<div class="card"><h3>🎫 Support Tickets</h3>'+
        '<div class="row" style="margin-bottom:8px"><input id="tkPh" style="width:170px" placeholder="Phone (optional)"><input id="tkSub" class="sp" placeholder="Ticket Subject"></div>'+
        '<textarea id="tkBody" placeholder="Ticket details likhein..."></textarea>'+
        '<div class="row" style="margin:8px 0"><button data-act="tk-add">Create Ticket</button></div>'+
        '<div id="alMsg" class="msg"></div>'+tks+
      '</div>';
  },

  async security(){
    $('#v').innerHTML=
      '<div class="card"><h3>🛡️ Admin Password & Session Security</h3>'+
        '<p class="m">Strong password rule: kam az kam 10 characters, uppercase + lowercase + number ya symbol. Password change hone par sab sessions expire ho jate hain.</p>'+
        '<div class="row" style="margin-top:10px">'+
          '<input id="p1" type="password" class="sp" placeholder="Mojooda Password">'+
          '<input id="p2" type="password" class="sp" placeholder="Naya Mazboot Password (10+)">'+
          '<button data-act="pw-change">Save Password</button>'+
        '</div><div id="pm" class="msg"></div>'+
        '<div class="subbox m" style="margin-top:12px">'+
          '• Session Lifetime: 2 Hours (HttpOnly, SameSite=Strict cookie)<br>'+
          '• Brute-force Lockout: 5 ghalat attempts par 15-minute IP lock<br>'+
          '• CSRF Protection: Per-session token + Same-Origin validation<br>'+
          '• Re-Authentication + Audit Log: .env Edit & Bot Restart (GitHub Deploy Mode)'+
        '</div>'+
      '</div>';
  }
};

function renderCmdList(){
  const q=($('#cq')?.value||'').toLowerCase();
  const list=CL.filter(c=>!q||c.name.includes(q)||c.category.includes(q)).slice(0,100);
  $('#cl').innerHTML='<div class="tbl-wrap"><table>'+list.map(c=>
    '<tr><td><b>.'+E(c.name)+'</b> <span class="m">'+E(c.category)+' · '+E(c.uses)+' uses<br>'+E(c.desc)+'</span></td>'+
    '<td><input type="checkbox" data-act="cmd-tog" data-name="'+E(c.name)+'" '+(c.off?'':'checked')+'></td></tr>'
  ).join('')+'</table></div><p class="m">Top 100 show ho rahe hain. Tick = enabled.</p>';
}

$('#tb').addEventListener('click', e=>{
  const b=e.target.closest('button[data-tab]');
  if(!b) return;
  tab=b.dataset.tab;
  renderTabs();
  loadTab();
});

$('#v').addEventListener('change', async e=>{
  const el=e.target;
  const act=el.dataset?.act;
  if(act==='cmd-tog'){
    await A('commands/toggle',{name:el.dataset.name, off:!el.checked});
  }else if(act==='al-cfg'){
    await A('alerts/action',{action:'toggle_cfg', key:el.dataset.key, enabled:el.checked});
  }else if(act==='ib-sess'){
    inboxSession = el.value || 'main';
    inboxChat = '';
    return V.inbox();
  }
});

$('#v').addEventListener('click', async e=>{
  const b=e.target.closest('[data-act]');
  if(!b || b.tagName==='INPUT') return;
  const act=b.dataset.act;
  try{
    if(act==='copy-code'){
      const txt=b.dataset.code||'';
      if(txt && navigator.clipboard){ navigator.clipboard.writeText(txt).then(()=>{ b.title='Copied!'; }); }
      return;
    }
    if(act==='tog-pubpair'){ await A('public-pairing',{enabled:b.dataset.val==='true'}); return V.overview(); }
    if(act==='tog-maint'){ await A('maint',{enabled:b.dataset.val==='true', reason:$('#mr')?.value||''}); return V.overview(); }
    if(act==='main-pair'){
      const mode=b.dataset.mode;
      $('#mpOut').innerHTML='<div class="m">Request bhej rahe hain...</div>';
      const j=await A('pairing/main',{phone:$('#mpPhone').value, mode});
      if(!j.ok) return $('#mpOut').innerHTML='<div class="msg err" style="display:block">'+E(j.error||'Fail')+'</div>';
      $('#mpOut').innerHTML='<div class="subbox">'+(j.code?'<div class="codebig" data-act="copy-code" data-code="'+E(j.code)+'" title="Click to copy">'+E(j.code)+'</div>':'')+(j.qrDataUrl?'<img class="qr" src="'+E(j.qrDataUrl)+'" alt="QR">':'')+'<div class="m">'+(j.alreadyLinked?'Main bot pehle se connected hai!':'WhatsApp Linked Devices mein connect karein (code par click kar ke copy karein).')+'</div></div>';
    }
    if(act==='user-pair'){
      const mode=b.dataset.mode;
      $('#upOut').innerHTML='<div class="m">Pairing start ho rahi hai...</div>';
      const j=await A('pairing/user',{phone:$('#upPhone').value, serverId:$('#upSrv').value, mode});
      if(!j.ok) return $('#upOut').innerHTML='<div class="msg err" style="display:block">'+E(j.error||'Fail')+'</div>';
      $('#upOut').innerHTML='<div class="subbox">'+(j.code?'<div class="codebig" data-act="copy-code" data-code="'+E(j.code)+'" title="Click to copy">'+E(j.code)+'</div>':'')+(j.qrDataUrl?'<img class="qr" src="'+E(j.qrDataUrl)+'" alt="QR">':'')+'<div class="m">Server: '+E(j.serverName||j.serverId||'-')+'</div></div>';
    }
    if(act==='sb-restart'){
      const j=await A('subbots/action',{phone:b.dataset.phone, action:'restart'});
      alert(j.ok?'Sub-bot restart ho raha hai.':'Restart fail.');
      return V.pairing();
    }
    if(act==='sb-restart-all'){
      if(!confirm('Sab sub-bots restart karein?')) return;
      const j=await A('subbots/action',{action:'restart_all'});
      alert('Restarted: '+(j.count||0));
      return V.pairing();
    }
    if(act==='sb-unpair'){
      if(!confirm('+'+b.dataset.phone+' ko unpair karein?')) return;
      await A('subbots/action',{phone:b.dataset.phone, action:'unpair'});
      return V.pairing();
    }
    if(act==='sb-expiry'){
      const d=prompt('Kitne din baad expire ho? (0 = kabhi nahi):','30');
      if(d===null) return;
      await A('subbots/action',{phone:b.dataset.phone, action:'expiry', days:d});
      return V.pairing();
    }
    if(act==='v-toggle'){ await A('verify',{action:'toggle', enabled:b.dataset.val==='true'}); return V.pairing(); }
    if(act==='v-verify' || act==='v-unverify'){ await A('verify',{action:act==='v-verify'?'verify':'unverify', phone:b.dataset.phone}); return V.pairing(); }
    if(act==='v-verify-input' || act==='v-unverify-input'){
      const j=await A('verify',{action:act==='v-verify-input'?'verify':'unverify', phone:$('#vPhone').value});
      toast('#vMsg', j.ok?'Updated!':(j.error||'Fail'), !j.ok);
      if(j.ok) V.pairing();
    }
    if(act==='fj-toggle'){ await A('forcejoin',{action:'toggle', enabled:b.dataset.val==='true'}); return V.pairing(); }
    if(act==='fj-addch'){ const j=await A('forcejoin',{action:'add_channel', url:$('#fjCh').value}); toast('#fjMsg',j.ok?'Channel add ho gaya!':(j.error||'Fail'),!j.ok); if(j.ok) V.pairing(); }
    if(act==='fj-delch'){ await A('forcejoin',{action:'del_channel', index:Number(b.dataset.idx)}); return V.pairing(); }
    if(act==='fj-addgc'){ const j=await A('forcejoin',{action:'add_group', url:$('#fjGc').value}); toast('#fjMsg',j.ok?'Group add ho gaya!':(j.error||'Fail'),!j.ok); if(j.ok) V.pairing(); }
    if(act==='fj-delgc'){ await A('forcejoin',{action:'del_group', index:Number(b.dataset.idx)}); return V.pairing(); }

    if(act==='srv-add'){
      const j=await A('servers',{action:'add', name:$('#sn').value, maxSlots:$('#ss').value, region:$('#sr').value});
      toast('#srvMsg', j.ok?'Server add ho gaya!':(j.error||'Fail'), !j.ok);
      if(j.ok) V.servers();
    }
    if(act==='srv-edit'){
      const name=prompt('Server Name:', b.dataset.name); if(name===null) return;
      const slots=prompt('Max Slots (0-50):', b.dataset.slots); if(slots===null) return;
      const region=prompt('Region:', b.dataset.region); if(region===null) return;
      await A('servers',{action:'edit', id:Number(b.dataset.id), name, maxSlots:slots, region});
      return V.servers();
    }
    if(act==='srv-toggle'){ await A('servers',{action:'edit', id:Number(b.dataset.id), enabled:b.dataset.val==='true'}); return V.servers(); }
    if(act==='srv-health'){ await A('servers',{action:'reset_health', id:Number(b.dataset.id)}); return V.servers(); }
    if(act==='srv-del'){ if(!confirm('Server #'+b.dataset.id+' delete karein?')) return; await A('servers',{action:'delete', id:Number(b.dataset.id)}); return V.servers(); }

    if(act==='u-search'){
      const j=await A('users/search?q='+encodeURIComponent($('#uq').value));
      if(!j.ok) return $('#uDossier').innerHTML='<div class="msg err" style="display:block">'+E(j.error||'Not found')+'</div>';
      const u=j.user;
      $('#uDossier').innerHTML='<div class="subbox">'+
        '<b>+'+E(u.phone)+'</b> '+(u.banned?'<span class="pill bad">Banned</span>':'<span class="pill ok">Active</span>')+' '+
        (u.verified?'<span class="pill ok">Verified</span>':'<span class="pill w">Unverified</span>')+
        '<div class="m" style="margin-top:6px">Premium: <b>'+E(u.premium||'Free')+'</b> · Limit: <b>'+E(u.limit)+'</b> · Level: <b>'+E(u.level)+'</b> · Commands: <b>'+E(u.commandsUsed)+'</b><br>'+
        'Session: <b>'+(u.session?E(u.session.serverName+' ('+u.session.status+')'):'Not paired')+'</b> · Ref: '+E(u.refCode)+' ('+E(u.refValid)+' valid)</div></div>';
    }
    if(act==='ua-ban'){ const j=await A('users/action',{action:'ban', phone:$('#uaPh').value, reason:$('#uaVal').value}); toast('#uMsg',j.ok?'User ban ho gaya.':'Fail: '+(j.error||''),!j.ok); if(j.ok) V.users(); }
    if(act==='ua-unban' || act==='u-unban'){ const j=await A('users/action',{action:'unban', phone:b.dataset.phone||$('#uaPh').value}); toast('#uMsg',j.ok?'User unban ho gaya.':'Fail',!j.ok); if(j.ok) V.users(); }
    if(act==='ua-prem'){ const j=await A('users/action',{action:'prem_add', phone:$('#uaPh').value, days:$('#uaVal').value||30}); toast('#uMsg',j.ok?'Premium add ho gaya.':'Fail: '+(j.error||''),!j.ok); if(j.ok) V.users(); }
    if(act==='ua-rmprem' || act==='u-rmprem'){ const j=await A('users/action',{action:'prem_remove', phone:b.dataset.phone||$('#uaPh').value}); toast('#uMsg',j.ok?'Premium remove ho gaya.':'Fail',!j.ok); if(j.ok) V.users(); }
    if(act==='ua-limit'){ const j=await A('users/action',{action:'set_limit', phone:$('#uaPh').value, limit:$('#uaVal').value}); toast('#uMsg',j.ok?'Limit update ho gayi.':'Fail: '+(j.error||''),!j.ok); }
    if(act==='u-premsweep'){ const j=await A('users/action',{action:'prem_sweep'}); toast('#uMsg','Expired removed: '+(j.removed||0),false); V.users(); }
    if(act==='promo-add'){ const j=await A('users/action',{action:'promo_create', code:$('#pcCode').value, days:$('#pcDays').value, maxUses:$('#pcMax').value}); toast('#uMsg',j.ok?'Code ban gaya: '+j.entry.code:(j.error||'Fail'),!j.ok); if(j.ok) V.users(); }
    if(act==='promo-del'){ await A('users/action',{action:'promo_delete', code:b.dataset.code}); return V.users(); }

    if(act==='wa-send'){
      const j=await A('messaging/send',{phone:$('#waTo').value, text:$('#waTxt').value});
      toast('#waMsg', j.ok?'Message bhej diya gaya (+'+j.phone+')!':(j.error||'Fail'), !j.ok);
    }
    if(act==='bc-preview'){
      const j=await A('messaging/broadcast/preview',{text:$('#bcTxt').value});
      if(!j.ok) return toast('#bcMsg', j.error||'Fail', true);
      pendingBcToken=j.token;
      $('#bcBox').innerHTML='<div class="subbox"><b>Confirm Broadcast ('+E(j.recipients)+' connected sub-bots):</b><pre>'+E(j.preview)+'</pre>'+
        '<div class="row"><button class="r" data-act="bc-confirm">Step 2: Confirm & Send</button><button class="g" data-act="bc-cancel">Cancel</button></div></div>';
    }
    if(act==='bc-cancel'){ pendingBcToken=''; $('#bcBox').innerHTML=''; }
    if(act==='bc-confirm'){
      const j=await A('messaging/broadcast/confirm',{token:pendingBcToken});
      pendingBcToken=''; $('#bcBox').innerHTML='';
      toast('#bcMsg', j.ok?'Broadcast complete: '+j.sent+'/'+j.total+' sub-bots ko gaya!':(j.error||'Fail'), !j.ok);
    }

    if(act==='br-save'){
      const j=await A('branding',{botname:$('#brBot').value, ownername:$('#brOwn').value, bio:$('#brBio').value, footer:$('#brFoot').value, menuPromo:$('#brPromo').value});
      toast('#brMsg', j.ok?'Branding save ho gayi!':(j.error||'Fail'), !j.ok);
    }

    if(act==='api-recheck'){ await A('api?force=1'); return V.apis(); }
    if(act==='api-addep'){
      const j=await A('apis/action',{action:'add_endpoint', name:$('#epName').value, url:$('#epUrl').value, key:$('#epKey').value, public:$('#epPub').checked});
      toast('#apiMsg', j.ok?'Command .'+j.name+' ban gayi!':(j.error||'Fail'), !j.ok);
      if(j.ok) V.apis();
    }
    if(act==='api-addkey'){
      const j=await A('apis/action',{action:'add_key', name:$('#akName').value, value:$('#akVal').value});
      toast('#apiMsg', j.ok?'Key '+j.name+' save ho gayi!':(j.error||'Fail'), !j.ok);
      if(j.ok) V.apis();
    }
    if(act==='api-pub'){ await A('apis/action',{action:'toggle_public', name:b.dataset.name, public:b.dataset.val==='true'}); return V.apis(); }
    if(act==='api-del'){ if(!confirm(b.dataset.name+' delete karein?')) return; await A('apis/action',{action:'delete', name:b.dataset.name}); return V.apis(); }
    if(act==='api-test'){
      const q=prompt('Test query (optional):','hello'); if(q===null) return;
      const j=await A('apis/action',{action:'test', name:b.dataset.name, query:q});
      const pre=$('#apiOut'); pre.style.display=''; pre.textContent=j.ok?(j.preview||'OK'):('Error: '+(j.error||'Fail'));
    }

    if(act==='cmd-cat'){ await A('commands/toggle',{category:b.dataset.cat, off:b.dataset.off==='true'}); return V.commands(); }

    if(act==='adm-add'){ const j=await A('admins/action',{action:'add', phone:$('#admPh').value}); toast('#admMsg',j.ok?'Admin add ho gaya!':(j.error||'Fail'),!j.ok); if(j.ok) V.admins(); }
    if(act==='adm-del'){ if(!confirm('Admin +'+b.dataset.phone+' remove karein?')) return; await A('admins/action',{action:'remove', phone:b.dataset.phone}); return V.admins(); }

    if(act==='logs-load'){ const j=await A('logs?err='+b.dataset.err); $('#logPre').textContent=(j.lines||[]).map(l=>l.t+' ['+l.level+'] '+l.line).join('\\n')||'Koi log nahi mila.'; }
    if(act==='logs-clear'){ await A('logs/clear',{},'POST'); $('#logPre').textContent='Logs clear ho gaye.'; }
    if(act==='sys-restart'){
      const pw=await askConfirmPassword('Bot Restart Confirm Karein','Restart karne ke liye apna Admin Password dobara darj karein.');
      if(!pw) return;
      const j=await A('system/restart',{confirmPassword:pw});
      toast('#sysMsg', j.ok?(j.message||'Restarting...'):(j.error||'Fail'), !j.ok);
    }

    if(act==='env-add' || act==='env-paste'){
      const payload = act==='env-add' ? {name:$('#evName').value, value:$('#evVal').value} : {rawText:$('#evRaw').value};
      const pw=await askConfirmPassword('.env Edit Confirm Karein','.env change karne ke liye Admin Password dobara darj karein.');
      if(!pw) return;
      const j=await A('env/set',{...payload, confirmPassword:pw});
      toast('#envMsg', j.ok?'Saved: '+(j.updated||[]).join(', '):(j.error||'Fail'), !j.ok);
      if(j.ok) V.env();
    }
    if(act==='env-del'){
      const pw=await askConfirmPassword('.env Delete Confirm Karein', b.dataset.name+' delete karne ke liye Admin Password dobara darj karein.');
      if(!pw) return;
      const j=await A('env/delete',{name:b.dataset.name, confirmPassword:pw});
      toast('#envMsg', j.ok?'Variable delete ho gaya.':'Fail: '+(j.error||''), !j.ok);
      if(j.ok) V.env();
    }

    if(act==='al-read'){ await A('alerts/action',{action:'mark_read'}); unreadCount=0; renderTabs(); return V.alerts(); }
    if(act==='al-clear'){ if(!confirm('Sab alerts clear karein?')) return; await A('alerts/action',{action:'clear_alerts'}); unreadCount=0; renderTabs(); return V.alerts(); }
    if(act==='tk-add'){
      const j=await A('alerts/action',{action:'ticket_create', phone:$('#tkPh').value, subject:$('#tkSub').value, message:$('#tkBody').value});
      toast('#alMsg', j.ok?'Ticket create ho gaya!':(j.error||'Fail'), !j.ok);
      if(j.ok) V.alerts();
    }
    if(act==='tk-reply'){
      const txt=prompt('Ticket '+b.dataset.id+' ka jawab likhein:'); if(!txt) return;
      const sendWa=b.dataset.phone ? confirm('Kya ye reply user ke WhatsApp (+'+b.dataset.phone+') par bhi bhejein?') : false;
      const j=await A('alerts/action',{action:'ticket_reply', id:b.dataset.id, text:txt, sendWa});
      toast('#alMsg', j.ok?(j.waSent?'Reply save aur WhatsApp par bhej diya!':'Reply save ho gaya.'):(j.error||'Fail'), !j.ok);
      if(j.ok) V.alerts();
    }
    if(act==='tk-status'){ await A('alerts/action',{action:'ticket_status', id:b.dataset.id, status:b.dataset.val}); return V.alerts(); }
    if(act==='tk-del'){ if(!confirm('Ticket '+b.dataset.id+' delete karein?')) return; await A('alerts/action',{action:'ticket_delete', id:b.dataset.id}); return V.alerts(); }

    if(act==='ib-refresh'){ return V.inbox(); }
    if(act==='ib-open'){ inboxChat = b.dataset.jid || ''; return V.inbox(); }
    if(act==='ib-send'){
      const txt = ($('#ibReply')?.value || '').trim();
      if(!txt) return toast('#ibMsg', 'Reply text likhein.', true);
      const j = await A('inbox/reply', { session: inboxSession, chat: inboxChat, text: txt });
      if(!j.ok) return toast('#ibMsg', j.error || 'Reply fail', true);
      $('#ibReply').value = '';
      return V.inbox();
    }
    if(act==='wd-check'){
      const j = await A('watchdog/check', {});
      toast('#wdMsg', j.ok ? 'Health check mukammal!' : (j.error||'Fail'), !j.ok);
      if(j.ok) return V.watchdog();
    }
    if(act==='wd-test'){
      const j = await A('watchdog/test', {});
      toast('#wdMsg', j.ok ? (j.waSent ? 'Test alert Owner WhatsApp par bhej diya gaya!' : 'Alert log ho gaya (WhatsApp socket online hone par bheja jayega).') : (j.error||'Fail'), !j.ok);
      if(j.ok) return V.watchdog();
    }
    if(act==='wd-save'){
      const j = await A('watchdog/config', {
        enabled: !!$('#wdEn')?.checked,
        notifyWhatsApp: !!$('#wdWa')?.checked,
        alertRam: !!$('#wdRam')?.checked,
        alertSubbot: !!$('#wdSb')?.checked,
        alertApi: !!$('#wdApi')?.checked,
        ramThresholdPct: Number($('#wdThresh')?.value || 85),
        cooldownMin: Number($('#wdCool')?.value || 15),
        ownerPhone: ($('#wdOwner')?.value || '').trim()
      });
      toast('#wdMsg', j.ok ? 'Watchdog settings save ho gayin!' : (j.error||'Fail'), !j.ok);
    }
    if(act==='va-save'){
      const j = await A('voiceai/config', {
        globalDm: !!$('#vaGlobal')?.checked,
        replyAsVoice: !!$('#vaVoice')?.checked,
        sendTranscript: !!$('#vaTr')?.checked
      });
      toast('#vaMsg', j.ok ? 'Voice-Note AI defaults save ho gaye!' : (j.error||'Fail'), !j.ok);
    }

    if(act==='pw-change'){
      const j=await A('password',{current:$('#p1').value, next:$('#p2').value});
      toast('#pm', j.ok?'Password tabdeel ho gaya! Dobara login karein.':(j.error||'Fail'), !j.ok);
      if(j.ok) setTimeout(()=>showLogin('Naye password se login karein.'), 1200);
    }
  }catch(err){
    if(err.message!=='Unauthorized') alert('Error: '+err.message);
  }
});

$('#thBtn').onclick=theme;
$('#lo').onclick=doLogout;
$('#goBtn').onclick=doLogin;
$('#pw').onkeydown=e=>{ if(e.key==='Enter') doLogin(); };
$('#v').addEventListener('keydown', e=>{ if(e.key==='Enter' && e.target && e.target.id==='ibReply'){ e.preventDefault(); const btn=$('[data-act="ib-send"]'); if(btn) btn.click(); } });

A('me').then(j=>{ if(j.ok){ CSRF=j.csrf||''; showApp(j.weakPassword); } }).catch(()=>{});
`

const ADMIN_HTML = () => BASE(
  'Abdul MD — Admin Panel',
  `<div class="topbar-wrap">
     <div class="admin-header">
       <div class="admin-header-logo">⚡</div>
       <div class="brand-title sp">
         <h1>Abdul MD Admin Panel</h1>
         <span class="brand-sub">Blue Edition · Clean Top Navigation</span>
       </div>
       <button class="g" id="thBtn" style="padding:7px 12px;font-size:12.5px;">◑ Theme</button>
       <button class="r" id="lo" style="display:none;padding:7px 14px;font-size:12.5px;">⏏ Logout</button>
     </div>
     <div class="tabs-bar" id="tabsBar" style="display:none">
       <div class="tabs" id="tb"></div>
     </div>
   </div>
   <div class="shell">
     <div id="weakBan" class="warn-ban" style="display:none">
       ⚠️ Security Alert: Mojooda admin password kamzor hai. <b>Security</b> tab mein ja kar kam az kam 10 characters ka mazboot password set karein.
     </div>
     <div class="card" id="login">
       <div style="text-align:center;margin-bottom:18px;">
         <div class="admin-header-logo" style="width:58px;height:58px;font-size:26px;border-radius:16px;margin:0 auto 12px;">🔒</div>
         <h3 style="justify-content:center;font-size:18px;margin-bottom:4px;">Admin Login</h3>
         <p class="m" style="margin:0;">Owner password darj karein. 5 ghalat koshishon par IP 15 minute ke liye lock ho jayegi.</p>
       </div>
       <div class="row">
         <input id="pw" type="password" class="sp" autocomplete="current-password" placeholder="🔑 Owner Password">
         <button id="goBtn" style="padding:9px 20px;">🔓 Unlock</button>
       </div>
       <div id="le" class="msg"></div>
     </div>
     <div id="app" style="display:none">
       <div id="v"></div>
     </div>
   </div>
   <div id="mBg" class="modal-bg">
     <div class="modal">
       <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px;">
         <div style="width:38px;height:38px;border-radius:11px;background:linear-gradient(135deg,#ef4444,#b91c1c);display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0;">🔐</div>
         <div>
           <h3 id="mTitle" style="margin:0;font-size:15px;">Confirm Password</h3>
           <p id="mDesc" class="m" style="margin:2px 0 0;"></p>
         </div>
       </div>
       <input id="mPw" type="password" style="width:100%;margin:10px 0" placeholder="Admin Password dubara darj karein">
       <div class="row">
         <button id="mOk" class="r sp">✓ Confirm</button>
         <button id="mCancel" class="g">Cancel</button>
       </div>
     </div>
   </div>`,
  ADMIN_JS
)

module.exports = { ADMIN_HTML, STATUS_HTML }
