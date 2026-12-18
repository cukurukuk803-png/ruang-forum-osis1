"""Run in Blender from project root to build the hanging paper lantern."""
import bpy as b, math as m, os
from mathutils import Vector
b.ops.object.select_all(action='SELECT')
b.ops.object.delete()
scene=b.context.scene
def material(name,color,metal=0):
    mat=b.data.materials.new(name)
    mat.use_nodes=True
    bs=mat.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=(*color,1)
    bs.inputs['Metallic'].default_value=metal
    bs.inputs['Roughness'].default_value=.36
    return mat
gold=material('Kuningan',(.68,.275,.049),.62)
wood=material('Kayu',(.064,.015,.009))
silk=material('Sutra',(.63,.037,.006))
paper=material('Washi',(1,.39,.045))
def lathe(name,profile,mat,n=48,colored=False):
    verts=[];faces=[];colors=[]
    for j,(z,r) in enumerate(profile):
        for i in range(n):
            t=i*2*m.pi/n
            a=r*(1+.008*m.cos(12*t) if colored else 1)
            verts.append((a*m.cos(t),a*m.sin(t),z))
            if j:
                k=j*n+i;h=j*n+(i+1)%n
                faces.append((k-n,h-n,h,k))
            if colored:
                f=max(0,1-abs(z)**1.65)
                v=(.77 if j%3==0 else 1)*(.9 if i%6==0 else 1)
                colors.append((v,v*(.17+.65*f),v*(.028+.33*f**2),1))
    mesh=b.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    obj=b.data.objects.new(name,mesh)
    scene.collection.objects.link(obj)
    mesh.materials.append(mat)
    for p in mesh.polygons:p.use_smooth=True
    if colored:
        attr=mesh.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
        for a,c in zip(attr.data,colors):a.color=c
        nodes=mat.node_tree.nodes
        vc=nodes.new('ShaderNodeVertexColor');vc.layer_name='Color'
        bs=nodes.get('Principled BSDF')
        for channel in ['Base Color','Emission Color']:
            mat.node_tree.links.new(vc.outputs[0],bs.inputs[channel])
        bs.inputs['Emission Strength'].default_value=.67
    return obj
profile=[]
for j in range(79):
    t=(j/78-.5)*2.48
    profile.append((m.sin(t),m.cos(t)**.94-(.014 if j%3==0 else 0)))
lathe('Kertas',profile,paper,72,True)
for sign in [-1,1]:
    def ring(name,base,r,h,mat):
        profile=[(sign*(base+dz),radius) for dz,radius in [(0,.001),(0,r-.014),(.008,r),(h-.008,r),(h,r-.014),(h,.001)]]
        lathe(name,profile[::sign],mat)
    ring('Tutup',.936,.367,.096,wood)
    ring('Bingkai',.952,.371,.021,gold)
    ring('Cincin',1.011,.366,.019,gold)
    ring('Pasak',1.03,.18,.043,wood)
    ring('Pengait',1.07,.078,.083,gold)
lathe('Tali',[(-1.41,.014),(-1.13,.014)],silk,12)
for z,r,mat in [(-1.21,.06,gold),(-1.31,.086,silk),(-1.387,.054,gold)]:
    b.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=10,radius=r,location=(0,0,z))
    b.context.object.data.materials.append(mat)
for i in range(23):
    t=i*2*m.pi/23
    b.ops.mesh.primitive_cone_add(vertices=8,radius1=.02,radius2=.009,depth=.47+.032*m.cos(t*7),location=(.06*m.cos(t),.06*m.sin(t),-1.64))
    obj=b.context.object
    obj.rotation_euler=(.14*m.sin(t),-.14*m.cos(t),0)
    obj.data.materials.append(silk)
lathe('Ikat',[(-1.46,.061),(-1.39,.046)],gold,24)
b.ops.export_scene.gltf(filepath=os.path.abspath('assets/pendant.glb'),export_animations=False)
scene.render.engine='CYCLES'
scene.cycles.use_denoising=False
scene.cycles.samples=20
scene.render.film_transparent=True
scene.render.resolution_x=520
scene.render.resolution_y=780
scene.render.resolution_percentage=100
scene.view_settings.view_transform='Standard'
scene.world.color=(.36,.25,.18)
b.ops.object.camera_add(location=(0,-8,-.8),rotation=(m.pi/2+.054,0,0))
scene.camera=b.context.object
scene.camera.data.type='ORTHO'
scene.camera.data.ortho_scale=3.12
for pos,power,col in [((-3,-4,3),285,(1,.75,.5)),((1.5,-2,-1),115,(1,.48,.14)),((0,3,2),410,(1,.54,.16))]:
    b.ops.object.light_add(type='AREA',location=pos)
    light=b.context.object
    light.rotation_euler=(-Vector(pos)).to_track_quat('-Z','Y').to_euler()
    light.data.energy=power;light.data.color=col;light.data.size=3
scene.render.filepath='/tmp/pendant.png'
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('art/Lentera.blend'))
b.ops.render.render(write_still=True)
