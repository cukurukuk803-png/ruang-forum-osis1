'use strict'
// One independent pendulum per fixture. The shade hangs upright at its hinge.
function pendants(count=4){
 const group=h('div',{class:'pendants'})
 const lamps=[]
 for(let i=0;i<count;i++){
   const cord=h('span',{class:'cord'})
   const shade=h('button',{class:'shade',type:'button',title:'Geser lentera atau ketuk untuk mengayun','aria-label':'Ayunkan lentera '+(i+1)},h('span',{class:'paper'}),h('span',{class:'fringe'}))
   const anchor=h('div',{class:'fixture f'+i},cord,shade)
   group.append(anchor)
   lamps.push({anchor,shade,cord,angle:0,speed:0,held:false,index:i})
 }
 let frame=0,last=0,closed=false,renderer,requested=false
 const reduced=MOTION.reduced
 const clamp=(v,limit)=>Math.max(-limit,Math.min(limit,v))
 function measure(){
   const width=group.clientWidth
   for(const lamp of lamps){
     lamp.length=lamp.anchor.offsetHeight
     lamp.size=lamp.shade.offsetWidth
     lamp.max=Math.asin(Math.min(.78,width*.095/Math.max(1,lamp.length)))
   }
   renderer?.resize()
   paint()
 }
 function paint(){
   for(const l of lamps){
     l.x=l.length*Math.sin(l.angle)
     l.y=l.length*Math.cos(l.angle)
     l.cord.style.transform='rotate('+(-l.angle)+'rad)'
     l.shade.style.transform='translate3d('+l.x+'px,'+l.y+'px,0)'
     l.shade.style.setProperty('--tilt',clamp(-l.speed*.1,.22)+'rad')
   }
   renderer?.draw()
 }
 function step(now){
   frame=0
   const dt=Math.min(.032,(now-last)/1000)
   last=now
   let moving=false
   for(const l of lamps){
     if(l.held)continue
     if(reduced()||Math.abs(l.angle)+Math.abs(l.speed)<.004){l.angle=l.speed=0;continue}
     l.speed-=((4700/Math.max(72,l.length))*Math.sin(l.angle)+1.85*l.speed)*dt
     l.angle+=l.speed*dt
     if(Math.abs(l.angle)>l.max){l.angle=clamp(l.angle,l.max);l.speed*=-.32}
     moving=true
   }
   paint()
   if(moving)frame=requestAnimationFrame(step)
 }
 function wake(){
   if(!frame){last=performance.now();frame=requestAnimationFrame(step)}
 }
 async function models(){
   if(requested||closed||reduced()||navigator.connection?.saveData||navigator.deviceMemory<=2)return
   requested=true
   try{
     const {createShades}=await import('/js/shades.js')
     if(closed)return
     renderer=await createShades(group,lamps)
     if(closed||reduced())return renderer.dispose()
     resume()
     measure()
   }catch{group.classList.remove('modeled')}
 }
 for(const l of lamps){
   const b=l.shade
   b.onpointerdown=e=>{
     if(e.button!==0||l.held)return
     b.setPointerCapture(e.pointerId)
     l.held=true;l.start=e.clientX;l.initial=l.x;l.prev=e.timeStamp;l.speed=0;l.moved=false
     models()
   }
   b.onpointermove=e=>{
     if(!l.held||!b.hasPointerCapture(e.pointerId))return
     const delta=e.clientX-l.start
     if(Math.abs(delta)>3)l.moved=true
     const angle=clamp(Math.asin(clamp((l.initial+delta)/l.length,.98)),l.max)
     l.speed=clamp((angle-l.angle)*1000/Math.max(12,e.timeStamp-l.prev),2)
     aim=clamp(delta/70,1.2);l.angle=angle;l.prev=e.timeStamp
     paint()
   }
   b.onlostpointercapture=e=>{
     l.held=false
     if(e.timeStamp-l.prev>90)l.speed=0
     wake()
   }
   b.onclick=e=>{
     if(e.detail&&l.moved)return
     if(!reduced()){l.speed=(l.index%2?-1:1)*1.7;wake();models()}
     b.classList.toggle('lit')
   }
   b.onkeydown=e=>{
     if(!['ArrowLeft','ArrowRight'].includes(e.key)||reduced())return
     e.preventDefault();l.speed=e.key==='ArrowLeft'?-1.8:1.8;wake();models()
   }
 }
 let visible=false,timer=0,elapsed=0,stamp=0,wind=.4,aim=.4
 const pause=h('button',{class:'breeze',type:'button','aria-pressed':'false'},'Ⅱ  Jeda suasana')
 const field=h('div',{class:'field-bed','aria-hidden':'true'})
 field.append(h('i'),h('i'))
 group.append(h('div',{class:'shore'}),field,pause)
 const paused=()=>reduced()||group.classList.contains('paused')
 function tick(now){
   timer=0
   if(!visible||closed||paused()||document.hidden)return
   if(now-stamp>31){
     elapsed+=Math.min(.055,(now-stamp)/1000);stamp=now
     wind+=(aim-wind)*.045
     if(!frame)renderer?.tick(elapsed,wind)
   }
   timer=requestAnimationFrame(tick)
 }
 function resume(){
   if(!timer&&renderer&&!paused()&&visible&&!closed)timer=requestAnimationFrame(tick)
 }
 const watch=new IntersectionObserver(([e])=>{visible=e.isIntersecting;resume()})
 watch.observe(group)
 pause.onclick=()=>{
   const stopped=group.classList.toggle('paused')
   pause.textContent=stopped?'▶  Putar suasana':'Ⅱ  Jeda suasana'
   pause.setAttribute('aria-pressed',String(stopped))
   resume()
 }
 const breeze=e=>{
   if(paused()||!visible)return
   aim=clamp((e.clientX/innerWidth-.5)*2.8,1.2)
   group.style.setProperty('--wind',(aim*5).toFixed(1)+'deg')
   if(e.type==='pointerdown'){
     for(const l of lamps)if(!l.held)l.speed+=aim*.26
     wake()
   }
   models()
 }
 const change=()=>{if(reduced()){renderer?.dispose();renderer=null;requested=false}else resume()}
 const preference=matchMedia('(prefers-reduced-motion:reduce)')
 preference.addEventListener('change',change)
 document.addEventListener('visibilitychange',resume)
 window.addEventListener('pointermove',breeze,{passive:true})
 window.addEventListener('pointerdown',breeze,{passive:true})
 cleanup.push(()=>{
   watch.disconnect();cancelAnimationFrame(timer)
   document.removeEventListener('visibilitychange',resume)
   preference.removeEventListener('change',change)
   window.removeEventListener('pointermove',breeze)
   window.removeEventListener('pointerdown',breeze)
 })
 const observer=new ResizeObserver(measure)
 observer.observe(group)
 cleanup.push(()=>{closed=true;observer.disconnect();cancelAnimationFrame(frame);renderer?.dispose()})
 return group
}
