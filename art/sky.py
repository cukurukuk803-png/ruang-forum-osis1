"""Run from project root with blender -b -t 4 -P art/sky.py."""
import bpy as b, random, math, os
from mathutils import Vector
random.seed(27)
out=os.path.abspath('assets/sky/')
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=14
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
 b.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=14,location=(x,y,z))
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
 b.ops.export_scene.gltf(filepath=out+'/'+group+'.glb',use_selection=True,export_yup=True)
 s.camera.data.ortho_scale=10
 s.render.resolution_x=w
 s.render.resolution_y=h
 s.render.filepath=out+'/'+group+'.webp'
 b.ops.render.render(write_still=True)
 for o in b.context.selected_objects:o.hide_render=True
group='cumulus'
for x,z,r in [(-3.6,-.87,.69),(-2.55,-.46,1.1),(-1.6,-.62,1.04),(-.63,.19,1.78),(1,.05,1.2),(2,-.4,1.09),(3.1,-.83,.77),(3.95,-1,.46)]:
 ball(x,0,z,r,r,r,'fffaf4')
 ball(x+.25,-.75,z-.45,r*.69,r*.61,r*.62,'fffaf4')
ball(0,0,-1.2,4.73,1.1,.55,'fffaf4')
bake(840,360)
group='hills'
R=random.uniform
for y,x,z,r,color in [(4,-3,-2.3,3.3,'91bdc2'),(4,2,-2,2.75,'91bdc2'),(3,4,-1.8,3,'76ac96'),(2,-4,-2.2,3,'77ad80'),(1,2,-3.2,3.2,'b2cf68'),(0,-3,-3,3,'88bd50'),(-1,4,-3,3.3,'579d60')]:
 ball(x,y,z,5,1,r,color)
 if y in [0,2,3,-1]:
  for j in range(12):
   u=R(-1.9,1.9)
   t=z+r*math.sqrt(1-(u/5)**2)
   a=R(.1,.45)
   ball(x+u,y,t+a*.53,a*.4,a*.4,a,random.choice(['317b60','226658','49976a']))
for j in range(65):
 x=R(-5,5)
 if abs(x)<2:continue
 z=R(-1.24,-.55)
 ball(x,-2,z,.12,.08,.34,'4a8f54',R(-1,1))
 if j%2:ball(x,-2.2,z+.26,.056,.06,.065,random.choice(['ffbb24','fffcee','ff8973']))
bake(1456,584)
group='gull'
ball(0,0,-.35,.46,1,.55,'f8f5ef')
ball(0,-1,-.36,.25,.43,.13,'ffad22')
for k in [-1,1]:
 ball(k*1.24,0,.19,1.67,.66,.24,'fffdfa',-k*.48)
 ball(k*3,0,.83,1.28,.47,.16,'fffdfa',k*.1)
 ball(k*4.12,0,.54,.7,.33,.12,'274456',k*.43)
bake(320,88)
for o in s.objects:
 if o.type=='MESH':
  o.hide_render=False
  o.location.z+=dict(cumulus=0,hills=-4,gull=4)[o.name.split('.')[0]]
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('art/Langit.blend'),compress=True)
