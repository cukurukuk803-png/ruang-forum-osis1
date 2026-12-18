import bpy as b, math as m, os
from mathutils import Vector,noise
scene=b.context.scene
b.ops.object.select_all(action='SELECT')
b.ops.object.delete()
scene.render.engine='CYCLES'
scene.cycles.use_denoising=False
scene.cycles.samples=32
scene.render.film_transparent=True
scene.render.resolution_x=scene.render.resolution_y=650
scene.render.resolution_percentage=100
scene.view_settings.view_transform='Standard'
scene.world.color=(.46,.39,.28)
def create(detail,name):
    b.ops.mesh.primitive_ico_sphere_add(subdivisions=detail)
    obj=b.context.object
    obj.name='Gumpalan Cahaya'
    mat=b.data.materials.new('Lilin')
    mat.use_nodes=True
    bs=mat.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=(1,.87,.57,1)
    bs.inputs['Roughness'].default_value=.62
    bs.inputs['Subsurface Weight'].default_value=.07
    bs.inputs['Emission Color'].default_value=(1,.48,.05,1)
    bs.inputs['Emission Strength'].default_value=.15
    obj.data.materials.append(mat)
    for v in obj.data.vertices:
        x,y,z=v.co
        a=m.atan2(z,x)
        v.co*=1+.14*m.cos(5*a+.5)*(1-y*y)**2+.12*noise.noise(v.co*1.65)+.08*m.sin(3*a)*(1-y*y)
        v.co.x+=.1*z
    b.ops.object.shade_smooth()
    obj.shape_key_add(name='Basis')
    bloom=obj.shape_key_add(name='Bloom')
    for v in bloom.data:
        v.co.x*=1.13+.12*v.co.z
        v.co.z*=.94
    b.ops.export_scene.gltf(filepath=os.path.abspath('assets/'+name+'.glb'),use_selection=True,export_morph=True,export_animations=False)
    return obj
small=create(4,'asa-mobile')
b.data.objects.remove(small,do_unlink=True)
obj=create(5,'asa')
b.ops.object.camera_add(location=(0,-5,0),rotation=(m.pi/2,0,0))
scene.camera=b.context.object
scene.camera.data.type='ORTHO'
scene.camera.data.ortho_scale=2.75
for pos,power,color in [((-3,-2,4),480,(1,.88,.68)),((2,1,1),550,(1,.67,.25)),((0,-1.45,-.2),22,(1,.39,.025))]:
    b.ops.object.light_add(type='POINT',location=pos)
    light=b.context.object.data
    light.energy=power
    light.color=color
    light.shadow_soft_size=.7
scene.render.filepath='/tmp/asa.png'
b.ops.render.render(write_still=True)
scene.render.engine='BLENDER_EEVEE_NEXT'
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('art/Lantern.blend'))
