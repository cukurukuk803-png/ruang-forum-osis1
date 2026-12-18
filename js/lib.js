'use strict';
const DEBUG=/[?&]debug\b/.test(location.search);
const NAME_RE=/^[\p{L}\p{M}][\p{L}\p{M}'.\- ]{1,39}$/u;
const CLS_RE=/^(VII|VIII|IX|7|8|9)[ .\-]?[A-Za-z0-9]{1,4}$/i;

async function api(path,body){
 try{
  const response=await fetch('/api/'+path,{signal:AbortSignal.timeout(15000),method:body?'POST':'GET',headers:{'X-Ruang':'1','X-Active':Date.now()-lastAct<10000?'1':'0','Content-Type':'application/json'},body:JSON.stringify(body)})
  const data=await response.json()
  if(!response.ok){
    if(data.message==='Sesi berakhir'&&authed()){
      const to=isAdmin?'/login':'/signin'
      me=null;isAdmin=gateOk=false;drafts.clear();go(to,true)
      root.querySelector('.err').textContent='Sesi berakhir. Silakan masuk lagi.'
    }
    throw Object.assign(new Error(data.message),{status:response.status})
  }
  return {data}
 }catch(error){return {error}}
}
async function read(path){
 const result=await api(path)
 if(result.error)throw result.error
 return result.data
}
// Pembuat elemen. Teks selalu lewat text node (aman dari XSS). Atribut "style" sengaja diabaikan (CSP).
const h=(t,a={},...c)=>{const e=document.createElement(t);for(const k in a){if(k==='style')continue;k==='class'?e.className=a[k]:k.startsWith('on')?e.addEventListener(k.slice(2),a[k]):e.setAttribute(k,a[k])}e.append(...c.filter(x=>x!=null));return e};
const root=document.getElementById('root');
let me=null,isAdmin=false,gateOk=false,gateRow=false,cleanup=[];
const authed=()=>!!(me||isAdmin);
const home=()=>authed()?'/home':'/signin';
const msg=e=>{const t=e?.message||'';
  if(/fetch|network|timeout|timed out/i.test(t))return 'Koneksi gagal. Periksa internet lalu coba lagi.';
  if(/rate limit|429|terlalu cepat/i.test(t))return 'Terlalu banyak permintaan. Tunggu sekitar satu menit lalu coba lagi.';
  if(/sesi berakhir/i.test(t))return 'Sesi berakhir. Silakan masuk lagi.';
  if(/poster belum selesai/i.test(t))return 'Selesaikan dulu poster wajib.';
  if(/unauthorized|jwt/i.test(t))return 'Sesi tidak valid. Muat ulang halaman lalu coba lagi.';
  return 'Terjadi kesalahan. Coba lagi.'+(DEBUG&&t?' ('+t+')':'')};
const hm=d=>new Date(d).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Makassar'})
// Calendar fields in WITA, independent of the browser's local zone.
const wita=d=>new Date(new Date(d).getTime()+8*3600000)
const eventTime=d=>fmtDate(d)+' · '+hm(d)+' WITA'

// ---------- Format tanggal Bahasa Indonesia ----------
const MONTHS_ID=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const DAYS_ID=['Ahad','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
const fmtDate=d=>{const x=wita(d);if(isNaN(x))return '';
  return x.getUTCDate()+' '+MONTHS_ID[x.getUTCMonth()]+' '+x.getUTCFullYear()};
const fmtDateFull=d=>{const x=wita(d);if(isNaN(x))return '';
  return DAYS_ID[x.getUTCDay()]+', '+x.getUTCDate()+' '+MONTHS_ID[x.getUTCMonth()]+' '+x.getUTCFullYear()};
const fmtDay=d=>{const x=wita(d);return isNaN(x)?'':String(x.getUTCDate()).padStart(2,'0')};
const fmtMon=d=>{const x=wita(d);return isNaN(x)?'':'JAN FEB MAR APR MEI JUN JUL AGU SEP OKT NOV DES'.split(' ')[x.getUTCMonth()]};
const timeAgo=d=>{const x=new Date(d);if(isNaN(x))return '';
  const s=Math.max(0,(Date.now()-x.getTime())/1000);
  if(s<60)return 'baru saja';
  if(s<3600)return Math.floor(s/60)+' menit lalu';
  if(s<86400)return Math.floor(s/3600)+' jam lalu';
  if(s<604800)return Math.floor(s/86400)+' hari lalu';
  if(s<2592000)return Math.floor(s/604800)+' minggu lalu';
  return fmtDate(x)};
const slugify=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  .replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,80);

// ---------- Ikon SVG (garis, tanpa emoji) ----------
const IC={
  house:'<path d="M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
  dashboard:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  arrowUp:'<path d="M7 17 17 7M9 7h8v8"/>',
  menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
  close:'<path d="M6 6l12 12M18 6L6 18"/>',
  chat:'<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9 9 0 0 1-3.9-.9L3 20.5l1.6-4.6A8.3 8.3 0 0 1 4 11.5 8.4 8.4 0 0 1 12.5 3 8.4 8.4 0 0 1 21 11.5Z"/>',
  lock:'<rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  spark:'<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"/>',
  shield:'<path d="M12 3l7 2.6v6.1c0 4.5-3 7.6-7 8.9-4-1.3-7-4.4-7-8.9V5.6L12 3Z"/><path d="m9 12 2 2 4-4"/>',
  calendar:'<rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 1.8"/>',
  user:'<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
  users:'<circle cx="9" cy="8" r="3.4"/><path d="M3 19.5a6 6 0 0 1 12 0"/><path d="M16 5.4a3.4 3.4 0 0 1 0 6.5M17.5 14.4a5.6 5.6 0 0 1 3.5 5.1"/>',
  image:'<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="m20 15-4.5-4.5L6 20"/>',
  quote:'<path d="M9.5 6.5C7 7.8 5.5 10 5.5 12.6c0 2.3 1.4 3.9 3.4 3.9 1.8 0 3.1-1.3 3.1-3 0-1.7-1.2-2.9-2.8-2.9-.3 0-.6 0-.9.1.4-1.3 1.4-2.4 3-3.1l-1.8-1.1Z"/><path d="M17.5 6.5C15 7.8 13.5 10 13.5 12.6c0 2.3 1.4 3.9 3.4 3.9 1.8 0 3.1-1.3 3.1-3 0-1.7-1.2-2.9-2.8-2.9-.3 0-.6 0-.9.1.4-1.3 1.4-2.4 3-3.1l-1.8-1.1Z"/>',
  news:'<rect x="3" y="5" width="14" height="15" rx="2"/><path d="M17 9h3v9a2 2 0 0 1-2 2h-1zM6.5 9h7M6.5 13h7M6.5 16.5h4"/>',
  heart:'<path d="M12 20s-7.5-4.6-7.5-9.6A4.4 4.4 0 0 1 12 7.6a4.4 4.4 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20Z"/>',
  poster:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
  public:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/>',
  private:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  ai:'<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3Z"/><path d="M19 15l.7 1.8 1.8.7-1.8.7L19 20l-.7-1.8-1.8-.7 1.8-.7L19 15Z"/>',
  profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  admin:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6Z"/><path d="m9 12 2 2 4-4"/>',
  check:'<path d="m5 13 4 4 10-10"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  pin:'<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/>',
  eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>'
};
const ico=(k,cls)=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');
  s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.setAttribute('focusable','false');
  if(cls)s.setAttribute('class',cls);
  s.innerHTML=IC[k]||IC.arrow;return s};

// ---------- Komponen foto dengan fallback lokal ----------
// Kalau file belum tersedia: frame tetap berukuran, latar brand + bentuk geometris tampil (bukan gambar rusak).
function photo(o={}){
  const fig=h('figure',{class:'ph'+(o.className?' '+o.className:''),'data-tone':o.tone||'cream'});
  if(o.ratio)fig.style.aspectRatio=String(o.ratio).replace(/\s*\/\s*/,' / ');
  if(o.focal)fig.style.setProperty('--focal',o.focal);
  if(o.src){
    const img=h('img',{[o.defer?'data-src':'src']:o.src,alt:o.alt||'',loading:o.priority?'eager':'lazy',decoding:'async'});
    img.setAttribute('fetchpriority',o.priority?'high':'auto');
    img.addEventListener('load',()=>fig.classList.add('is-loaded'));
    img.addEventListener('error',()=>{img.remove();fig.classList.add('is-empty')});
    fig.append(img);
  }else fig.classList.add('is-empty');
  if(o.caption)fig.append(h('figcaption',{class:'ph-cap'},o.caption));
  return fig;
}

// ---------- Audio (suara) ----------
let sndOn=true;try{sndOn=localStorage.getItem('snd')!=='0'}catch{}
// Web Audio: semua suara di-decode di awal, jadi putar-nya instan, bisa tumpang tindih, dan tidak diblokir autoplay setelah sentuhan pertama.
const AC=window.AudioContext||window.webkitAudioContext,bufs={};let ctx=null;
if(AC){try{ctx=new AC({latencyHint:'interactive'})}catch{ctx=null}}
let prepared=false;function preloadAudio(){if(prepared||!sndOn)return;prepared=true;if(ctx)for(const k in A.snd)fetch(A.snd[k]).then(r=>r.arrayBuffer()).then(d=>new Promise((ok,no)=>ctx.decodeAudioData(d,ok,no))).then(b=>{bufs[k]=b}).catch(()=>{});}
const unlock=()=>{preloadAudio();if(ctx&&ctx.state!=='running')ctx.resume().catch(()=>{})};
['pointerdown','touchstart','keydown','click'].forEach(ev=>addEventListener(ev,unlock,{capture:true,passive:true}));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)unlock()});
function sndFallback(k){try{const a=new Audio(A.snd[k]);a.play().catch(()=>{})}catch{}}
function snd(k){
  if(!sndOn||!A.snd[k])return;
  const play=()=>{const b=bufs[k];if(!ctx||!b||ctx.state!=='running')return sndFallback(k);const s=ctx.createBufferSource();s.buffer=b;s.connect(ctx.destination);s.start(0)};
  if(ctx&&ctx.state!=='running'){Promise.race([ctx.resume(),new Promise(r=>setTimeout(r,150))]).then(play,play)}else play();
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled&&!b.closest('.composer')&&!b.dataset.nosnd)snd('tap')},true);
new MutationObserver(ms=>{for(const m of ms)if(m.target.classList?.contains('err')&&m.target.textContent)return snd('err')}).observe(root,{subtree:true,childList:true,characterData:true});

// ---------- Router (History API) ----------
// Rute publik: bisa diakses tanpa masuk (landing, berita, kegiatan, profil, forum).
const PUBLIC_PATHS=['/','/berita','/kegiatan','/profil-osis','/forum','/posters'];
const isPublicPath=p=>PUBLIC_PATHS.includes(p)||p.startsWith('/berita/');

function go(p,replace){
 const update=()=>{
   if(location.pathname+location.hash!==p)history[replace?'replaceState':'pushState'](null,'',p)
   route()
   const target=root.querySelector('main')
   if(target&&!target.contains(document.activeElement)){
     target.tabIndex=-1;target.focus({preventScroll:true})
   }
   if(!p.includes('#')||p.startsWith('/admin'))scrollTo({top:0,behavior:'instant'})
 }
 const animate=!replace&&!MOTION.reduced()&&!!document.querySelector('.wayfinder')&&!['/chat','/private'].includes(p)
 if(animate&&document.startViewTransition){
   // Rapid navigation cancels the old transition, but its DOM update still runs.
   const transition=document.startViewTransition(update)
   transition.ready.catch(error=>{
     if(error.name!=='AbortError')console.error(error)
   })
   return
 }
 update()
 if(animate)gsap.from(root.firstElementChild,{opacity:.45,duration:.2})
}
function route(){
  MOTION.reset()
  for(const dispose of cleanup.splice(0))dispose()
  document.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close())
  document.querySelectorAll('.viewer').forEach(v=>v.remove());
  try{document.fullscreenElement&&document.exitFullscreen().catch(()=>{})}catch{}
  let p=location.pathname.replace(/\/+$/,'')||'/';
  if(p==='/index.html')p='/';
  if(p==='/signup')return go('/signin',true);
  const a=authed();
  if(isPublicPath(p)){renderPublicRoute(p);return}
  const r=ROUTES[p];
  if(!r){document.title='Halaman tidak ditemukan · '+A.brand.name;return notFound()}
  // Gerbang poster wajib hanya untuk siswa yang sudah mengisi profil.
  if(me&&!gateOk&&r.who!=='gate')return go('/poster-wajib',true);
  if(r.who==='guest'&&a&&!(p==='/login'&&!isAdmin))return go(home(),true);
  if(r.who==='gate'){if(!a)return go('/signin',true);if(gateOk)return go(home(),true)}
  if(r.who==='user'&&!a)return go('/signin',true);
  if(r.who==='profile'&&!me)return go(a?'/admin':'/signin',true);
  if(r.who==='admin'&&!isAdmin)return go(a?home():'/login',true);
  document.title=r.t+' · '+A.brand.name;
  r.run();
}

// ---------- Sesi ----------
async function loadState(){
 const state=await read('state');for(const p of state.posters)A.posters[p.slot]=p.image; ({me,isAdmin,gateOk}=state);gateRow=!!me
}
async function boot(to){
 try{
   const publicLanding=!to&&location.pathname==='/'
   if(publicLanding)route()
   await loadState()
   if(publicLanding){
     const nav=root.querySelector('.site:has(.coast) .wayfinder')
     if(nav&&authed()){
       nav.replaceWith(siteNav('/'))
       root.querySelector('.hero-cta a').href=me&&gateOk?'/chat':home()
     }
   }else to?go(to,true):route()
 }catch(e){fatal(e)}
}
async function logout(to='/signin'){
 drafts.clear();snd('out');const r=await api('logout',{});if(r.error)return fatal(r.error)
 await boot(to)
}
async function startGate(){
 await loadState();go(gateOk?'/home':'/poster-wajib',true)
}
function fatal(e){
  for(const dispose of cleanup.splice(0))dispose()
  root.replaceChildren(h('div',{class:'center'},
    h('h1',{},'Terjadi kendala'),
    h('p',{},msg(e)),
    h('small',{class:'dim'},DEBUG?String(e?.message||e):''),
    h('div',{class:'row row-gap'},
      h('button',{class:'btn b',type:'button',onclick:()=>boot()},'Coba lagi'),
      h('a',{class:'btn g',href:'/'},'Kembali ke Beranda'))))}

// Admin otomatis keluar bila tidak aktif.
let lastAct=Date.now();
['pointerdown','keydown','scroll'].forEach(ev=>addEventListener(ev,()=>{lastAct=Date.now()},{passive:true,capture:true}));
setInterval(()=>{if(isAdmin&&CFG.adminIdleMin&&Date.now()-lastAct>CFG.adminIdleMin*6e4)logout('/login')},3e4);

// Retain exact user text, including paragraph breaks and long URLs.
function readable(text,limit=240){
  const value=String(text||'')
  if(value.length<=limit)return value
  const cut=Array.from(value).slice(0,limit).join('')
  const excerpt=(cut.replace(/\s+\S*$/,'').trimEnd()||cut)+'…'
  const copy=h('span',{class:'passage'},excerpt)
  const more=h('button',{type:'button',class:'read-more','aria-expanded':'false'},'Baca selengkapnya')
  more.onclick=()=>{
    const open=more.getAttribute('aria-expanded')==='false'
    more.setAttribute('aria-expanded',String(open))
    copy.textContent=open?value:excerpt
    more.textContent=open?'Ringkas':'Baca selengkapnya'
    if(!MOTION.reduced())gsap.from(copy,{opacity:.4,duration:.24})
    if(!open&&copy.getBoundingClientRect().top<0)copy.scrollIntoView({block:'center'})
  }
  return h('span',{class:'long-copy'},copy,' ',more)
}

function retryBlock(error,retry=()=>route()){
 return h('div',{class:'empty retry',role:'alert'},h('b',{},'Belum bisa dimuat'),
   h('p',{},msg(error)),h('button',{class:'btn g',type:'button',onclick:retry},'Coba lagi'))
}
// On Android the keyboard may resize only the visual viewport.
function fitConversation(){
 const v=window.visualViewport,app=root.querySelector('.app')
 if(!v||!app)return
 const update=()=>{
   if(v.scale!==1)return
   app.style.setProperty('--screen',v.height+'px')
   app.style.setProperty('--offset',v.offsetTop+'px')
   app.classList.toggle('keyboard',innerHeight-v.height>105)
 }
 update()
 for(const event of ['resize','scroll']){
   v.addEventListener(event,update)
   cleanup.push(()=>v.removeEventListener(event,update))
 }
}
