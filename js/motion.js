'use strict';
/* ==========================================================================
   Sistem gerak RUANG FORUM OSIS
   Satu pendekatan: transisi CSS (transform + opacity) + Intersection Observer.
   Tidak ada dependensi tambahan. Semua konten tetap terlihat bila JS gagal.
   ========================================================================== */
const MOTION=(()=>{
  const rm=matchMedia('(prefers-reduced-motion: reduce)');
  const reduced=()=>rm.matches;
  let io=null, safety=0, scrolled=false, rafId=0;

  // Hanya aktifkan mode "hide lalu reveal" bila animasi diizinkan.
  // Bila JS gagal dimuat, class ini tidak pernah ada → konten langsung terlihat.
  function init(){
    if(!reduced())document.documentElement.classList.add('js-motion');
  }

  function observe(el){
    if(reduced()||!('IntersectionObserver' in window)){el.classList.add('in');return}
    if(!io){
      io=new IntersectionObserver(entries=>{
        for(const en of entries){
          if(!en.isIntersecting)continue;
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      },{rootMargin:'0px 0px -6% 0px',threshold:.12});
    }
    io.observe(el);
  }

  // Jeda animasi bertahap pada sekelompok elemen.
  function stagger(items,step=.08,max=6){
    items.forEach((el,i)=>{
      el.classList.add('rv');
      el.setAttribute('data-d',String(Math.min(i+1,max)));
      observe(el);
    });
    armSafety();
    return items;
  }

  function reveal(root){
    const scope=root||document;
    const els=[...scope.querySelectorAll('.rv')];
    els.forEach(observe);
    armSafety();
  }

  // Jaring pengaman: bila observer gagal (elemen tersembunyi, JS bermasalah),
  // elemen yang sudah masuk area pandang tetap dipaksa tampil.
  function armSafety(){
    if(safety)return;
    safety=setInterval(()=>{
      const vh=innerHeight;
      document.querySelectorAll('.rv:not(.in)').forEach(el=>{
        const r=el.getBoundingClientRect();
        if(r.top<vh*.94&&r.bottom>0)el.classList.add('in');
      });
    },1800);
  }

  // Hero:ORNamen, headline, dan kolase masuk berurutan.
  function heroIn(el){
    if(!el)return;
    if(reduced()){el.classList.add('hero-ready');return}
    requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('hero-ready')));
  }

  // Navbar berubah menjadi semi transparan saat halaman digulir.
  function navScroll(nav){
    if(!nav)return;
    const apply=()=>{
      const y=window.scrollY||document.documentElement.scrollTop||0;
      const on=y>10;
      if(on!==scrolled){scrolled=on;nav.classList.toggle('is-scrolled',on)}
      rafId=0;
    };
    addEventListener('scroll',()=>{if(!rafId)rafId=requestAnimationFrame(apply)},{passive:true});
    apply();
  }

  // Parallax sangat ringan pada kolase (desktop saja).
  function parallax(root){
    if(reduced()||innerWidth<1024||!('IntersectionObserver' in window))return;
    const items=[...root.querySelectorAll('[data-par]')];
    if(!items.length)return;
    const update=()=>{
      const vh=innerHeight;
      for(const el of items){
        const r=el.getBoundingClientRect();
        if(r.bottom<-160||r.top>vh+160)continue;
        const mid=r.top+r.height/2-vh/2;
        const f=parseFloat(el.dataset.par)||.04;
        el.style.transform='translate3d(0,'+(-mid*f).toFixed(2)+'px,0)';
      }
    };
    let ticking=false;
    addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(()=>{update();ticking=false})}},{passive:true});
    addEventListener('resize',update,{passive:true});
    update();
  }

  // Video latar: hentikan saat di luar layar & hormati reduced motion.
  function bgVideo(video){
    if(!video)return;
    if(reduced()){video.removeAttribute('autoplay');try{video.pause()}catch{}return}
    if('IntersectionObserver' in window){
      const io2=new IntersectionObserver(es=>{for(const e of es){if(e.isIntersecting){video.play().catch(()=>{})}else{try{video.pause()}catch{}}}},{threshold:.05});
      io2.observe(video);
      cleanup.push(()=>io2.disconnect());
    }
  }

  addEventListener('resize',()=>{if(innerWidth<1024)document.querySelectorAll('[data-par]').forEach(e=>e.style.transform='')} ,{passive:true});

  return{init,reveal,stagger,heroIn,navScroll,parallax,bgVideo,reduced};
})();
