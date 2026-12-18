'use strict';
const bar=(t,s)=>h('div',{class:'bar'},h('h1',{},t),h('p',{},s));

function shell(fn){
  const p=location.pathname.replace(/\/+$/,'');
  const items=me?[['/home','dashboard','Dashboard'],['/chat','chat','Obrolan publik'],['/private','private','Pesan privat'],['/kegiatan','calendar','Agenda'],['/posters','poster','Poster']]
                :[['/home','dashboard','Dashboard'],['/admin','admin','Admin'],['/posters','poster','Poster']]
  const nav=siteNav(p==='/forum'?'/chat':p,items)
  const main=h('main',{id:'main','data-room':p.slice(1)});
  const landscape=p==='/private'?reefScene():skyScene(['/chat','/forum'].includes(p))
  root.replaceChildren(h('div',{class:'app','data-role':isAdmin?'admin':'student'},landscape,nav,main));
  if(['/chat','/private','/admin'].includes(p)||p==='/forum')fitConversation()
  Promise.resolve(fn(main)).catch(e=>main.append(retryBlock(e)));
}

function notFound(){
  root.replaceChildren(h('div',{class:'center lost'},reefScene(),h('strong',{},'404'),h('h1',{},'Tersesat di laut?'),h('p',{},'Halaman yang kamu cari tidak ditemukan.'),h('button',{class:'btn b',type:'button',onclick:()=>go(authed()?'/home':'/')},'Ke beranda')));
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
    me={name:nm,cls:cl,is_anon:a.checked}
    try{await onDone()}catch(e){er.textContent=msg(e)}}},
    h('label',{class:'field',for:'n'},'Nama',n),
    h('label',{class:'field',for:'c'},'Kelas',c,h('small',{},'Contoh: VII-A, VIII-3, atau IX-C')),
    h('label',{class:'sw',for:'a'},a,h('span',{},h('b',{},'Mode Anonim'),h('br'),h('small',{},'Sembunyikan nama dan kelas di pesan baru. Percakapan privat yang pernah anonim akan tetap anonim.'))),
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
      if(r.error){if(r.error.status!==401)return er.textContent=msg(r.error);if(++fails>=5){lock=Date.now()+6e4;fails=0}return er.textContent=r.error.message==='rate limit'?msg(r.error):'Email atau password salah.'}

      fails=0;p.value='';snd('ok');await startGate();
    }catch(x){er.textContent=msg(x)}finally{b.disabled=false}}},
    h('p',{class:'hint'},'Khusus pengurus OSIS.'),h('label',{class:'field',for:'u'},'Email',u),h('label',{class:'field',for:'p'},'Password',p),er,b)}

function authPage(tab){
  const tabs=h('div',{class:'tabs',role:'tablist'},...[['/signin','Siswa','signin'],['/login','Admin','login']].map(([to,l,k])=>h('button',{type:'button',role:'tab','aria-selected':String(k===tab),onclick:()=>{
    if(tab===k)return
    if(MOTION.reduced())return go(to)
    tabs.querySelectorAll('button').forEach(b=>b.disabled=true)
    go(to)
  }},l)));
  const body=tab==='signin'
    ?h('div',{class:'stack'},h('p',{class:'hint'},'Siswa SMP: isi identitas untuk mulai mengobrol.'),profileForm(startGate,true))
    :adminForm();
  tabs.setAttribute('aria-label','Jenis akun')
  tabs.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
    e.preventDefault()
    const target=e.key==='Home'?0:e.key==='End'?1:tab==='signin'?1:0
    tabs.children[target].click()
  }
  const previous=root.querySelector('.auth-card')
  const oldHeight=previous?.offsetHeight
  const card=h('section',{class:'auth-card','aria-labelledby':'auth-title'},
    h('span',{class:'auth-kicker'},tab==='signin'?'Ruang siswa':'Ruang pengurus'),h('h1',{id:'auth-title'},tab==='signin'?'Masuk ke Ruang':'Masuk sebagai Admin'),
    tabs,body)
  if(previous){
    previous.replaceWith(card)
    tabs.querySelector('[aria-selected=true]').focus({preventScroll:true})
  }else{
    root.replaceChildren(h('div',{class:'auth'},
      h('main',{class:'auth-main'},h('a',{class:'auth-brand',href:'/',title:'Kembali ke beranda'},brandLockup()),card)))
  }
  const auth=root.querySelector('.auth')
  const scene=auth.querySelector('.grove')||autumnScene()
  if(!scene.isConnected)auth.prepend(scene)
  scene.animateRider()
  const motionPref=matchMedia('(prefers-reduced-motion:reduce)')
  if(!MOTION.reduced()){
    const ctx=gsap.context(()=>{
      if(!previous)gsap.from(card,{y:16,opacity:0,scale:.98,duration:.45,ease:'power3.out'})
      if(previous){
        gsap.from(card,{height:oldHeight,duration:.34,ease:'power2.inOut',clearProps:'height'})
        gsap.fromTo(tabs,{'--selection':tab==='login'?'0%':'100%'},{'--selection':tab==='login'?'100%':'0%',duration:.31,ease:'power3.out'})
      }
      gsap.from(body.querySelectorAll('.field,.hint,.sw,.btn'),{x:previous?(tab==='login'?18:-18):0,y:previous?0:9,opacity:0,stagger:.045,duration:.32,ease:'power2.out'})
    })
    const error=body.querySelector('.err')
    const observer=new MutationObserver(()=>{if(error.textContent)gsap.fromTo(error,{x:-4},{x:4,yoyo:true,repeat:3,duration:.06,onComplete:()=>gsap.set(error,{x:0})})})
    observer.observe(error,{childList:true})
    const stop=()=>{ctx.revert();observer.disconnect();gsap.killTweensOf(error);error.style.transform=''}
    motionPref.addEventListener('change',stop,{once:true})
    cleanup.push(()=>{motionPref.removeEventListener('change',stop);stop()})
  }
}

function profile(main){
  const saved=h('p',{class:'saved',role:'status'})
  const lg=h('button',{class:'btn danger',type:'button','data-nosnd':'1',onclick:()=>logout(isAdmin?'/login':'/signin')},'Keluar & hapus sesi perangkat');
  const sn=h('input',{type:'checkbox',id:'sn'});sn.checked=sndOn;sn.onchange=()=>{sndOn=sn.checked;try{localStorage.setItem('snd',sndOn?'1':'0')}catch{}};
  main.append(bar('Profil','Kelola identitas dan privasi'),h('div',{class:'page'},
    me?h('div',{class:'card'},h('h2',{},'Identitas'),profileForm(()=>{saved.textContent='Perubahan tersimpan.'},false),saved):null,
    h('div',{class:'card'},h('h2',{},'Privasi'),h('label',{class:'sw',for:'sn'},sn,h('span',{},h('b',{},'Efek suara'),h('br'),h('small',{},'Bunyi saat klik, kirim pesan, dan pesan masuk.')))),
    h('div',{class:'card'},h('h2',{},'Beranda situs'),h('p',{class:'hint'},'Kembali ke halaman publik Ruang Forum OSIS.'),h('a',{class:'btn g',href:'/'},'Buka Beranda')),
    lg));
}

function admin(main){
 const list=h('div',{class:'list','aria-label':'Daftar percakapan'},loadingBlock('Memuat percakapan…'))
 const welcome=()=>h('div',{class:'empty'},ico('chat'),h('b',{},'Pilih percakapan'),h('p',{},'Baca dan balas pesan siswa di sini.'))
 const detail=h('div',{class:'detail'},welcome())
 const split=h('div',{class:'split'},list,detail)
 main.append(bar('Kotak masuk','Percakapan privat bersama siswa.'),split)
 let current,selected,offset=0,timer,busy=false,previous=''
 const buttons=new Map()
 function back(){
   current?.stop();current=null
   split.classList.remove('sel')
   detail.replaceChildren(welcome())
   history.replaceState(null,'','/admin')
   const prev=buttons.get(selected)
   prev?.removeAttribute('aria-current')
   prev?.focus({preventScroll:true})
   selected=null
   list.scrollTop=offset
 }
 function select(c){
   if(selected===c.id)return
   current?.stop()
   if(list.clientHeight)offset=list.scrollTop
   buttons.get(selected)?.removeAttribute('aria-current')
   selected=c.id
   buttons.get(selected).setAttribute('aria-current','true')
   history.replaceState(null,'','/admin#'+selected)
   const backButton=h('button',{class:'back',type:'button',onclick:back,'aria-label':'Kembali ke daftar'},ico('arrow'))
   current=chat({room:c.id,asAdmin:true,label:c.label,onSent:refresh})
   detail.replaceChildren(h('div',{class:'thread-head'},backButton,h('b',{},c.label)),current.box)
   split.classList.add('sel')
   if(matchMedia('(max-width:899px)').matches)backButton.focus({preventScroll:true})
 }
 function update(data){
   const signature=JSON.stringify(data)
   if(signature===previous)return
   previous=signature
   if(!data.length)return list.replaceChildren(h('div',{class:'empty'},ico('lock'),h('b',{},'Belum ada percakapan'),h('p',{},'Pesan pertama dari siswa akan muncul di sini.')))
   const pos=list.scrollTop
   if(!buttons.size)list.replaceChildren()
   for(const [i,c] of data.entries()){
     const button=buttons.get(c.id)||h('button',{type:'button'})
     button.onclick=()=>select(c)
     buttons.set(c.id,button)
     if(list.children[i]!==button)list.insertBefore(button,list.children[i]||null)
     button.replaceChildren(h('b',{},c.label),h('span',{class:c.pending?'pending':'replied'},c.pending?'Perlu dibalas':'Sudah dibalas'),
       h('time',{datetime:c.last_at},timeAgo(c.last_at)))
     if(c.id===selected){
       detail.querySelector('.thread-head b').textContent=c.label
       current.relabel(c.label)
     }
   }
   if(list.clientHeight)list.scrollTop=pos
   const initial=data.find(c=>'#'+c.id===location.hash)
   if(initial&&!selected)select(initial)
 }
 async function refresh(){
   clearTimeout(timer)
   if(busy||document.hidden||!main.isConnected)return
   busy=true
   const r=await api('admin_conversations')
   busy=false
   if(!main.isConnected)return
   if(r.error){if(!buttons.size)list.replaceChildren(retryBlock(r.error,refresh))}
   else update(r.data)
   if(!document.hidden)timer=setTimeout(refresh,6000)
 }
 refresh()
 document.addEventListener('visibilitychange',refresh)
 window.addEventListener('online',refresh)
 cleanup.push(()=>{
   current?.stop();clearTimeout(timer)
   document.removeEventListener('visibilitychange',refresh)
   window.removeEventListener('online',refresh)
 })
}

function dashboard(main,name,cls){
  const hour=wita(Date.now()).getUTCHours()
  const time=hour<5||hour>=18?'malam':hour<11?'pagi':hour<15?'siang':'sore'
  const grid=h('div',{class:'dash'},
    h('header',{class:'morning'},skyScene(),h('span',{class:'eyebrow'},fmtDateFull(Date.now())),
      h('h1',{},'Selamat '+time+', '+name+'!',cls?h('small',{},cls):null)))
  main.append(grid)
  return grid
}
function shortcuts(items){
  return h('div',{class:'shortcuts'},...items.map(([path,k,title])=>
    h('a',{href:path,class:'tile'},ico(k),title,ico('arrow'))))
}
async function dashboardUser(main){
  const grid=dashboard(main,me.name,me.cls)
  const inbox=h('a',{href:'/private',class:'tile inbox'},ico('lock'),h('h2',{},'Pesan privat'),h('span',{},'Bercerita dengan pengurus OSIS'),ico('arrow'))
  grid.append(shortcuts([['/forum','chat','Forum'],['/chat','public','Obrolan Publik'],['/kegiatan','calendar','Agenda'],['/posters','poster','Poster']]),inbox)
  const refresh=async()=>{
    if(document.hidden)return
    const {data}=await api('unread')
    if(data&&!inbox.querySelector('strong'))inbox.append(h('strong',{class:'tag'},'Balasan baru'))
    if(data===false)inbox.querySelector('strong')?.remove()
  }
  refresh()
  const timer=setInterval(refresh,12000)
  document.addEventListener('visibilitychange',refresh)
  cleanup.push(()=>{clearInterval(timer);document.removeEventListener('visibilitychange',refresh)})
  const loading=loadingBlock('Memuat kabar…')
  grid.append(loading)
  const [agenda,news]=await Promise.all([CONTENT.agenda(),CONTENT.news()]).finally(()=>loading.remove())
  if(!main.isConnected)return
  const day=date=>Math.floor((+date+28800000)/86400000)
  const next=agenda.published.find(e=>new Date(e.endsAt||e.startsAt)>=Date.now())
  const days=next?day(new Date(next.startsAt))-day(Date.now()):0
  grid.append(h('a',{href:'/kegiatan',class:'tile upcoming'},ico('calendar'),h('small',{},'Agenda terdekat'),
    h('h2',{},next?.title||'Belum ada agenda terdekat'),next?(days?days+' hari lagi':'Hari ini')+' · '+eventTime(next.startsAt):'Lihat kegiatan →'),
    h('section',{class:'tile full headlines'},h('h2',{},'Berita terbaru'),h('a',{class:'ln',href:'/berita'},'Semua berita',ico('arrow')),...(news.published.length?news.published.slice(0,3).map(n=>h('a',{class:'headline',href:'/berita/'+n.slug},
      photo({src:n.image,alt:n.title}),h('div',{},h('b',{},n.title),h('p',{},n.excerpt)))):['Belum ada berita yang diterbitkan.'])))
}
async function dashboardAdmin(main){
  const grid=dashboard(main,'Pengurus OSIS')
  const loading=loadingBlock('Memuat ringkasan…')
  grid.append(loading)
  const [convs,stats]=await Promise.all([read('admin_conversations'),read('stats')]).finally(()=>loading.remove())
  if(!main.isConnected)return
  const count=(value,label)=>h('div',{class:'metric'},h('b',{'data-count':value},String(value)),label)
  const latest=convs.filter(c=>c.recent).sort((a,b)=>new Date(b.recent)-new Date(a.recent)).slice(0,5)
  grid.append(h('a',{class:'tile big',href:'/admin'},count(convs.filter(c=>c.pending).length,'Percakapan menunggu balasan →')),
    h('section',{class:'tile latest'},h('h2',{},'Pesan privat terbaru'),...(latest.length?latest.map(c=>h('button',{class:'btn g',onclick:()=>go('/admin#'+c.id)},c.label,ico('arrow'))):['Belum ada pesan masuk.'])),
    h('section',{class:'numbers full'},count(stats.active,'Siswa aktif · 24 jam'),count(stats.posts,'Post forum hari ini'),count(stats.incoming,'Pesan masuk hari ini')),
    h('h2',{class:'full'},'Kelola konten'))
  const controls=h('div',{class:'shortcuts'}),panel=h('section',{class:'full'})
  for(const label of ['Poster','Berita','Agenda'])controls.append(h('button',{class:'tile','aria-pressed':'false',onclick:e=>{
    controls.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===e.currentTarget)))
    manage(panel,label)
  }},ico(({Poster:'poster',Berita:'news',Agenda:'calendar'})[label]),label,ico('arrowUp')))
  grid.append(controls,panel)
  if(!MOTION.reduced()){
    const tween=gsap.from(grid.querySelectorAll('[data-count]'),{textContent:0,snap:{textContent:1},duration:.85,ease:'power2.out'})
    const pref=matchMedia('(prefers-reduced-motion:reduce)')
    const finish=()=>tween.progress(1)
    pref.addEventListener('change',finish,{once:true})
    cleanup.push(()=>{pref.removeEventListener('change',finish);tween.kill()})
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
    const submit=form.querySelector('button');if(submit.disabled)return
    submit.disabled=true;status.textContent='Menyimpan…'
    const r=await api('publish',{...body,label})
    submit.disabled=false
    status.textContent=r.error?'Data gagal disimpan. Periksa isian.':'Berhasil diterbitkan.'
    if(!r.error){if(poster)A.posters[body.slot]=body.image;form.reset()}
  }},h('h2',{},label),poster?h('select',{name:'slot','aria-label':'Posisi poster'},...A.posters.map((_,i)=>h('option',{value:i},'Poster '+(i+1)))):input('title','Judul'),
  poster||news?input('image','URL gambar HTTPS','url'):h('label',{},'Waktu mulai (WITA)',input('date','Tanggal dan jam','datetime-local')),
  poster?null:input('summary',news?'Ringkasan':'Lokasi'),
  poster?null:h('textarea',{name:'body',required:'',placeholder:'Isi '+label,'aria-label':'Isi '+label}),
  h('button',{class:'btn b'},'Terbitkan'),status)
  panel.replaceChildren(form)
  form.querySelectorAll('input:not([type=datetime-local]),textarea,select').forEach(el=>{
    const field=h('label',{class:'field'},el.getAttribute('aria-label'))
    el.replaceWith(field);field.append(el)
    if(el.name==='image')el.pattern='https://.+'
    if(el.name!=='slot')el.maxLength=({title:180,summary:600,body:20000,image:2048})[el.name]
  })
  form.querySelector('input,select').focus({preventScroll:true})
  form.scrollIntoView({block:'nearest'})
}
