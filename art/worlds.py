"""Run from project root with blender -b -t 4 -P art/worlds.py."""
import bpy as b, random, math, os
from mathutils import Vector
random.seed(27)
out=os.path.abspath('assets/sky/')
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=10
s.cycles.use_denoising=False
s.render.film_transparent=True
s.view_settings.view_transform='Khronos PBR Neutral'
s.render.image_settings.file_format='WEBP'
s.render.image_settings.quality=94
s.render.image_settings.color_mode='RGBA'
s.world=b.data.worlds.new('Daylight')
s.world.color=(.68,.82,1)
b.ops.object.camera_add(location=(0,-22,0),rotation=(math.pi/2,0,0))
s.camera=b.context.object
s.camera.data.type='ORTHO'
b.ops.object.light_add(type='SUN',location=(5,-3,8))
light=b.context.object
light.rotation_euler=(-light.location).to_track_quat('-Z','Y').to_euler()
light.data.energy=3.8
light.data.color=(1,.89,.7)
light.data.angle=.55
mats={}
def ball(x,y,z,a,d,c,col,tilt=0):
 b.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,location=(x,y,z))
 o=b.context.object
 o.scale=(a,d,c)
 o.rotation_euler.y=tilt
 o.name=group
 for f in o.data.polygons:f.use_smooth=True
 if col not in mats:
  mat=b.data.materials.new(col)
  mat.diffuse_color=tuple((v/255)**2.2 for v in bytes.fromhex(col))+(1,)
  mat.roughness=.88
  mats[col]=mat
 o.data.materials.append(mats[col])
def bake(w,h):
 b.ops.object.select_all(action='DESELECT')
 for o in s.objects:
  if o.type=='MESH' and not o.hide_render:o.select_set(True)
 b.ops.export_scene.gltf(filepath=out+'/'+group+'.glb',use_selection=True,export_apply=True,export_yup=True)
 s.camera.data.ortho_scale=10
 s.render.resolution_x=w
 s.render.resolution_y=h
 s.render.filepath=out+'/'+group+'.webp'
 b.ops.render.render(write_still=True)
 for o in b.context.selected_objects:o.hide_render=True
R=random.uniform
pick=random.choice
def block(x,y,z,w,d,h,col,angle=0):
 b.ops.mesh.primitive_cube_add(location=(x,y,z))
 o=b.context.object
 o.dimensions=(w,d,h)
 b.ops.object.transform_apply(location=False,rotation=False,scale=True)
 o.name=group
 o.rotation_euler.y=angle
 edge=o.modifiers.new('Soft edge','BEVEL')
 edge.width=min(w,d,h,.26)*.13
 edge.segments=1 if d<.1 else 2
 if col not in mats:
  mat=b.data.materials.new(col)
  mat.diffuse_color=tuple((v/255)**2.2 for v in bytes.fromhex(col))+(1,)
  mats[col]=mat
 o.data.materials.append(mats[col])
def tree(x,y,z,r):
 block(x,y,z+r*.45,.075,.07,r,'774539')
 ball(x,y,z+r,r*.48,r*.42,r*.83,pick(['128364','3a9966','97ba45','216355']))
group='village'
for x,z,c in [(-3,-2,'79b9ad'),(2,-2.4,'649c86'),(4,-1.9,'589880')]:
 ball(x,3,z,3,1,2.95,c)
for x in range(-5,6):tree(x,2,R(-.6,-.22),R(.32,.76))
for x,y,z,w,c in [(-3,1,-.65,.6,'d34b2a'),(-1,0,-.81,.85,'247e90'),(1,.2,-.85,1,'d55126'),(3.3,1,-.7,.7,'fc9a28')]:
 block(x,y,z+.52*w,1.45*w,.9*w,1.1*w,'fff0bf')
 for k in [-1,1]:
  block(x+k*.42*w,y,z+1.23*w,1.12*w,1.28*w,.18*w,c,k*.7)
  block(x+k*.42*w,y-.47*w,z+.65*w,.24*w,.08,.32*w,'385963')
 block(x,y-.46*w,z+.21*w,.3*w,.12,.62*w,'905342')
 block(x+.43*w,y+.18,z+1.45*w,.23*w,.23*w,.55*w,'aa5744')
for x in [-4,-2,2.4,4]:tree(x,-1,-1,.95)
for j,c in enumerate(['6fa037','fbcc57','9ebe3c','479952']):
 ball((-1)**j*1,-2-j,-2.4-j*.25,7,.6,1.9,c,.065*(-1)**j)
bake(1280,512)
group='city'
for j in range(16):
 x=j*.68-5
 top=R(-.2,1.1)
 block(x,2,top-1.7,.71,.65,3.4,'8696be')
for j,top in enumerate([.1,.7,-.1,1.2,.68,.13,1.52,.83,.1,1.1,.34,.56]):
 x=j*.89-4.8
 col=pick(['45588e','327185','3f5383','85669a','c87362'])
 block(x,0,top-1.9,.82,.75,3.8,col)
 block(x,0,top+.07,.5,.46,.22,col)
 if j%3==0:block(x,0,top+.26,.04,.05,.48,'244561')
 for a in [-.23,0,.23]:
  for k in range(int((top+1.4)/.3)):
   block(x+a,-.4,top-.2-k*.3,.13,.06,.18,pick(['ffbc4a','ffefa9','263964','99c4e8']))
for x in range(-6,7):tree(x*.8,-1,-1.7,R(.4,.85))
block(0,-2,-1.8,11,1,.95,'284961')
bake(1280,512)
group='reef'
for j in range(20):
 x=R(-5,5)
 ball(x,0,-1.85,R(.4,1),.7,R(.38,1.15),'147f89')
for x in [-4.6,-3.2,-1.8,.7,2.1,3.5,4.6]:
 z=R(-1.66,-1.25)
 size=R(.55,1.2)
 col=pick(['ff7163','ffaf48','ff6379'])
 ball(x,-1,z+size*.52,.11,.11,size*.72,col)
 for k in [-1,1]:
  ball(x+k*.19,-1,z+.44*size,.09,.1,.34,col,k*.78)
  ball(x+k*.37,-1,z+.81*size,.085,.09,.31*size,col,k*.12)
for j in range(50):
 x=R(-5,5)
 ball(x,-1.4,-1.73,.14,.15,R(.38,1.15),pick(['3acbaa','008e91','30af80']),R(-.65,.65))
bake(1280,512)
group='fish'
ball(0,0,0,2.65,1.12,1.68,'ff8313')
for x in [-1.22,1.18]:
 ball(x,0,0,.4,1.08,1.58,'fff8ce')
for k in [-1,1]:
 ball(-3.23,0,k*.63,.54,.36,1.24,'ff6f18',-k*.78)
 ball(-.21,0,k*1.54,1.05,.35,.48,'ff7f31')
ball(1.83,-.84,.33,.37,.24,.37,'14264b')
ball(1.93,-1.07,.46,.098,.07,.098,'ffffff')
bake(400,200)
for o in s.objects:
 if o.type=='MESH':
  o.hide_render=False
  o.location.z+=dict(village=5,city=0,reef=-5,fish=-10)[o.name.split('.')[0]]
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('art/Dunia.blend'),compress=True)
