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

// ---------- Navbar ----------
function siteNav(active){
  const links=A.nav.map(n=>h('a',{href:n.to,...(n.to===active?{'aria-current':'page'}:{})},n.label));
  const burger=h('button',{class:'nav-burger',type:'button','aria-label':'Buka menu','aria-expanded':'false','aria-controls':'nav-panel'},
    ico('menu','ic-menu'),ico('close','ic-close'));
  const cta=h('a',{class:'btn y nav-cta',href:A.joinTo},'Masuk');

  const panel=h('div',{class:'nav-panel',id:'nav-panel',role:'dialog','aria-modal':'true','aria-label':'Menu navigasi'},
    h('div',{class:'nav-panel__backdrop',onclick:closeMenu}),
    h('div',{class:'nav-panel__sheet'},
      h('div',{class:'nav-panel__top'},brandLockup(),
        h('button',{class:'nav-panel__close',type:'button','aria-label':'Tutup menu',onclick:closeMenu},ico('close'))),
      h('nav',{},...A.nav.map(n=>h('a',{href:n.to,...(n.to===active?{'aria-current':'page'}:{})},n.label,ico('arrowUp')))),
      h('div',{class:'nav-panel__cta'},
        h('a',{class:'btn y lg wide',href:A.joinTo},'Masuk'),
        h('a',{class:'btn g lg wide',href:'/signin'},'Sudah punya akun? Masuk'))));

  const nav=h('header',{class:'site-nav'},
    h('div',{class:'nav-in'},brandLockup(),h('nav',{class:'nav-links','aria-label':'Navigasi utama'},...links),cta,burger));
  nav.append(panel);

  burger.addEventListener('click',()=>panel.classList.contains('open')?closeMenu():openMenu());
  panel.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));

  let lastFocus=null;
  function openMenu(){
    lastFocus=document.activeElement;
    panel.classList.add('open');
    burger.setAttribute('aria-expanded','true');
    burger.setAttribute('aria-label','Tutup menu');
    document.body.classList.add('is-locked');
    const first=panel.querySelector('.nav-panel__close');
    if(first)first.focus();
    panel.addEventListener('keydown',onPanelKey);
  }
  function closeMenu(){
    if(!panel.classList.contains('open'))return;
    panel.classList.remove('open');
    burger.setAttribute('aria-expanded','false');
    burger.setAttribute('aria-label','Buka menu');
    document.body.classList.remove('is-locked');
    panel.removeEventListener('keydown',onPanelKey);
    if(lastFocus&&lastFocus.focus)lastFocus.focus();
  }
  function onPanelKey(e){
    if(e.key==='Escape'){e.preventDefault();closeMenu();return}
    if(e.key!=='Tab')return;
    const f=[...panel.querySelectorAll('a[href],button:not([disabled])')].filter(x=>x.offsetParent!==null);
    if(!f.length)return;
    const first=f[0],last=f[f.length-1];
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
  }
  cleanup.push(()=>{document.body.classList.remove('is-locked');panel.removeEventListener('keydown',onPanelKey)});
  nav._closeMenu=closeMenu;
  return nav;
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
  const nav=siteNav(o.active||'');
  const main=h('main',{id:'main'});
  root.replaceChildren(h('div',{class:'site'},nav,main,o.noFooter?null:siteFooter()));
  if(!MOTION.reduced()){const ctx=gsap.context(()=>gsap.fromTo(nav,{backgroundColor:'rgba(255,249,236,0)',backdropFilter:'blur(0px)'},{backgroundColor:'rgba(255,249,236,.97)',backdropFilter:'blur(10px)',ease:'none',scrollTrigger:{start:0,end:125,scrub:true}}));cleanup.push(()=>ctx.revert())}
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

const metaLine=(n)=>h('div',{class:'news-meta'},
  h('span',{class:'tag'},n.category||'Kegiatan'),
  h('span',{class:'dotsep'}),
  h('time',{datetime:n.publishedAt||''},n.publishedAt?fmtDate(n.publishedAt):'Tanpa tanggal'));

function newsFeature(n){
  return h('article',{class:'news-feat'},
    h('a',{href:'/berita/'+n.slug,'aria-label':n.title},photo({src:n.image,alt:n.title,ratio:'16/9'})),
    h('div',{class:'news-feat__body'},
      metaLine(n),
      h('h3',{},h('a',{href:'/berita/'+n.slug},n.title)),
      n.excerpt?h('p',{},readable(n.excerpt)):null,
      h('span',{class:'ln'},'Baca selengkapnya',ico('arrow'))));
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
    text:'Jadwal kegiatan OSIS akan tampil di sini begitu kurikulum kegiatan dipublikasikan.'});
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
          d?h('span',{class:'event__when'},ico('clock'),fmtDateFull(e.startsAt)+(e.endsAt?' — '+fmtDate(e.endsAt):'')):null,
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
    if(url.pathname===location.pathname&&!url.search&&!url.hash){closeOpenPanels();return}
    closeOpenPanels();
    go(url.pathname);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(url.hash){const t=document.getElementById(url.hash.slice(1));if(t)t.scrollIntoView({behavior:'smooth',block:'start'})}
      else scrollTo({top:0,behavior:'auto'});
    }));
  });
}
const closeOpenPanels=()=>{
  document.querySelectorAll('.nav-panel.open').forEach(p=>{
    p.classList.remove('open');
    document.body.classList.remove('is-locked');
    const b=document.querySelector('.nav-burger');
    if(b){b.setAttribute('aria-expanded','false');b.setAttribute('aria-label','Buka menu')}
  });
};

// ---------- Dispatcher rute publik ----------
function renderPublicRoute(p){
  const slug=p.startsWith('/berita/')?decodeURIComponent(p.slice(8).replace(/\/+$/,'')):null;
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
