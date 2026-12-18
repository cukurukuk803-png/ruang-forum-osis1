'use strict';
/* ==========================================================================
   Kerangka situs publik — navbar, menu mobile, footer, routing halaman publik.
   ========================================================================== */

const brandMark=()=>{
  const s=document.createElementNS('http://www.w3.org/2000/svg','svg');
  s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.setAttribute('focusable','false');
  s.innerHTML='<path d="M4.5 7A2.5 2.5 0 0 1 7 4.5h10A2.5 2.5 0 0 1 19.5 7v5.5a2.5 2.5 0 0 1-2.5 2.5h-5.3l-4.3 3.1a.7.7 0 0 1-1.1-.57Z" fill="none" stroke="#fff" stroke-width="1.7" stroke-linejoin="round"/><circle cx="9.2" cy="9.7" r="1.15" fill="#FFD84D"/><circle cx="13.2" cy="9.7" r="1.15" fill="#FFD84D"/><circle cx="17.2" cy="9.7" r="1.15" fill="#FFD84D"/>';
  return s;
};

const brandLockup=(cls)=>{
  const box=h('span',{class:'brand'+(cls?' '+cls:'')},h('span',{class:'brand-mark'},brandMark()),
    h('span',{class:'brand-txt'},h('b',{},A.brand.name),h('span',{},'Mataram · SMP')));
  return box;
};

// Navigasi bersama untuk halaman publik dan ruang pengguna.
let sidebarOpen=false
function siteNav(active,items){
 const menu=items||A.nav.map(({to,label},i)=>[to,['house','chat','calendar','news','users'][i],label])
 const names={'/':'Beranda','/forum':'Forum','/kegiatan':'Agenda','/berita':'Berita','/profil-osis':'OSIS','/posters':'Poster','/home':'Utama','/private':'Privat','/chat':'Publik','/ai':'AI','/admin':'Admin'}
 const account=authed()?(items?'/profile':'/home'):'/signin'
 const accountLabel=authed()?(items?'Profil saya':'Dashboard'):'Masuk'
 const tab=([href,key,label])=>h('a',{href,class:'way','aria-label':label,title:label,
    ...(href===active?{'aria-current':'page'}:{})},ico(key),
    h('span',{class:'way-full'},label),h('span',{class:'way-short'},names[href]))
 const toggle=h('button',{type:'button',class:'rail-switch','aria-expanded':'false','aria-label':'Perluas navigasi'},brandMark(),h('span',{},A.brand.name),ico('arrow','fold'))
 const profile=h('a',{href:account,class:'rail-user','aria-label':accountLabel,title:accountLabel,
    ...(active===account?{'aria-current':'page'}:{})},ico('user'),h('span',{},accountLabel))
 const extra=items?['/','house','Beranda situs']:['/posters','poster','Galeri poster']
 const nav=h('nav',{class:'wayfinder','aria-label':items?'Navigasi aplikasi':'Navigasi utama'},
   toggle,h('div',{class:'way-list'},...menu.map(tab)),h('div',{class:'rail-extra'},tab(extra)),profile)
 const expand=open=>{
   sidebarOpen=open
   nav.classList.toggle('expanded',open)
   toggle.setAttribute('aria-expanded',String(open))
   toggle.setAttribute('aria-label',open?'Ciutkan navigasi':'Perluas navigasi')
 }
 expand(sidebarOpen)
 toggle.onclick=()=>expand(!nav.classList.contains('expanded'))
 nav.onkeydown=e=>{if(e.key==='Escape'){expand(false);toggle.focus()}}
 const outside=e=>{if(!nav.contains(e.target))expand(false)}
 document.addEventListener('pointerdown',outside)
 cleanup.push(()=>document.removeEventListener('pointerdown',outside))
 return nav
}

// ---------- Footer ----------
function siteFooter(){
  const col=(title,items)=>h('div',{class:'foot-col'},h('h4',{},title),
    h('ul',{},...items.map(([to,label])=>h('li',{},h('a',{href:to},label)))));
  return h('footer',{class:'site-footer'},
    h('div',{class:'foot-in'},
      h('div',{class:'foot-grid'},
        h('div',{class:'foot-brand'},brandLockup(),
          h('p',{},'Ruang cerita, kolaborasi, dan pertumbuhan bagi OSIS dan seluruh siswa. Tulis, dengarkan, dan bangun koneksi di satu tempat.')),
        col('Ruang',[['/','Beranda'],['/forum','Forum Diskusi'],['/kegiatan','Kegiatan'],['/berita','Berita Sekolah'],['/profil-osis','Profil OSIS']]),
        col('Akses',[['/signin','Masuk / Daftar'],['/posters','Poster Edukasi'],['/chat','Ruang Obrolan'],['/profile','Profil Saya']])),
      h('div',{class:'foot-bottom'},
        h('p',{},'© '+(new Date().getFullYear())+' Ruang Forum OSIS — '+A.brand.tagline),
        h('p',{},'Kamu bisa mengubah mode anonim kapan saja di halaman Profil.'))));
}

// ---------- Shell halaman publik ----------
function publicShell(o={}){
  const nav=siteNav(o.active||location.pathname);
  const main=h('main',{id:'main'});
  root.replaceChildren(h('div',{class:'site','data-room':(o.active||location.pathname).slice(1)},nav,main,o.noFooter?null:siteFooter()));
  return{main,nav};
}

// ---------- Komponen konten yang dipakai bersama ----------
function emptyState(o={}){
  const box=h('div',{class:'empty-state'},
    h('div',{class:'empty-state__text'},
      h('div',{class:'empty-state__mark'},ico(o.icon||'news')),
      h('div',{},h('h3',{},o.title||'Belum ada isi'),h('p',{},o.text||''))));
  if(o.frames){
    const fr=h('div',{class:'empty-frames'});
    for(let i=0;i<3;i++)fr.append(photo({tone:['cream','ice','yellow'][i],ratio:'4/3'}));
    box.append(fr);
  }
  if(o.action)box.append(o.action);
  return box;
}

function loadingBlock(label){
  return h('div',{class:'empty empty--loading',role:'status','aria-live':'polite'},
    h('span',{class:'loading-shape','aria-hidden':'true'}),
    h('b',{},label||'Memuat…'));
}

const readingTime=n=>Math.max(1,Math.ceil(n.body.join(' ').trim().split(/\s+/).length/190))+' menit baca'
const metaLine=(n)=>h('div',{class:'news-meta'},
  h('span',{class:'tag'},n.category||'Berita'),
  h('span',{class:'reading-time'},readingTime(n)),
  h('span',{class:'dotsep'}),
  h('time',{datetime:n.publishedAt||''},n.publishedAt?fmtDate(n.publishedAt):'Tanpa tanggal'));

function newsFeature(n){
  return h('article',{class:'news-feat'},
    h('a',{href:'/berita/'+n.slug,'aria-label':n.title},photo({src:n.image,alt:n.title,ratio:'16/9'})),
    h('div',{class:'news-feat__body'},
      metaLine(n),
      h('h3',{},h('a',{href:'/berita/'+n.slug},n.title)),
      n.excerpt?h('p',{},readable(n.excerpt)):null,
      h('a',{class:'ln',href:'/berita/'+n.slug},'Baca selengkapnya',ico('arrow'))));
}

function newsItem(n){
  return h('article',{class:'news-item'},
    h('a',{href:'/berita/'+n.slug,'aria-label':n.title},photo({src:n.image,alt:n.title,ratio:'16/9'})),
    metaLine(n),
    h('h4',{},h('a',{href:'/berita/'+n.slug},n.title)),
    n.excerpt?h('p',{},readable(n.excerpt)):null);
}

function forumLead(m){
  return h('article',{class:'forum-lead is-lead'},
    h('div',{class:'forum-lead__main'},
      h('span',{class:'tag'},'Obrolan Publik'),
      h('h3',{},readable(m.body,165))),
    h('div',{class:'forum-lead__side'},
      h('div',{class:'forum-who'},
        h('b',{},m.author),m.cls?h('span',{},'· '+m.cls):null,
        h('span',{class:'dotsep'}),h('time',{datetime:m.createdAt||''},timeAgo(m.createdAt))),
      h('a',{class:'ln ln-yellow',href:'/forum'},'Masuk ke ruang obrolan',ico('arrow'))));
}

function forumCard(m){
  return h('article',{class:'forum-card'},
    h('div',{class:'forum-who'},h('span',{class:'forum-ico'},ico('chat')),
      h('span',{class:'tag outline'},'Obrolan Publik')),
    h('h4',{},readable(m.body,165)),
    h('div',{class:'forum-who'},
      h('b',{},m.author),m.cls?h('span',{},'· '+m.cls):null,
      h('span',{class:'dotsep'}),h('time',{datetime:m.createdAt||''},timeAgo(m.createdAt))));
}

function agendaList(list){
  if(!list.length)return emptyState({icon:'calendar',title:'Belum ada agenda terdaftar',
    text:'Kegiatan selanjutnya akan muncul di sini setelah diumumkan OSIS.'});
  return h('ul',{class:'agenda'},...list.map(e=>{
    const d=e.startsAt?new Date(e.startsAt):null;
    const past=d&&d.getTime()<Date.now();
    return h('li',{class:past?'agenda--past':''},
      h('div',{class:'agenda__date'},h('b',{},d?fmtDay(e.startsAt):'—'),h('span',{},d?fmtMon(e.startsAt):'tbd')),
      h('div',{class:'agenda__body'},
        h('h4',{},e.title),
        e.description?h('p',{},readable(e.description)):null,
        h('div',{class:'agenda__row'},
          h('span',{class:'tag outline'},e.category||'Kegiatan'),
          d?h('span',{class:'event__when'},ico('clock'),eventTime(e.startsAt)+(e.endsAt?' — '+fmtDate(e.endsAt):'')):null,
          e.location?h('span',{class:'event__when'},ico('pin'),e.location):null)));
  }));
}

// ---------- Navigasi SPA: tangkap klik tautan internal ----------
function initLinkInterception(){
  document.addEventListener('click',e=>{
    const a=e.target.closest&&e.target.closest('a[href]');
    if(!a)return;
    if(a.target||a.hasAttribute('download')||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
    const href=a.getAttribute('href');
    if(!href||href.startsWith('#')||/^[a-z]+:/i.test(href))return;
    const url=new URL(href,location.href);
    if(url.origin!==location.origin)return;
    e.preventDefault();
    const p=url.pathname+url.search+url.hash;
    if(url.pathname===location.pathname&&!url.search&&!url.hash){return}

    go(p);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(url.hash){const t=document.getElementById(url.hash.slice(1));if(t)t.scrollIntoView({behavior:MOTION.reduced()?'instant':'smooth',block:'start'})}
      else scrollTo({top:0,behavior:'auto'});
    }));
  });
}
// ---------- Dispatcher rute publik ----------
function renderPublicRoute(p){
  let slug
  if(p.startsWith('/berita/')){
    try{slug=decodeURIComponent(p.slice(8))}catch{return notFound()}
  }
  const base=p.startsWith('/berita/')?'/berita':p;
  document.title=(document.title||A.brand.name);
  if(base==='/')return landingHome();
  if(base==='/berita')return slug?newsDetailPage(slug):newsIndexPage();
  if(base==='/kegiatan')return eventsPage();
  if(base==='/profil-osis')return aboutPage();
  if(base==='/forum')return forumPage();
  if(base==='/posters')return postersPage();
  notFound();
}
