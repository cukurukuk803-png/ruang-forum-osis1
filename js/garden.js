'use strict'

function flowerGarden(){
 const field=h('div',{class:'field-bed'},h('i'),h('i'))
 const group=h('div',{class:'garden','aria-hidden':'true'},h('div',{class:'shore'}),field)
 const preference=matchMedia('(prefers-reduced-motion:reduce)')
 let renderer,loading=false,closed=false,visible=false
 let frame=0,elapsed=0,stamp=0,wind=.4,aim=.4
 const active=()=>!closed&&visible&&!document.hidden&&!preference.matches
 function tick(now){
   frame=0
   if(!active()||!renderer)return
   if(now-stamp>31){
     elapsed+=Math.min(.055,(now-stamp)/1000)
     stamp=now
     wind+=(aim-wind)*.045
     renderer.tick(elapsed,wind)
   }
   frame=requestAnimationFrame(tick)
 }
 async function sync(){
   if(!active()){
     cancelAnimationFrame(frame)
     frame=0
     if(preference.matches){renderer?.dispose();renderer=null}
     return
   }
   if(!renderer&&!loading&&!navigator.connection?.saveData&&!(navigator.deviceMemory<=2)){
     loading=true
     try{
       const {createOcean}=await import('/js/ocean.js')
       if(!active())return
       const ocean=await createOcean(group)
       if(closed||preference.matches){ocean.dispose();return}
       renderer=ocean
       renderer.resize()
     }catch{
       // CSS waves and the Blender flower renders stay visible without WebGL.
       group.classList.remove('modeled')
     }finally{loading=false}
   }
   if(active()&&renderer&&!frame)frame=requestAnimationFrame(tick)
 }
 const watch=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()})
 const resize=new ResizeObserver(()=>renderer?.resize())
 const breeze=e=>{
   if(!active())return
   aim=Math.max(-1.2,Math.min(1.2,(e.clientX/innerWidth-.5)*2.8))
   group.style.setProperty('--wind',(aim*5).toFixed(1)+'deg')
 }
 watch.observe(group)
 resize.observe(group)
 preference.addEventListener('change',sync)
 document.addEventListener('visibilitychange',sync)
 window.addEventListener('pointermove',breeze,{passive:true})
 window.addEventListener('pointerdown',breeze,{passive:true})
 cleanup.push(()=>{
   closed=true
   watch.disconnect()
   resize.disconnect()
   cancelAnimationFrame(frame)
   renderer?.dispose()
   preference.removeEventListener('change',sync)
   document.removeEventListener('visibilitychange',sync)
   window.removeEventListener('pointermove',breeze)
   window.removeEventListener('pointerdown',breeze)
 })
 return group
}
