'use strict';
function viewer({required,start=0,done}){
  const P=A.posters,n=P.length,st=P.map(()=>({b:false,t:false}));let i=start,tm,cur=null,err='';
  const wrap=h('div',{class:'viewer',role:'dialog','aria-modal':'true','aria-label':'Poster edukasi'}),
    title=h('b'),dots=h('div',{class:'vdots'},...P.map(()=>h('i'))),sc=h('div',{class:'vscroll'}),hint=h('p',{class:'vhint',role:'status'}),
    prv=h('button',{class:'btn',type:'button'},'Kembali'),nxt=h('button',{class:'btn y',type:'button'}),
    fs=h('button',{class:'btn',type:'button','aria-label':'Layar penuh'},'⤢ Layar penuh'),cls=h('button',{class:'btn',type:'button'},'✕ Tutup');
  function upd(){
    const s=st[i],last=i===n-1;
    [...dots.children].forEach((d,k)=>d.className=k===i?'cur':st[k].b&&st[k].t?'ok':'');
    title.textContent=`Poster ${i+1} dari ${n}`;prv.disabled=i===0;
    nxt.textContent=last?(required?'Selesai & lanjut':'Poster terakhir'):'Poster berikutnya';
    nxt.disabled=required?!(s.b&&s.t):last;
    hint.textContent=err||(!required?'Ketuk poster untuk memperbesar.':!s.b?'Gulir poster sampai paling bawah untuk melanjutkan.':!s.t?'Baca dulu sebentar…':'Poster ini sudah selesai dilihat ✓');
  }
  function chk(){if(cur&&cur.complete&&cur.naturalWidth&&sc.scrollTop+sc.clientHeight>=sc.scrollHeight-24)st[i].b=true;upd()}
  function show(k){
    i=k;err='';clearTimeout(tm);
    cur=h('img',{src:P[k],alt:'Poster edukasi '+(k+1)});cur.onclick=()=>{cur.classList.toggle('zoom');chk()};cur.onload=chk;cur.onerror=()=>{if(!cur.src.endsWith('poster-'+(k+1)+'.jpg'))cur.src='/assets/images/poster-'+(k+1)+'.jpg'};
    sc.replaceChildren(cur);sc.scrollTop=0;
    if(!st[k].t)tm=setTimeout(()=>{st[k].t=true;upd()},4000);
    upd();chk();
  }
  function close(){clearTimeout(tm);removeEventListener('resize',chk);try{document.fullscreenElement&&document.exitFullscreen()}catch{}wrap.remove()}
  sc.addEventListener('scroll',chk);addEventListener('resize',chk);
  prv.onclick=()=>show(i-1);
  nxt.onclick=async()=>{
    if(i<n-1)return show(i+1);
    if(!required)return;
    nxt.disabled=true;
    const ok=await done();
    if(ok===false){err='Belum bisa dilanjutkan. Periksa koneksi, lalu coba lagi.';upd()}else close();
  };
  cls.onclick=close;
  if(!document.fullscreenEnabled)fs.classList.add('hide');
  fs.onclick=()=>{try{document.fullscreenElement?document.exitFullscreen():wrap.requestFullscreen()}catch{}};
  wrap.append(h('div',{class:'vbar'},title,fs,...(required?[]:[cls])),dots,sc,h('div',{class:'vfoot'},hint,h('div',{class:'vrow'},prv,nxt)));
  show(start);return wrap;
}

function posterTab(main){
  main.append(bar('Poster','Ketuk poster untuk melihat layar penuh'),h('div',{class:'pgrid'},...A.posters.map((p,k)=>h('button',{type:'button',class:'pth','aria-label':'Buka poster '+(k+1),onclick:()=>document.body.append(viewer({required:false,start:k}))},h('img',{src:p,alt:'',loading:'lazy'})))))
}

async function gatePage(){
  root.replaceChildren(h('div',{class:'center'},h('div',{class:'spin'})));
  if(location.pathname!=='/poster-wajib')return;
  document.body.append(viewer({required:true,done:async()=>{
    const r=await api('finish_gate',{});
    if(r.error||r.data!==true)return false;
    gateOk=true;go(home(),true);return true}}));
}
