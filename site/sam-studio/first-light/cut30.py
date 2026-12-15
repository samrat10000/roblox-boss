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
# A planted-foot walk for a block-legged (Roblox) body: each foot stays put on
# the floor while it carries his weight, the other leg swings through with a
# small lift and toe tilt, the hips rise over the standing leg and drop when
# both feet are down, and his weight shifts side to side. He takes 10.5 steps
# so the last half step brings his feet together as he stops.
WALK = 3.2                    # metres down the nave
DECEL0, STOP = 171, 195       # brisk stop over the last 24 frames
V0 = WALK / (DECEL0 + (STOP - DECEL0) / 2)
STEPS = 10.5
STEP = WALK / STEPS           # metres per step
LEAN = rad(2.5)               # forward lean while walking


def body_y(f):
    if f <= DECEL0:
        return WALK - V0 * f
    if f <= STOP:
        t = f - DECEL0
        n = STOP - DECEL0
        return WALK - V0 * DECEL0 - V0 * (t - t * t / (2 * n))
    return 0.0


def speed_frac(f):
    if f <= DECEL0:
        return 1.0
    if f <= STOP:
        return 1 - (f - DECEL0) / (STOP - DECEL0)
    return 0.0


def phase(f):
    return min(STEPS, (WALK - body_y(f)) / STEP)


LEG = 0.422                   # hip pivot to floor (set from the pivots below)
ANK = 0.06                    # ankle pivot above the floor; the foot turns there to stay flat


def reach():
    return LEG - ANK          # hip to ankle: the radius the planted foot swings on


def gait(f):
    """Forward swing angle, lift and toe tilt of each leg, and the standing leg's angle."""
    p = phase(f)
    if p >= STEPS - 1e-6:
        return {'L': (0.0, 0.0, 0.0), 'R': (0.0, 0.0, 0.0)}, 0.0, p
    k = int(math.floor(p))
    u = p - k
    thm = math.asin(STEP / 2 / reach())
    stance = math.asin((STEP / 2 - u * STEP) / reach())
    swing = -thm + 2 * thm * (0.5 - 0.5 * math.cos(math.pi * u))
    lift = 0.02 * math.sin(math.pi * u)
    toe = rad(16) * math.sin(math.pi * u) * (1 - u) * 1.5
    if k == int(STEPS):       # last half step: the swinging foot comes down beside the other
        fade = 1 - smooth((u - 0.15) / 0.35)
        lift *= fade
        toe *= fade
    st, sw = ('L', 'R') if k % 2 == 0 else ('R', 'L')
    return {st: (stance, 0.0, 0.0), sw: (swing, lift, toe)}, stance, p


def sway(f):
    """Weight shift over the standing leg (metres, +x is his left)."""
    p = phase(f)
    a = 0.014 * math.sin(math.pi * p)
    if p > STEPS - 1:
        a *= 1 - smooth((p - (STEPS - 1)) / 0.5)
    return a


def lean(f):
    if f <= STOP:
        return LEAN * (0.4 + 0.6 * speed_frac(f) ** 0.5)
    t = (f - STOP) / 16.0       # settle: a little rock back, then upright
    return LEAN * 0.4 * math.exp(-3 * t) * math.cos(math.pi * 1.4 * min(t, 1.2)) if t < 1.5 else 0.0


# His upper body takes part in the lift: a small wind-up, the chest rising and
# turning toward the staff as the arm reaches, a lean back on each pull.
REACT = [(0, 0, 0), (204, 0, 0), (215, 1.6, -2.5), (230, -2.2, 5.0), (240, -1.6, 4.5),
         (252, -1.2, 4.0), (258, -2.6, 4.0), (266, -1.4, 4.2), (272, -1.4, 4.2), (278, -3.0, 4.6),
         (290, -2.0, 4.0), (300, -1.8, 3.5), (316, -3.6, 2.0), (330, -3.0, 0.5), (385, -3.0, 0.0),
         (410, -2.6, 1.0), (418, -4.0, 1.5), (440, -3.0, 1.0), (468, -2.5, 0.5), (500, 0, 0), (899, 0, 0)]


def body_react(f):
    """Extra (pitch, yaw) of the body in radians. Pitch + leans forward."""
    for (f0, p0, y0), (f1, p1, y1) in zip(REACT, REACT[1:]):
        if f0 <= f <= f1:
            t = smooth((f - f0) / (f1 - f0))
            return rad(lerp(p0, p1, t)), rad(lerp(y0, y1, t))
    return 0.0, 0.0


def body_rot(f):
    pr, yr = body_react(f)
    return Euler((lean(f) + pr, 0, rad(1.8) * speed_frac(f) * math.sin(math.pi * phase(f)) + yr))


def body_loc(f):
    legs, stance, p = gait(f)
    # hips ride over the standing leg; the body turns about the hips, not the floor
    hip = V((0, 0, LEG))
    return V((sway(f), body_y(f), -reach() * (1 - math.cos(stance)))) + hip - body_rot(f).to_matrix() @ hip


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
LEG = pv_leg['L'].matrix_world.translation.z
# Ankles: the shoes turn on their own so the standing foot stays flat on the floor.
pv_foot = {}
for s_, legs_ in (('L', legL), ('R', legR)):
    shoes = [o for o in legs_ if o.name.startswith('shoes.')]
    mn, mx = bbox(shoes)
    pv = pivot('Pivot.Foot.' + s_, shoes, V(((mn.x + mx.x) / 2, (mn.y + mx.y) / 2, ANK)))
    pv.parent = pv_leg[s_]
    pv.matrix_parent_inverse = pv_leg[s_].matrix_world.inverted()
    pv.rotation_mode = 'XYZ'
    pv_foot[s_] = pv
bpy.context.view_layer.update()


def leg_rot(f, s_):
    legs, stance, p = gait(f)
    fwd, lift, toe = legs[s_]
    roll = math.asin(max(-0.5, min(0.5, sway(f) / reach())))   # keep the feet under the floor marks
    return Euler((-fwd - body_rot(f).x, roll, 0))


def leg_scale(f, s_):
    legs, stance, p = gait(f)
    return V((1, 1, 1 - legs[s_][1] / LEG))


def foot_rot(f, s_):
    legs, stance, p = gait(f)
    fwd, lift, toe = legs[s_]
    return Euler((fwd + toe, 0, 0))     # flat on the floor, toe tipping down as the foot leaves


for s_ in ('L', 'R'):
    pv_leg[s_].rotation_mode = 'XYZ'
    bake(pv_leg[s_], 'rotation_euler', lambda f, s_=s_: leg_rot(f, s_))
    bake(pv_leg[s_], 'scale', lambda f, s_=s_: leg_scale(f, s_))
    bake(pv_foot[s_], 'rotation_euler', lambda f, s_=s_: foot_rot(f, s_))
bake(body, 'location', body_loc)
# Lean forward while walking, a slight turn of the hips with each step.
bake(body, 'rotation_euler', body_rot)

# Keep the candles out of his path (and the floating staff's): any candle he
# would walk through moves sideways, keeping its group's spacing.
for i in range(100):
    lamp = O.get('Candle %02d.001' % i)
    if lamp is None:
        break
    cx, cy = lamp.location.x, lamp.location.y
    if -0.3 < cx < 0.6 and 0.3 < cy < 3.7:
        sh = bpy.data.objects.new('Candle shift %02d' % i, None)
        lamp.users_collection[0].objects.link(sh)
        sh.location = (-0.45 if cx < 0.15 else 0.35, 0, 0)
        for nm in ('Candle %02d', 'Candle %02d.001', 'Wick %02d', 'Flame %02d'):
            o_ = O.get(nm % i)
            if o_ is not None and o_.parent is None:
                o_.parent = sh
                o_.matrix_parent_inverse = Matrix.Identity(4)
        print('moved candle', i, 'from x', round(cx, 2))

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

def aim(x, y, z):
    return V((0, 0, -1)).rotation_difference(V((x, y, z)).normalized())


QI = Quaternion()
QW = aim(0.32, 0.30, -0.9)      # wind-up: arm drawn back a little, fist clenched
QA = aim(0.8, -0.5, 0.25)       # reach toward the staff
QB = aim(0.55, -0.35, 0.75)     # hand raised, staff above it
QP = aim(0.72, -0.30, 0.10)     # a pull: arm drawn in toward him


def toward(qa, qb, t):
    """Slerp that may run past the end (t > 1) for overshoot."""
    d = qb @ qa.inverted()
    ax, an = d.to_axis_angle()
    if an > math.pi:
        an -= TAU
    return Quaternion(ax, an * t) @ qa


def back(t, k=1.5):
    """Ease out with a small overshoot past 1, then settle."""
    t = max(0.0, min(1.0, t)) - 1
    return 1 + (k + 1) * t ** 3 + k * t ** 2


def bump(f, f0, rise, fall):
    if f < f0 - rise or f > f0 + fall:
        return 0.0
    if f < f0:
        return smooth((f - (f0 - rise)) / rise)
    return 1 - smooth((f - f0) / fall)


def arm_q(f):
    if f < 205:
        q = QI
    elif f < 216:
        q = QI.slerp(QW, smooth((f - 205) / 11))
    elif f < 238:
        q = toward(QW, QA, back((f - 216) / 22))
    elif f < 302:
        q = QA.slerp(QP, 0.6 * bump(f, 258, 4, 12) + 0.75 * bump(f, 277, 4, 14))
    elif f < 322:
        q = toward(QA, QB, back((f - 302) / 20, 1.2))
    elif f < 468:
        # a small conducting circle while the staff orbits, a push up at the gem pulse
        pr = smooth((f - 300) / 85) * (1 - smooth((f - 385) / 20))
        circ = eul(5 * pr * math.sin(TAU * smooth((f - 300) / 85)), 0, 6 * pr * math.cos(TAU * smooth((f - 300) / 85)))
        push = eul(-6 * bump(f, 416, 6, 22), 0, 0)
        q = push @ circ @ QB
    elif f < 500:
        q = QB.slerp(QI, smooth((f - 468) / 32))
    else:
        q = QI
    tr = 0.0                       # the hand stays almost still; the staff does the shaking
    if 230 <= f < 300:
        tr = 0.3 * smooth((f - 230) / 10)
    elif 300 <= f < 470:
        tr = 0.12
    if tr:
        q = q @ eul(tr * math.sin(f * 1.9), tr * math.sin(f * 2.7 + 1), 0)
    return q


def straight(f):
    if f < 468:
        return 0.35 * smooth((f - 205) / 11) + 0.65 * smooth((f - 214) / 18)
    return 1 - smooth((f - 468) / 32)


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
    return body_loc(f) + body_rot(f).to_matrix() @ (SHOULDER + arm_q(f) @ (HAND_TIP - SHOULDER))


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
    # It flies upright, leaning into its path and turning on its own axis, so the
    # cross head catches the light and it never goes edge-on to the camera.
    rh = V((math.cos(th), math.sin(th), 0))
    speed = max(0.0, min(1.0, 4 * pr * (1 - pr)))
    q = Quaternion(rh, -rad(24) * speed) @ Quaternion((0, 0, 1), th + pr * 2 * TAU)
    return c, q


def hover(f):
    return fist(f) + V((0.0, -0.02, HALF + 0.03 + 0.01 * math.sin(TAU * f / 40))), \
        Quaternion((0, 0, 1), rad(3) * (f - 415))


def vib_amp(f):
    """Shake of the staff in metres: builds while he pulls, snaps loose at 285."""
    if f < 224:
        return 0.0
    if f < 285:
        return lerp(0.010, 0.026, smooth((f - 224) / 55)) * smooth((f - 224) / 4) \
            * (1 + 0.35 * bump(f, 258, 3, 8) + 0.45 * bump(f, 277, 3, 8))
    if f < 300:
        return 0.026 * (1 - smooth((f - 285) / 15)) + 0.004
    if f < 312:
        return 0.004 * (1 - (f - 300) / 12)
    if 404 <= f < 470:
        return 0.003 * bump(f, 420, 16, 50)
    return 0.0


def rattle(f, seed):
    """Fast, uneven shake: hashed noise every frame plus a wobble."""
    h = math.sin(f * 12.9898 + seed * 78.233) * 43758.5453
    n = (h - math.floor(h)) * 2 - 1
    return 0.65 * n + 0.35 * math.sin(f * (1.3 + 0.37 * seed) + seed)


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
        c = c + V((rattle(f, 1), rattle(f, 2), 0.6 * rattle(f, 3))) * a
        j = a * 240                   # degrees: about 6 at the peak
        q = q @ eul(j * rattle(f, 4), j * rattle(f, 5), j * 0.4 * rattle(f, 6))
    return c, q


STAFF = {f: staff(f) for f in FR}
bake(ves, 'rotation_quaternion', lambda f: STAFF[f][1])
bake(ves, 'location', lambda f: STAFF[f][0] - STAFF[f][1] @ V((0, 0, HALF)))
bake(ves, 'scale', lambda f: (1.22,) * 3)

# Gem: a third pulse when the staff settles above his hand.
opal = bpy.data.materials['Opal']
spike(opal.node_tree, 'nodes["Principled BSDF"].inputs["Emission Strength"].default_value', 417, 30.0)
if 'Gem glow' in O:
    # In the eclipse the gem is the light on his face: it glows steadily while it
    # hovers above his hand, flaring at 417.
    gd = O['Gem glow'].data
    fc_g = fcurve(gd, 'energy')
    e390, e462 = fc_g.evaluate(390), fc_g.evaluate(462)
    for kp in [k for k in fc_g.keyframe_points if 390 <= k.co.x <= 462][::-1]:
        fc_g.keyframe_points.remove(kp)
    for f_, v_ in ((390, e390), (402, 10.0), (450, 10.0), (462, e462)):
        key(gd, 'energy', f_, v_)
    spike(gd, 'energy', 417, 35.0)

# ------------------------------------------------------------- 7. head
drop(head, 'rotation')
head.rotation_mode = 'XYZ'
for f, x, z in [(0, 6, 0), (150, 6, -1), (178, 8, -2), (200, -3, 0), (214, -2, 6), (240, -6, 14),
                (300, -6, 10), (322, -4, -18), (346, -5, -26), (362, -4, 18), (386, -8, 12),
                (416, -12, 9), (450, -3, 0), (510, -2, 0), (600, -2, 4), (690, -2, 0),
                (790, 2, -6), (862, 5, -12), (899, 5, -12)]:
    key(head, 'rotation_euler', f, Euler((rad(x), 0, rad(z))))

# His eyes follow the staff while he holds it: blend a tracked aim over the
# keyed head turns, clamped to what a neck can do and limited in speed.
sc.frame_set(220)
eye_b = body.matrix_world.inverted() @ (head.matrix_world.translation + V((0, 0, 0.12)))
base_x = fcurve(head, 'rotation_euler', 0)
base_z = fcurve(head, 'rotation_euler', 2)
BASE = {f: (base_x.evaluate(f), base_z.evaluate(f)) for f in FR}


def track_w(f):
    return 0.85 * smooth((f - 214) / 12) * (1 - smooth((f - 452) / 26))


HEAD = {}
prev = None
for f in FR:
    bx, bz = BASE[f]
    w = track_w(f)
    if w > 0:
        d = body_rot(f).to_matrix().inverted() @ (STAFF[f][0] - body_loc(f)) - eye_b
        yaw = max(-rad(50), min(rad(50), math.atan2(d.x, -d.y)))
        pitch = max(-rad(35), min(rad(10), -math.atan2(d.z, math.hypot(d.x, d.y))))
        tx, tz = lerp(bx, pitch, w), lerp(bz, yaw, w)
    else:
        tx, tz = bx, bz
    if prev is not None:
        lim = rad(6)
        tx = prev[0] + max(-lim, min(lim, tx - prev[0]))
        tz = prev[1] + max(-lim, min(lim, tz - prev[1]))
    prev = (tx, tz)
    HEAD[f] = Euler((tx, 0, tz))
drop(head, 'rotation')
bake(head, 'rotation_euler', lambda f: HEAD[f])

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
     lambda f: V((0.1, -2.1, 0.95)).lerp(V((0.12, -1.75, 0.88)), tt(f, 150, 209)),
     lambda f: (0.12, body_y(f), lerp(0.7, 0.76, tt(f, 150, 209))), 35, 2.8, sam_at(0.78))
shot('S04 Hand up', 210, 299,
     lambda f: V((0.95, -1.55, 0.42)).lerp(V((0.8, -1.3, 0.5)), tt(f, 210, 299)),
     lambda f: V((0.32, -0.25, 0.85)).lerp(V((0.45, -0.35, 0.98)), tt(f, 210, 299)), 28, 3.5,
     lambda f: STAFF[f][0])


def s5(f):
    a = rad(lerp(-90, -62, tt(f, 300, 389)))
    return (2.0 * math.cos(a), 2.0 * math.sin(a), lerp(1.35, 1.2, tt(f, 300, 389)))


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
