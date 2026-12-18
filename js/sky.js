'use strict'
// Blender passes retain depth and lighting on phones without WebGL.
function skyScene(live=false){
 const scene=h('div',{class:'daylight','aria-hidden':'true'},
   h('i',{class:'orb'}),h('i',{class:'mist'}),h('i',{class:'mist east'}),
   h('div',{class:'flight'},...Array.from({length:3},()=>h('i'))))
 followLandscape(scene)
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

// The water depth follows the local scroll container, never the page behind it.
function reefScene(){
 return h('div',{class:'lagoon','aria-hidden':'true'},
   h('i',{class:'shoal'}),h('i',{class:'shoal far'}),
   ...Array.from({length:6},()=>h('i',{class:'pearl'})))
}
function followLandscape(scene){
 let frame=0
 function update(){
   frame=0
   if(!scene.isConnected||MOTION.reduced())return
   const depth=Math.min(1,scrollY/Math.max(1,innerHeight))
   scene.style.setProperty('--distance',depth*54+'px')
 }
 const track=()=>{if(!frame)frame=requestAnimationFrame(update)}
 addEventListener('scroll',track,{passive:true})
 cleanup.push(()=>{removeEventListener('scroll',track);cancelAnimationFrame(frame)})
}

// A tap in the scenery makes the nearest fish dart away and releases bubbles.
document.addEventListener('pointerdown',event=>{
 if(MOTION.reduced()||event.target.closest('a,button,input,textarea,summary,.m,.vscroll img'))return
 const host=event.target.closest('.page-top,.app,.viewer,.lost')
 const water=host?.querySelector('.lagoon')
 if(!water)return
 const rect=water.getBoundingClientRect()
 const x=event.clientX-rect.left,y=event.clientY-rect.top
 const fish=water.querySelector(x>rect.width/2?'.far':'.shoal')
 fish.animate([{translate:'0 0'},{translate:(x>rect.width/2?'-':'')+'38px -24px',offset:.35},{translate:'0 0'}],
   {duration:1100,easing:'ease-out'})
 for(let i=0;i<5;i++){
   const bubble=h('i',{class:'pearl burst'})
   bubble.style.left=x+'px'
   bubble.style.top=y+'px'
   water.append(bubble)
   const motion=bubble.animate([{transform:'scale(.25)',opacity:.9},
     {transform:'translate('+(i-2)*19+'px,-'+(60+Math.random()*72)+'px) scale(1.25)',opacity:0}],
     {duration:640+i*93,easing:'ease-out',fill:'forwards'})
   motion.onfinish=motion.oncancel=()=>bubble.remove()
 }
},{passive:true})
