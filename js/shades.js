// Pixel-space orthographic stage. Mesh origins are exported from Blender.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const species=['daisy','cosmos','sunflower','poppy','plumeria','cornflower','tulip']
const loader=new GLTFLoader()
async function asset(name){
 const {scene}=await loader.loadAsync('/assets/garden/'+name+'.glb')
 return scene
}
// Bake local transforms and albedo once, then use one draw per species.
function prepare(root){
 const parts=[]
 root.updateMatrixWorld(true)
 root.traverse(o=>{
   if(!o.isMesh)return
   const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
   g.applyMatrix4(o.matrixWorld)
   for(const k of Object.keys(g.attributes))if(!['position','normal'].includes(k))g.deleteAttribute(k)
   const colors=new Float32Array(g.attributes.position.count*3)
   for(let i=0;i<colors.length;i+=3)o.material.color.toArray(colors,i)
   g.setAttribute('color',new T.BufferAttribute(colors,3))
   parts.push(g)
 })
 const mesh=mergeGeometries(parts)
 parts.forEach(p=>p.dispose())
 return mesh
}
const seaShader={
 vertexShader:`varying vec2 p;
 void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
 fragmentShader:`
 varying vec2 p;
 uniform float time,wind,ratio;
 float rnd(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 v){
  vec2 a=floor(v),f=fract(v); f=f*f*(3.-2.*f);
  return mix(mix(rnd(a),rnd(a+vec2(1,0)),f.x),mix(rnd(a+vec2(0,1)),rnd(a+1.),f.x),f.y);
 }
 void main(){
  float x=p.x*ratio,y=p.y,t=time;
  float chop=noise(vec2(x*33.-wind*1.5,67.*y+t*1.6))*.61+noise(vec2(x*86.+wind,148.*y+t*2.))*.39;
  float line=.31+.05*sin(6.*x+.4*t)+.031*sin(2.8*t+1.7*x)+.013*chop;
  float d=y-line;
  vec3 sand=mix(vec3(1.,.884,.674),vec3(.95,.74,.49),smoothstep(-.13,0.,d));
  vec3 water=mix(vec3(.45,.865,.805),vec3(.16,.579,.731),smoothstep(.22,1.,y));
  water+=.13*(chop-.43)+.085*sin(30.*d+2.*t+chop+sin(x*4.))*(1.-y);
  water=mix(water,vec3(.85,.99,.98),.78*smoothstep(.77,.91,chop));
  float band=abs(p.x-.72+(.5-chop)*.16);
  water=mix(water,vec3(1.,.933,.68),exp(-band*14.)*(.42+smoothstep(.49,.73,chop)*.58));
  water=mix(water,vec3(.9,.98,.96),smoothstep(.95,1.,y)*.55);
  float froth=abs(d-.009*sin(41.*x+t)-.047*chop);
  vec3 col=mix(sand,water,smoothstep(-.018,.028,d));
  col=mix(col,vec3(1.,1.,.97),.93*(1.-smoothstep(.006,.04,froth)));
  float curl=abs(d-.165-.037*sin(7.*x+t)-.04*chop);
  col+=.3*(1.-smoothstep(.001,.024,curl))*smoothstep(.2,.62,chop);
  gl_FragColor=vec4(col,1.);
 }`
}
export async function createShades(group,lamps){
 const canvas=document.createElement('canvas')
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true,failIfMajorPerformanceCaveat:true})
 if(!context)throw Error('WebGL2 unavailable')
 const [lamp,...flowers]=await Promise.all(['hurricane',...species,'grass'].map(asset))
 const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
 const scene=new T.Scene(),cam=new T.OrthographicCamera(0,1,1,0,.1,5000)
 cam.position.z=2400
 const sun=new T.DirectionalLight(0xfff1c7,2.1)
 sun.position.set(4,6,3)
 scene.add(sun,new T.HemisphereLight(0xfff9e6,0xa6c9ad,1.9))
 lamp.traverse(m=>{if(m.isLight)m.visible=false})
 for(const l of lamps){
   l.model=lamp.clone()
   l.model.traverse(m=>{
     if(m.material?.name==='Amber'){
       m.material=m.material.clone()
       m.material.emissive.set(0xffae29)
       l.bulb=m.material
     }
   })
   scene.add(l.model)
 }
 const uniforms={time:{value:0},wind:{value:0},ratio:{value:1}}
 const sea=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({...seaShader,uniforms}))
 scene.add(sea)
 const garden=flowers.map(root=>{
   const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
   mat.onBeforeCompile=s=>{
     Object.assign(s.uniforms,uniforms)
     s.vertexShader='uniform float time,wind;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       vec3 transformed=position;
       float phase=instanceMatrix[3].x*.013;
       float bend=sin(phase-time*1.42)*.035+sin(time*2.1-phase*2.)*.018+wind*.083;
       transformed.x+=bend*position.y*position.y;
       transformed.y-=bend*bend*position.y*.45;
     `)
   }
   const plant=new T.InstancedMesh(prepare(root),mat,180)
   plant.frustumCulled=false;scene.add(plant);return plant
 })
 let w,h,dead=false
 function resize(){
   w=group.clientWidth;h=group.clientHeight
   if(!w||!h||dead)return
   renderer.setPixelRatio(Math.min(1.4,devicePixelRatio,1550/w))
   renderer.setSize(w,h,false)
   cam.right=w;cam.top=h;cam.updateProjectionMatrix()
   sea.scale.set(w,h*.295,1);sea.position.set(w*.5,h*.1475,-520)
   uniforms.ratio.value=w/h
   garden.forEach(g=>g.count=0)
   let seed=2777
   const random=()=>((seed=seed*16807%2147483647)/2147483647)
   const obj=new T.Object3D()
   const small=w<720
   const count=small?46:94
   for(let i=0;i<count*1.5;i++){
     const grass=i>=count
     const k=grass?7:Math.floor(random()*7)
     const x=random(),edge=Math.pow(Math.abs(x*2-1),3)
     const depth=random()
     const s=(.065+edge*(small?.165:.265))*h*(.54+.65*random())*(1-depth*.37)
     const g=garden[k]
     obj.position.set(x*w,-s*.12-depth*8,200+depth*100+(grass?-80:0))
     obj.rotation.set(random()*.34-.15,random()*1.65-.83,random()*.52-.26)
     obj.scale.setScalar(s*(grass?2.05:1))
     obj.updateMatrix()
     g.setMatrixAt(g.count++,obj.matrix)
   }
   garden.forEach(g=>g.instanceMatrix.needsUpdate=true)
   for(const l of lamps)l.base=l.anchor.offsetLeft
 }
 function draw(){
   if(dead||!w||!h)return
   for(const l of lamps){
     l.model.visible=l.size>0
     l.model.position.set(l.base+l.x,h-l.y,350)
     l.model.scale.setScalar(l.size/1.34)
     l.model.rotation.y=.16+Math.sin(uniforms.time.value*.56+l.index)*.075+l.angle*.85
     l.bulb.emissiveIntensity=(l.shade.classList.contains('lit')?3.2:1.75)+.12*Math.sin(uniforms.time.value*3)
   }
   renderer.render(scene,cam)
   group.classList.add('modeled')
 }
 function dispose(){
   if(dead)return
   dead=true
   group.classList.remove('modeled')
   scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();if(o.isInstancedMesh)o.dispose()})
   renderer.dispose();canvas.remove()
 }
 canvas.addEventListener('webglcontextlost',dispose)
 canvas.setAttribute('aria-hidden','true');group.prepend(canvas)
 return {resize,draw,dispose,tick(t,wind){uniforms.time.value=t;uniforms.wind.value=wind;draw()}}
}
