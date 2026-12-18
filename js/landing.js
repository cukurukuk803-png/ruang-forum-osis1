'use strict';
/* ==========================================================================
   Landing page — cerita editorial, kolase foto, berita, sorotan forum, agenda.
   ========================================================================== */

// ---------- Kolase foto hero ----------
function collageEl(){
  const grid=h('div',{class:'moments'})
  A.photos.hero.slice(0,4).forEach((p,i)=>{
    const frame=h('button',{class:'moment m'+i,'aria-label':'Perbesar foto '+(i+1)},
      photo({src:assetUrl('foto',p.file),alt:p.alt,focal:p.focal,defer:true}))
    frame.onclick=()=>{
      const dialog=h('dialog',{class:'zoom-photo','aria-label':p.alt},h('img',{src:assetUrl('foto',p.file.replace('.webp','.jpg')),alt:p.alt}),h('button',{class:'btn y'},'Tutup ×'))
      dialog.onclick=()=>dialog.close()
      dialog.onclose=()=>dialog.remove()
      document.body.append(dialog);dialog.showModal()
    }
    grid.append(frame)
  })
  const ornament=h('div',{class:'sketch','aria-hidden':'true'})
  ornament.innerHTML='<svg viewBox="0 0 500 500" fill="none" stroke-linecap="round"><ellipse cx="246" cy="240" rx="241" ry="146" transform="rotate(-36 246 240)" stroke="#2457e6" stroke-width="1.6" stroke-dasharray="5 8"/><path d="M70 113q-24-4-40 1m51-15L62 73m34 21 1-25M425 370l15 21m-1-31 25 6m-21-22 22-10" stroke="#2457e6" stroke-width="5"/><path d="M275 24q1 33 29 34-25 3-30 32-6-29-31-30 26-5 32-36M215 403q4 32 29 32-25 5-28 31-4-25-29-29 24-5 28-34" fill="#ffd84d"/></svg>'
  grid.append(ornament,h('div',{class:'lantern','aria-hidden':'true'},h('img',{'data-src':'/assets/asa.webp',alt:'',loading:'lazy'})))
  return grid
}
function heroSection(){
 const sky=h('div',{class:'sky','aria-hidden':'true'},h('i',{class:'sun'}),h('i',{class:'cloud near-cloud'}),h('i',{class:'cloud far-cloud'}))
 const birds=h('div',{class:'birds','aria-hidden':'true'})
 birds.innerHTML='<svg viewBox="0 0 150 80" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2.1"><path d="M4 34q11-3 21 8 4-12 17-14M65 16q8-2 17 7 6-9 14-8M82 54q7-3 14 6 2-7 10-10"/></svg>'
 return h('section',{class:'hero coast'},sky,birds,flowerGarden(),
   h('div',{class:'hero-copy'},
     h('span',{class:'coast-label'},'Siswa SMP Kota Mataram'),
     h('h1',{},h('span',{class:'hl'},'Merayakan kisah,'),' ',h('em',{class:'hl'},'merawat asa.')),
     h('p',{class:'hero-lede'},'Berbagi cerita dengan teman atau curhat privat ke OSIS. Kamu juga bisa memilih anonim.'),
     h('div',{class:'hero-cta'},h('a',{class:'btn b lg',href:me&&gateOk?'/chat':A.joinTo},'Mulai bercerita',ico('arrow')),
       h('a',{class:'read-forum',href:'/forum'},'Baca forum',ico('arrowUp')))))
}

// ---------- Berita terkini ----------
function newsSection(){
  const body=h('div',{class:'news-mount'},loadingBlock('Memuat berita…'));
  const sec=h('section',{class:'sec',id:'berita'},
    h('div',{class:'wrap'},
      h('div',{class:'sec-head'},
        h('span',{class:'eyebrow'},'Kabar Sekolah'),
        h('h2',{},'Terkini di sekolah'),
        h('p',{},'Kabar kegiatan, keputusan OSIS, dan hal-hal penting yang perlu diketahui seluruh siswa.'),
        h('a',{class:'ln',href:'/berita'},'Semua berita',ico('arrow'))),
      body));
  CONTENT.news().then(({published})=>{
    body.replaceChildren();
    if(!published.length){
      body.append(emptyState({
        icon:'news',
        title:'Belum ada kabar baru',
        text:'Ruang berita sedang disiapkan. Setiap kabar yang sudah tervalidasi akan muncul di sini lengkap dengan foto, kategori, dan tanggalnya.',
        frames:true}));
      return;
    }
    const f=published[0],rest=published.slice(1);
    body.append(h('div',{class:'news-grid'},newsFeature(f),h('div',{class:'news-side'},...rest.slice(0,3).map(newsItem))));
    MOTION.stagger([...body.querySelectorAll('.news-feat,.news-item')],.09);
  }).catch(e=>body.replaceChildren(retryBlock(e)));
  return sec;
}

// ---------- Sorotan forum + agenda ----------
function forumAgendaSection(){
  const fBody=h('div',{class:'forum-mount'},loadingBlock('Memuat sorotan forum…'));
  const aBody=h('div',{class:'agenda-mount'},loadingBlock('Memuat agenda…'));
  const sec=h('section',{class:'sec cream'},
    h('div',{class:'wrap'},
      h('div',{class:'split-sec'},
        h('div',{},
          h('div',{class:'sec-head'},
            h('span',{class:'eyebrow'},'Dari Forum'),
            h('h2',{},'Sorotan forum'),
            h('p',{},'Suara siswa yang sedang mengalir di ruang obrolan publik. Baca, lalu sapa dengan cara yang kamu suka.'),
            h('a',{class:'ln',href:'/forum'},'Masuk ke forum',ico('arrow'))),
          fBody),
        h('div',{},
          h('div',{class:'sec-head'},
            h('span',{class:'eyebrow'},'Jadwal'),
            h('h2',{},'Agenda OSIS'),
            h('p',{},'Kegiatan yang sudah dijadwalkan pengurus OSIS.')),
          aBody))));

  CONTENT.forumHighlights(4).then(items=>{
    fBody.replaceChildren();
    if(!items.length){
      fBody.append(emptyState({
        icon:'chat',
        title:'Belum ada suara masuk',
        text:'Diskusi di ruang obrolan publik akan tampil di sini begitu ada pesan pertama.'}));
      return;
    }
    const[lead,...rest]=items;
    fBody.append(h('div',{class:'forum-grid'},forumLead(lead),...rest.map(forumCard)));
    MOTION.stagger([...fBody.querySelectorAll('.forum-lead,.forum-card')],.08);
  }).catch(e=>fBody.replaceChildren(retryBlock(e)));

  CONTENT.agenda().then(({published})=>{
    aBody.replaceChildren(agendaList(published));
    MOTION.stagger([...aBody.querySelectorAll('.agenda li')],.06);
  }).catch(e=>aBody.replaceChildren(retryBlock(e)));
  return sec;
}

// ---------- Cerita & kolaborasi ----------
function storySection(){
 const paths=[
   ['/forum','Obrolan publik','Kenalan, bertanya, dan saling menyemangati.'],
   ['/private','Curhat privat','Hanya kamu dan pengurus OSIS yang bisa membaca.'],
   ['/posters','Galeri poster','Lihat pesan dan karya teman-temanmu.']]
 return h('section',{class:'sec story-sec'},h('div',{class:'wrap story'},
   collageEl(),h('div',{class:'story__body'},
    h('span',{class:'eyebrow'},'Cerita & Kolaborasi'),
    h('h2',{},'Hari ini, kamu ingin ',h('em',{},'cerita apa?')),
    ...paths.map(([href,title,copy])=>h('a',{class:'path-link',href},h('span',{},h('b',{},title),h('small',{},copy)),ico('arrow'))))))
}

// ---------- Halaman ----------
function landingHome(){
  const{main}=publicShell({active:'/'});
  document.title=A.brand.name+' — '+A.brand.tagline;
  const hero=heroSection();
  const news=h('section',{id:'berita'}),forum=h('section')
  const story=storySection()
  main.append(hero,story,news,forum)
  // Avoid competing with the garden on a cold mobile connection.
  const photos=new IntersectionObserver(entries=>{
    if(!entries.some(e=>e.isIntersecting))return
    for(const img of story.querySelectorAll('[data-src]'))img.src=img.dataset.src
    photos.disconnect()
  },{rootMargin:'0px'})
  photos.observe(story.querySelector('.moments'))
  cleanup.push(()=>photos.disconnect())
  const sections=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting&&entry.target.isConnected){
      sections.unobserve(entry.target)
      entry.target.replaceWith(entry.target===news?newsSection():forumAgendaSection())
    }
  },{rootMargin:'550px'})
  sections.observe(news);sections.observe(forum)
  cleanup.push(()=>sections.disconnect())
  MOTION.reveal(main)
  lightStory(main)
}
function lightStory(main){
 const lantern=main.querySelector('.lantern'),story=main.querySelector('.story')
 const preference=matchMedia('(prefers-reduced-motion:reduce)')
 let stop
 const sync=()=>{
   stop?.()
   stop=preference.matches?null:animateStory(main,lantern,story)
 }
 sync()
 preference.addEventListener('change',sync)
 cleanup.push(()=>{preference.removeEventListener('change',sync);stop?.()})
}
function animateStory(main,lantern,story){
 const small=matchMedia('(max-width: 799px)').matches
 const state={p:0},clamp=gsap.utils.clamp(0,1)
 let render,stopped=false
 const ctx=gsap.context(()=>{
   const split=SplitText.create('.hero h1 .hl',{type:'words',mask:'words'})
   gsap.from(split.words,{yPercent:54,opacity:.38,duration:.48,stagger:.055,ease:'power3.out'})
   gsap.from('.hero-lede,.hero-cta',{opacity:.35,y:9,stagger:.06,delay:.12,duration:.36})
   if(matchMedia('(hover:hover) and (pointer:fine)').matches){
     const cta=main.querySelector('.hero-cta a')
     const x=gsap.quickTo(cta,'x',{duration:.25}),y=gsap.quickTo(cta,'y',{duration:.25})
     cta.onpointermove=e=>{const r=cta.getBoundingClientRect();x((e.clientX-r.left-r.width/2)*.06);y((e.clientY-r.top-r.height/2)*.15)}
     cta.onpointerleave=()=>{x(0);y(0)}
   }
 },main)
 let scrolling
 const startScroll=()=>{
   if(stopped||scrolling)return
   scrolling=gsap.context(()=>{
   const pin=story.offsetHeight<innerHeight-80&&!small
   if(!pin&&small)gsap.to('.moment img',{scale:1.09,scrollTrigger:{trigger:'.moments',start:'top center',end:'bottom center',scrub:true}})
   gsap.timeline({scrollTrigger:{trigger:story,start:pin?'center center':'top bottom',pin,scrub:true,end:pin?'+=55%':'bottom top',invalidateOnRefresh:true}})
    .to('.moments',{y:small?-18:-56,ease:'none'},0)
    .to('.story__body',{y:small?10:26,ease:'none'},0)
   const place=()=>{
     const p=state.p,side=clamp((p-.3)/.4),fade=clamp((p-.7)/.3)
     gsap.set(lantern,{scale:.7+.3*clamp(p/.3)-side*.43-fade*.35,x:side*story.offsetWidth*.14,y:-side*65,opacity:(1-fade)*(1-side*.75)})
     render?.(p)
   }
   gsap.to(state,{p:1,ease:'none',onUpdate:place,scrollTrigger:{trigger:story,start:'top bottom',endTrigger:story,end:'bottom 20%',scrub:true,invalidateOnRefresh:true}})
   place()
   },main)
 }
 if(scrollY)startScroll()
 addEventListener('scroll',startScroll,{once:true,passive:true})

 const io=new IntersectionObserver(entries=>{
   if(!entries[0].isIntersecting||stopped)return
   io.disconnect()
   if(lightGraphics||navigator.connection?.saveData||navigator.deviceMemory<=2||navigator.hardwareConcurrency<=2)return
   const load=async()=>{
    if(stopped)return
    try{
     const {mount}=await import('/js/lantern.js')
     if(stopped)return
     render=await mount(lantern,small)
     if(stopped)return render.dispose()
     render(state.p)
    }catch{lantern.classList.remove('ready')}
   }
   load()
 },{rootMargin:'60px'})
 io.observe(lantern)
 return ()=>{
   stopped=true;io.disconnect();render?.dispose()
   removeEventListener('scroll',startScroll)
   const cta=main.querySelector('.hero-cta a')
   cta.onpointermove=cta.onpointerleave=null
   scrolling?.revert();ctx.revert()
 }
}
