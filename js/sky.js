'use strict'
// Blender passes retain depth and lighting on phones without WebGL.
function skyScene(live=false){
 const scene=h('div',{class:'daylight','aria-hidden':'true'},
   h('i',{class:'orb'}),h('i',{class:'mist'}),h('i',{class:'mist east'}),
   h('div',{class:'flight'},...Array.from({length:3},()=>h('i'))))
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 if(live&&!navigator.connection?.saveData&&!(navigator.deviceMemory<=2)){
   let controller
   const update=()=>{
     controller?.abort()
     if(reduced.matches)return
     const run=controller=new AbortController()
     const {signal}=controller
     import('/js/flock.js').then(m=>!signal.aborted&&m.mountFlock(scene.querySelector('.flight'),signal)).catch(()=>run.abort())
   }
   update()
   reduced.addEventListener('change',update)
   cleanup.push(()=>{controller?.abort();reduced.removeEventListener('change',update)})
 }
 const move=e=>{
   if(reduced.matches)return
   const wind=(e.clientX/innerWidth-.5)*36
   scene.style.setProperty('--wind',wind+'px')
 }
 addEventListener('pointerdown',move,{passive:true})
 addEventListener('pointermove',move,{passive:true})
 cleanup.push(()=>{
   removeEventListener('pointermove',move)
   removeEventListener('pointerdown',move)
 })
 return scene
}
