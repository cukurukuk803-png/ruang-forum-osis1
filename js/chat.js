'use strict'
// In-memory only. The session boundary in lib.js clears all drafts.
const drafts=new Map()
function sendKey(){
 if(crypto.randomUUID)return crypto.randomUUID()
 return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{
   const n=crypto.getRandomValues(new Uint8Array(1))[0]
   return (c==='x'?n&15:(n&3)|8).toString(16)
 })
}

function chat({room,asAdmin=false,label,top,onSent}){
 const pub=room==='public',max=pub?1000:2000,path='chat/'+room
 const history=h('div',{class:'msgs',tabindex:'0',role:'log','aria-label':'Riwayat pesan','aria-live':'off'},loadingBlock('Memuat pesan…'))
 const typing=h('div',{class:'typing',role:'status'})
 const fresh=h('button',{class:'fresh',type:'button',hidden:'',onclick:bottom},'Pesan baru ↓')
 const status=h('p',{class:'send-state',role:'status'})
 const error=h('div',{class:'err',role:'alert'})
 const input=h('textarea',{rows:1,maxlength:max,'aria-label':'Pesan',placeholder:pub?'Bagikan cerita…':'Tulis pesan…'})
 const button=h('button',{class:'btn b',type:'submit'},'Kirim',ico('arrow'))
 const form=h('form',{class:'composer'},input,button)
 const box=h('section',{class:'chat','aria-label':pub?'Ruang publik':'Ruang privat'},top,
   h('div',{class:'stream'},history,fresh),typing,error,status,form)
 const seen=new Map()
 let active=true,pinned=true,loaded=false,sending=false,reading=false,fetching=false
 let timer,lt=0,readId=0,lastReply=0
 let draft=drafts.get(room)
 input.value=draft?.value||''
 function size(){
   input.style.height='auto'
   input.style.height=input.scrollHeight+'px'
   button.disabled=sending||!input.value.trim()
 }
 function bottom(){
   history.scrollTop=history.scrollHeight
   pinned=true
   fresh.hidden=true
   markRead()
 }
 function near(){return history.scrollHeight-history.scrollTop-history.clientHeight<56}
 history.onscroll=()=>{
   if(!MOTION.reduced()){
     const depth=history.scrollTop/Math.max(1,history.scrollHeight-history.clientHeight)
     box.closest('.app')?.style.setProperty('--dive',Math.round(42*depth)+'px')
   }
   pinned=near()
   if(pinned){fresh.hidden=true;markRead()}
 }
 async function markRead(){
   if(pub||asAdmin||!active||document.hidden||!pinned||reading||readId>=lastReply)return
   reading=true
   const id=lastReply
   if(!(await api(path+'/read',{id})).error)readId=id
   reading=false
 }
 function dateLabel(date){
   const today=Date.now(),yesterday=today-86400000
   return date===fmtDate(today)?'Hari ini':date===fmtDate(yesterday)?'Kemarin':date
 }
 function insert(m,ownSend=false){
   if(seen.has(m.id)){if(ownSend)bottom();return false}
   history.querySelector('.empty')?.remove()
   const mine=pub?m.mine:m.from_admin===asAdmin
   const who=mine?(asAdmin?'Kamu · Admin OSIS':pub&&m.is_anon?'Kamu · Anonim':'Kamu')
     :pub?[m.author_name,m.author_class].filter(Boolean).join(' · '):m.from_admin?'Admin OSIS':label
   const anon=pub?m.is_anon:!m.from_admin&&label?.startsWith('Anonim ·')
   const day=fmtDate(m.created_at)
   const header=h('div',{class:'meta'},h('b',{},who),h('time',{datetime:m.created_at},hm(m.created_at)))
   const row=h('div',{class:'m'+(mine?' mine':'')+(m.from_admin?' from-admin':'')+(anon?' anon':''),
     'data-id':m.id,'data-date':day},header,h('div',{class:'bub'},readable(m.body,420)))
   const next=Number(history.lastElementChild?.dataset.id)>m.id?[...seen.values()].find(el=>Number(el.dataset.id)>m.id):null
   // A POST acknowledgement may overtake a poll. Keep the log in server order.
   history.insertBefore(row,next||null)
   if(next){
     seen.set(m.id,row)
     const sorted=[...seen.entries()].sort(([a],[b])=>a-b)
     seen.clear()
     for(const [id,el] of sorted)seen.set(id,el)
   }else seen.set(m.id,row)
   const divider=el=>{
     if(!el)return
     const day=el.dataset.date
     const isNew=el.previousElementSibling?.dataset.date!==day
     if(isNew&&!el.querySelector('.day'))el.prepend(h('span',{class:'day'},dateLabel(day)))
     if(!isNew)el.querySelector('.day')?.remove()
   }
   divider(row);divider(next)
   if(!pub&&m.from_admin)lastReply=Math.max(lastReply,m.id)
   if(loaded&&!mine&&!pinned)fresh.hidden=false
   if(loaded&&pinned&&!MOTION.reduced())row.animate([{opacity:.4,transform:'translateY(5px)'},{}],{duration:180,easing:'ease-out'})
   return !mine
 }
 function feedback(text){if(typing.textContent!==text)typing.textContent=text}
 async function refresh(){
   clearTimeout(timer)
   if(!active||fetching||document.hidden)return
   fetching=true
   try{
     const {rows,peers}=await read(path)
     if(!active||document.hidden)return
     let incoming=false
     for(const row of rows)if(insert(row))incoming=true
     if(!loaded&&!seen.size)history.replaceChildren(h('div',{class:'empty'},ico(pub?'chat':'lock'),
       h('b',{},'Belum ada pesan'),h('p',{},pub?'Sapa teman-teman dengan cerita pertamamu.':'Mulai saat kamu siap bercerita.')))
     if(incoming&&loaded)snd('in')
     loaded=true
     history.setAttribute('aria-live','polite')
     if(pinned)bottom()
     feedback(peers.length?peers.slice(0,3).join(', ')+' sedang mengetik…':'')
   }catch(e){
     if(!active)return
     if(!loaded&&!seen.size)history.replaceChildren(retryBlock(e,refresh))
     feedback('Koneksi terputus. Mencoba lagi…')
   }finally{
     fetching=false
     if(active&&!document.hidden)timer=setTimeout(refresh,2000)
   }
 }
 input.oninput=()=>{
   draft={value:input.value,key:sendKey()}
   drafts.set(room,draft)
   if(!sending){error.replaceChildren();status.textContent=''}
   size()
   if(Date.now()-lt>2000&&input.value.trim()){lt=Date.now();api(path+'/typing',{})}
 }
 input.onkeydown=e=>{
   if(e.key==='Enter'&&!e.isComposing&&!e.shiftKey&&matchMedia('(min-width:900px) and (pointer:fine)').matches){
     e.preventDefault()
     if(!button.disabled)form.requestSubmit()
   }
 }
 button.onpointerdown=e=>{if(document.activeElement===input)e.preventDefault()}
 form.onsubmit=e=>{
   e.preventDefault()
   if(!input.value.trim())return
   send(draft||{value:input.value,key:sendKey()})
 }
 async function send(sent){
   if(sending)return
   sending=true;button.disabled=true
   error.replaceChildren();status.textContent='Mengirim…'
   const {data,error:failure}=await api(path,{text:sent.value.trim(),key:sent.key})
   if(!failure&&drafts.get(room)===sent)drafts.delete(room)
   if(!active)return
   sending=false
   if(failure){
     status.textContent=''
     error.replaceChildren(h('span',{},'Belum terkirim. '+msg(failure)),h('button',{type:'button',onclick:()=>send(sent)},'Coba lagi'))
   }else{
     if(draft===sent){input.value='';draft=null}
     insert(data,true);bottom();snd('send');onSent?.()
     status.textContent='Terkirim'
   }
   size()
 }
 const resize=new ResizeObserver(()=>{if(pinned)bottom()})
 resize.observe(history)
 const init=requestAnimationFrame(()=>{size();if(pinned)bottom()})
 document.addEventListener('visibilitychange',refresh)
 window.addEventListener('online',refresh)
 refresh()
 return {box,relabel(value){label=value;history.querySelectorAll('.m:not(.mine) b').forEach(el=>el.textContent=value)},stop(){
   active=false;clearTimeout(timer);cancelAnimationFrame(init);resize.disconnect()
   document.removeEventListener('visibilitychange',refresh)
   window.removeEventListener('online',refresh)
 }}
}

function pub(main){
 const c=chat({room:'public'})
 main.append(bar('Obrolan publik','Siapa pun bisa membaca, termasuk pengunjung tanpa akun.'),c.box)
 cleanup.push(c.stop)
}
async function priv(main){
 const loading=loadingBlock('Membuka percakapan…')
 main.append(bar('Pesan privat','Hanya kamu dan pengurus OSIS yang bisa membaca.'),loading)
 const r=await api('my_conversation')
 if(!main.isConnected)return
 if(r.error)return loading.replaceWith(retryBlock(r.error))
 const c=chat({room:r.data,top:h('details',{class:'notice'},h('summary',{},'Butuh bantuan segera?'),
   h('p',{},'Jika kamu merasa dalam bahaya atau sangat tertekan, segera hubungi orang dewasa yang kamu percaya, seperti orang tua, wali, guru, atau konselor sekolah. Jika ada bahaya langsung, hubungi layanan darurat setempat. Pesan ini belum tentu langsung dibaca dan tidak otomatis menjadi laporan.'))})
 loading.replaceWith(c.box)
 cleanup.push(c.stop)
}
