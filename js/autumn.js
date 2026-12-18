'use strict'
function autumnScene(){
 const rider=h('div',{class:'rider'})
 const wheel=x=>`<g transform="translate(${x} 141)"><g class="spokes"><circle r="34" stroke="#422536" stroke-width="5"/><circle r="30" stroke="#fff4da" stroke-width="2"/><g stroke="#855967" opacity=".7">${Array.from({length:10},(_,i)=>`<path transform="rotate(${18*i})" d="M-30 0H30"/>`).join('')}</g></g></g>`
 rider.innerHTML=`<svg viewBox="0 0 210 184" fill="none" stroke-linejoin="round" stroke-linecap="round">
  <ellipse cx="105" cy="177" rx="99" ry="5" fill="#984222" opacity=".22"/>
  ${wheel(44)}${wheel(166)}
  <path d="M44 141L84 93L101 143L44 141M101 143L149 97L84 93M166 141L144 76L132 76" stroke="#18658b" stroke-width="5"/>
  <path d="M74 91h21M132 76h10" stroke="#3c2634" stroke-width="7"/>
  <path d="M156 80h38l-6 22h-27z" fill="#b56227"/>
  <path d="M163 74q-16-19 9-5q-1-15 12-2q20-1 6 13h-27" fill="#ff872a"/>
  <path d="M80 47Q27 31 11 76Q29 57 57 66L80 58Z" fill="#df4023"/>
  <path d="M92 40Q51 57 74 87L105 80L111 51Z" fill="#275287"/>
  <path d="M94 46L114 72L138 76" stroke="#f9bf78" stroke-width="10"/>
  <path d="M93 44L111 68" stroke="#417bc0" stroke-width="14"/>
  <circle cx="96" cy="26" r="18" fill="#ffc58d"/>
  <path d="M82 42Q56 58 47 31Q63 40 73 20Q85 0 104 10Q116 13 115 23L94 23Q97 34 82 42" fill="#432537"/>
  <path d="M75 19Q81-1 100 6Q112 7 115 19Z" fill="#f48026"/><path d="M77 20h43" stroke="#e05723" stroke-width="4"/>
  <circle cx="107" cy="29" r="1.6" fill="#422536"/>
  <path d="M80 44L98 44" stroke="#df4023" stroke-width="8"/>
  <circle cx="101" cy="143" r="11" fill="#226288"/>
  <g class="legs"><path stroke="#382a47" stroke-width="12"/><path stroke="#fff3de" stroke-width="6"/><path stroke="#28365c" stroke-width="13"/><path stroke="#fff3de" stroke-width="6"/></g>
 </svg>`
 const scene=h('div',{class:'grove','aria-hidden':'true'},rider,h('i',{class:'maple left-tree'}),h('i',{class:'maple right-tree'}))
 for(let i=0;i<16;i++){
   const leaf=h('i',{class:'falling'})
   leaf.style.left=(i*37%101)+'%'
   leaf.style.animationDelay=-i*1.77+'s'
   leaf.style.animationDuration=(8+i%6)+'s'
   scene.append(leaf)
 }
 const legs=rider.querySelector('.legs').children
 // Solve the two segments of each leg from the rotating pedal to the hip.
 function pedal(angle){
   for(let i=0;i<2;i++){
     const x=101+14*Math.cos(angle+i*Math.PI),y=140+14*Math.sin(angle+i*Math.PI)
     const dx=x-84,dy=y-85,k=Math.sqrt(Math.max(0,39**2/(dx*dx+dy*dy)-.25))
     legs[2*i].setAttribute('d',`M84 85L${84+dx/2+dy*k} ${85+dy/2-dx*k}L${x} ${y}`)
     legs[2*i+1].setAttribute('d',`M${x-2} ${y+4}h13`)
   }
 }
 let phase=0
 pedal(phase)
 scene.animateRider=()=>{
 const motion=gsap.matchMedia()
 motion.add('(prefers-reduced-motion:no-preference)',()=>{
   const crank={angle:phase}
   gsap.to(crank,{angle:phase+Math.PI*2,duration:1.25,repeat:-1,ease:'none',onUpdate:()=>{phase=crank.angle%(2*Math.PI);pedal(phase)}})
 })
 cleanup.push(()=>motion.revert())
 }
 return scene
}
