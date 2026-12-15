"""FIRST LIGHT v3: the 30-second cut, built on top of the 15-second scene.

    python cut30.py -- <first-light.blend from build_scene.py> <out.blend>

It stretches the 15 s timeline to 30 s (900 frames), then adds:
  - Sam walks out of the fog down the nave and stops on the pool,
  - his left arm rises and the Vesper staff lifts, shakes, orbits him once and
    hovers above his hand without touching it (telekinesis),
  - the Ivory wings unfold and stay open to the last frame (no collapse),
    swept back so they read with depth from the side and from behind,
  - ten new camera shots, including a full 360 degree orbit around the wings.
The reflection now always shows Sam himself (the dark twin is retired).
Shot list: plan/SHOTS.md.
"""
import bpy, bmesh, math, os, sys
from mathutils import Vector as V, Matrix, Quaternion, Euler
from bpy_extras import anim_utils

argv = sys.argv[sys.argv.index('--') + 1:]
SRC, OUT = argv[0], argv[1]
bpy.ops.wm.open_mainfile(filepath=SRC)
sc = bpy.context.scene
O = bpy.data.objects
FPS, F_END = 30, 899
FR = range(0, F_END + 1)
rad = math.radians
TAU = 2 * math.pi


def smooth(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def lerp(a, b, t):
    return a + (b - a) * t


def eul(x, y, z):
    return Euler((rad(x), rad(y), rad(z))).to_quaternion()


# ------------------------------------------------------------ 1. stretch time
# Old beat -> new beat: pulse 105->225 (hand up), unfurl 180-240 -> 450-510,
# falling feather 405-436 -> 790-870, end 449 -> 899.
ANCH = [(0, 0), (105, 225), (180, 450), (240, 510), (405, 790), (436, 870), (449, 899)]


def remap(x):
    for (a0, b0), (a1, b1) in zip(ANCH, ANCH[1:]):
        if x <= a1:
            return b0 + (x - a0) * (b1 - b0) / (a1 - a0)
    a0, b0 = ANCH[-2]
    a1, b1 = ANCH[-1]
    return b1 + (x - a1) * (b1 - b0) / (a1 - a0)


for act in bpy.data.actions:
    for layer in act.layers:
        for strip in layer.strips:
            for cb in strip.channelbags:
                for fc in cb.fcurves:
                    for kp in fc.keyframe_points:
                        kp.co.x = remap(kp.co.x)
                        kp.handle_left.x = remap(kp.handle_left.x)
                        kp.handle_right.x = remap(kp.handle_right.x)
                    fc.update()
sc.frame_start, sc.frame_end = 0, F_END


def channelbag(idb):
    ad = idb.animation_data
    if not ad or not ad.action:
        return None
    return anim_utils.action_get_channelbag_for_slot(ad.action, ad.action_slot)


def drop(idb, prefix):
    cb = channelbag(idb)
    if cb:
        for fc in list(cb.fcurves):
            if fc.data_path.startswith(prefix):
                cb.fcurves.remove(fc)


def fcurve(idb, path, index=0):
    cb = channelbag(idb)
    if cb:
        for fc in cb.fcurves:
            if fc.data_path == path and fc.array_index == index:
                return fc
    return None


def set_linear(idb, prefix=''):
    cb = channelbag(idb)
    if cb:
        for fc in cb.fcurves:
            if fc.data_path.startswith(prefix):
                for kp in fc.keyframe_points:
                    kp.interpolation = 'LINEAR'


def owner_attr(idb, path):
    owner_path, _, attr = path.rpartition('.')
    return (idb.path_resolve(owner_path) if owner_path else idb), attr


def key(idb, path, frame, value):
    owner, attr = owner_attr(idb, path)
    setattr(owner, attr, value)
    idb.keyframe_insert(path, frame=frame)


def bake(idb, path, fn, frames=FR):
    owner, attr = owner_attr(idb, path)
    for f in frames:
        setattr(owner, attr, fn(f))
        idb.keyframe_insert(path, frame=f)
    set_linear(idb, path)


def spike(idb, path, f_peak, peak, before=5, after=14):
    """Add one sharp pulse on top of an existing curve."""
    fc = fcurve(idb, path)
    base0 = fc.evaluate(f_peak - before) if fc else 0.0
    base1 = fc.evaluate(f_peak + after) if fc else 0.0
    key(idb, path, f_peak - before, base0)
    key(idb, path, f_peak, peak)
    key(idb, path, f_peak + after, base1)


# ------------------------------------------- 2. retire the twin and the lens feathers
tw = O['Twin.Body']
for o in [tw] + list(tw.children_recursive) + [o for o in O if o.name.startswith('Twin.')]:
    drop(o, 'hide_render')
    o.hide_render = True
for n in ('Feather.Dark.Lens', 'Feather.Ivory.Wipe', 'Feather.Ivory.Wipe.S6'):
    if n in O:
        drop(O[n], 'hide_render')
        O[n].hide_render = True
body = O['Ctl.Body']
head = O['Ctl.Head']
for o in [body] + list(body.children_recursive):
    drop(o, 'visible_glossy')
    o.visible_glossy = True

# ------------------------------------------------------------- 3. wings
SWEEP = rad(28)
seraph = O['Seraph']
sc.frame_set(560)
for s, sgn in (('L', -1), ('R', 1)):
    root = O['Wing.' + s]
    drop(root, 'scale')               # no collapse: the wings stay open to the end
    root.scale = (1, 1, 1)
    mesh = O['Wing.%s.mesh' % s]
    drop(mesh, 'hide_render')
    key(mesh, 'hide_render', 0, True)
    key(mesh, 'hide_render', 450, False)
    # Sweep the whole wing back about a vertical axis through its root.
    p = seraph.matrix_world.inverted() @ root.matrix_world.translation
    sw = bpy.data.objects.new('Sweep.' + s, None)
    seraph.users_collection[0].objects.link(sw)
    sw.parent = seraph
    sw.matrix_parent_inverse = Matrix.Identity(4)
    sw.location = p
    sw.rotation_mode = 'QUATERNION'
    sw.rotation_quaternion = Quaternion((0, 0, 1), sgn * SWEEP)
    old_inv = root.matrix_parent_inverse.copy()
    root.parent = sw
    root.matrix_parent_inverse = Matrix.Translation(-p) @ old_inv
for n in ('Crown.L.mesh', 'Crown.R.mesh'):
    drop(O[n], 'hide_render')
    O[n].hide_render = True

# Feathers: soft contact shading between rows, a little sheen and light through them.
done = set()
for s in 'LR':
    for m in O['Wing.%s.mesh' % s].data.materials:
        if m.name in done or m.name.startswith('Quill'):
            continue
        done.add(m.name)
        nt = m.node_tree
        N, L = nt.nodes, nt.links
        bsdf = N['Principled BSDF']
        ao = N.new('ShaderNodeAmbientOcclusion')
        ao.samples = 8
        ao.inputs['Distance'].default_value = 0.08
        mr = N.new('ShaderNodeMapRange')
        mr.inputs['To Min'].default_value = 0.35
        L.new(ao.outputs['AO'], mr.inputs['Value'])
        mul = N.new('ShaderNodeMix')
        mul.data_type = 'RGBA'
        mul.blend_type = 'MULTIPLY'
        mul.inputs['Factor'].default_value = 1.0
        if bsdf.inputs['Base Color'].is_linked:
            L.new(bsdf.inputs['Base Color'].links[0].from_socket, mul.inputs['A'])
        else:
            mul.inputs['A'].default_value = bsdf.inputs['Base Color'].default_value
        L.new(mr.outputs['Result'], mul.inputs['B'])
        L.new(mul.outputs['Result'], bsdf.inputs['Base Color'])
        bsdf.inputs['Sheen Weight'].default_value = 0.35
        bsdf.inputs['Sheen Tint'].default_value = (1, 0.9, 0.75, 1)
        bsdf.inputs['Subsurface Weight'].default_value = 0.15
        bsdf.inputs['Subsurface Radius'].default_value = (0.02, 0.015, 0.01)
        bsdf.inputs['Subsurface Scale'].default_value = 0.02

# ------------------------------------------------------------- 4. the walk
WALK = 3.2                    # metres down the nave
V0 = WALK / 172.5             # metres per frame, then a 45-frame stop
STEP = 0.30                   # metres per step


def body_y(f):
    if f <= 150:
        return WALK - V0 * f
    if f <= 195:
        t = f - 150
        return WALK - V0 * 150 - V0 * (t - t * t / 90.0)
    return 0.0


def speed_frac(f):
    if f <= 150:
        return 1.0
    if f <= 195:
        return 1 - (f - 150) / 45.0
    return 0.0


def leg_angle(f):
    phase = math.pi * (WALK - body_y(f)) / STEP
    return rad(24) * speed_frac(f) ** 0.6 * math.sin(phase)


HIP = 0.42


def body_loc(f):
    a = leg_angle(f)
    return V((0.0, body_y(f), -HIP * (1 - math.cos(a))))   # feet stay on the floor


drop(body, 'location')
drop(body, 'rotation')
body.rotation_mode = 'XYZ'
sc.frame_set(220)
body.location = (0, 0, 0)
body.rotation_euler = (0, 0, 0)
bpy.context.view_layer.update()


def bbox(objs):
    pts = [o.matrix_world @ V(c) for o in objs for c in o.bound_box]
    return (V([min(p[i] for p in pts) for i in range(3)]), V([max(p[i] for p in pts) for i in range(3)]))


def pivot(name, objs, loc_world):
    pv = bpy.data.objects.new(name, None)
    body.users_collection[0].objects.link(pv)
    pv.empty_display_size = 0.04
    pv.parent = body
    pv.matrix_parent_inverse = Matrix.Identity(4)
    pv.location = body.matrix_world.inverted() @ loc_world
    bpy.context.view_layer.update()
    for o in objs:
        mw = o.matrix_world.copy()
        o.parent = pv
        o.matrix_parent_inverse = pv.matrix_world.inverted() @ mw @ o.matrix_basis.inverted()
    return pv


den = ['bottoms.black_denim' + ('' if i == 0 else '.%03d' % i) for i in range(14)]
legL, legR = [O[n] for n in den[:7]], [O[n] for n in den[7:]]
for n in ('shoes.charcoal_low', 'shoes.charcoal_low.001', 'shoes.charcoal_low.002', 'shoes.charcoal_low.003'):
    mn, mx = bbox([O[n]])
    (legL if mn.x + mx.x > 0 else legR).append(O[n])


def top_centre(objs):
    mn, mx = bbox(objs)
    return V(((mn.x + mx.x) / 2, (mn.y + mx.y) / 2, mx.z - 0.02))


pv_leg = {'L': pivot('Pivot.Leg.L', legL, top_centre(legL)), 'R': pivot('Pivot.Leg.R', legR, top_centre(legR))}
for s, sgn in (('L', 1), ('R', -1)):
    pv_leg[s].rotation_mode = 'XYZ'
    bake(pv_leg[s], 'rotation_euler', lambda f, sgn=sgn: Euler((sgn * leg_angle(f), 0, 0)))
bake(body, 'location', body_loc)
bake(body, 'rotation_euler', lambda f: Euler((0, 0, rad(1.6) * speed_frac(f) * math.sin(math.pi * (WALK - body_y(f)) / STEP))))

# ------------------------------------------------------------- 5. the left arm
# Roblox-style: the whole arm (sleeve, pink band, forearm, hand) turns at the
# shoulder, and while it rises the forearm straightens and the hand comes out
# of the pocket onto the end of the cuff (arm.py).
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import arm as roblox_arm
pv_arm, pv_elbow, kb_straight, unbend = roblox_arm.build_arm(O, body)
hand = O[roblox_arm.HAND]
HAND_TIP = roblox_arm.CUFF_END + V((0, 0, -roblox_arm.HAND_OUT - 0.03))
SHOULDER = roblox_arm.SHOULDER

QA = V((0, 0, -1)).rotation_difference(V((0.8, -0.5, 0.25)).normalized())    # reach toward the staff
QB = V((0, 0, -1)).rotation_difference(V((0.55, -0.35, 0.75)).normalized())   # hand raised, staff above it
QI = Quaternion()


def arm_q(f):
    if f < 214:
        q = QI
    elif f < 240:
        q = QI.slerp(QA, smooth((f - 214) / 26))
    elif f < 300:
        q = QA
    elif f < 318:
        q = QA.slerp(QB, smooth((f - 300) / 18))
    elif f < 468:
        q = QB
    elif f < 498:
        q = QB.slerp(QI, smooth((f - 468) / 30))
    else:
        q = QI
    tr = 0.0
    if 228 <= f < 300:
        tr = 0.9 * smooth((f - 228) / 8)
    elif 300 <= f < 470:
        tr = 0.35
    if tr:
        q = q @ eul(tr * math.sin(f * 1.9), tr * math.sin(f * 2.7 + 1), 0)
    return q


def straight(f):
    if f < 468:
        return smooth((f - 214) / 26)
    return 1 - smooth((f - 468) / 30)


def bake_arm():
    for f in FR:
        roblox_arm.pose(pv_arm, pv_elbow, kb_straight, unbend, arm_q(f), straight(f), hand)
        pv_arm.keyframe_insert('rotation_quaternion', frame=f)
        pv_elbow.keyframe_insert('rotation_quaternion', frame=f)
        kb_straight.keyframe_insert('value', frame=f)
        for path in ('location', 'rotation_quaternion', 'scale'):
            hand.keyframe_insert(path, frame=f)
    for idb, paths in ((pv_arm, ('rotation_quaternion',)), (pv_elbow, ('rotation_quaternion',)),
                       (hand, ('location', 'rotation_quaternion', 'scale'))):
        for path in paths:
            set_linear(idb, path)
    set_linear(kb_straight.id_data, 'key_blocks')


bake_arm()


def fist(f):
    """Tip of the raised fist in world space (body is still from frame 195)."""
    return body_loc(f) + SHOULDER + arm_q(f) @ (HAND_TIP - SHOULDER)


# ------------------------------------------------------------- 6. the staff
ves = O['Vesper']
for o in [ves] + list(ves.children_recursive):
    drop(o, 'hide_render')
    o.hide_render = False
for pth in ('location', 'rotation', 'scale'):
    drop(ves, pth)
ves.rotation_mode = 'QUATERNION'
ves.scale = (1.22,) * 3
HALF = 0.63                    # the staff is 1.26 m long, origin at its foot
P_LIFT = V((0.62, -0.42, 1.02))
Q_LIFT = eul(14, -16, 0)
TH0 = math.atan2(P_LIFT.y, P_LIFT.x)
R_ORB = P_LIFT.xy.length


def side(f):
    by = body_y(f)
    return V((0.42, by - 0.12, 0.76 + 0.018 * math.sin(TAU * f / 75))), \
        eul(2.5 * math.sin(TAU * f / 95), 3 * math.sin(TAU * f / 120 + 1), 4 * math.sin(TAU * f / 150))


def orbit(f):
    pr = smooth((f - 300) / 85)
    th = TH0 + pr * (TAU + 0.4)
    r = lerp(R_ORB, 0.6, pr)
    z = lerp(1.02, 0.95, pr) + 0.12 * math.sin(TAU * pr)
    c = V((r * math.cos(th), r * math.sin(th), z))
    t = V((-math.sin(th), math.cos(th), 0))
    q = Quaternion(t, pr * 1.5 * TAU) @ V((0, 0, 1)).rotation_difference(t)
    return c, q


def hover(f):
    return fist(f) + V((0.0, -0.02, HALF + 0.03 + 0.01 * math.sin(TAU * f / 40))), \
        Quaternion((0, 0, 1), rad(3) * (f - 415))


def vib_amp(f):
    if f < 225:
        return 0.0
    if f < 300:
        return 0.009 * smooth((f - 225) / 7)
    if f < 315:
        return lerp(0.009, 0.0, (f - 300) / 15)
    if 400 <= f < 470:
        return 0.0025
    return 0.0


def staff(f):
    if f < 230:
        c, q = side(f)
    elif f < 285:
        s = smooth((f - 230) / 55)
        c0, q0 = side(f)
        c, q = c0.lerp(P_LIFT, s), q0.slerp(Q_LIFT, s)
    elif f < 300:
        c, q = P_LIFT + V((0, 0, 0.012 * math.sin(TAU * f / 40))), Q_LIFT
    elif f < 385:
        c, q = orbit(f)
        w = smooth((f - 300) / 15)
        q = Q_LIFT.slerp(q, w)
    elif f < 415:
        s = smooth((f - 385) / 30)
        c0, q0 = orbit(385)
        c1, q1 = hover(f)
        c, q = c0.lerp(c1, s), q0.slerp(q1, s)
    elif f < 470:
        c, q = hover(f)
    elif f < 500:
        s = smooth((f - 470) / 30)
        c0, q0 = hover(f)
        c1, q1 = side(f)
        c, q = c0.lerp(c1, s), q0.slerp(q1, s)
    else:
        c, q = side(f)
    a = vib_amp(f)
    if a:
        c = c + V((math.sin(f * 2.31 + 0.3), math.sin(f * 2.97 + 1.1), math.sin(f * 3.53 + 2.0))) * a
        j = a * 260
        q = q @ eul(j * math.sin(f * 2.53), j * math.sin(f * 3.11 + 0.7), j * 0.5 * math.sin(f * 1.7))
    return c, q


STAFF = {f: staff(f) for f in FR}
bake(ves, 'rotation_quaternion', lambda f: STAFF[f][1])
bake(ves, 'location', lambda f: STAFF[f][0] - STAFF[f][1] @ V((0, 0, HALF)))
bake(ves, 'scale', lambda f: (1.22,) * 3)

# Gem: a third pulse when the staff settles above his hand.
opal = bpy.data.materials['Opal']
spike(opal.node_tree, 'nodes["Principled BSDF"].inputs["Emission Strength"].default_value', 417, 30.0)
if 'Gem glow' in O:
    spike(O['Gem glow'].data, 'energy', 417, 7.0)

# ------------------------------------------------------------- 7. head
drop(head, 'rotation')
head.rotation_mode = 'XYZ'
for f, x, z in [(0, 6, 0), (150, 6, -1), (178, 8, -2), (200, -3, 0), (214, -2, 6), (240, -6, 14),
                (300, -6, 10), (322, -4, -18), (346, -5, -26), (362, -4, 18), (386, -8, 12),
                (416, -12, 9), (450, -3, 0), (510, -2, 0), (600, -2, 4), (690, -2, 0),
                (790, 2, -6), (862, 5, -12), (899, 5, -12)]:
    key(head, 'rotation_euler', f, Euler((rad(x), 0, rad(z))))

# ------------------------------------------------------------- 8. floor ripples
for mat in bpy.data.materials:
    nt = mat.node_tree
    if not nt or 'Ripple pulse T' not in nt.nodes:
        continue
    for nm, f0 in (('Ripple pulse T', 225), ('Ripple feather T', 870)):
        drop(nt, 'nodes["%s"]' % nm)
        node_ = nt.nodes[nm]
        for f in FR:
            node_.outputs[0].default_value = (f - f0) / FPS if f >= f0 else -1.0
            nt.keyframe_insert('nodes["%s"].outputs[0].default_value' % nm, frame=f)
    set_linear(nt, 'nodes["Ripple')

# Stray feathers drift in after the wings open (was 8.1-13.6 s).
ng = bpy.data.node_groups.get('Stray feathers')
if ng:
    for n in ng.nodes:
        if n.bl_idname == 'ShaderNodeMapRange':
            a, b = n.inputs['From Min'].default_value, n.inputs['From Max'].default_value
            new = {8.1: 17.2, 8.6: 17.7, 13.0: 25.8, 13.6: 26.4}
            for k_, v_ in new.items():
                if abs(a - k_) < 0.05:
                    n.inputs['From Min'].default_value = v_
                if abs(b - k_) < 0.05:
                    n.inputs['From Max'].default_value = v_

# ------------------------------------------------------------- 9. cameras
for m in list(sc.timeline_markers):
    sc.timeline_markers.remove(m)
for o in list(O):
    if o.type == 'CAMERA' or (o.name.endswith('.Aim') and o.name[:1] == 'S' and o.name[1:2].isdigit()):
        bpy.data.objects.remove(o)
cams = bpy.data.collections.get('Cameras') or sc.collection
fall = O['Feather.Ivory.Fall']


def shot(name, f0, f1, pos, aim, lens, fstop, focus):
    cd = bpy.data.cameras.new(name)
    cd.lens = lens
    cd.sensor_fit = 'VERTICAL'
    cd.sensor_height = 36
    cd.clip_start = 0.01
    cd.dof.use_dof = True
    cd.dof.aperture_fstop = fstop
    cam = bpy.data.objects.new(name, cd)
    cams.objects.link(cam)
    cam.rotation_mode = 'QUATERNION'
    for f in range(f0, f1 + 1):
        p, a = V(pos(f)), V(aim(f))
        cam.location = p
        cam.rotation_quaternion = (a - p).to_track_quat('-Z', 'Y')
        cam.keyframe_insert('location', frame=f)
        cam.keyframe_insert('rotation_quaternion', frame=f)
        cd.dof.focus_distance = max(0.05, (V(focus(f)) - p).length)
        cd.dof.keyframe_insert('focus_distance', frame=f)
    set_linear(cam)
    set_linear(cd)
    m = sc.timeline_markers.new(name, frame=f0)
    m.camera = cam
    return cam


def tt(f, f0, f1):
    return smooth((f - f0) / (f1 - f0))


def sam_at(z):
    return lambda f: (0, body_y(f), z)


shot('S01 Out of the fog', 0, 89,
     lambda f: (0.12, body_y(f) - lerp(2.3, 1.6, f / 89), 0.2),
     lambda f: (0, body_y(f), lerp(0.75, 0.8, f / 89)), 30, 4.0, sam_at(0.75))
shot('S02 Steps', 90, 149,
     lambda f: (-0.95, body_y(f) - 0.85, 0.14),
     lambda f: (0, body_y(f) + 0.05, 0.22), 30, 3.2, sam_at(0.1))
shot('S03 He stops', 150, 209,
     lambda f: V((0.05, -2.0, 0.95)).lerp(V((0.03, -1.4, 0.88)), tt(f, 150, 209)),
     lambda f: (0, body_y(f), lerp(0.7, 0.76, tt(f, 150, 209))), 35, 2.8, sam_at(0.78))
shot('S04 Hand up', 210, 299,
     lambda f: V((0.95, -1.55, 0.42)).lerp(V((0.8, -1.3, 0.5)), tt(f, 210, 299)),
     lambda f: V((0.32, -0.25, 0.85)).lerp(V((0.45, -0.35, 0.98)), tt(f, 210, 299)), 28, 3.5,
     lambda f: STAFF[f][0])


def s5(f):
    a = rad(lerp(-90, -62, tt(f, 300, 389)))
    return (2.2 * math.cos(a), 2.2 * math.sin(a), lerp(1.4, 1.25, tt(f, 300, 389)))


# Wide enough that the whole staff stays in frame as it circles him.
shot("S05 Staff orbit", 300, 389, s5, lambda f: (0, 0, 0.9), 24, 8.0, lambda f: (0, 0, 0.9))
shot('S06 Above the palm', 390, 449,
     lambda f: V((0.8, -1.75, 1.0)).lerp(V((0.62, -1.45, 1.05)), tt(f, 390, 449)),
     lambda f: V((0.22, -0.12, 1.15)).lerp(V((0.2, -0.1, 1.25)), tt(f, 390, 449)), 26, 4.0,
     lambda f: STAFF[f][0])
shot('S07 Wings open', 450, 509,
     lambda f: V((0.55, 1.55, 0.28)).lerp(V((0.42, 1.8, 0.42)), tt(f, 450, 509)),
     lambda f: (0, 0, lerp(0.85, 0.95, tt(f, 450, 509))), 24, 5.6, lambda f: (0, 0.15, 0.8))


def s8(f):
    t = (f - 510) / 179.0
    pr = 0.5 - 0.5 * math.cos(math.pi * t)
    a = rad(-90 + 360 * pr)
    return (1.5 * math.cos(a), 1.5 * math.sin(a), 0.85 + 0.1 * math.sin(TAU * t))


shot('S08 The reveal', 510, 689, s8, lambda f: (0, 0, 0.78), 17, 5.6, lambda f: (0, 0, 0.78))
shot('S09 Crane up', 690, 779,
     lambda f: V((0, -1.9, 0.7)).lerp(V((0, -4.4, 3.0)), tt(f, 690, 779)),
     lambda f: V((0, 0, 0.8)).lerp(V((0, 1.2, 1.35)), tt(f, 690, 779)), 24, 8.0, lambda f: (0, 0, 0.8))
FALL = {}
for f in range(780, F_END + 1):
    sc.frame_set(f)
    FALL[f] = fall.matrix_world.translation.copy()
shot('S10 Last feather', 780, F_END,
     lambda f: V((-0.45, -1.25, 0.10)).lerp(V((-0.38, -1.05, 0.095)), tt(f, 780, F_END)),
     lambda f: V((0, 0, 0.55)).lerp(V((0, 0, 0.6)), tt(f, 780, F_END)), 24, 4.0,
     lambda f: FALL[f] if 786 <= f <= 872 else (0, 0, 0.6))
sc.camera = O['S01 Out of the fog']

sc.frame_set(0)
bpy.ops.wm.save_as_mainfile(filepath=OUT)
print('saved', OUT)
