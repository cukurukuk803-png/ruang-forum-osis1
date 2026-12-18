'use strict';
const bar=(t,s)=>h('div',{class:'bar'},h('h1',{},t),h('p',{},s));

function shell(fn){
  const p=location.pathname.replace(/\/+$/,'');
  const items=me?[['/home','public','Beranda'],['/chat','chat','Publik'],['/private','private','Privat'],['/ai','ai','AI'],['/posters','poster','Poster'],['/profile','profile','Profil'],...(isAdmin?[['/admin','admin','Admin']]:[])]
                :[['/home','public','Beranda'],['/admin','admin','Admin'],['/posters','poster','Poster'],['/profile','profile','Profil']];
  const nav=h('nav',{class:'appnav','aria-label':'Navigasi aplikasi'},
    h('a',{class:'appnav-brand',href:'/',title:'Kembali ke beranda situs'},
      h('span',{class:'brand-mark'},brandMark()),
      h('span',{class:'appnav-brand-txt'},A.brand.name)),
    ...items.map(([to,k,l])=>h('button',{type:'button',...(p===to?{'aria-current':'page'}:{}),onclick:()=>go(to)},ico(k),h('span',{},l))));
  const main=h('main');
  root.replaceChildren(h('div',{class:'app'},nav,main));
  Promise.resolve(fn(main)).catch(()=>main.append(h("p",{class:"err"},"Gagal memuat data. Muat ulang halaman.")));
}

function notFound(){
  root.replaceChildren(h('div',{class:'center'},h('h1',{},'404'),h('p',{},'Halaman tidak ditemukan.'),h('button',{class:'btn b',type:'button',onclick:()=>go(home())},'Ke beranda')));
}

function profileForm(onDone,first){
  const n=h('input',{type:'text',id:'n',autocomplete:'off',maxlength:40,value:me?.name||'',required:'',placeholder:'Nama panggilanmu'}),
        c=h('input',{type:'text',id:'c',autocomplete:'off',maxlength:10,value:me?.cls||'',required:'',placeholder:'Contoh: VIII-A'}),
        a=h('input',{type:'checkbox',id:'a'}),er=h('p',{class:'err',role:'alert'}),
        b=h('button',{class:'btn b',type:'submit'},first?'Masuk ke Ruang':'Simpan Perubahan');a.checked=!!me?.is_anon;
  return h('form',{class:'stack',onsubmit:async ev=>{ev.preventDefault();er.textContent='';
    const nm=n.value.trim().replace(/\s+/g,' '),cl=c.value.trim().replace(/\s+/g,' ').toUpperCase();
    if(!NAME_RE.test(nm))return er.textContent='Nama 2–40 huruf (boleh spasi, titik, apostrof, tanda hubung).';
    if(!CLS_RE.test(cl))return er.textContent='Kelas harus kelas SMP, contoh: VII-A, VIII-3, IX-C.';
    b.disabled=true;
    const r=await api('set_profile',{n:nm,c:cl,a:a.checked});b.disabled=false;
    if(r.error)return er.textContent=msg(r.error);
    me={name:nm,cls:cl,is_anon:a.checked};await onDone()}},
    h('label',{class:'field',for:'n'},'Nama',n),
    h('label',{class:'field',for:'c'},'Kelas',c,h('small',{},'Contoh: VII-A, VIII-3, atau IX-C')),
    h('label',{class:'sw',for:'a'},a,h('span',{},h('b',{},'Mode Anonim'),h('br'),h('small',{},'Nama dan kelasmu disembunyikan dari siswa lain dan admin. Bisa diubah kapan saja di Profil. Berlaku untuk pesan berikutnya.'))),
    er,b)}

function adminForm(){
  const u=h('input',{type:'email',id:'u',autocomplete:'username',inputmode:'email',required:'',maxlength:120,placeholder:'nama@email.com'}),
        p=h('input',{type:'password',id:'p',autocomplete:'current-password',required:'',maxlength:128,placeholder:'••••••••••'}),
        er=h('p',{class:'err',role:'alert'}),b=h('button',{class:'btn b',type:'submit'},'Masuk');
  let fails=0,lock=0;
  return h('form',{class:'stack',onsubmit:async e=>{e.preventDefault();er.textContent='';
    const wait=Math.ceil((lock-Date.now())/1000);
    if(wait>0)return er.textContent=`Terlalu banyak percobaan. Coba lagi dalam ${wait} detik.`;
    b.disabled=true;
    try{
      const r=await api('login',{email:u.value.trim(),password:p.value});
      if(r.error){if(++fails>=5){lock=Date.now()+6e4;fails=0}return er.textContent=r.error.message==='rate limit'?msg(r.error):'Email atau password salah.'}
      await loadState();
      fails=0;p.value='';snd('ok');await startGate();
    }catch(x){er.textContent=msg(x)}finally{b.disabled=false}}},
    h('p',{class:'hint'},'Khusus pengurus OSIS.'),h('label',{class:'field',for:'u'},'Email',u),h('label',{class:'field',for:'p'},'Password',p),er,b)}

function authPage(tab){
  const tabs=h('div',{class:'tabs',role:'tablist'},...[['/signin','Siswa','signin'],['/login','Admin','login']].map(([to,l,k])=>h('button',{type:'button',role:'tab','aria-selected':String(k===tab),onclick:()=>{
    if(tab===k)return
    const dir=k==='login'?1:-1
    if(MOTION.reduced())return go(to)
    tabs.querySelectorAll('button').forEach(b=>b.disabled=true)
    gsap.to(body,{x:-22*dir,opacity:0,duration:.15,onComplete:()=>{if(body.isConnected)go(to)}})
  }},l)));
  const body=tab==='signin'
    ?h('div',{class:'stack'},h('p',{class:'hint'},'Siswa SMP: isi identitas untuk mulai mengobrol.'),profileForm(startGate,true))
    :adminForm();
  root.replaceChildren(h('div',{class:'auth'},
    h('aside',{class:'auth-aside'},
      brandLockup('auth-brand'),h('img',{class:'mini-asa',src:'/assets/asa.webp',alt:''}),
      h('h2',{},'MERAYAKAN KISAH, MERAWAT ASA.'),
      h('p',{},'Tempat siswa SMP Kota Mataram berbagi cerita, menyampaikan aspirasi, dan bertumbuh bersama OSIS.'),
      h('ul',{class:'auth-points'},
        h('li',{},ico('chat'),'Obrolan publik terbuka untuk semua siswa'),
        h('li',{},ico('lock'),'Pesan privat hanya terlihat pengurus OSIS'),
        h('li',{},ico('shield'),'Mode anonim tersedia kapan kamu butuh'))),
    h('div',{class:'auth-main'},
      h('div',{class:'auth-mobile'},brandLockup()),
      h('div',{class:'auth-card'},
        h('div',{class:'auth-card__head'},
          h('span',{class:'eyebrow'},tab==='signin'?'Masuk sebagai Siswa':'Masuk sebagai Pengurus'),
          h('h2',{},tab==='signin'?'Buat Identitasmu':'Login Pengurus')),
        tabs,body))));
  if(!MOTION.reduced()){
    const ctx=gsap.context(()=>gsap.from(body,{x:tab==='login'?22:-22,opacity:0,duration:.28}))
    const error=body.querySelector('.err')
    const observer=new MutationObserver(()=>{if(error.textContent)gsap.fromTo(error,{x:-4},{x:4,yoyo:true,repeat:3,duration:.06,onComplete:()=>gsap.set(error,{x:0})})})
    observer.observe(error,{childList:true})
    cleanup.push(()=>{ctx.revert();observer.disconnect()})
  }
}
function ai(main){main.append(h('div',{class:'aiw'},h('iframe',{src:'/fictur/',title:'FicTur AI',referrerpolicy:'no-referrer'})))}

function profile(main){
  const lg=h('button',{class:'btn danger',type:'button','data-nosnd':'1',onclick:()=>logout(isAdmin?'/login':'/signin')},'Keluar & hapus sesi perangkat');
  const sn=h('input',{type:'checkbox',id:'sn'});sn.checked=sndOn;sn.onchange=()=>{sndOn=sn.checked;try{localStorage.setItem('snd',sndOn?'1':'0')}catch{}};
  main.append(bar('Profil','Kelola identitas dan privasi'),h('div',{class:'page'},
    me?h('div',{class:'card'},h('h2',{},'Identitas'),profileForm(()=>route(),false)):null,
    h('div',{class:'card'},h('h2',{},'Privasi'),h('label',{class:'sw',for:'sn'},sn,h('span',{},h('b',{},'Efek suara'),h('br'),h('small',{},'Bunyi saat klik, kirim pesan, dan pesan masuk.')))),
    h('div',{class:'card'},h('h2',{},'Beranda situs'),h('p',{class:'hint'},'Kembali ke halaman publik Ruang Forum OSIS.'),h('a',{class:'btn g',href:'/'},'Buka Beranda')),
    lg));
}

async function admin(main){
  main.append(bar('Admin','Percakapan privat siswa'));
  const split=h('div',{class:'split'}),list=h('div',{class:'list',role:'list'}),detail=h('div',{class:'detail'});split.append(list,detail);main.append(split);
  const r=await api('admin_conversations');
  if(r.error)return list.append(h('p',{class:'err pad16'},msg(r.error)));
  if(!r.data.length)return list.append(h('div',{class:'empty pad24'},h('b',{},'Belum ada percakapan'),h('p',{},'Percakapan muncul setelah siswa mengirim pesan privat.')));
  r.data.forEach(c=>{const b=h('button',{type:'button',onclick:()=>{list.querySelectorAll('button').forEach(x=>x.removeAttribute('aria-current'));b.setAttribute('aria-current','true');
    cleanup.forEach(f=>f());cleanup=[];detail.replaceChildren(h('button',{class:'btn g back',type:'button',onclick:()=>split.classList.remove('sel')},'← Daftar'),convChat(c.id,true,c.label));split.classList.add('sel')}},
    h('b',{},c.label),h('small',{},'Terakhir '+new Date(c.last_at).toLocaleString('id-ID',{dateStyle:'short',timeStyle:'short'})));list.append(b);if(location.hash==='#'+c.id)b.click()})
}

function dashboard(main,name,cls){
  const hour=new Date().getHours()
  const time=hour<5||hour>=18?'malam':hour<11?'pagi':hour<15?'siang':'sore'
  const grid=h('div',{class:'dash'},
    h('header',{},h('span',{class:'eyebrow'},'Ruang Forum OSIS'),
      h('h1',{},'Selamat '+time+', '+name+(cls?' — '+cls:''))))
  main.append(grid)
  return grid
}
function shortcuts(items){
  return h('div',{class:'shortcuts'},...items.map(([path,k,title])=>
    h('a',{href:path,class:'tile'},ico(k),title,ico('arrow'))))
}
async function dashboardUser(main){
  const grid=dashboard(main,me.name,me.cls)
  const inbox=h('a',{href:'/private',class:'tile'},'Pesan privat ',ico('arrow'))
  grid.append(shortcuts([['/forum','chat','Forum'],['/chat','public','Obrolan Publik'],['/ai','ai','FicTur AI'],['/posters','poster','Poster']]),inbox)
  const refresh=async()=>{
    const {data}=await api('unread')
    if(data&&!inbox.querySelector('strong'))inbox.append(h('strong',{class:'tag'},'Balasan baru'))
    if(data===false)inbox.querySelector('strong')?.remove()
  }
  refresh()
  const timer=setInterval(refresh,12000)
  cleanup.push(()=>clearInterval(timer))
  const [agenda,news]=await Promise.all([CONTENT.agenda(),CONTENT.news()])
  const day=date=>Math.floor((+date+28800000)/86400000)
  const next=agenda.published.find(e=>day(new Date(e.startsAt))>=day(Date.now()))
  const days=next?day(new Date(next.startsAt))-day(Date.now()):0
  grid.append(h('a',{href:'/kegiatan',class:'tile'},h('small',{},'AGENDA TERDEKAT'),
    h('h2',{},next?.title||'Belum ada agenda terdekat'),next?(days?days+' hari lagi':'Hari ini')+' · '+fmtDate(next.startsAt):'Lihat kegiatan →'),
    h('section',{class:'tile full'},h('h2',{},'Berita terbaru'),...(news.published.length?news.published.slice(0,3).map(n=>h('a',{class:'headline',href:'/berita/'+n.slug},
      photo({src:n.image,alt:n.title}),h('div',{},h('b',{},n.title),h('p',{},n.excerpt)))):['Belum ada berita yang diterbitkan.'])))
}
async function dashboardAdmin(main){
  const grid=dashboard(main,'Pengurus OSIS')
  const [convs,stats]=await Promise.all([read('admin_conversations'),read('stats')])
  if(!main.isConnected)return
  const count=(value,label)=>h('div',{class:'metric'},h('b',{'data-count':value},String(value)),label)
  const latest=convs.filter(c=>c.recent).sort((a,b)=>new Date(b.recent)-new Date(a.recent)).slice(0,5)
  grid.append(h('a',{class:'tile big',href:'/admin'},count(convs.filter(c=>c.pending).length,'Percakapan menunggu balasan →')),
    h('section',{class:'tile'},h('h2',{},'Pesan privat terbaru'),...(latest.length?latest.map(c=>h('button',{class:'btn g',onclick:()=>go('/admin#'+c.id)},c.label,ico('arrow'))):['Belum ada pesan masuk.'])),
    h('section',{class:'numbers full'},count(stats.active,'Siswa aktif · 24 jam'),count(stats.posts,'Post forum hari ini'),count(stats.incoming,'Pesan masuk hari ini')),
    h('h2',{class:'full'},'Kelola konten'))
  const controls=h('div',{class:'shortcuts'}),panel=h('section',{class:'full'})
  for(const label of ['Poster','Berita','Agenda'])controls.append(h('button',{class:'tile',onclick:()=>manage(panel,label)},label,' ↗'))
  grid.append(controls,panel)
  if(!MOTION.reduced()){
    const tween=gsap.from(grid.querySelectorAll('[data-count]'),{textContent:0,snap:{textContent:1},duration:.85,ease:'power2.out'})
    cleanup.push(()=>tween.kill())
  }
}
function manage(panel,label){
  const input=(name,placeholder,type='text')=>h('input',{name,type,placeholder,'aria-label':placeholder,required:''})
  const news=label==='Berita',poster=label==='Poster'
  const status=h('p',{role:'status'})
  const form=h('form',{class:'tile stack',onsubmit:async e=>{
    e.preventDefault()
    const body=Object.fromEntries(new FormData(form))
    if(body.date)body.date+=':00+08:00'
    const r=await api('publish',{...body,label})
    status.textContent=r.error?'Data gagal disimpan. Periksa isian.':'Berhasil diterbitkan.'
    if(!r.error){if(poster)A.posters[body.slot]=body.image;form.reset()}
  }},h('h2',{},label),poster?h('select',{name:'slot','aria-label':'Posisi poster'},...A.posters.map((_,i)=>h('option',{value:i},'Poster '+(i+1)))):input('title','Judul'),
  poster||news?input('image','URL gambar HTTPS','url'):h('label',{},'Waktu mulai (WITA)',input('date','Tanggal dan jam','datetime-local')),
  poster?null:input('summary',news?'Ringkasan':'Lokasi'),
  poster?null:h('textarea',{name:'body',required:'',placeholder:'Isi '+label,'aria-label':'Isi '+label}),
  h('button',{class:'btn b'},'Terbitkan'),status)
  panel.replaceChildren(form)
  form.scrollIntoView({block:'nearest'})
}
