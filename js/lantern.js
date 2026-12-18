import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

export async function mount(box,small){
 const canvas=document.createElement('canvas')
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true,failIfMajorPerformanceCaveat:true})
 if(!context)throw Error('WebGL unavailable')
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1.48,1.48,1.48,-1.48,.1,12)
 camera.position.z=5
 const {scene:model}=await new GLTFLoader().loadAsync('/assets/asa'+(small?'-mobile':'')+'.glb')
 const mesh=model.getObjectByProperty('isMesh',true)
 const renderer=new T.WebGLRenderer({canvas,context,alpha:true})
 const key=new T.DirectionalLight(0xfff7db,2.5),rim=new T.DirectionalLight(0xffbc45,3.5)
 key.position.set(-3,4,2);rim.position.set(2,1,-1)
 scene.add(model,key,rim,new T.HemisphereLight(0xfff6ec,0xbb6522,1.1))
 mesh.material.color.set(0xffedcd)
 mesh.material.emissive.set(0xffb117)
 const light=new T.PointLight(0xffad18,1,3)
 light.position.set(.12,-.15,1.48)
 scene.add(light)
 box.append(canvas)
 let progress=0,frame,dead=false
 function draw(){
   frame=0
   if(dead||document.hidden||progress>=1)return
   model.rotation.y=1.8*Math.min(progress,.3)+.48*progress
   model.rotation.z=progress*.32
   mesh.morphTargetInfluences[0]=T.MathUtils.clamp((progress-.3)/.4,0,1)
   mesh.material.emissiveIntensity=.08+Math.min(progress,.3)*.6
   light.intensity=.48+Math.min(progress,.3)*1.6
   renderer.render(scene,camera)
   box.classList.add('ready')
 }
 function render(p){
   progress=p
   if(!frame&&!dead)frame=requestAnimationFrame(draw)
 }
 const resize=new ResizeObserver(()=>{
   const size=Math.min(small?460:800,Math.ceil(box.clientWidth*Math.min(devicePixelRatio,small?1.15:1.5)))
   renderer.setSize(size,size,false);render(progress)
 })
 resize.observe(box)
 const resume=()=>render(progress)
 document.addEventListener('visibilitychange',resume)
 render.dispose=()=>{
   if(dead)return
   dead=true;cancelAnimationFrame(frame);resize.disconnect()
   document.removeEventListener('visibilitychange',resume)
   mesh.geometry.dispose();mesh.material.dispose();renderer.dispose()
   canvas.removeEventListener('webglcontextlost',render.dispose)
   canvas.remove();box.classList.remove('ready')
   if(!context.isContextLost())renderer.forceContextLoss()
 }
 canvas.addEventListener('webglcontextlost',render.dispose)
 return render
}
