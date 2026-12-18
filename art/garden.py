"""Run blender -b -P art/garden.py in the project root. All dimensions in metres."""
import bpy as b, os, random, math as m, json
from mathutils import Vector as V
from math import pi,sin,cos
random.seed(7)
b.ops.object.select_all(action='SELECT')
b.ops.object.delete()
scene=b.context.scene
scene.render.engine='CYCLES'
scene.cycles.use_denoising=False
scene.cycles.samples=14
scene.render.film_transparent=True
scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX'
scene.world.color=(.52,.57,.65)
folder=os.path.abspath('assets/garden')
catalog={}
def material(name,color,metal=0,emit=0):
    mat=b.data.materials.new(name)
    mat.use_nodes=True
    rgb=[(int(color[k:k+2],16)/255)**2.2 for k in (0,2,4)]+[1]
    mat.diffuse_color=rgb
    bs=mat.node_tree.nodes.get('Principled BSDF')
    for k,v in [('Base Color',rgb),('Metallic',metal),('Roughness',.31 if metal else .6),('Emission Color',rgb),('Emission Strength',emit)]:bs.inputs[k].default_value=v
    return mat
bronze=material('Patina','482a20',.7)
iron=material('Enamel','2b1d1d',.48)
brass=material('Brass','d48b3c',.74)
glass=material('Amber','ffbf53',0,2.4)
light=material('Glow','fff2b2',0,3.6)
green=material('Stem','588143')
leaf=material('Leaf','83ad48')
dark=material('Shade','32674d')
pollen=material('Pollen','ffad18')
seed=material('Seeds','793311')
def empty(name,loc=(0,0,0),parent=None):
    o=b.data.objects.new(name,None);scene.collection.objects.link(o)
    o.parent=parent;o.location=loc;o.empty_display_size=.05
    return o
def finish(o,name,mat,parent):
    o.name=name;o.parent=parent;o.data.materials.append(mat)
    for p in o.data.polygons:p.use_smooth=True
    return o
def mesh(name,verts,faces,mat,parent):
    data=b.data.meshes.new(name);data.from_pydata(verts,[],faces);data.update()
    o=b.data.objects.new(name,data);scene.collection.objects.link(o)
    return finish(o,name,mat,parent)
def ball(name,pos,scale,mat,parent,n=12):
    b.ops.mesh.primitive_uv_sphere_add(segments=n,ring_count=max(5,n//2),location=pos)
    o=b.context.object;o.scale=scale
    return finish(o,name,mat,parent)
def tube(name,pts,r,mat,parent,res=2):
    c=b.data.curves.new(name,'CURVE');c.dimensions='3D';c.resolution_u=res;c.bevel_depth=r;c.bevel_resolution=1;c.use_fill_caps=True
    sp=c.splines.new('BEZIER');sp.bezier_points.add(len(pts)-1)
    for p,v in zip(sp.bezier_points,pts):
        p.co=v;p.handle_left_type=p.handle_right_type='AUTO'
    o=b.data.objects.new(name,c);scene.collection.objects.link(o)
    b.ops.object.select_all(action='DESELECT');o.select_set(True);b.context.view_layer.objects.active=o;b.ops.object.convert(target='MESH')
    return finish(o,name,mat,parent)
def lathe(name,profile,mat,parent,n=40):
    verts=[];faces=[]
    for j,(z,r) in enumerate(profile):
        for i in range(n):
            t=i*2*pi/n;verts.append((r*cos(t),r*sin(t),z))
            if j:
                k=j*n+i;h=j*n+(i+1)%n
                faces.append((k-n,h-n,h,k))
    return mesh(name,verts,faces,mat,parent)
def export(obj,name):
    b.ops.object.select_all(action='DESELECT')
    parts=[obj]+list(obj.children_recursive)
    for o in parts:o.select_set(True)
    b.context.view_layer.objects.active=obj
    b.ops.export_scene.gltf(filepath=folder+'/'+name+'.glb',use_selection=True,export_animations=False,export_yup=True,export_extras=True)
    catalog[name]={'root':obj.name,'parts':[o.name for o in parts if o.type=='MESH'],'triangles':sum(len(p.vertices)-2 for o in parts if o.type=='MESH' for p in o.data.polygons)}
def hide(root):
    for o in [root]+list(root.children_recursive):o.hide_render=True
def look(o,target):o.rotation_euler=(V(target)-o.location).to_track_quat('-Z','Y').to_euler()
b.ops.object.camera_add()
cam=b.context.object;scene.camera=cam;cam.data.type='ORTHO'
def render(file,target,span,w,h,view=(0,-9,1)):
    cam.location=V(target)+V(view);look(cam,target);cam.data.ortho_scale=span
    scene.render.resolution_x=w;scene.render.resolution_y=h
    scene.render.filepath=folder+'/'+file+'.png'
    b.ops.render.render(write_still=True)
lights=[]
for pos,power,col in [((-3,-4,4),530,(1,.81,.6)),((3,-2,1),260,(.72,.8,1)),((1,2,2),650,(1,.54,.2))]:
    b.ops.object.light_add(type='AREA',location=pos)
    o=b.context.object;look(o,(0,0,0));o.data.energy=power;o.data.color=col;o.data.size=3;lights.append(o)
# Hurricane lantern. The hook at the origin is the pivot.
lamp=empty('Hook')
body=empty('LanternBody',(0,0,-1.36),lamp)
tube('Bail',[(-.52,0,0),(-.5,0,.85),(-.42,0,1.11),(-.21,0,1.26),(0,0,1.36),(.21,0,1.26),(.42,0,1.11),(.5,0,.85),(.52,0,0)],.013,iron,body,6)
lathe('Reservoir',[(-1.72,.001),(-1.72,.49),(-1.695,.54),(-1.65,.55),(-1.618,.515),(-1.59,.48),(-1.43,.49),(-1.38,.46),(-1.31,.34),(-1.27,.29),(-1.22,.27),(-1.22,.001)],iron,body)
for z,r in [(-1.64,.533),(-1.435,.488),(-1.26,.309),(-1.14,.375),(.255,.398),(.06,.28)]:
    lathe('Trim',[(z-.013,r-.012),(z-.008,r),(z+.008,r),(z+.013,r-.012)],brass,body)
for sign in [-1,1]:
    tube('Guard',[(sign*x,0,z) for x,z in [(.315,-1.39),(.496,-1.27),(.546,-1.16),(.53,-.72),(.45,-.21),(.41,-.056),(.33,-.008),(.19,0)]],.069,iron,body,5)
    ball('Hinge',(.49*sign,0,-.015),(.068,.076,.065),bronze,body)
    ball('Rivet',(.49*sign,-.07,-.015),(.029,.017,.029),brass,body)
lathe('Burner',[(-1.27,.27),(-1.24,.334),(-1.2,.38),(-1.15,.383),(-1.13,.366)],bronze,body)
lathe('Diffuser',[(-1.15,.35),(-1.11,.367),(-1.04,.373),(-.9,.36),(-.66,.314),(-.34,.233),(-.24,.227)],glass,body)
lathe('Chimney',[(-.32,.255),(-.29,.26),(-.24,.237),(-.14,.203),(-.08,.22),(-.056,.311),(0,.315),(.028,.296),(.05,.27),(.084,.24),(.105,.212),(.18,.207),(.2,.278),(.217,.36),(.25,.403),(.30,.395),(.334,.359),(.347,.28),(.349,.001)],iron,body)
for i in range(14):
    t=2*pi*i/14
    ball('Vent',(.209*cos(t),.209*sin(t),.147),(.015,.015,.032),brass,body,8)
for r,y,mat in [(.079,-.452,brass),(.062,-.47,iron),(.034,-.49,brass)]:
    ball('Dial',(0,y,-1.419),(r,.028,r),mat,body,20)
b.ops.object.light_add(type='POINT',location=(0,-.23,-.7))
bulb=b.context.object;bulb.parent=body;bulb.data.energy=38;bulb.data.color=(1,.37,.04);bulb.data.shadow_soft_size=.35
export(lamp,'hurricane')
render('hurricane',(0,0,-1.54),3.16,410,940,(1,-10,.24))
hide(lamp)
# Parametric curved petals, leaves and blades
def petals(name,count,length,width,cup,offset,mat,parent,point=.5,phase=0,twist=0,base=.03):
    verts=[];faces=[]
    for k in range(count):
        a=phase+2*pi*k/count
        f=random.uniform(.91,1.08)
        for i in range(8):
            t=i/7
            w=width*(.02+sin(t*pi)**point)*(.76+.32*t)
            for q in range(5):
                u=q/2-1
                r=base+length*t*f
                h=offset+cup*t*t+.18*width*u*u*sin(t*pi)+twist*t*u+.012*sin(t*5+k)*t
                verts.append((r*cos(a)-w*u*sin(a),r*sin(a)+w*u*cos(a),h))
                j=len(verts)-1
                if i and q:faces.append((j-6,j-1,j,j-5))
    return mesh(name,verts,faces,mat,parent)
def simple(name,pos,scale,mat,parent):
    return ball(name,pos,scale,mat,parent,10)
def disk(parent,radius,mat):
    simple('Disk',(0,0,.012),(radius,radius,radius*.54),mat,parent)
    vertices=[];faces=[]
    for i in range(40):
        t=i*2.39996;d=(i/40)**.5
        x,y,z=d*cos(t),d*sin(t),.57*m.sqrt(1-d*d)+.12
        k=len(vertices)
        for dx,dy,dz in [(0,0,.11),(-.1,-.08,0),(.1,-.08,0),(0,.12,0)]:
            vertices.append(((x+dx)*radius,(y+dy)*radius,(z+dz)*radius))
        for j in range(3):faces.append((k,k+j+1,k+(j+1)%3+1))
    mesh('Stamens',vertices,faces,pollen,parent)
def stalk(root):
    stem=tube('Stem',[(0,0,0),(-.036,.02,.33),(.026,.01,.74),(0,0,1)],.012,green,root,4)
    for j in range(4):
        a=petals('Leaf',1,.26-.018*j,.055,.05,0,leaf if j%2 else dark,root,1,base=0)
        a.location=(-.035 if j<2 else .01,0,.22+.122*j)
        a.rotation_euler=(.48,-.36-j*.08,pi*j+.45*(j-1))
    return stem
roots=[]
for i,(name,col,n,length,width,cup,point) in enumerate([
('daisy','fffbee',17,.161,.026,.01,.52),
('cosmos','ff729a',8,.167,.068,.03,.34),
('sunflower','ffb40b',17,.151,.043,.018,.87),
('poppy','fa5331',5,.155,.12,.092,.45),
('plumeria','fff5d7',5,.147,.069,.022,.46),
('cornflower','8682ff',11,.131,.036,.058,.48),
('tulip','ff5574',6,.078,.075,.20,.45)]):
    root=empty(name);stem=stalk(root)
    head=empty('Bloom',(0,0,1),root)
    head.rotation_euler=(1.04,.16,.12)
    mat=material(name,col,0,.12)
    base=.08 if i==2 else .032
    petal=petals('Petals',n,length,width,cup,0,mat,head,point,twist=.042 if i==4 else .008,base=base)
    if i in (2,5,6):
        petals('InnerPetals',n,length*.78,width*.86,cup+.018,.009,material(name+'Inner',['ffca18','b8a6ff','ff98aa'][[2,5,6].index(i)]),head,point,pi/n,base=base)
    disk(head,.09 if i==2 else .044,seed if i in (2,3,5) else pollen)
    export(root,name)
    if not i:
        export(stem,'stem')
        export(root.children[1],'leaf')
        export(petal,'petals')
    roots.append(root);hide(root)
# Render every bloom individually with transparent background.
for root in roots:
    for o in [root]+list(root.children_recursive):o.hide_render=False
    render(root.name,(0,0,.62),1.36,330,600,(0,-9,.14))
    hide(root)
for i,root in enumerate(roots):root.location=((i-3)*.68,0,0)
def ground(name,w,d,n,m,mat,fn):
    verts=[];faces=[]
    for j in range(m+1):
        for i in range(n+1):
            x=(i/n-.5)*w;y=(j/m-.5)*d
            verts.append((x,y,fn(x,y)))
            k=len(verts)-1
            if i and j:faces.append((k-n-2,k-n-1,k,k-1))
    obj=mesh(name,verts,faces,mat,None)
    return obj
grass=empty('Grass')
for i in range(26):
    o=petals('Blade',1,random.uniform(.13,.38),random.uniform(.006,.017),-.038,0,random.choice([dark,green,leaf]),grass,.84,base=0)
    o.location=(random.uniform(-.15,.15),random.uniform(-.12,.12),0)
    o.rotation_euler=(.4,random.uniform(-1.68,-.87),random.random()*6.28)
export(grass,'grass');hide(grass)
soil=ground('Soil',8,3,42,18,material('Earth','8e6037'),lambda x,y:.09*sin(x*2.3)+.06*cos(y*5)+.02*sin(x*7+y*3))
sand=ground('Beach',12,4,56,22,material('Sand','ffdb93'),lambda x,y:.025*cos(x*2+y*1.2)+.04*sin(x-y)-.065*y)
sea=ground('Ocean',18,12,92,56,material('Water','43b6be'),lambda x,y:0)
sea.shape_key_add(name='Basis')
for j in range(2):
    key=sea.shape_key_add(name=['Swell','Ripple'][j])
    for v in key.data:
        x,y,z=v.co;v.co.z=.083*sin(y*4+x*.7+j*pi/2)+.028*cos(7*x+6*y+j*pi/2)
foam=ground('Foam',12,.16,100,4,material('Seafoam','f6ffed',0,.18),lambda x,y:.018*sin(5*x))
for v in foam.data.vertices:v.co.y+=.13*sin(v.co.x*1.6)+.034*sin(v.co.x*6)
sky=ball('Sky',(0,0,0),(1,1,1),material('Sky','94dbfa',0,.4),None,32)
for p in sky.data.polygons:p.flip()
sun=ball('Sun',(0,0,0),(1,1,1),light,None,32)
cloud=empty('Cloud')
for x,y,z,r in [(-1,.1,.08,.36),(-.61,.1,.16,.48),(-.18,0,.37,.59),(.31,.02,.26,.48),(.68,.04,.09,.38),(1,.12,.04,.26),(0,0,0,.82)]:
    ball('Vapour',(x,y,z),(r*1.23,r*.82,r*.64 if r<.8 else .12),material('Mist','fffbee',0,.18),cloud,16)
for obj in [soil,sand,sea,foam,sky,sun,cloud]:
    export(obj,obj.name.lower());hide(obj)
soil.location=(0,0,-.18);sand.location=(0,3,-.36);sea.location=(0,11,-.46);foam.location=(0,5,-.44)
sun.location=(4,14,3);cloud.location=(-3,10,3);sky.location=(0,0,-20);lamp.location=(-3,0,3)
for root in roots+[grass,soil,sand,sea,foam,cloud,sun,lamp]:
    for o in [root]+list(root.children_recursive):o.hide_render=False
cam.location=(0,-8,2.6);look(cam,(0,0,1));cam.data.ortho_scale=7.8
scene.render.resolution_x=1440;scene.render.resolution_y=900
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('art/Taman.blend'))
with open(folder+'/catalog.json','w') as out:json.dump(catalog,out,indent=2)
