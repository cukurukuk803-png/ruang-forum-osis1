import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

// A small transparent stage moves with the breeze; only the wings need a live mesh.
export async function mountFlock(stage,signal){
 const {scene:model}=await new GLTFLoader().loadAsync('/assets/sky/gull.glb')
 if(signal.aborted||!stage.isConnected)return
 const canvas=document.createElement('canvas')
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})
 renderer.setSize(432,216,false)
 const world=new T.Scene(),camera=new T.OrthographicCamera(-15,15,7.5,-7.5,.1,80)
 camera.position.z=32
 const sun=new T.DirectionalLight(0xffefd7,2.5)
 sun.position.set(4,7,3)
 world.add(sun,new T.HemisphereLight(0xffffff,0x89bdf3,2))
 const birds=[[-8,1,1],[1,-2,.74],[9,2,.55]].map(([x,y,size])=>{
   const bird=model.clone()
   const wings=[-1,1].map(sign=>{
     const pivot=new T.Group()
     pivot.position.y=-.24
     bird.add(pivot)
     for(const mesh of [...bird.children]){
       if(mesh.isMesh&&Math.sign(mesh.position.x)===sign)pivot.attach(mesh)
     }
     return pivot
   })
   bird.position.set(x,y,0)
   bird.scale.setScalar(size)
   world.add(bird)
   return {bird,wings,y}
 })
 let frame,last=-100
 function tick(now){
   frame=requestAnimationFrame(tick)
   if(now-last<32)return
   last=now
   const time=now/1000
   birds.forEach(({bird,wings,y},i)=>{
     const t=time+i*2.2
     bird.position.y=y+Math.sin(t*1.4)*.8
     bird.rotation.set(.16,Math.sin(.65*t)*.48,Math.sin(t)*.19)
     const flap=Math.sin(t*5.8)*(.2+.17*Math.cos(t*1.7))-.09
     wings[0].rotation.z=-flap
     wings[1].rotation.z=flap
   })
   renderer.render(world,camera)
 }
 function dispose(){
   cancelAnimationFrame(frame)
   canvas.remove()
   model.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})
   renderer.dispose()
 }
 signal.addEventListener('abort',dispose,{once:true})
 canvas.addEventListener('webglcontextlost',dispose,{once:true})
 stage.append(canvas)
 tick(performance.now())
}
