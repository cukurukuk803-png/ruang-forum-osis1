import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
const files=JSON.parse(document.getElementById('models').textContent)
const select=document.querySelector('select'), info=document.querySelector('output'),play=document.querySelector('button')
const loader=new GLTFLoader(),renderer=new T.WebGLRenderer({antialias:true,alpha:true})
document.querySelector('main').append(renderer.domElement)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.01,500)
const controls=new OrbitControls(camera,renderer.domElement)
controls.enableDamping=true
const key=new T.DirectionalLight(0xffeace,2.35)
key.position.set(3,5,3)
scene.add(key,new T.HemisphereLight(0xfff6e7,0xb5becf,1.82))
let model,version=0,run=!matchMedia('(prefers-reduced-motion: reduce)').matches
const resize=()=>{
 const {clientWidth:w,clientHeight:h}=document.querySelector('main')
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(w,h)
 camera.aspect=w/h;camera.updateProjectionMatrix()
}
new ResizeObserver(resize).observe(document.querySelector('main'))
resize()
function dispose(root){
 root.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})
 scene.remove(root)
}
async function show(){
 const id=++version,name=select.value
 const bytes=Uint8Array.from(atob(files[name]),s=>s.charCodeAt(0))
 const next=(await loader.parseAsync(bytes.buffer,'')).scene
 if(id!==version)return dispose(next)
 if(model)dispose(model)
 model=next
 const bounds=new T.Box3().setFromObject(model),center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3())
 const height=Math.max(size.y,size.x/camera.aspect,size.z*.9)
 model.position.sub(center)
 let tris=0
 model.traverse(o=>{
  if(o.isLight)o.visible=false
  if(!o.isMesh)return
  o.material.side=T.DoubleSide
  tris+=(o.geometry.index||o.geometry.attributes.position).count/3
 })
 scene.add(model)
 camera.position.set(0,height*(size.y<size.z*.45?1.75:.18),height*2.15)
 controls.target.set(0,0,0);controls.update()
 info.textContent=Math.round(tris).toLocaleString('id-ID')+' segitiga · '+Math.round(bytes.length/1024)+' KB'
 const link=document.querySelector('a')
 link.download=name+'.glb';link.href='data:model/gltf-binary;base64,'+files[name]
 document.body.dataset.asset=name
}
for(const name of Object.keys(files))select.add(new Option(name.replaceAll('-',' '),name))
select.onchange=show
const label=()=>play.textContent=run?'Jeda':'Putar'
play.onclick=()=>{run=!run;label()}
label()
show()
function draw(ms){
 controls.autoRotate=run;controls.autoRotateSpeed=.75;controls.update()
 if(run&&model)model.traverse(o=>o.morphTargetInfluences?.forEach((_,i,a)=>a[i]=.5+.5*Math.sin(ms*.0015+i*1.57)))
 renderer.render(scene,camera)
 requestAnimationFrame(draw)
}
requestAnimationFrame(draw)
