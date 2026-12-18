'use strict';
function chat(o){
  const seen=new Set(),list=h('div',{class:'msgs',role:'log','aria-live':'polite'}),typ=h('div',{class:'typing','aria-live':'polite'}),
    fresh=h('button',{class:'fresh hide',type:'button',onclick:()=>list.scrollTop=list.scrollHeight},'Pesan baru ↓'),
    er=h('p',{class:'err ce',role:'alert'}),
    ta=h('textarea',{rows:1,maxlength:o.max||1000,'aria-label':'Pesan',placeholder:'Tulis pesan…'}),
    form=h('form',{class:'composer'},ta,h('button',{class:'btn p',type:'submit'},'Kirim')),
    empty=h('div',{class:'empty'},h('b',{},'Belum ada pesan'),h('p',{},'Mulai percakapan dengan mengirim pesan pertama.')),
    box=h('div',{class:'chat'},...(o.top?[o.top]:[]),list,fresh,typ,er,form);
  let last=null,live=false,sending=0;const late=[];list.append(empty);
  const near=()=>list.scrollHeight-list.scrollTop-list.clientHeight<80;
  list.onscroll=()=>{if(near())fresh.classList.add('hide')};
  function add(m){
    if(seen.has(m.id))return;seen.add(m.id);const stick=near(),mine=o.mine(m);empty.remove();
    const who=o.who(m),gap=!last||last.who!==who||new Date(m.created_at)-last.t>3e5;last={who,t:new Date(m.created_at)};
    const el=h('div',{class:'m'+(mine?' mine':''),'data-id':m.id});
    if(gap)el.append(h('div',{class:'meta'},h('b',{},mine?'Kamu':who),m.is_anon?h('span',{class:'tag'},'Anonim'):null,hm(m.created_at)));
    el.append(h('div',{class:'bub'},readable(m.body,420)));list.append(el);
    if(live&&!mine){if(sending)late.push(el);else snd('in')}
    if(mine||stick)list.scrollTop=list.scrollHeight;else fresh.classList.remove('hide');
  }
  const path='chat/'+o.tkey
  let lt=0,stopped=false,timer,readId=0
  async function refresh(){
    if(!document.hidden)try{
      const {rows,peers}=await read(path)
      if(stopped)return
      rows.forEach(add);live=true
      typ.textContent=peers.length?peers.slice(0,3).join(', ')+' sedang mengetik…':''
      const id=rows.at(-1)?.id
      if(id>readId&&near()&&!isAdmin&&o.tkey!=='public'&&!(await api(path+'/read',{id})).error)readId=id
    }catch(x){typ.textContent=msg(x)}
    if(!stopped)timer=setTimeout(refresh,2000)
  }
  refresh()
  cleanup.push(()=>{stopped=true;clearTimeout(timer)})
  ta.addEventListener('input',()=>{ta.style.height='auto';ta.style.height=Math.min(ta.scrollHeight,120)+'px';
    if(Date.now()-lt>2000&&ta.value.trim()){lt=Date.now();api(path+'/typing',{})}});
  ta.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&matchMedia('(min-width:900px)').matches){e.preventDefault();form.requestSubmit()}});
  form.onsubmit=async e=>{e.preventDefault();const t=ta.value.trim();if(!t)return;er.textContent='';form.lastChild.disabled=true;sending++;
    try{const {data:m,error}=await api(path,{text:t});if(error)throw error;snd('send');ta.value='';ta.style.height='auto';if(m)add(m)}catch(x){er.textContent='Pesan gagal terkirim. '+msg(x)}finally{form.lastChild.disabled=false;sending--;if(!sending&&late.length){const l=late.splice(0);setTimeout(()=>{if(l.some(x=>!x.classList.contains('mine')))snd('in')},0)}}};
  return{box,add,mark:id=>list.querySelector(`[data-id="${id}"]`)?.classList.add('mine')};
}
const myName=()=>me?.is_anon?'Anonim':(me?.name||'Admin');

function pub(main){
  const c=chat({tkey:'public',mine:m=>m.mine,who:m=>m.author_name+(m.author_class?' · '+m.author_class:'')})
  main.append(bar('Obrolan Publik','Terbuka untuk siswa SMP Kota Mataram'),c.box);
}

function convChat(conv,asAdmin,label,top){
  const c=chat({tkey:conv,top,max:2000,mine:m=>m.from_admin===asAdmin,who:m=>m.from_admin?'Admin':label||'Kamu'})
  return c.box}

async function priv(main){
  main.append(bar('Pesan Privat','Hanya kamu dan admin OSIS yang dapat membaca percakapan ini'));
  const r=await api('my_conversation');
  if(r.error)return main.append(h('div',{class:'center'},h('p',{},msg(r.error)),h('button',{class:'btn p',type:'button',onclick:()=>route()},'Coba lagi')));
  main.append(convChat(r.data,false,null,h('details',{class:'notice'},h('summary',{},'Butuh bantuan segera?'),
    h('p',{},'Jika kamu merasa dalam bahaya atau sangat tertekan, segera hubungi orang dewasa yang kamu percaya: orang tua/wali, guru, atau konselor sekolah. Jika ada bahaya langsung, hubungi layanan darurat setempat. Pesan di sini belum tentu dibaca seketika; menulis di sini tidak berarti laporan sudah dikirim ke pihak mana pun.'))))
}
