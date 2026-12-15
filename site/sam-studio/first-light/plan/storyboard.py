# Low-res storyboard frames for the long cut. Usage: storyboard.py -- <shot index>
import bpy, math, sys
from mathutils import Vector, Matrix, Quaternion, Euler
idx = int(sys.argv[sys.argv.index('--')+1])
V=Vector
STAFF0 = V((0.41,-0.202,0.294))
SHOTS = [
 # name, frame, body_y, stride, arm dir (None=down), staff (centre relative to body or 'palm', rot euler deg), cam, aim, lens
 ('01 Out of the fog', 150, 3.0, 22, None, ((0.42,-0.10,0.78),(0,6,0)), (0.12,1.2,0.2),(0,3.0,0.8),30),
 ('02 Steps in the water', 150, 1.4, -24, None, ((0.42,-0.10,0.78),(0,-5,0)), (-0.95,0.55,0.14),(0,1.4,0.25),30),
 ('03 He stops', 150, 0.0, 0, None, ((0.42,-0.14,0.74),(0,4,0)), (0.05,-1.75,0.95),(0,0,0.68),35),
 ('04 Hand up, staff lifts', 150, 0.0, 0, (0.8,-0.5,0.25), ((0.62,-0.42,1.0),(14,-16,0)), (0.95,-1.55,0.42),(0.32,-0.25,0.85),28),
 ('05 Telekinesis orbit', 150, 0.0, 0, (0.55,-0.35,0.75), ((-0.55,0.30,0.78),(90,0,35)), (0.0,-2.4,1.45),(0,0,0.62),32),
 ('06 Staff above the palm', 150, 0.0, 0, (0.55,-0.35,0.75), ('palm',(0,0,0)), (0.8,-1.75,1.0),(0.25,-0.15,1.2),26),
 ('07 Wings open, from behind', 215, 0.0, 0, None, ((0.42,-0.14,0.74),(0,4,0)), (0.55,1.55,0.28),(0,0,0.85),24),
 ('08a Orbit: front', 300, 0.0, 0, None, ((0.42,-0.14,0.74),(0,4,0)), (0.0,-2.25,0.85),(0,0,0.72),28),
 ('08b Orbit: side', 300, 0.0, 0, None, ((0.42,-0.14,0.74),(0,4,0)), (2.25,0.0,0.85),(0,0,0.72),28),
 ('08c Orbit: back', 300, 0.0, 0, None, ((0.42,-0.14,0.74),(0,4,0)), (0.0,2.25,0.85),(0,0,0.72),28),
 ('08d Orbit: back three-quarter', 300, 0.0, 0, None, ((0.42,-0.14,0.74),(0,4,0)), (-1.2,1.75,0.85),(0,0,0.75),24),
 ('09 Crane up, rose window', 300, 0.0, 0, None, ((0.42,-0.14,0.74),(0,4,0)), (0.0,-4.4,3.0),(0,1.2,1.35),24),
 ('10 Last feather, wings stay open', 300, 0.0, 0, None, ((0.42,-0.14,0.74),(0,4,0)), (-0.45,-1.25,0.10),(0,0,0.55),24),
]
name, F, by, stride, arm, staff, cam, aim, lens = SHOTS[idx]
bpy.ops.wm.open_mainfile(filepath='/tmp/fl/out/fl2.blend')
sc=bpy.context.scene
import os
if os.environ.get('WINGFIX'):
    exec(open('os.path.join(os.path.dirname(os.path.abspath(__file__)),'wingfix.py')').read()); apply_wingfix()
sc.frame_set(F)
dg=bpy.context.evaluated_depsgraph_get()
O=bpy.data.objects
def freeze(o):
    if o.animation_data: o.animation_data.action=None
def bbox(objs):
    pts=[o.matrix_world@V(c) for o in objs for c in o.bound_box]
    mn=V([min(p[i] for p in pts) for i in range(3)]); mx=V([max(p[i] for p in pts) for i in range(3)])
    return mn,mx
body=O['Ctl.Body']
for o in [body]+list(body.children_recursive): freeze(o)
body.location=(0,0,0); body.rotation_euler=(0,0,0); body.scale=(1,1,1)
bpy.context.view_layer.update()
den=['bottoms.black_denim'+('' if i==0 else '.%03d'%i) for i in range(14)]
legL=[O[n] for n in den[:7]]; legR=[O[n] for n in den[7:]]
for n in ('shoes.charcoal_low','shoes.charcoal_low.001','shoes.charcoal_low.002','shoes.charcoal_low.003'):
    o=O[n]; mn,mx=bbox([o]); ((legL if (mn.x+mx.x)>0 else legR)).append(o)
armL=[O['outer.black_hooded_jacket.%03d'%i] for i in (26,27,28)]
for n in ('hands.standard','hands.standard.001'):
    o=O[n]; mn,mx=bbox([o]); 
    if (mn.x+mx.x)>0: armL.append(o)
def rot_group(objs, pivot, R):
    M=Matrix.Translation(pivot)@R.to_matrix().to_4x4()@Matrix.Translation(-pivot)
    for o in objs: o.matrix_world = M@o.matrix_world
def top_pivot(objs):
    mn,mx=bbox(objs); return V(((mn.x+mx.x)/2,(mn.y+mx.y)/2,mx.z-0.02))
if stride:
    rot_group(legL, top_pivot(legL), Quaternion((1,0,0),math.radians(-stride)))
    rot_group(legR, top_pivot(legR), Quaternion((1,0,0),math.radians(stride)))
palm=None
if arm:
    sh=top_pivot(armL[:3]); d=V(arm).normalized()
    mn,mx=bbox(armL); L=mx.z-mn.z
    rot_group(armL, sh, V((0,0,-1)).rotation_difference(d))
    palm=sh+d*(L+0.03)
bpy.context.view_layer.update()
body.location=(0,by,0)
v=O['Vesper']; freeze(v)
off,rot=staff
R=Euler([math.radians(a) for a in rot]).to_quaternion()
centre = (palm+V((0.0,-0.02,0.68))) if off=='palm' else V(off)
v.rotation_euler=R.to_euler(); v.scale=(1.22,)*3
v.location=centre-R@V((0,0,0.63))+V((0,by,0))
cd=bpy.data.cameras.new('sb'); cd.lens=lens; cd.sensor_fit='VERTICAL'; cd.sensor_height=36
c=bpy.data.objects.new('sb',cd); sc.collection.objects.link(c)
c.location=V(cam); c.rotation_euler=(V(aim)-V(cam)).to_track_quat('-Z','Y').to_euler()
sc.camera=c
for m in list(sc.timeline_markers): sc.timeline_markers.remove(m)
sc.render.resolution_x,sc.render.resolution_y=270,480; sc.render.resolution_percentage=100
sc.cycles.samples=8; sc.render.use_motion_blur=False
sc.render.filepath='/tmp/fl/sb/%s%02d.png'%(os.environ.get('PFX',''),idx)
bpy.ops.render.render(write_still=True)
print('DONE',name)
