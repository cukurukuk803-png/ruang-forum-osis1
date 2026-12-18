'use strict';
const posterTopics=['Stop bullying','Bahaya minuman keras','Bahaya rokok','Kenali bahaya narkoba','Pelecehan seksual bukan candaan','Hentikan cyberbullying','Stop kekerasan seksual','Pornografi dan permintaan foto pribadi']
function posterCard(src,k){
 return h('button',{type:'button',class:'pth',onclick:()=>document.body.append(viewer({required:false,start:k}))},
   h('img',{src,alt:'',loading:'lazy'}),h('span',{},h('small',{},String(k+1).padStart(2,'0')),posterTopics[k]))
}
function viewer({required,start=0,done}){
  const P=A.posters,n=P.length,st=P.map(()=>({b:false,t:false}));let i=start,tm,cur=null,err='';
  const opener=document.activeElement
  let closed=false,busy=false
  const wrap=h('div',{tabindex:'-1',class:'viewer',role:'dialog','aria-modal':'true','aria-label':'Poster edukasi'}),
    title=h('b'),dots=h('div',{class:'vdots'},...P.map(()=>h('i'))),sc=h('div',{class:'vscroll',tabindex:'0','aria-label':'Gulir untuk membaca poster'}),hint=h('p',{class:'vhint',role:'status'}),
    prv=h('button',{class:'btn',type:'button'},'Kembali'),nxt=h('button',{class:'btn y',type:'button'}),
    fs=h('button',{class:'btn',type:'button','aria-label':'Layar penuh'},'⛶'),cls=h('button',{class:'btn',type:'button','aria-label':'Tutup'},'✕');
  const zoom=h('button',{class:'btn zoom-key',type:'button',onclick:()=>cur?.click()},'2×')
  const topic=h('span',{class:'vtopic'})
  function upd(){
    const s=st[i],last=i===n-1;
    [...dots.children].forEach((d,k)=>d.className=k===i?'cur':st[k].b&&st[k].t?'ok':'');
    topic.textContent=posterTopics[i]
    wrap.style.setProperty('--journey',(i+.5)/n*100+'%')
    const enlarged=cur?.classList.contains('zoom')
    zoom.textContent=enlarged?'1×':'2×'
    zoom.setAttribute('aria-label',enlarged?'Ukuran awal':'Perbesar dua kali')
    zoom.disabled=!cur?.naturalWidth
    title.textContent=`Poster ${i+1} dari ${n}`;prv.disabled=i===0;
    nxt.textContent=last?(required?'Selesai & lanjut':'Poster terakhir'):'Poster berikutnya';
    nxt.disabled=busy||(required?!(s.b&&s.t):last);
    hint.textContent=err||(!required?enlarged?'Geser untuk membaca. Ketuk untuk kembali.':'Ketuk bagian poster untuk memperbesar.':!s.b?'Gulir poster sampai paling bawah untuk melanjutkan.':!s.t?'Baca dulu sebentar…':'Poster ini sudah selesai dilihat ✓');
  }
  function chk(){
    const range=sc.scrollHeight-sc.clientHeight
    const progress=!cur?.naturalWidth?0:range<=0?1:Math.min(1,Math.max(0,sc.scrollTop/range))
    dots.style.setProperty('--read',100*progress+'%')
    wrap.style.setProperty('--dive',Math.round(45*progress)+'px')
    if(cur&&cur.complete&&cur.naturalWidth&&sc.scrollTop+sc.clientHeight>=sc.scrollHeight-24){if(!st[i].b){st[i].b=true;upd()}}}
  function show(k){
    i=k;err='';clearTimeout(tm);
    const img=cur=h('img',{src:P[k],alt:posterTopics[k],tabindex:'0',role:'button','aria-pressed':'false'})
    img.onclick=e=>{
      if(!img.naturalWidth)return
      const port=sc.getBoundingClientRect(),before=img.getBoundingClientRect()
      const x=e.detail?e.clientX:port.left+port.width/2
      const y=e.detail?e.clientY:Math.min(before.bottom,port.top+port.height/2)
      const u=(x-before.left)/before.width,v=(y-before.top)/before.height
      img.setAttribute('aria-pressed',String(img.classList.toggle('zoom')))
      const after=img.getBoundingClientRect()
      sc.scrollLeft+=after.left+after.width*u-x
      sc.scrollTop+=after.top+after.height*v-y
      chk();upd()
    }
    img.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();img.click()}}
    img.onload=()=>{
      if(closed||cur!==img)return
      readTimer();chk();upd()
    }
    img.onerror=()=>{
      if(closed||cur!==img)return
      const fallback='/assets/images/poster-'+(k+1)+'.jpg'
      if(img.getAttribute('src')!==fallback){img.src=fallback;return}
      err='Poster belum bisa dibuka.'
      sc.replaceChildren(h('button',{class:'btn',onclick:()=>show(k)},'Coba lagi'));upd()
    }
    sc.replaceChildren(cur);sc.scrollTop=0;
    sc.scrollLeft=0
    upd();chk();
  }
  function readTimer(){
    clearTimeout(tm)
    if(!document.hidden&&cur?.naturalWidth&&!st[i].t)tm=setTimeout(()=>{st[i].t=true;upd()},4000)
  }
  function close(){
    if(closed)return
    closed=true;clearTimeout(tm)
    removeEventListener('resize',chk)
    document.removeEventListener('visibilitychange',readTimer)
    document.removeEventListener('keydown',keyboard)
    if(document.fullscreenElement===wrap)document.exitFullscreen().catch(()=>{})
    wrap.remove();root.inert=false;document.body.classList.remove('is-locked')
    if(opener?.isConnected)opener.focus({preventScroll:true})
    cleanup=cleanup.filter(fn=>fn!==close)
  }
  document.addEventListener('visibilitychange',readTimer)
  cleanup.push(close)
  const keyboard=e=>{
    if(e.key==='Escape'&&!required){close();return}
    if(e.key!=='Tab')return
    const controls=[...wrap.querySelectorAll('button:enabled:not(.hide),[tabindex="0"]')]
    const edge=e.shiftKey?controls[0]:controls.at(-1)
    if(document.activeElement===edge||document.activeElement===wrap){
      e.preventDefault();(e.shiftKey?controls.at(-1):controls[0]).focus()
    }
  }
  document.addEventListener('keydown',keyboard)
  sc.addEventListener('scroll',chk);addEventListener('resize',chk);
  prv.onclick=()=>{show(i-1);sc.focus({preventScroll:true})}
  nxt.onclick=async()=>{
    if(i<n-1){show(i+1);sc.focus({preventScroll:true});return}
    if(!required)return;
    busy=true;nxt.disabled=true;
    const ok=await done();
    if(ok===false){busy=false;err='Belum bisa dilanjutkan. Periksa koneksi, lalu coba lagi.';upd()}else close();
  };
  cls.onclick=close;
  if(!document.fullscreenEnabled)fs.classList.add('hide');
  fs.onclick=async()=>{
    try{await(document.fullscreenElement?document.exitFullscreen():wrap.requestFullscreen())}
    catch{err='Layar penuh tidak tersedia di browser ini.';upd()}
  }
  wrap.append(reefScene(),h('div',{class:'vbar'},title,topic,fs,zoom,...(required?[]:[cls])),dots,sc,h('div',{class:'vfoot'},hint,h('div',{class:'vrow'},prv,nxt)));
  root.inert=true;document.body.classList.add('is-locked')
  show(start);queueMicrotask(()=>wrap.focus({preventScroll:true}));return wrap;
}

function posterTab(main){
  main.append(bar('Poster','Ketuk poster untuk melihat layar penuh'),h('div',{class:'pgrid'},...A.posters.map((p,k)=>h('button',{type:'button',class:'pth','aria-label':'Buka poster '+(k+1),onclick:()=>document.body.append(viewer({required:false,start:k}))},h('img',{src:p,alt:'',loading:'lazy'})))))
}

async function gatePage(){
  root.replaceChildren(loadingBlock('Menyiapkan poster…'));

  document.body.append(viewer({required:true,done:async()=>{
    const r=await api('finish_gate',{});
    if(r.error||r.data!==true)return false;
    gateOk=true;go(home(),true);return true}}));
}
