'use strict'

// Share the measured capability between the garden and the light sculpture.
let lightGraphics=false
function flowerGarden(){
 const field=h('div',{class:'field-bed'},h('i'),h('i'))
 const group=h('div',{class:'garden','aria-hidden':'true'},h('div',{class:'shore'}),field)
 const preference=matchMedia('(prefers-reduced-motion:reduce)')
 let renderer,failed=false,loading=false,closed=false,visible=false
 let slowFrames=0,frame=0,elapsed=0,stamp=0,wind=.4,aim=.4
 const active=()=>!closed&&visible&&!document.hidden&&!preference.matches
 function tick(now){
   frame=0
   if(!active()||!renderer)return
   if(now-stamp>=14){
     // Ignore one-off stalls. Several sustained slow frames should not block input.
     if(stamp&&now-stamp>76)slowFrames++
     else slowFrames=Math.max(0,slowFrames-2)
     if(slowFrames>=14){
       failed=lightGraphics=true
       renderer.dispose();renderer=null
       return
     }
     const dt=stamp?Math.min(.09,(now-stamp)/1000):1/60
     elapsed+=dt
     stamp=now
     wind+=(aim-wind)*(1-Math.exp(-dt*3.4))
     renderer.tick(elapsed,wind,dt)
   }
   frame=requestAnimationFrame(tick)
 }
 async function sync(){
   group.closest('.coast')?.classList.toggle('resting',!active())
   if(!active()){
     stamp=0
     cancelAnimationFrame(frame)
     frame=0
     if(preference.matches){renderer?.dispose();renderer=null}
     return
   }
   if(!renderer&&!failed&&!lightGraphics&&!loading&&!navigator.connection?.saveData&&!(navigator.deviceMemory<=2)){
     loading=true
     let context
     try{
       // Let the first paint and the heading settle before parsing Three.js.
       await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
       if(!active())return
       const canvas=document.createElement('canvas')
       context=canvas.getContext('webgl2',{alpha:true,antialias:true,failIfMajorPerformanceCaveat:true})
       if(!context){failed=lightGraphics=true;return}
       const {createOcean}=await import('/js/ocean.js')
       if(!active())return
       const ocean=await createOcean(group,canvas,context)
       context=null
       if(closed||preference.matches){ocean.dispose();return}
       renderer=ocean
       renderer.resize()
     }catch(error){
       if(DEBUG)console.warn('Taman 3D',error)
       failed=true
       // CSS waves and the Blender flower renders stay visible without WebGL.
       group.classList.remove('modeled')
     }finally{
       context?.getExtension('WEBGL_lose_context')?.loseContext()
       loading=false
     }
   }
   if(active()&&renderer&&!frame)frame=requestAnimationFrame(tick)
 }
 const lost=()=>{failed=true;cancelAnimationFrame(frame);renderer=null}
 group.addEventListener('webglcontextlost',lost,true)
 const watch=new IntersectionObserver(entries=>{visible=entries.at(-1).isIntersecting;sync()})
 const resize=new ResizeObserver(()=>renderer?.resize())
 const breeze=e=>{
   if(!active()||!group.contains(e.target)&&!group.parentElement?.contains(e.target))return
   aim=Math.max(-1.2,Math.min(1.2,(e.clientX/innerWidth-.5)*2.8))
   group.style.setProperty('--wind',(aim*5).toFixed(1)+'deg')
 }
 const mountFrame=requestAnimationFrame(()=>watch.observe(group))
 resize.observe(group)
 preference.addEventListener('change',sync)
 document.addEventListener('visibilitychange',sync)
 window.addEventListener('pointermove',breeze,{passive:true})
 window.addEventListener('pointerdown',breeze,{passive:true})
 cleanup.push(()=>{
   closed=true
   cancelAnimationFrame(mountFrame)
   watch.disconnect()
   group.removeEventListener('webglcontextlost',lost,true)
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
