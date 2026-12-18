'use strict'
const MOTION=(()=>{
 const rm=matchMedia('(prefers-reduced-motion: reduce)')
 const reduced=()=>rm.matches
 let observer
 function reset(){
   observer?.disconnect();observer=null
 }
 function init(){
   const update=()=>{
     document.documentElement.classList.toggle('js-motion',!reduced())
     if(reduced()){
       reset()
       root.querySelectorAll('.rv').forEach(el=>el.classList.add('in'))
       root.getAnimations({subtree:true}).forEach(a=>a.cancel())
     }
   }
   update()
   rm.addEventListener('change',update)
 }
 function stagger(items,step=.06,max=5){
   if(reduced()||!window.IntersectionObserver)return
   observer??=new IntersectionObserver(entries=>{
     for(const {target,isIntersecting} of entries)if(isIntersecting){
       target.classList.add('in')
       observer?.unobserve(target)
     }
   },{rootMargin:'30px'})
   items.forEach((el,i)=>{
     if(!el.isConnected)return
     el.classList.add('rv')
     el.style.transitionDelay=Math.min(i,max)*step+'s'
     observer.observe(el)
   })
 }
 function reveal(container){stagger([...container.querySelectorAll('.rv')])}
 return {init,reveal,stagger,reduced,reset}
})()
