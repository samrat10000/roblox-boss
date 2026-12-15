"""FIRST LIGHT: build the editable Blender scene for the 15 s A01 reel.

Run with Blender 5.x (or the bpy module):
    blender -b -P build_scene.py -- [out.blend]
    python build_scene.py [out.blend]          # with `pip install bpy`

Reads the Sanctum GLBs in ../sanctum/dist (run ../sanctum/restore.py first) and
never writes to them. Everything here is timed in frames at 30 fps, 0 to 449.
"""
import bpy, math, sys, os
from mathutils import Vector, Matrix, Euler, Quaternion
from bpy_extras import anim_utils

HERE = os.path.dirname(os.path.abspath(__file__))
DIST = os.path.normpath(os.path.join(HERE, '..', 'sanctum', 'dist'))
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
OUT = argv[0] if argv else os.path.join(HERE, 'first-light.blend')

FPS, F_END = 30, 449
PULSE = 105        # first pulse: Vesper gem
SWAP_IN = 130      # reflection stops being the dark twin
OPEN0, OPEN1 = 180, 240   # Seraph Unfurl, lands on the bass hit
LAND = 436         # falling feather meets the water, reflection turns dark again
rad = math.radians


def smooth(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def lerp(a, b, t):
    return a + (b - a) * t


def fcurves(idb):
    ad = idb.animation_data
    if not ad or not ad.action:
        return []
    cb = anim_utils.action_get_channelbag_for_slot(ad.action, ad.action_slot)
    return list(cb.fcurves) if cb else []


def owner_attr(idb, path):
    owner_path, _, attr = path.rpartition('.')
    return (idb.path_resolve(owner_path) if owner_path else idb), attr


def key(idb, path, frame, value, interp=None):
    owner, attr = owner_attr(idb, path)
    setattr(owner, attr, value)
    idb.keyframe_insert(path, frame=frame)
    if interp:
        for fc in fcurves(idb):
            if fc.data_path == path:
                for kp in fc.keyframe_points:
                    if abs(kp.co.x - frame) < 1e-4:
                        kp.interpolation = interp


def set_interp(idb, interp, path_prefix=None):
    for fc in fcurves(idb):
        if path_prefix is None or fc.data_path.startswith(path_prefix):
            for kp in fc.keyframe_points:
                kp.interpolation = interp


def bake(idb, path, fn, frames=range(0, F_END + 1)):
    """Key fn(frame) every frame, linear."""
    owner, attr = owner_attr(idb, path)
    for f in frames:
        setattr(owner, attr, fn(f))
        idb.keyframe_insert(path, frame=f)
    set_interp(idb, 'LINEAR', path)


def empty(name, loc=(0, 0, 0), parent=None, coll=None, size=0.05):
    e = bpy.data.objects.new(name, None)
    e.empty_display_size = size
    (coll or bpy.context.scene.collection).objects.link(e)
    e.location = loc
    bpy.context.view_layer.update()
    if parent:
        e.parent = parent
        e.matrix_parent_inverse = parent.matrix_world.inverted()
    return e


def reparent(obj, parent):
    bpy.context.view_layer.update()
    mw = obj.matrix_world.copy()
    obj.parent = parent
    obj.matrix_parent_inverse = parent.matrix_world.inverted()
    obj.matrix_world = mw


def import_glb(path, coll_name):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    new = [o for o in bpy.data.objects if o not in before]
    coll = bpy.data.collections.new(coll_name)
    bpy.context.scene.collection.children.link(coll)
    for o in new:
        for c in list(o.users_collection):
            c.objects.unlink(o)
        coll.objects.link(o)
    return coll, new


def find(objs, base):
    """Object whose name is base or base.NNN (Blender's duplicate suffix)."""
    for o in objs:
        n = o.name
        if n == base:
            return o
        head, _, tail = n.rpartition('.')
        if head == base and tail.isdigit() and len(tail) == 3:
            return o
    raise KeyError(base)


HEAD_PARTS = ('hair', 'head', 'eyes', 'brows', 'mouth', 'glasses')


def part(o):
    return o.name.split('.')[0]


# --------------------------------------------------------------------- scene
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.name = 'FIRST LIGHT'
sc.render.fps = FPS
sc.frame_start, sc.frame_end = 0, F_END
sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
sc.render.engine = 'CYCLES'
sc.cycles.device = 'CPU'
sc.cycles.samples = 24
sc.cycles.adaptive_threshold = 0.03
sc.cycles.use_denoising = True
sc.cycles.max_bounces = 6
sc.cycles.diffuse_bounces = 2
sc.cycles.glossy_bounces = 3
sc.cycles.transmission_bounces = 4
sc.cycles.sample_clamp_indirect = 4.0
sc.render.use_persistent_data = True
sc.view_settings.view_transform = 'AgX'
try:
    sc.view_settings.look = 'AgX - Punchy'
except TypeError:
    pass
sc.render.film_transparent = False
sc.view_settings.exposure = 0.45

world = bpy.data.worlds.new('Void')
world.use_nodes = True
bg = world.node_tree.nodes.get('Background')
bg.inputs['Color'].default_value = (0.003, 0.003, 0.005, 1)
bg.inputs['Strength'].default_value = 1.0
sc.world = world

# ------------------------------------------------------------ real Sam (Seraph)
sam_coll, sam = import_glb(os.path.join(DIST, 'A01-Seraph.glb'), 'Sam')
O = lambda n: find(sam, n)
body_meshes = [o for o in sam if o.type == 'MESH' and o.parent is None]
head_meshes = [o for o in body_meshes if part(o) in HEAD_PARTS]
wing_root = {s: O('Wing.' + s) for s in 'LR'}
wing_mesh = {s: O('Wing.%s.mesh' % s) for s in 'LR'}
crown = {s: O('Crown.' + s) for s in 'LR'}
crown_mesh = {s: O('Crown.%s.mesh' % s) for s in 'LR'}
seraph_root = O('Seraph')
vesper = O('Vesper')
pendant = O('Pendant')

# Ivory wings: same rig, transforms and Unfurl as Seraph, sand-coloured feathers.
# Swap the mesh data so every rig, key and constraint below stays the same.
iv_coll, ivory = import_glb(os.path.join(DIST, 'Ivory.glb'), 'Ivory (swap)')
for s_ in 'LR':
    wing_mesh[s_].data = find(ivory, 'Wing.%s.mesh' % s_).data
for o in ivory:
    if o.animation_data:
        o.animation_data_clear()
    bpy.data.objects.remove(o)
bpy.data.collections.remove(iv_coll)

# Unfurl: importer made 0..60 at 30 fps; slide it to 180..240.
unfurl = wing_root['L'].animation_data.action
unfurl.name = 'Seraph Unfurl (180-240)'
for s in 'LR':
    for fc in fcurves(wing_root[s]):
        for kp in fc.keyframe_points:
            kp.co.x += OPEN0
            kp.handle_left.x += OPEN0
            kp.handle_right.x += OPEN0
sc.frame_set(OPEN1)

ctl_body = empty('Ctl.Body', size=0.3, coll=sam_coll)
ctl_head = empty('Ctl.Head', (0, 0, 0.72), ctl_body, sam_coll, 0.12)
focus = empty('Focus.Glasses', (0, -0.105, 0.795), ctl_head, sam_coll, 0.03)
for o in body_meshes:
    reparent(o, ctl_head if o in head_meshes else ctl_body)
reparent(seraph_root, ctl_body)
for s in 'LR':
    reparent(crown[s], ctl_head)
    crown[s].rotation_mode = 'XYZ'

# ------------------------------------------- reflection twin (Eclipse), glossy-only
twin_coll, twin = import_glb(os.path.join(DIST, 'A01-Eclipse.glb'), 'Reflection twin')
T = lambda n: find(twin, n)
for o in twin:
    if o.animation_data:
        o.animation_data_clear()
for n in ('Halo', 'Planet', 'Orbit', 'Harness', 'Chain.L', 'Chain.R'):
    for o in [T(n)] + list(T(n).children):
        o.hide_render = True
        o.hide_viewport = True
tw_body = empty('Twin.Body', size=0.3, coll=twin_coll)
c = tw_body.constraints.new('COPY_TRANSFORMS')
c.target = ctl_body
tw_head = empty('Twin.Head', (0, 0, 0.72), tw_body, twin_coll, 0.12)
c = tw_head.constraints.new('COPY_ROTATION')
c.target = ctl_head
c.mix_mode = 'ADD'
c.owner_space = c.target_space = 'LOCAL'
tw_redline = T('A01.Redline')
reparent(tw_redline, tw_body)
for o in list(tw_redline.children):
    if part(o) in HEAD_PARTS:
        reparent(o, tw_head)
tw_wing = {s: T('Wing.' + s) for s in 'LR'}
for s in 'LR':
    reparent(tw_wing[s], tw_body)
    tw_wing[s].rotation_mode = 'XYZ'
twin_visible = [o for o in twin if o.type == 'MESH' and not o.hide_render]
for o in twin_visible:
    o.visible_camera = False
    o.visible_diffuse = False
    o.visible_shadow = False
    o.visible_transmission = False
    o.visible_volume_scatter = False
    o.visible_glossy = True

# ------------------------------------------------------------- body performance
# Breathing period 90 frames so 0 and 450 match; one shoulder lift on the pulse.
def breath(f):
    b = 0.0035 * math.sin(2 * math.pi * f / 90)
    lift = 0.006 * math.exp(-((f - PULSE - 4) / 7.0) ** 2)
    return (1.0, 1.0, 1.0 + b + lift)


bake(ctl_body, 'scale', breath)

# Head: X = chin down (+), Z = turn toward screen right (+). Degrees.
head_keys = [
    (0, 0, 0), (44, 0, 0),            # still, looking ahead
    (50, 0.5, 0), (62, 9, -1),        # notices: chin drops toward the floor
    (80, 9.5, -1), (98, 8, 0),
    (108, 6.5, 4),                    # pulse: small turn toward Vesper
    (146, 6, 3),
    (152, 6, 2), (166, -3, 0),        # looks into the lens, chin lifts
    (239, -2.5, 0), (330, -2.5, 0),
    (404, -2.5, 6),                   # tracks the orbit
    (416, -2.5, 6), (430, 0, 0), (449, 0, 0),
]
ctl_head.rotation_mode = 'XYZ'
for f, x, z in head_keys:
    key(ctl_head, 'rotation_euler', f, Euler((rad(x), 0, rad(z))))
# Reflection head: offset only while it is the dark twin.
tw_head.rotation_mode = 'XYZ'
for f, x, z in [(0, -6, -3), (40, -6, -3), (56, -8, -4), (100, 0, 0), (LAND, 0, 0), (449, -6, -3)]:
    key(tw_head, 'rotation_euler', f, Euler((rad(x), 0, rad(z))))

# ------------------------------------------------------ shadow wings (reflection)
frames_all = list(range(0, F_END + 1))
def eclipse_yaw(s, f):
    sign = 1 if s == 'L' else -1
    base = -34.0      # partly folded behind him
    tw = 0.0
    if s == 'R':      # one twitch in shot 1, a smaller echo in shot 2
        tw = 14 * math.exp(-((f - 18) / 4.0) ** 2) - 4 * math.exp(-((f - 26) / 4.0) ** 2)
        tw += 6 * math.exp(-((f - 72) / 5.0) ** 2)
    return rad(sign * (base + tw))


def eclipse_scale(f):
    if f < PULSE + 1:
        s = 1.0
    elif f <= SWAP_IN - 2:
        s = 1 - smooth((f - PULSE - 1) / (SWAP_IN - 3 - PULSE))
    elif f < LAND - 4:
        s = 0.0
    else:
        s = smooth((f - (LAND - 4)) / 10.0)
    return max(s, 0.001)


# The reflection's wings are the Ivory wings themselves, in black, held half
# open behind him, so the dark omen has exactly the shape that unfolds later.
# (The Eclipse wing meshes are hidden.)
for s in 'LR':
    for o in [tw_wing[s], T('Wing.%s.mesh' % s)] + list(tw_wing[s].children_recursive):
        o.hide_render = True
        o.hide_viewport = True

dark_mats = {}


def dark_copy(m):
    if m.name not in dark_mats:
        d = m.copy()
        d.name = 'Shadow ' + m.name
        b = d.node_tree.nodes.get('Principled BSDF')
        if b:
            for l in list(b.inputs['Base Color'].links):
                d.node_tree.links.remove(l)
            b.inputs['Base Color'].default_value = (0.022, 0.014, 0.04, 1)
            b.inputs['Roughness'].default_value = 0.38
            b.inputs['Sheen Weight'].default_value = 1.0
            b.inputs['Sheen Tint'].default_value = (0.55, 0.35, 0.95, 1)
            b.inputs['Coat Weight'].default_value = 0.4
            b.inputs['Emission Strength'].default_value = 0.0
            b.inputs['Subsurface Weight'].default_value = 0.0
        dark_mats[m.name] = d
    return dark_mats[m.name]


def twin_frac(s, f):
    """How far open the shadow wings are (0 folded, 1 open), with the twitch."""
    base = 0.42
    tw = 0.0
    if s == 'R':
        tw = 0.22 * math.exp(-((f - 18) / 4.0) ** 2) - 0.06 * math.exp(-((f - 26) / 4.0) ** 2)
        tw += 0.1 * math.exp(-((f - 72) / 5.0) ** 2)
    return base + tw


shadow_wing = {}
for s in 'LR':
    root = bpy.data.objects.new('Twin.Wing.' + s, None)
    twin_coll.objects.link(root)
    root.parent = tw_body
    root.rotation_mode = 'QUATERNION'
    m = wing_mesh[s].copy()
    m.data = wing_mesh[s].data.copy()
    m.name = 'Twin.Wing.%s.mesh' % s
    for c_ in list(m.users_collection):
        c_.objects.unlink(m)
    twin_coll.objects.link(m)
    if m.animation_data:
        m.animation_data_clear()
    m.parent = root
    m.matrix_parent_inverse = Matrix.Identity(4)
    m.matrix_basis = Matrix.Identity(4)
    for i_, slot in enumerate(m.material_slots):
        m.data.materials[i_] = dark_copy(slot.material)
    for attr in ('visible_camera', 'visible_diffuse', 'visible_shadow', 'visible_transmission', 'visible_volume_scatter'):
        setattr(m, attr, False)
    m.visible_glossy = True
    shadow_wing[s] = (root, m)

for f in frames_all:
    for s in 'LR':
        fr = OPEN0 + 60 * twin_frac(s, f)
        sc.frame_set(int(fr), subframe=fr - int(fr))
        rel = seraph_root.matrix_local @ wing_root[s].matrix_local
        loc, rot, _ = rel.decompose()
        root = shadow_wing[s][0]
        root.location, root.rotation_quaternion = loc, rot
        root.scale = (eclipse_scale(f),) * 3
        for path in ('location', 'rotation_quaternion', 'scale'):
            root.keyframe_insert(path, frame=f)
for s in 'LR':
    set_interp(shadow_wing[s][0], 'LINEAR')
eclipse_wings = [T('Wing.L.mesh'), T('Wing.R.mesh')]
twin_visible = [o for o in twin_visible if o not in eclipse_wings] + [shadow_wing[s][1] for s in 'LR']

# Who the floor reflects: the dark twin before SWAP_IN and after LAND, Sam between.
for o in twin_visible + [tw_redline]:
    for f, hide in [(0, False), (SWAP_IN, True), (LAND, False)]:
        key(o, 'hide_render', f, hide)
real_glossy = body_meshes + [wing_mesh['L'], wing_mesh['R'], crown_mesh['L'], crown_mesh['R']]
for o in real_glossy:
    for f, vis in [(0, False), (SWAP_IN, True), (LAND, False)]:
        key(o, 'visible_glossy', f, vis)

# ------------------------------------------------------------- Seraph wings
# Ivory has no crown feathers, so the Seraph crowns stay hidden throughout.
for o in (crown_mesh['L'], crown_mesh['R']):
    o.hide_render = True
for o in (wing_mesh['L'], wing_mesh['R']):
    key(o, 'hide_render', 0, True)
    key(o, 'hide_render', OPEN0, False)
    # Hidden again once the camera has dropped below them in shot 8 (loop).
    key(o, 'hide_render', 441, True)


def wing_yaw(s, f):
    sc.frame_set(f)
    return wing_root[s].matrix_world.to_quaternion().to_euler('XYZ').z


def spring(target, omega, zeta, dt=1 / FPS, sub=8):
    """Damped follower of a target sequence. Returns follower positions."""
    x, v, out = target[0], 0.0, []
    h = dt / sub
    for tgt in target:
        for _ in range(sub):
            a = omega * omega * (tgt - x) - 2 * zeta * omega * v
            v += a * h
            x += v * h
        out.append(x)
    return out


frames = list(range(0, F_END + 1))
yaw = {s: [wing_yaw(s, f) for f in frames] for s in 'LR'}

# Feather-tip lag: an armature per wing whose single bone rotates the outer
# feathers about the wing root, weighted by distance from the root.
for s in 'LR':
    root, mesh = wing_root[s], wing_mesh[s]
    sc.frame_set(OPEN1)
    arm_data = bpy.data.armatures.new('Rig.Wing.' + s)
    arm = bpy.data.objects.new('Rig.Wing.' + s, arm_data)
    sam_coll.objects.link(arm)
    arm.parent = root
    arm.matrix_parent_inverse = Matrix.Identity(4)
    arm.location = (0, 0, 0)
    arm.show_in_front = True
    to_root = root.matrix_world.inverted() @ mesh.matrix_world
    pts = [to_root @ v.co for v in mesh.data.vertices]
    reach = max(math.hypot(p.x, p.z) for p in pts)
    out = -1 if s == 'L' else 1
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode='EDIT')
    b = arm_data.edit_bones.new('Tips')
    b.head = (0, 0, 0)
    b.tail = (out * reach * 0.5, 0, 0)
    b.roll = 0
    bpy.ops.object.mode_set(mode='OBJECT')
    vg = mesh.vertex_groups.new(name='Tips')
    for v, p in zip(mesh.data.vertices, pts):
        r = math.hypot(p.x, p.z) / reach
        vg.add([v.index], smooth((r - 0.28) / 0.62), 'REPLACE')
    mod = mesh.modifiers.new('Feather lag', 'ARMATURE')
    mod.object = arm
    mod.use_vertex_groups = True
    mesh.modifiers.move(len(mesh.modifiers) - 1, 0)
    pb = arm.pose.bones['Tips']
    pb.rotation_mode = 'QUATERNION'
    B = arm_data.bones['Tips'].matrix_local.to_3x3()
    follow = spring(yaw[s], omega=2 * math.pi * 2.1, zeta=0.32)
    for i, f in enumerate(frames):
        lag = (follow[i] - yaw[s][i]) * 0.85
        t = f / FPS
        flutter = 0.0
        if f >= OPEN1:
            k = f - OPEN1
            flutter = rad(4.5) * math.exp(-k / 18) * math.sin(k / 4.2) + rad(1.1) * math.sin(2 * math.pi * t / 2.0)
        R = (Matrix.Rotation(lag, 3, 'Z') @ Matrix.Rotation(out * flutter, 3, 'Y'))
        pb.rotation_quaternion = (B.inverted() @ R @ B).to_quaternion()
        pb.keyframe_insert('rotation_quaternion', frame=f)
    set_interp(arm, 'LINEAR')

for s in 'LR':
    bake(wing_root[s], 'scale', lambda f: (max(0.001, 1 - smooth((f - 424) / 15.0)),) * 3)

# Crown feathers unfold late and overshoot.
open_frac = [smooth((f - OPEN0) / (OPEN1 - OPEN0)) for f in frames]
crown_follow = spring([0.0] * 8 + open_frac[:-8], omega=2 * math.pi * 1.5, zeta=0.38)
for s in 'LR':
    sign = 1 if s == 'L' else -1
    for i, f in enumerate(frames):
        c = 1 - crown_follow[i]
        crown[s].rotation_euler = Euler((0, rad(sign * 38) * c, rad(-sign * 46) * c))
        crown[s].keyframe_insert('rotation_euler', frame=f)
        sca = (0.35 + 0.65 * smooth((f - OPEN0) / 30.0)) * max(0.001, 1 - smooth((f - 424) / 15.0))
        crown[s].scale = (sca, sca, sca)
        crown[s].keyframe_insert('scale', frame=f)
    set_interp(crown[s], 'LINEAR')

# ------------------------------------------------------------------- Vesper
vesper.rotation_mode = 'XYZ'
v_loc = vesper.location.copy()
v_rot = vesper.rotation_euler.copy()


VESPER_SIZE = 1.22   # the cross staff stands a head taller than Sam


def vesper_loc(f):
    t = (f - 90) / FPS
    rise = 0.07 + 0.012 * math.sin(2 * math.pi * (f - 90) / 75)
    appear = smooth((f - 90) / 14.0)
    drift_x = -0.03 * smooth((f - 330) / 70.0)
    drift_y = -0.12 * smooth((f - 330) / 70.0)
    return Vector((v_loc.x + 0.06 + drift_x, v_loc.y + drift_y, v_loc.z + rise + 0.25 * (1 - appear)))


def vesper_scale(f):
    if f < 90:
        return 0.001
    s = VESPER_SIZE * smooth((f - 90) / 12.0)
    if f > 412:
        s *= 1 - smooth((f - 412) / 14.0)
    return max(s, 0.001)


bake(vesper, 'location', vesper_loc)
bake(vesper, 'scale', lambda f: (vesper_scale(f),) * 3)
bake(vesper, 'rotation_euler', lambda f: Euler((0, 0, v_rot.z + rad(4) * math.sin(2 * math.pi * f / 150))))
for f, h in [(0, True), (90, False), (427, True)]:
    key(vesper, 'hide_render', f, h)
    for ch in vesper.children_recursive:
        key(ch, 'hide_render', f, h)

# Pendant swings on its own: kicks on arrival, pulse, bass hit and orbit start.
pendant.rotation_mode = 'XYZ'
kicks = [(92, 9, 3), (PULSE, 7, -4), (OPEN1, 16, 6), (330, 5, -3)]
for f in frames:
    ax = ay = 0.0
    for k0, a, b in kicks:
        if f >= k0:
            d = (f - k0) / FPS
            env = math.exp(-d * 1.1)
            ax += rad(a) * env * math.sin(2 * math.pi * 1.15 * d)
            ay += rad(b) * env * math.sin(2 * math.pi * 0.9 * d + 0.6)
    ay += rad(1.5) * math.sin(2 * math.pi * f / 75)
    pendant.rotation_euler = Euler((ax, ay, 0))
    pendant.keyframe_insert('rotation_euler', frame=f)
set_interp(pendant, 'LINEAR')

# Gem: Opal is the red stone. One pulse, then a low glow.
opal = bpy.data.materials['Opal']
bsdf = opal.node_tree.nodes['Principled BSDF']
for f, e in [(0, 0.0), (90, 0.0), (100, 1.5), (PULSE - 2, 1.5), (PULSE + 1, 40.0), (PULSE + 14, 3.0),
             (OPEN1 - 1, 2.0), (OPEN1, 36.0), (OPEN1 + 12, 3.0), (449, 2.5)]:
    key(opal.node_tree, 'nodes["Principled BSDF"].inputs["Emission Strength"].default_value', f, e)

# -------------------------------------------------------------- glasses rims
rim_mats = {}
for o in head_meshes:
    if part(o) != 'glasses':
        continue
    for slot in o.material_slots:
        m = slot.material
        if m.name not in rim_mats:
            cpy = m.copy()
            cpy.name = 'Rim ' + m.name
            b = cpy.node_tree.nodes['Principled BSDF']
            col = b.inputs['Base Color'].default_value
            b.inputs['Emission Color'].default_value = (col[0] * 1.6, col[1] * 0.5, col[2] * 0.5, 1)
            rim_mats[m.name] = cpy
        slot.material = rim_mats[m.name]
for m in rim_mats.values():
    for f, e in [(0, 0.0), (148, 0.0), (158, 4.0), (178, 4.5), (186, 0.3), (240, 0.15), (449, 0.0)]:
        key(m.node_tree, 'nodes["Principled BSDF"].inputs["Emission Strength"].default_value', f, e)

# -------------------------------------------------------------------- feather
def make_feather(name, colour, coll, length=0.14):
    nl, nw = 28, 9
    verts, faces = [], []
    for i in range(nl):
        t = i / (nl - 1)
        w = length * 0.17 * math.sin(math.pi * min(1.0, t * 1.08)) ** 0.75 * (1 - 0.35 * t)
        if t < 0.12:
            w *= t / 0.12 * 0.4
        for j in range(nw):
            u = j / (nw - 1) * 2 - 1
            side = 0.8 if u < 0 else 1.0
            x = u * w * side
            y = (t - 0.5) * length
            z = 0.012 * math.sin(math.pi * t) + 0.006 * u * u - 0.004 * u
            verts.append((x, y, z))
    for i in range(nl - 1):
        for j in range(nw - 1):
            a = i * nw + j
            faces.append((a, a + 1, a + nw + 1, a + nw))
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.shade_smooth() if hasattr(me, 'shade_smooth') else None
    ob = bpy.data.objects.new(name, me)
    coll.objects.link(ob)
    mat = bpy.data.materials.new(name + ' vane')
    mat.use_nodes = True
    b = mat.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = colour
    b.inputs['Roughness'].default_value = 0.55
    b.inputs['Sheen Weight'].default_value = 0.6
    b.inputs['Subsurface Weight'].default_value = 0.15 if colour[0] > 0.5 else 0.0
    me.materials.append(mat)
    ob.rotation_mode = 'XYZ'
    return ob


fx = bpy.data.collections.new('Feathers')
sc.collection.children.link(fx)

# Shot 2: a dark feather rises across the red lens.
f_dark = make_feather('Feather.Dark.Lens', (0.012, 0.01, 0.018, 1), fx, 0.12)
for f, loc, rot in [(0, (-0.13, -0.34, 0.5), (40, 10, 30)), (58, (-0.13, -0.34, 0.5), (40, 10, 30)),
                    (64, (-0.15, -0.33, 0.70), (55, -10, 60)), (72, (-0.17, -0.32, 0.80), (70, -25, 95)),
                    (82, (-0.19, -0.31, 0.93), (90, -40, 140)), (89, (-0.21, -0.30, 1.02), (95, -45, 150))]:
    key(f_dark, 'location', f, Vector(loc))
    key(f_dark, 'rotation_euler', f, Euler([rad(a) for a in rot]))
for f, h in [(0, True), (59, False), (90, True)]:
    key(f_dark, 'hide_render', f, h)

# Shot 5: a white feather wipes the lens to hide the cut to the front.
SAND = (0.80, 0.66, 0.45, 1)
f_wipe = make_feather('Feather.Ivory.Wipe', SAND, fx, 0.085)   # small enough to read as a feather, not a blur
f_fall = make_feather('Feather.Ivory.Fall', SAND, fx, 0.17)
f_fall.visible_glossy = False
for fe, glow in ((f_wipe, 0.25), (f_fall, 0.35)):
    fb = fe.data.materials[0].node_tree.nodes['Principled BSDF']
    fb.inputs['Emission Color'].default_value = (1.0, 0.82, 0.58, 1)
    fb.inputs['Emission Strength'].default_value = glow
f_twin = make_feather('Feather.Black.Reflection', (0.01, 0.008, 0.014, 1), fx, 0.17)
for attr in ('visible_camera', 'visible_diffuse', 'visible_shadow', 'visible_transmission'):
    setattr(f_twin, attr, False)
c = f_twin.constraints.new('COPY_TRANSFORMS')
c.target = f_fall

# Falling feather path (shot 8) leaves the right wing and settles into the water.
fall = [(405, (-1.02, -0.22, 0.84), (20, -30, -10)), (414, (-0.86, -0.3, 0.66), (-25, -15, -60)),
        (422, (-0.62, -0.36, 0.48), (30, 20, -120)), (429, (-0.36, -0.40, 0.30), (-20, -10, -170)),
        (434, (-0.18, -0.41, 0.14), (8, 6, -210)), (438, (-0.15, -0.43, 0.012), (3, 0, -222)),
        (446, (-0.145, -0.435, -0.02), (2, 0, -226)), (449, (-0.145, -0.435, -0.03), (2, 0, -226))]
for f, loc, rot in fall:
    key(f_fall, 'location', f, Vector(loc))
    key(f_fall, 'rotation_euler', f, Euler([rad(a) for a in rot]))
for f, h in [(0, True), (405, False)]:
    key(f_fall, 'hide_render', f, h)
    key(f_twin, 'hide_render', f, h)

# -------------------------------------------------------------- floor & stage
def node(nt, kind, loc=(0, 0), **inputs):
    n = nt.nodes.new(kind)
    n.location = loc
    for k, v in inputs.items():
        if k == 'operation':
            n.operation = v
        else:
            n.inputs[k].default_value = v
    return n


def math_node(nt, op, a=None, b=None, loc=(0, 0)):
    n = nt.nodes.new('ShaderNodeMath')
    n.operation = op
    n.location = loc
    for i, v in enumerate((a, b)):
        if v is None:
            continue
        if isinstance(v, (int, float)):
            n.inputs[i].default_value = v
        else:
            nt.links.new(v, n.inputs[i])
    return n.outputs[0]


bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, 0))
floor = bpy.context.active_object
floor.name = 'Wet stone'
stage = bpy.data.collections.new('Stage')
sc.collection.children.link(stage)
for c in list(floor.users_collection):
    c.objects.unlink(floor)
stage.objects.link(floor)
mat = bpy.data.materials.new('Wet stone')
mat.use_nodes = True
nt = mat.node_tree
nt.nodes.clear()
outn = node(nt, 'ShaderNodeOutputMaterial', (1400, 0))
geo = node(nt, 'ShaderNodeNewGeometry', (-1400, 0))
sep = node(nt, 'ShaderNodeSeparateXYZ', (-1200, 0))
nt.links.new(geo.outputs['Position'], sep.inputs[0])


def ripple(cx, cy, value_name, speed, wavelength, width, life, gain, y0):
    tv = nt.nodes.new('ShaderNodeValue')
    tv.name = tv.label = value_name
    tv.location = (-1200, y0)
    dx = math_node(nt, 'SUBTRACT', sep.outputs[0], cx)
    dy = math_node(nt, 'SUBTRACT', sep.outputs[1], cy)
    r = math_node(nt, 'SQRT', math_node(nt, 'ADD', math_node(nt, 'MULTIPLY', dx, dx), math_node(nt, 'MULTIPLY', dy, dy)))
    front = math_node(nt, 'MULTIPLY', tv.outputs[0], speed)
    d = math_node(nt, 'SUBTRACT', r, front)
    wave = math_node(nt, 'SINE', math_node(nt, 'MULTIPLY', d, 2 * math.pi / wavelength))
    g = math_node(nt, 'DIVIDE', d, width)
    env = math_node(nt, 'EXPONENT', math_node(nt, 'MULTIPLY', math_node(nt, 'MULTIPLY', g, g), -1.0))
    fade = math_node(nt, 'SUBTRACT', 1.0, math_node(nt, 'DIVIDE', tv.outputs[0], life))
    fade.node.use_clamp = True
    alive = math_node(nt, 'GREATER_THAN', tv.outputs[0], 0.0)
    return math_node(nt, 'MULTIPLY', math_node(nt, 'MULTIPLY', math_node(nt, 'MULTIPLY', wave, env), math_node(nt, 'MULTIPLY', fade, alive)), gain), tv


w1, t1 = ripple(0.0, 0.0, 'Ripple pulse T', 0.85, 0.06, 0.16, 1.6, 1.0, 400)
w2, t2 = ripple(-0.15, -0.43, 'Ripple feather T', 0.55, 0.035, 0.07, 2.2, 0.7, -400)
noise = node(nt, 'ShaderNodeTexNoise', (-600, -700))
noise.inputs['Scale'].default_value = 9.0
noise.inputs['Detail'].default_value = 6.0
noise.inputs['Roughness'].default_value = 0.6
height = math_node(nt, 'ADD', math_node(nt, 'ADD', w1, w2), math_node(nt, 'MULTIPLY', noise.outputs['Fac'], 0.06))
bump = node(nt, 'ShaderNodeBump', (600, -300))
bump.inputs['Strength'].default_value = 0.6
bump.inputs['Distance'].default_value = 0.004
nt.links.new(height, bump.inputs['Height'])
# Wet pool around Sam, rougher stone further out.
cells = node(nt, 'ShaderNodeTexVoronoi', (-600, -1100))
cells.inputs['Scale'].default_value = 1.6
rr = math_node(nt, 'SQRT', math_node(nt, 'ADD', math_node(nt, 'MULTIPLY', sep.outputs[0], sep.outputs[0]), math_node(nt, 'MULTIPLY', sep.outputs[1], sep.outputs[1])))
dry = math_node(nt, 'ADD', math_node(nt, 'MULTIPLY', math_node(nt, 'SUBTRACT', rr, 2.4), 0.25), math_node(nt, 'MULTIPLY', cells.outputs['Distance'], 0.3))
dry.node.use_clamp = True
rough = math_node(nt, 'ADD', 0.025, math_node(nt, 'MULTIPLY', dry, 0.4))
gloss = node(nt, 'ShaderNodeBsdfGlossy', (900, 200))
gloss.inputs['Color'].default_value = (0.62, 0.62, 0.66, 1)
nt.links.new(rough, gloss.inputs['Roughness'])
nt.links.new(bump.outputs['Normal'], gloss.inputs['Normal'])
diff = node(nt, 'ShaderNodeBsdfDiffuse', (900, -100))
diff.inputs['Color'].default_value = (0.012, 0.012, 0.014, 1)
nt.links.new(bump.outputs['Normal'], diff.inputs['Normal'])
mix = node(nt, 'ShaderNodeMixShader', (1150, 0))
lw = node(nt, 'ShaderNodeLayerWeight', (900, 450))
lw.inputs['Blend'].default_value = 0.35
nt.links.new(bump.outputs['Normal'], lw.inputs['Normal'])
fac = math_node(nt, 'ADD', 0.52, math_node(nt, 'MULTIPLY', lw.outputs['Fresnel'], 0.45))
fac = math_node(nt, 'MULTIPLY', fac, math_node(nt, 'SUBTRACT', 1.0, math_node(nt, 'MULTIPLY', dry, 0.6)))
nt.links.new(fac, mix.inputs[0])
nt.links.new(diff.outputs[0], mix.inputs[1])
nt.links.new(gloss.outputs[0], mix.inputs[2])
nt.links.new(mix.outputs[0], outn.inputs['Surface'])
floor.data.materials.append(mat)
# Ripple clocks in seconds. The feather ripple wraps through frame 0 for the loop.
for f in frames:
    t1.outputs[0].default_value = (f - PULSE) / FPS if f >= PULSE else -1.0
    nt.keyframe_insert('nodes["%s"].outputs[0].default_value' % t1.name, frame=f)
    t2.outputs[0].default_value = ((f - LAND) % 450) / FPS
    nt.keyframe_insert('nodes["%s"].outputs[0].default_value' % t2.name, frame=f)
set_interp(nt, 'LINEAR')


def backdrop(name, y, rot_z, strength_keys):
    bpy.ops.mesh.primitive_plane_add(size=14, location=(0, y, 3.2), rotation=(rad(90), 0, rot_z))
    p = bpy.context.active_object
    p.name = name
    for cc in list(p.users_collection):
        cc.objects.unlink(p)
    stage.objects.link(p)
    p.visible_diffuse = False
    p.visible_shadow = False
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    o = node(t, 'ShaderNodeOutputMaterial', (600, 0))
    em = node(t, 'ShaderNodeEmission', (400, 0))
    tc = node(t, 'ShaderNodeTexCoord', (-600, 0))
    grad = node(t, 'ShaderNodeTexGradient', (-200, 0))
    grad.gradient_type = 'SPHERICAL'
    mp = node(t, 'ShaderNodeMapping', (-400, 0))
    mp.inputs['Location'].default_value = (0, 0.37, 0)
    mp.inputs['Scale'].default_value = (0.34, 0.26, 1)
    t.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    t.links.new(mp.outputs['Vector'], grad.inputs['Vector'])
    ramp = node(t, 'ShaderNodeValToRGB', (0, 0))
    ramp.color_ramp.elements[0].color = (0, 0, 0, 1)
    ramp.color_ramp.elements[1].position = 0.9
    ramp.color_ramp.elements[1].color = (0.34, 0.31, 0.44, 1)
    t.links.new(grad.outputs['Fac'], ramp.inputs['Fac'])
    t.links.new(ramp.outputs['Color'], em.inputs['Color'])
    t.links.new(em.outputs[0], o.inputs['Surface'])
    p.data.materials.append(m)
    for f, s in strength_keys:
        key(t, 'nodes["%s"].inputs[1].default_value' % em.name, f, s)
    return p


backdrop('Backdrop glow', 7.0, 0, [(0, 0.07), (148, 0.07), (156, 0.01), (179, 0.01), (225, 0.02), (239, 0.01),
                                   (OPEN1, 0.75), (OPEN1 + 18, 0.11), (404, 0.1), (430, 0.07), (449, 0.07)])
backdrop('Backdrop glow front', -7.0, rad(180), [(0, 0.02), (179, 0.02), (180, 0.35), (205, 0.5), (239, 0.4), (OPEN1, 0.02), (449, 0.02)])

# --------------------------------------------------------------------- lights
lights = bpy.data.collections.new('Lights')
sc.collection.children.link(lights)


def light(name, kind, loc, aim, colour, keys, size=1.0, parent=None, spot=None):
    ld = bpy.data.lights.new(name, kind)
    ld.color = colour
    if kind == 'AREA':
        ld.shape = 'DISK'
        ld.size = size
    elif kind in ('POINT', 'SPOT'):
        ld.shadow_soft_size = size
    if spot:
        ld.spot_size = rad(spot)
        ld.spot_blend = 0.6
    lo = bpy.data.objects.new(name, ld)
    lights.objects.link(lo)
    lo.location = loc
    if aim is not None:
        d = Vector(aim) - Vector(loc)
        lo.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    if parent:
        lo.parent = parent
    if kind != 'POINT':
        lo.visible_glossy = False   # no light-shaped blobs on the wet floor
    for f, e in keys:
        key(ld, 'energy', f, e)
    return lo


AIM = (0, 0, 0.7)
dim = [(148, 1.0), (157, 0.06), (179, 0.06)]


def scaled(base, extra):
    return [(0, base)] + [(f, base * m) for f, m in dim] + [(f, e) for f, e in extra]


light('Key', 'AREA', (-1.25, -1.9, 2.1), AIM, (1.0, 0.95, 0.9),
      scaled(70, [(180, 45), (239, 45), (OPEN1, 95), (330, 85), (404, 80), (430, 70), (449, 70)]), 1.4)
light('Fill', 'AREA', (1.6, -1.6, 0.9), AIM, (0.78, 0.84, 1.0),
      scaled(14, [(180, 2), (239, 2), (OPEN1, 20), (449, 14)]), 2.0)
light('Rim L', 'AREA', (-1.4, 1.5, 1.9), (0, 0, 0.75), (0.85, 0.9, 1.0),
      scaled(150, [(180, 25), (225, 35), (239, 25), (OPEN1, 900), (OPEN1 + 14, 330), (449, 150)]), 0.9)
light('Rim R', 'AREA', (1.4, 1.5, 1.9), (0, 0, 0.75), (0.85, 0.9, 1.0),
      scaled(150, [(180, 25), (225, 35), (239, 25), (OPEN1, 900), (OPEN1 + 14, 330), (449, 150)]), 0.9)
light('Crown', 'SPOT', (0, 0.35, 3.0), (0, 0, 0.9), (1.0, 0.97, 0.94),
      scaled(120, [(180, 10), (239, 10), (OPEN1, 260), (OPEN1 + 14, 140), (449, 120)]), 0.15, spot=38)
light('Wing wash', 'AREA', (0, -2.6, 2.6), (0, 0.3, 0.8), (0.9, 0.92, 1.0),
      [(0, 0), (OPEN1 - 1, 0), (OPEN1, 160), (OPEN1 + 14, 55), (404, 55), (425, 0), (449, 0)], 3.0)
gem = light('Gem glow', 'POINT', (0, 0, 0), None, (1.0, 0.05, 0.12),
            [(0, 0), (90, 0), (100, 0.4), (PULSE - 2, 0.4), (PULSE + 1, 9.0), (PULSE + 14, 0.6),
             (OPEN1 - 1, 0.5), (OPEN1, 9.0), (OPEN1 + 12, 0.6), (412, 0.6), (426, 0.0), (449, 0.0)], 0.02)
sc.frame_set(OPEN1)
gem.parent = vesper
gem.matrix_parent_inverse = vesper.matrix_world.inverted()
gem.location = find(sam, 'Pendant.mesh').matrix_world @ Vector((0, 0, -0.14))
light('Red rim', 'AREA', (0.9, -0.6, 0.85), (0, -0.1, 0.8), (1.0, 0.08, 0.1),
      [(0, 0), (148, 0), (158, 1.6), (178, 1.6), (186, 0), (449, 0)], 0.3)

# -------------------------------------------------------------------- cameras
cams = bpy.data.collections.new('Cameras')
sc.collection.children.link(cams)


def cam_rig(name, lens, keys, target_keys=None, focus_obj=None, fstop=4.0, focus_dist=None, lens_keys=None):
    cd = bpy.data.cameras.new(name)
    cd.lens = lens
    cd.sensor_fit = 'VERTICAL'
    cd.sensor_height = 36
    cd.clip_start = 0.01
    cam = bpy.data.objects.new(name, cd)
    cams.objects.link(cam)
    tgt = empty(name + '.Aim', coll=cams, size=0.04)
    con = cam.constraints.new('TRACK_TO')
    con.target = tgt
    con.track_axis = 'TRACK_NEGATIVE_Z'
    con.up_axis = 'UP_Y'
    for f, loc in keys:
        key(cam, 'location', f, Vector(loc))
    for f, loc in (target_keys or []):
        key(tgt, 'location', f, Vector(loc))
    for f, l in (lens_keys or []):
        key(cd, 'lens', f, l)
    cd.dof.use_dof = True
    cd.dof.aperture_fstop = fstop
    if focus_obj:
        cd.dof.focus_object = focus_obj
    elif focus_dist:
        cd.dof.focus_distance = focus_dist
    return cam, tgt


# Shot 1 path, written as a function so shot 8 can land on it for the loop.
def s1_cam(f):
    return Vector((0.05 - 0.0003 * f, -2.05 + 0.0022 * f, 0.07 + 0.0002 * f))


def s1_aim(f):
    tilt = smooth((f - 22) / 22.0) if f >= 0 else 0.0
    return Vector((0.03, 0.0, lerp(-0.32, -0.08, tilt)))


boots_focus = empty('Focus.Boots', (0.05, -0.25, 0.05), coll=cams, size=0.03)
c1, a1 = cam_rig('S1 Reflection', 26, [(0, s1_cam(0)), (44, s1_cam(44))],
                 [(0, s1_aim(0)), (24, s1_aim(24)), (44, s1_aim(44))], boots_focus, fstop=5.6)
c2, a2 = cam_rig('S2 Notice', 85, [(45, (-0.42, -0.62, 0.86)), (89, (-0.38, -0.56, 0.84))],
                 [(45, (0, -0.1, 0.8)), (89, (0, -0.1, 0.76))], focus, fstop=2.2)
c3, a3 = cam_rig('S3 First pulse', 34, [(90, (0.18, -1.15, 0.62)), (149, (0.24, -2.35, 0.6))],
                 [(90, (0.16, 0, 0.56)), (149, (0.16, 0, 0.5))], focus, fstop=5.6)
c4, a4 = cam_rig('S4 The choice', 95, [(150, (0.0, -0.78, 0.8)), (179, (0.0, -0.7, 0.8))],
                 [(150, (0, -0.1, 0.8)), (179, (0, -0.1, 0.81))], focus, fstop=2.4)
c5, a5 = cam_rig('S5 Second pulse', 24, [(180, (0.6, 1.9, 1.05)), (205, (0.55, 2.35, 0.97)), (239, (0.48, 3.0, 0.85))],
                 [(180, (0.05, -0.4, 0.8)), (239, (0, -0.2, 0.68))], None, fstop=8, focus_dist=1.5)
c6, a6 = cam_rig('S6 Reveal', 35, [(240, (0, -4.05, 0.42)), (285, (0, -4.05, 0.42)), (329, (0, -3.85, 0.43))],
                 [(240, (0, 0, 0.6)), (285, (0, 0, 0.6)), (329, (0, 0, 0.6))], focus, fstop=8)


def orbit(f):
    a = rad(20) * smooth((f - 330) / 74.0)
    r = 2.25
    return Vector((r * math.sin(a), -r * math.cos(a), 0.86))


c7, a7 = cam_rig('S7 Make it Sam', 50, [(f, orbit(f)) for f in range(330, 405, 4)] + [(404, orbit(404))],
                 [(330, (0.02, -0.1, 0.72)), (404, (0.08, -0.1, 0.74))], focus, fstop=2.8)
set_interp(c7, 'LINEAR', 'location')
fall_focus = empty('Focus.Feather', coll=cams, size=0.03)
c = fall_focus.constraints.new('COPY_LOCATION')
c.target = f_fall


def s8(f):
    # Follow the feather, then settle exactly onto the shot 1 path one frame before frame 0.
    sc.frame_set(f)
    p = f_fall.matrix_world.translation.copy()
    follow_cam = p + Vector((0.2, -1.3, 0.2))
    follow_aim = p
    k = smooth((f - 424) / 18.0)
    return follow_cam.lerp(s1_cam(f - 450), k), follow_aim.lerp(s1_aim(f - 450), k)


s8k = [(f,) + s8(f) for f in range(405, 450)]
c8, a8 = cam_rig('S8 Close the loop', 30, [(f, cl) for f, cl, al in s8k], [(f, al) for f, cl, al in s8k],
                 fall_focus, fstop=4.0, lens_keys=[(405, 42), (424, 38), (442, 26)])
cd8 = c8.data
for f in range(405, 450):
    key(cd8.dof, 'aperture_fstop', f, lerp(4.0, 5.6, smooth((f - 424) / 18.0)))
set_interp(c8, 'LINEAR')
set_interp(a8, 'LINEAR')
# Shot 8 focus hands over to the boots as it lands on the opening.
cd8.dof.focus_object = fall_focus

for name, f, cam in [('S1', 0, c1), ('S2', 45, c2), ('S3', 90, c3), ('S4', 150, c4), ('S5', 180, c5),
                     ('S6', 240, c6), ('S7', 330, c7), ('S8', 405, c8)]:
    m = sc.timeline_markers.new(name, frame=f)
    m.camera = cam
sc.camera = c1

# Motion blur, light.
sc.render.use_motion_blur = True
sc.render.motion_blur_shutter = 0.35
for o in bpy.data.objects:
    if o.type == 'MESH' and len(o.data.vertices) > 20000:
        o.cycles.use_deform_motion = False

for cam, keys in [(c5, [(227, (0.16, -0.05, -0.13), (0, 0, 40)), (233, (0.03, 0.0, -0.12), (20, 10, 75)),
                        (239, (-0.03, 0.01, -0.11), (35, 15, 100))]),
                  (c6, [(240, (0.01, 0.0, -0.11), (35, 15, 100)), (243, (-0.07, 0.03, -0.12), (45, 20, 125)),
                        (247, (-0.18, 0.07, -0.14), (60, 25, 150))])]:
    w = f_wipe if cam is c5 else f_wipe.copy()
    if w is not f_wipe:
        w.animation_data_clear()
        w.name = 'Feather.Ivory.Wipe.S6'
        fx.objects.link(w)
    w.parent = cam
    w.matrix_parent_inverse = Matrix.Identity(4)
    for f, loc, rot in keys:
        key(w, 'location', f, Vector(loc))
        key(w, 'rotation_euler', f, Euler([rad(a) for a in rot]))
    for f, h in [(0, True), (keys[0][0], False), (keys[-1][0] + 1, True)]:
        key(w, 'hide_render', f, h)

sc.frame_set(0)
# Chapel, fog, candles, drips, dust and stray feathers.
exec(compile(open(os.path.join(HERE, 'chapel.py')).read(), 'chapel.py', 'exec'))

bpy.ops.wm.save_as_mainfile(filepath=OUT, compress=True)
print('SAVED', OUT)
