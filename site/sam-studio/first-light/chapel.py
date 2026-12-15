"""FIRST LIGHT, part 2: the ruined chapel around Sam.

Run by build_scene.py (exec'd at the end, so it shares its helpers and
objects: sc, floor, stage, nt, sep, ripple, key, bake, smooth, make_feather,
light, SAND, FPS, F_END, PULSE, OPEN0, OPEN1, LAND, frames, rad).

Adds, all procedural and original:
1. Clustered Gothic piers, pointed arcade and transverse arches, broken piers
   and fallen stones.
1. A back wall with a rose window (tracery, stained glass) that throws light
   beams through fog, side walls with lancet windows, a front doorway.
1. Fog: thin haze everywhere plus low ground fog that keeps clear of the
   wet pool and rolls outward when the wings open.
1. Candles with flickering flames and lights, bent by the wing gust.
1. Flagstones with grout, cracks and moss in the floor; drips that ripple it.
1. Dust in the light and stray Ivory feathers after the unfurl.
Every animation loops on 450 frames.
"""
import bpy, bmesh, math, random
from mathutils import Vector, Euler, Matrix

TAU = 2 * math.pi
rng = random.Random(1501)
nt = floor.data.materials[0].node_tree          # ripple() writes into this tree
chap = bpy.data.collections.new('Chapel')
sc.collection.children.link(chap)


def link(ob, coll=chap):
    for c in list(ob.users_collection):
        c.objects.unlink(ob)
    coll.objects.link(ob)
    return ob


def loop_wave(f, terms):
    """Sum of sines whose periods divide 450 frames, so it loops."""
    return sum(a * math.sin(TAU * k * f / 450.0 + p) for a, k, p in terms)


# ------------------------------------------------------------------ materials
def stone_mat(name, tint=(1.0, 1.0, 1.0), moss_h=0.8, value=0.055):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    o = node(t, 'ShaderNodeOutputMaterial', (1200, 0))
    b = node(t, 'ShaderNodeBsdfPrincipled', (900, 0))
    g = node(t, 'ShaderNodeNewGeometry', (-1000, 0))
    sp = node(t, 'ShaderNodeSeparateXYZ', (-800, -300))
    t.links.new(g.outputs['Position'], sp.inputs[0])
    n1 = node(t, 'ShaderNodeTexNoise', (-600, 200))
    n1.inputs['Scale'].default_value = 3.5
    n1.inputs['Detail'].default_value = 10.0
    n1.inputs['Roughness'].default_value = 0.62
    t.links.new(g.outputs['Position'], n1.inputs['Vector'])
    vo = node(t, 'ShaderNodeTexVoronoi', (-600, -100))
    vo.inputs['Scale'].default_value = 22.0
    t.links.new(g.outputs['Position'], vo.inputs['Vector'])
    # Masonry courses: horizontal joints every 0.32 m.
    course = math_node(t, 'PINGPONG', math_node(t, 'MULTIPLY', sp.outputs[2], 1 / 0.32), 0.5)
    joint = math_node(t, 'LESS_THAN', course, 0.035)
    col = node(t, 'ShaderNodeValToRGB', (-300, 200))
    col.color_ramp.elements[0].color = (value * 0.45 * tint[0], value * 0.45 * tint[1], value * 0.45 * tint[2], 1)
    col.color_ramp.elements[1].color = (value * 1.35 * tint[0], value * 1.3 * tint[1], value * 1.2 * tint[2], 1)
    t.links.new(n1.outputs['Fac'], col.inputs['Fac'])
    # Moss low down, patchy.
    n2 = node(t, 'ShaderNodeTexNoise', (-600, -400))
    n2.inputs['Scale'].default_value = 7.0
    n2.inputs['Detail'].default_value = 6.0
    t.links.new(g.outputs['Position'], n2.inputs['Vector'])
    low = math_node(t, 'SUBTRACT', 1.0, math_node(t, 'DIVIDE', sp.outputs[2], moss_h))
    low.node.use_clamp = True
    patch = math_node(t, 'MULTIPLY', math_node(t, 'SUBTRACT', n2.outputs['Fac'], 0.45), 4.0)
    patch.node.use_clamp = True
    moss = math_node(t, 'MULTIPLY', low, patch)
    mixm = node(t, 'ShaderNodeMix', (300, 200))
    mixm.data_type = 'RGBA'
    t.links.new(moss, mixm.inputs['Factor'])
    t.links.new(col.outputs['Color'], mixm.inputs[6])
    mixm.inputs[7].default_value = (0.018, 0.034, 0.010, 1)
    dark = node(t, 'ShaderNodeMix', (550, 200))
    dark.data_type = 'RGBA'
    t.links.new(joint, dark.inputs['Factor'])
    t.links.new(mixm.outputs[2], dark.inputs[6])
    dark.inputs[7].default_value = (0.004, 0.004, 0.005, 1)
    t.links.new(dark.outputs[2], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.82
    h = math_node(t, 'ADD', math_node(t, 'MULTIPLY', n1.outputs['Fac'], 0.6),
                  math_node(t, 'MULTIPLY', vo.outputs['Distance'], 0.5))
    h = math_node(t, 'SUBTRACT', h, math_node(t, 'MULTIPLY', joint, 0.5))
    bp = node(t, 'ShaderNodeBump', (650, -250))
    bp.inputs['Strength'].default_value = 0.8
    bp.inputs['Distance'].default_value = 0.02
    t.links.new(h, bp.inputs['Height'])
    t.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    t.links.new(b.outputs[0], o.inputs['Surface'])
    return m


STONE = stone_mat('Chapel stone')
WALL = stone_mat('Chapel wall', (0.95, 0.97, 1.05), moss_h=1.2, value=0.04)


def glow_mat(name, colour, strength, transparent=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    o = node(t, 'ShaderNodeOutputMaterial', (600, 0))
    em = node(t, 'ShaderNodeEmission', (200, 100))
    em.inputs['Color'].default_value = colour
    em.inputs['Strength'].default_value = strength
    if transparent:
        tr = node(t, 'ShaderNodeBsdfTransparent', (200, -100))
        mx = node(t, 'ShaderNodeMixShader', (400, 0))
        mx.inputs[0].default_value = transparent
        t.links.new(em.outputs[0], mx.inputs[1])
        t.links.new(tr.outputs[0], mx.inputs[2])
        t.links.new(mx.outputs[0], o.inputs['Surface'])
    else:
        t.links.new(em.outputs[0], o.inputs['Surface'])
    return m, em


# --------------------------------------------------------------- geometry kit
def bm_object(name, bm, mat, coll=chap):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    coll.objects.link(ob)
    me.materials.append(mat)
    for p in me.polygons:
        p.use_smooth = True
    return ob


def add_cyl(bm, x, y, z0, z1, r, seg=20, r_top=None):
    r_top = r if r_top is None else r_top
    ret = bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r_top, depth=z1 - z0)
    bmesh.ops.translate(bm, verts=ret['verts'], vec=(x, y, (z0 + z1) / 2))
    return ret['verts']


def add_box(bm, x, y, z, sx, sy, sz, rot=(0, 0, 0)):
    ret = bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, verts=ret['verts'], vec=(sx, sy, sz))
    bmesh.ops.rotate(bm, verts=ret['verts'], cent=(0, 0, 0), matrix=Euler(rot).to_matrix())
    bmesh.ops.translate(bm, verts=ret['verts'], vec=(x, y, z))
    return ret['verts']


def jag_top(bm, verts, z_cut, amount, seed):
    """Break a pier: push its top verts down unevenly."""
    r = random.Random(seed)
    for v in verts:
        if v.co.z > z_cut - 0.01:
            v.co.z = z_cut - r.uniform(0, amount) * (0.5 + 0.5 * math.sin(v.co.x * 41 + v.co.y * 23))


PIER_H = 2.75


def pier(name, x, y, h=PIER_H, broken=False, seed=0):
    bm = bmesh.new()
    add_box(bm, x, y, 0.09, 0.5, 0.5, 0.18)                  # plinth
    add_cyl(bm, x, y, 0.18, 0.3, 0.25, 8, 0.21)                # octagonal base
    core = add_cyl(bm, x, y, 0.3, h, 0.15, 24)
    shafts = []
    for dx, dy in ((0.15, 0), (-0.15, 0), (0, 0.15), (0, -0.15)):
        shafts += add_cyl(bm, x + dx, y + dy, 0.3, h, 0.052, 14)
        add_cyl(bm, x + dx, y + dy, 0.3, 0.36, 0.07, 14)        # shaft bases
    if broken:
        jag_top(bm, core + shafts, h, 0.35, seed)
    else:
        add_cyl(bm, x, y, h, h + 0.1, 0.2, 24, 0.25)            # capital bell
        for dx, dy in ((0.15, 0), (-0.15, 0), (0, 0.15), (0, -0.15)):
            add_cyl(bm, x + dx, y + dy, h - 0.02, h + 0.06, 0.075, 14)
        add_box(bm, x, y, h + 0.13, 0.52, 0.52, 0.06)           # abacus
    ob = bm_object(name, bm, STONE)
    return ob


def arch_points(p0, p1, z, r, n=24):
    """Pointed arch from p0 to p1 (x,y) springing at height z, arc radius r."""
    p0, p1 = Vector((p0[0], p0[1], z)), Vector((p1[0], p1[1], z))
    a = (p1 - p0).length / 2
    d = (p1 - p0).normalized()
    mid = (p0 + p1) / 2
    pts = []
    th_end = math.acos((a - r) / r)          # where the left arc reaches the middle
    for i in range(n + 1):                   # left arc, centre right of p0
        th = math.pi + (th_end - math.pi) * i / n
        u = -a + r + r * math.cos(th)
        v = r * math.sin(abs(th)) if th > math.pi / 2 else r * math.sin(th)
        pts.append(mid + d * u + Vector((0, 0, abs(v))))
    for i in range(n - 1, -1, -1):           # mirror
        q = pts[i]
        u = (q - mid).dot(d)
        pts.append(mid - d * u + Vector((0, 0, q.z - z)))
    return pts


def rib(name, pts, depth=0.075, coll=chap, mat=None):
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = depth
    cu.bevel_resolution = 3
    sp_ = cu.splines.new('POLY')
    sp_.points.add(len(pts) - 1)
    for i, p in enumerate(pts):
        sp_.points[i].co = (p.x, p.y, p.z, 1)
    ob = bpy.data.objects.new(name, cu)
    coll.objects.link(ob)
    cu.materials.append(mat or STONE)
    return ob


def wall_with_holes(name, axis, at, span, z_top, holes, thick=0.3, res=(96, 72)):
    """Wall in the plane axis=at ('y' or 'x'). holes(u, z) -> True where open."""
    bm = bmesh.new()
    nu, nz = res
    u0, u1 = span
    vs = {}
    for i in range(nu + 1):
        for j in range(nz + 1):
            u = u0 + (u1 - u0) * i / nu
            z = z_top * j / nz
            co = (u, at, z) if axis == 'y' else (at, u, z)
            vs[i, j] = bm.verts.new(co)
    for i in range(nu):
        for j in range(nz):
            uc = u0 + (u1 - u0) * (i + 0.5) / nu
            zc = z_top * (j + 0.5) / nz
            if not holes(uc, zc):
                bm.faces.new((vs[i, j], vs[i + 1, j], vs[i + 1, j + 1], vs[i, j + 1]))
    loose = [v for v in bm.verts if not v.link_faces]
    bmesh.ops.delete(bm, geom=loose, context='VERTS')
    ob = bm_object(name, bm, WALL)
    for p in ob.data.polygons:
        p.use_smooth = False
    so = ob.modifiers.new('Thickness', 'SOLIDIFY')
    so.thickness = thick
    so.offset = 0
    return ob


def lancet(cu, cz0, half_w, h):
    """Pointed window test in wall coords (u, z): a rectangle with a pointed top."""
    def inside(u, z):
        if abs(u - cu) > half_w or z < cz0:
            return False
        if z < cz0 + h:
            return True
        r = half_w * 2 * 0.9
        dz = z - (cz0 + h)
        # inside both arcs of an equilateral-ish point
        return ((u - (cu - half_w + r)) ** 2 + dz ** 2 < r * r and
                (u - (cu + half_w - r)) ** 2 + dz ** 2 < r * r)
    return inside


# ------------------------------------------------------------------- the nave
NAVE_X = 1.45
BAYS = [-4.8, -3.2, -1.6, 1.0, 2.6, 4.2, 5.8]
BROKEN = {(1, 4.2): 1.55, (-1, -3.2): 2.05, (-1, 5.8): 2.3}
for side in (-1, 1):
    for y in BAYS:
        h = BROKEN.get((side, y))
        pier('Pier %s %.1f' % ('LR'[side > 0], y), side * NAVE_X, y, h or PIER_H, h is not None, int(y * 10) + side)
SPRING = PIER_H + 0.16
for side in (-1, 1):
    for y0, y1 in zip(BAYS, BAYS[1:]):
        if (side, y0) in BROKEN or (side, y1) in BROKEN or y0 < 0 < y1:
            continue
        rib('Arcade %s %.1f' % ('LR'[side > 0], y0), arch_points((side * NAVE_X, y0), (side * NAVE_X, y1), SPRING, 1.25), 0.085)
for y in BAYS:
    if (1, y) in BROKEN or (-1, y) in BROKEN:
        continue
    rib('Transverse %.1f' % y, arch_points((-NAVE_X, y), (NAVE_X, y), SPRING, 2.0), 0.095)
    # a second, thinner moulding just inside the first
    rib('Transverse inner %.1f' % y, arch_points((-NAVE_X + 0.12, y), (NAVE_X - 0.12, y), SPRING, 1.85), 0.04)

# A broken arch: one rib that stops in mid air over the broken right pier.
pts = arch_points((NAVE_X, 2.6), (NAVE_X, 4.2), SPRING, 1.25)
rib('Arcade R broken', pts[:len(pts) // 2 - 3], 0.085)

# Walls. Back wall with rose window and two lancets, side walls with lancets,
# front wall with a tall doorway.
ROSE_Z, ROSE_R = 3.55, 1.18
BACK_Y = 6.6
win_back = [lancet(-0.85, 0.95, 0.22, 1.35), lancet(0.85, 0.95, 0.22, 1.35)]
wall_with_holes('Back wall', 'y', BACK_Y, (-3.3, 3.3), 7.5,
                lambda u, z: (u * u + (z - ROSE_Z) ** 2 < ROSE_R ** 2) or any(w(u, z) for w in win_back))
SIDE_X = 3.15
side_wins = [lancet(y, 1.1, 0.3, 1.8) for y in (-3.9, -0.6, 1.8, 3.4, 5.0)]
for side in (-1, 1):
    wall_with_holes('Side wall ' + 'LR'[side > 0], 'x', side * SIDE_X, (-6.5, 6.7), 7.5,
                    lambda u, z: any(w(u, z) for w in side_wins), res=(130, 72))
door = lancet(0.0, 0.0, 0.95, 2.6)
wall_with_holes('Front wall', 'y', -6.5, (-3.3, 3.3), 7.5, door)

# Rose window tracery, glass and the light behind it.
bm = bmesh.new()
def torus(bm, cx, cz, R, r, seg=64, ring=10):
    for i in range(seg):
        a0, a1 = TAU * i / seg, TAU * (i + 1) / seg
        for j in range(ring):
            b0, b1 = TAU * j / ring, TAU * (j + 1) / ring
            def P(a, b):
                rr = R + r * math.cos(b)
                return (cx + rr * math.cos(a), BACK_Y - 0.02 + r * math.sin(b), cz + rr * math.sin(a))
            vs = [bm.verts.new(P(a0, b0)), bm.verts.new(P(a1, b0)), bm.verts.new(P(a1, b1)), bm.verts.new(P(a0, b1))]
            bm.faces.new(vs)
torus(bm, 0, ROSE_Z, ROSE_R - 0.04, 0.07)
torus(bm, 0, ROSE_Z, 0.40, 0.045, 40)
torus(bm, 0, ROSE_Z, 0.13, 0.03, 24)
for k in range(12):
    a = TAU * k / 12
    a2 = a + TAU / 24
    torus(bm, 0.78 * math.cos(a2), ROSE_Z + 0.78 * math.sin(a2), 0.19, 0.028, 28, 8)
    p0 = Vector((0.40 * math.cos(a), BACK_Y - 0.02, ROSE_Z + 0.40 * math.sin(a)))
    p1 = Vector((1.12 * math.cos(a), BACK_Y - 0.02, ROSE_Z + 1.12 * math.sin(a)))
    ret = bmesh.ops.create_cone(bm, cap_ends=True, segments=10, radius1=0.03, radius2=0.03, depth=(p1 - p0).length)
    q = (p1 - p0).to_track_quat('Z', 'Y')
    bmesh.ops.rotate(bm, verts=ret['verts'], cent=(0, 0, 0), matrix=q.to_matrix())
    bmesh.ops.translate(bm, verts=ret['verts'], vec=(p0 + p1) / 2)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
tracery = bm_object('Rose tracery', bm, STONE)

# Stained glass: twelve sectors of deep red, amber, violet and blue.
glass = bpy.data.materials.new('Rose glass')
glass.use_nodes = True
t = glass.node_tree
t.nodes.clear()
o = node(t, 'ShaderNodeOutputMaterial', (900, 0))
tc = node(t, 'ShaderNodeTexCoord', (-900, 0))
sx = node(t, 'ShaderNodeSeparateXYZ', (-700, 0))
t.links.new(tc.outputs['Object'], sx.inputs[0])
ang = math_node(t, 'ARCTAN2', sx.outputs[1], sx.outputs[0])
sector = math_node(t, 'FRACT', math_node(t, 'DIVIDE', math_node(t, 'ADD', ang, math.pi), TAU / 12))
rdist = math_node(t, 'SQRT', math_node(t, 'ADD', math_node(t, 'MULTIPLY', sx.outputs[0], sx.outputs[0]),
                                        math_node(t, 'MULTIPLY', sx.outputs[1], sx.outputs[1])))
idx = math_node(t, 'FLOOR', math_node(t, 'DIVIDE', math_node(t, 'ADD', ang, math.pi), TAU / 12))
pick = math_node(t, 'FRACT', math_node(t, 'MULTIPLY', math_node(t, 'ADD', idx, math_node(t, 'FLOOR', math_node(t, 'MULTIPLY', rdist, 3.0))), 0.37))
ramp = node(t, 'ShaderNodeValToRGB', (0, 0))
ramp.color_ramp.interpolation = 'CONSTANT'
els = ramp.color_ramp.elements
els[0].color = (0.55, 0.04, 0.05, 1)
els[1].position = 0.75
els[1].color = (0.12, 0.16, 0.6, 1)
for pos, c in [(0.25, (0.95, 0.55, 0.14, 1)), (0.5, (0.35, 0.08, 0.5, 1))]:
    e = els.new(pos)
    e.color = c
t.links.new(pick, ramp.inputs['Fac'])
lead = math_node(t, 'LESS_THAN', math_node(t, 'PINGPONG', sector, 0.5), 0.03)
noi = node(t, 'ShaderNodeTexNoise', (-300, -300))
noi.inputs['Scale'].default_value = 30.0
t.links.new(tc.outputs['Object'], noi.inputs['Vector'])
em = node(t, 'ShaderNodeEmission', (400, 100))
t.links.new(ramp.outputs['Color'], em.inputs['Color'])
glass_strength = math_node(t, 'MULTIPLY', math_node(t, 'SUBTRACT', 1.0, lead), math_node(t, 'ADD', 0.6, math_node(t, 'MULTIPLY', noi.outputs['Fac'], 0.8)))
gs_val = t.nodes.new('ShaderNodeValue')
gs_val.name = gs_val.label = 'Glass strength'
t.links.new(math_node(t, 'MULTIPLY', glass_strength, gs_val.outputs[0]), em.inputs['Strength'])
tr = node(t, 'ShaderNodeBsdfTransparent', (400, -100))
mx = node(t, 'ShaderNodeAddShader', (650, 0))
t.links.new(em.outputs[0], mx.inputs[0])
t.links.new(tr.outputs[0], mx.inputs[1])
t.links.new(mx.outputs[0], o.inputs['Surface'])
bpy.ops.mesh.primitive_circle_add(vertices=96, radius=ROSE_R, fill_type='NGON', location=(0, BACK_Y + 0.02, ROSE_Z),
                                  rotation=(rad(90), 0, 0))
rose = link(bpy.context.active_object)
rose.name = 'Rose glass'
rose.data.materials.append(glass)
rose.visible_shadow = False
rose.visible_diffuse = False
for f, s in [(0, 0.3), (PULSE - 3, 0.3), (PULSE + 2, 2.6), (PULSE + 25, 1.2), (148, 1.2), (156, 0.25), (179, 0.25),
             (OPEN1 - 1, 0.4), (OPEN1, 6.0), (OPEN1 + 20, 1.4), (404, 1.3), (436, 0.3), (449, 0.3)]:
    key(t, 'nodes["Glass strength"].outputs[0].default_value', f, s)

# Pale glass in the lancets.
pale, _ = glow_mat('Lancet glass', (0.42, 0.52, 0.85, 1), 0.55, transparent=0.0)
for x in (-0.85, 0.85):
    bpy.ops.mesh.primitive_plane_add(size=1, location=(x, BACK_Y + 0.05, 1.9), rotation=(rad(90), 0, 0))
    p = link(bpy.context.active_object)
    p.name = 'Back lancet glass'
    p.scale = (0.46, 2.2, 1)
    p.data.materials.append(pale)
    p.visible_shadow = False
for side in (-1, 1):
    for y in (-3.9, -0.6, 1.8, 3.4, 5.0):
        bpy.ops.mesh.primitive_plane_add(size=1, location=(side * (SIDE_X + 0.05), y, 2.3), rotation=(rad(90), 0, rad(90)))
        p = link(bpy.context.active_object)
        p.name = 'Side lancet glass'
        p.scale = (0.62, 2.8, 1)
        p.data.materials.append(pale)
        p.visible_shadow = False

# Beams: a light behind the rose window aimed down at Sam, plus moonlight
# slanting through the left lancets.
beam = light('Rose beam', 'AREA', (0, BACK_Y + 1.6, ROSE_Z + 0.6), (0, 0.2, 0.0), (1.0, 0.86, 0.68),
             [(0, 220), (PULSE - 3, 220), (PULSE + 2, 1800), (PULSE + 25, 900), (148, 900), (156, 200), (179, 200),
              (OPEN1 - 1, 300), (OPEN1, 3600), (OPEN1 + 20, 800), (404, 700), (436, 220), (449, 220)], 2.2)
beam.data.spread = rad(32)
beam.visible_glossy = False
moon = light('Moon', 'AREA', (-6.5, 1.0, 5.5), (0, 1.5, 0.3), (0.55, 0.65, 1.0),
             [(0, 180), (PULSE - 3, 180), (PULSE + 10, 500), (148, 500), (156, 120), (179, 120), (OPEN1, 600), (404, 500), (436, 180), (449, 180)], 3.0)
moon.data.spread = rad(25)
moon.visible_glossy = False

# Rubble: fallen blocks and a drum from the broken pier.
bm = bmesh.new()
for x, y, s in [(1.95, 3.6, 0.28), (2.2, 4.6, 0.18), (1.7, 5.0, 0.12), (-2.0, -2.6, 0.24), (-1.9, 5.4, 0.2),
                (2.3, -0.4, 0.16), (-2.4, 1.6, 0.13), (1.1, 4.9, 0.09), (-0.9, 5.6, 0.11)]:
    add_box(bm, x, y, s * 0.42, s * rng.uniform(1.0, 1.6), s, s * 0.85,
            (rng.uniform(-0.2, 0.2), rng.uniform(-0.2, 0.2), rng.uniform(0, 3)))
v = add_cyl(bm, 0, 0, -0.45, 0.45, 0.15, 24)
bmesh.ops.rotate(bm, verts=v, cent=(0, 0, 0), matrix=Euler((rad(90), 0, rad(64))).to_matrix())
bmesh.ops.translate(bm, verts=v, vec=(2.05, 2.75, 0.15))
bm_object('Rubble', bm, STONE)

# ---------------------------------------------------------------- floor detail
# Flagstones with grout, hairline cracks and moss where the stone is dry.
fl = floor.data.materials[0].node_tree
gpos = [n for n in fl.nodes if n.bl_idname == 'ShaderNodeNewGeometry'][0].outputs['Position']
flag = node(fl, 'ShaderNodeTexVoronoi', (-600, -1500))
flag.feature = 'DISTANCE_TO_EDGE'
flag.inputs['Scale'].default_value = 2.1
flag.inputs['Randomness'].default_value = 0.35
fl.links.new(gpos, flag.inputs['Vector'])
grout = math_node(fl, 'SUBTRACT', 1.0, math_node(fl, 'DIVIDE', flag.outputs['Distance'], 0.025))
grout.node.use_clamp = True
warp = node(fl, 'ShaderNodeTexNoise', (-800, -1900))
warp.inputs['Scale'].default_value = 3.0
warp.inputs['Detail'].default_value = 4.0
fl.links.new(gpos, warp.inputs['Vector'])
wv = node(fl, 'ShaderNodeVectorMath', (-600, -1900))
wv.operation = 'ADD'
fl.links.new(gpos, wv.inputs[0])
wsc = node(fl, 'ShaderNodeVectorMath', (-700, -2000))
wsc.operation = 'SCALE'
fl.links.new(warp.outputs['Color'], wsc.inputs[0])
wsc.inputs['Scale'].default_value = 0.35
fl.links.new(wsc.outputs[0], wv.inputs[1])
crk = node(fl, 'ShaderNodeTexVoronoi', (-400, -1900))
crk.feature = 'DISTANCE_TO_EDGE'
crk.inputs['Scale'].default_value = 5.5
fl.links.new(wv.outputs[0], crk.inputs['Vector'])
crack_mask = node(fl, 'ShaderNodeTexNoise', (-400, -2200))
crack_mask.inputs['Scale'].default_value = 1.3
fl.links.new(gpos, crack_mask.inputs['Vector'])
crack = math_node(fl, 'MULTIPLY',
                  math_node(fl, 'LESS_THAN', crk.outputs['Distance'], 0.006),
                  math_node(fl, 'GREATER_THAN', crack_mask.outputs['Fac'], 0.55))
seam = math_node(fl, 'MAXIMUM', grout, crack)

# Drips: four spots near Sam ripple on loops that divide 450 frames.
DRIPS = [(0.62, 0.42, 150, 37), (-0.74, 0.18, 225, 160), (0.28, -0.62, 90, 12), (-0.38, 0.86, 450, 300),
         (1.05, 1.35, 75, 50), (-1.2, -0.3, 225, 95)]
drip_sum = None
drop_mat = bpy.data.materials.new('Water drop')
drop_mat.use_nodes = True
db = drop_mat.node_tree.nodes['Principled BSDF']
db.inputs['Roughness'].default_value = 0.02
db.inputs['Transmission Weight'].default_value = 1.0
db.inputs['IOR'].default_value = 1.33
for i, (dx, dy, period, off) in enumerate(DRIPS):
    w, tv = ripple(dx, dy, 'Drip %d T' % i, 0.32, 0.018, 0.045, 1.4, 0.55, -2600 - 300 * i)
    drip_sum = w if drip_sum is None else math_node(fl, 'ADD', drip_sum, w)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.0045, location=(dx, dy, 3))
    drop = link(bpy.context.active_object)
    drop.name = 'Drip %d' % i
    drop.scale = (1, 1, 2.6)
    drop.data.materials.append(drop_mat)
    fall_n = 12
    for f in frames:
        tt = ((f - off) % period) / FPS
        fl.nodes[tv.name].outputs[0].default_value = tt
        fl.keyframe_insert('nodes["%s"].outputs[0].default_value' % tv.name, frame=f)
        before = (off - f) % period                     # frames until the next impact
        if 0 < before <= fall_n:
            s_ = before / FPS
            drop.location = (dx, dy, 0.5 * 9.81 * s_ * s_ + 0.004)
            drop.hide_render = False
        else:
            drop.location = (dx, dy, 3.0)
            drop.hide_render = True
        drop.keyframe_insert('location', frame=f)
        drop.keyframe_insert('hide_render', frame=f)
    set_interp(drop, 'CONSTANT')
set_interp(fl, 'LINEAR')

height_node = [l for l in fl.links if l.to_socket == bump.inputs['Height']][0].from_socket
new_h = math_node(fl, 'SUBTRACT', math_node(fl, 'ADD', height_node, drip_sum), math_node(fl, 'MULTIPLY', seam, 0.9))
fl.links.new(new_h, bump.inputs['Height'])
bump.inputs['Distance'].default_value = 0.006
# Colour: darker seams, faint moss in dry seams, a little stone variation.
sv = node(fl, 'ShaderNodeTexNoise', (-200, -2500))
sv.inputs['Scale'].default_value = 1.8
sv.inputs['Detail'].default_value = 8.0
fl.links.new(gpos, sv.inputs['Vector'])
stone_col = node(fl, 'ShaderNodeValToRGB', (100, -2500))
stone_col.color_ramp.elements[0].color = (0.008, 0.008, 0.01, 1)
stone_col.color_ramp.elements[1].color = (0.05, 0.047, 0.045, 1)
fl.links.new(sv.outputs['Fac'], stone_col.inputs['Fac'])
dry_out = [n for n in fl.nodes if n.bl_idname == 'ShaderNodeMath' and n.use_clamp and n.operation == 'ADD'][0].outputs[0]
mossy = node(fl, 'ShaderNodeMix', (400, -2300))
mossy.data_type = 'RGBA'
fl.links.new(math_node(fl, 'MULTIPLY', seam, math_node(fl, 'MULTIPLY', dry_out, 1.5)), mossy.inputs['Factor'])
fl.links.new(stone_col.outputs['Color'], mossy.inputs[6])
mossy.inputs[7].default_value = (0.02, 0.04, 0.012, 1)
diff_floor = diff   # the floor's diffuse node from build_scene.py
fl.links.new(mossy.outputs[2], diff_floor.inputs['Color'])
# Seams hold less water: rougher there.
gl = gloss   # the floor's glossy node from build_scene.py
r_in = [l for l in fl.links if l.to_socket == gl.inputs['Roughness']][0].from_socket
fl.links.new(math_node(fl, 'ADD', r_in, math_node(fl, 'MULTIPLY', seam, math_node(fl, 'MULTIPLY', dry_out, 0.5))),
             gl.inputs['Roughness'])

# --------------------------------------------------------------------- candles
WAX = bpy.data.materials.new('Wax')
WAX.use_nodes = True
wb = WAX.node_tree.nodes['Principled BSDF']
wb.inputs['Base Color'].default_value = (0.78, 0.68, 0.52, 1)
wb.inputs['Roughness'].default_value = 0.45
wb.inputs['Subsurface Weight'].default_value = 0.35
wb.inputs['Subsurface Radius'].default_value = (0.03, 0.015, 0.008)
WICK = bpy.data.materials.new('Wick')
WICK.use_nodes = True
WICK.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.01, 0.008, 0.006, 1)
candles = bpy.data.collections.new('Candles')
sc.collection.children.link(candles)
CANDLE_SPOTS = []
for ang_d, r, n in [(30, 1.35, 3), (62, 1.55, 2), (95, 1.75, 3), (128, 1.5, 2), (155, 1.3, 3), (-12, 1.6, 2),
                    (198, 1.62, 2), (110, 2.6, 3), (75, 2.9, 2), (-20, 2.35, 2), (230, 1.9, 1)]:
    a = rad(ang_d)
    cx, cy = r * math.cos(a), r * math.sin(a)
    for k in range(n):
        CANDLE_SPOTS.append((cx + rng.uniform(-0.09, 0.09), cy + rng.uniform(-0.09, 0.09),
                             rng.uniform(0.05, 0.2), rng.uniform(0.018, 0.032)))
# a few on the plinths of the piers
for x, y in [(-NAVE_X, 1.0), (NAVE_X, 2.6), (-NAVE_X, -1.6)]:
    CANDLE_SPOTS.append((x + 0.12 * (1 if x < 0 else -1), y - 0.17, 0.08 + 0.18, 0.022))

flames = []
for i, (cx, cy, h, r) in enumerate(CANDLE_SPOTS):
    base_z = 0.18 if h > 0.25 else 0.0
    hh = h - 0.18 if h > 0.25 else h
    bm = bmesh.new()
    v = add_cyl(bm, cx, cy, base_z, base_z + hh, r, 16)
    # melted, uneven rim
    for vv in v:
        if vv.co.z > base_z + hh - 0.001:
            ang = math.atan2(vv.co.y - cy, vv.co.x - cx)
            vv.co.z -= 0.006 * (1 + math.sin(ang * 3 + i))
    # wax drips down the side
    for d in range(3):
        a = rng.uniform(0, TAU)
        dz = rng.uniform(0.02, hh * 0.7)
        add_cyl(bm, cx + r * math.cos(a), cy + r * math.sin(a), base_z + hh - dz, base_z + hh - 0.004, r * 0.22, 8, r * 0.3)
    c_ob = bm_object('Candle %02d' % i, bm, WAX, candles)
    top = base_z + hh
    bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.0016, depth=0.014, location=(cx, cy, top + 0.006))
    wick = link(bpy.context.active_object, candles)
    wick.name = 'Wick %02d' % i
    wick.data.materials.append(WICK)
    fm, fem = glow_mat('Flame %02d' % i, (1.0, 0.5, 0.15, 1), 18.0)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.0075, location=(cx, cy, top + 0.022))
    fl_ob = link(bpy.context.active_object, candles)
    fl_ob.name = 'Flame %02d' % i
    fl_ob.data.materials.append(fm)
    fl_ob.visible_shadow = False
    fl_ob.rotation_mode = 'XYZ'
    lo = light('Candle %02d' % i, 'POINT', (cx, cy, top + 0.03), None, (1.0, 0.52, 0.22), [], 0.006)
    for o_ in (lo,):
        for c_ in list(o_.users_collection):
            c_.objects.unlink(o_)
        candles.objects.link(o_)
    flames.append((fl_ob, fem, lo, cx, cy, rng.uniform(0, TAU), rng.uniform(0, TAU), rng.uniform(0, TAU)))

for fl_ob, fem, lo, cx, cy, p1, p2, p3 in flames:
    dist = math.hypot(cx, cy)
    away = math.atan2(cy, cx)
    ft = fem.id_data
    for f in frames[::2] + [F_END]:
        flick = 1 + loop_wave(f, [(0.10, 7, p1), (0.07, 19, p2), (0.05, 43, p3), (0.03, 89, p1 + p2)])
        gust = 0.0
        if f >= OPEN1 - 4:
            d = (f - (OPEN1 - 4 + dist * 6)) / FPS
            gust = math.exp(-max(d, 0) * 2.2) * smooth(d * 8 + 1) if d > -0.15 else 0.0
        e = flick * (1 - 0.65 * gust)
        ft.nodes[fem.name].inputs['Strength'].default_value = 30.0 * e
        ft.keyframe_insert('nodes["%s"].inputs["Strength"].default_value' % fem.name, frame=f)
        lo.data.energy = 1.3 * e
        lo.data.keyframe_insert('energy', frame=f)
        stretch = 2.4 * (0.9 + 0.15 * flick) * (1 - 0.35 * gust)
        fl_ob.scale = (1.0, 1.0, stretch)
        fl_ob.rotation_euler = Euler((0, rad(55) * gust, away))
        fl_ob.keyframe_insert('scale', frame=f)
        fl_ob.keyframe_insert('rotation_euler', frame=f)
    set_interp(ft, 'LINEAR')
    set_interp(lo.data, 'LINEAR')
    set_interp(fl_ob, 'LINEAR')

# ------------------------------------------------------------------------- fog
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0))
fog = link(bpy.context.active_object)
fog.name = 'Fog'
fog.data.transform(Matrix.Diagonal((2 * SIDE_X - 0.3, 12.8, 7.2, 1)))
fog.data.transform(Matrix.Translation((0, 0.05, 3.55)))   # bottom just under the floor
fog.visible_shadow = True
fmat = bpy.data.materials.new('Fog')
fmat.use_nodes = True
t = fmat.node_tree
t.nodes.clear()
o = node(t, 'ShaderNodeOutputMaterial', (1400, 0))
pv = node(t, 'ShaderNodeVolumePrincipled', (1150, 0))
pv.inputs['Color'].default_value = (0.55, 0.54, 0.6, 1)
pv.inputs['Anisotropy'].default_value = 0.55
t.links.new(pv.outputs[0], o.inputs['Volume'])
tc = node(t, 'ShaderNodeTexCoord', (-1200, 0))
sx = node(t, 'ShaderNodeSeparateXYZ', (-1000, 0))
t.links.new(tc.outputs['Object'], sx.inputs[0])
fw = t.nodes.new('ShaderNodeValue')
fw.name = fw.label = 'Fog W'
fr = t.nodes.new('ShaderNodeValue')
fr.name = fr.label = 'Fog R'
nz = node(t, 'ShaderNodeTexNoise', (-600, 200))
nz.noise_dimensions = '4D'
nz.inputs['Scale'].default_value = 1.1
nz.inputs['Detail'].default_value = 3.0
nz.inputs['Roughness'].default_value = 0.55
stretch_v = node(t, 'ShaderNodeVectorMath', (-800, 200))
stretch_v.operation = 'MULTIPLY'
t.links.new(tc.outputs['Object'], stretch_v.inputs[0])
stretch_v.inputs[1].default_value = (0.7, 0.7, 2.2)
t.links.new(stretch_v.outputs[0], nz.inputs['Vector'])
t.links.new(fw.outputs[0], nz.inputs['W'])
puff = math_node(t, 'MULTIPLY', math_node(t, 'SUBTRACT', nz.outputs['Fac'], 0.32), 2.4)
puff.node.use_clamp = True
ground = math_node(t, 'EXPONENT', math_node(t, 'DIVIDE', sx.outputs[2], -0.2))
rxy = math_node(t, 'SQRT', math_node(t, 'ADD', math_node(t, 'MULTIPLY', sx.outputs[0], sx.outputs[0]),
                                      math_node(t, 'MULTIPLY', sx.outputs[1], sx.outputs[1])))
clear_ = math_node(t, 'DIVIDE', math_node(t, 'SUBTRACT', rxy, fr.outputs[0]), 0.6)
clear_.node.use_clamp = True
front = math_node(t, 'ADD', 0.08, math_node(t, 'MULTIPLY', math_node(t, 'DIVIDE', math_node(t, 'ADD', sx.outputs[1], 1.6), 2.4), 0.78))
front.node.use_clamp = True
low_fog = math_node(t, 'MULTIPLY', math_node(t, 'MULTIPLY', math_node(t, 'MULTIPLY', ground, puff), clear_), front)
dens = math_node(t, 'ADD', math_node(t, 'MULTIPLY', low_fog, 0.8),
                 math_node(t, 'ADD', 0.0025, math_node(t, 'MULTIPLY', nz.outputs['Fac'], 0.003)))
t.links.new(dens, pv.inputs['Density'])
fog.data.materials.append(fmat)
for f in frames:
    t.nodes['Fog W'].outputs[0].default_value = 0.9 * math.sin(TAU * f / 450)
    t.keyframe_insert('nodes["Fog W"].outputs[0].default_value', frame=f)
for f, r_ in [(0, 0.95), (OPEN1 - 8, 0.95), (OPEN1 + 10, 2.0), (OPEN1 + 60, 2.25), (404, 2.2), (440, 0.95), (449, 0.95)]:
    key(t, 'nodes["Fog R"].outputs[0].default_value', f, r_)
set_interp(t, 'LINEAR')
sc.cycles.volume_step_rate = 3.0
sc.cycles.volume_max_steps = 96
sc.cycles.volume_bounces = 0


# ---------------------------------------------- dust in the light, stray feathers
def gn_drift(name, count, box, amp, instance_geo_fn, mat=None, show=None, fall=None, seed=7):
    """Points that sway on sine loops of 15 s (and optionally fall and wrap)."""
    r_ = random.Random(seed)
    me = bpy.data.meshes.new(name + ' points')
    pts = [(r_.uniform(*box[0]), r_.uniform(*box[1]), r_.uniform(*box[2])) for _ in range(count)]
    me.from_pydata(pts, [], [])
    for nm, fn in [('ph', lambda: (r_.uniform(0, TAU), r_.uniform(0, TAU), r_.uniform(0, TAU))),
                   ('kk', lambda: (r_.choice((1, 2, 3)), r_.choice((1, 2)), r_.choice((1, 2, 3)))),
                   ('sz', lambda: (r_.uniform(0.5, 1.5),) * 3),
                   ('u', lambda: (r_.random(), r_.uniform(0.7, 1.3), r_.choice((-1, 1)) * r_.uniform(1, 3)))]:
        at = me.attributes.new(nm, 'FLOAT_VECTOR', 'POINT')
        for i in range(count):
            at.data[i].vector = fn()
    ob = bpy.data.objects.new(name, me)
    chap.objects.link(ob)
    ng = bpy.data.node_groups.new(name, 'GeometryNodeTree')
    ng.interface.new_socket(name='Geometry', in_out='INPUT', socket_type='NodeSocketGeometry')
    ng.interface.new_socket(name='Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
    N = ng.nodes
    L = ng.links.new
    gi = N.new('NodeGroupInput')
    go = N.new('NodeGroupOutput')
    m2p = N.new('GeometryNodeMeshToPoints')
    L(gi.outputs[0], m2p.inputs['Mesh'])

    def attr(nm):
        a = N.new('GeometryNodeInputNamedAttribute')
        a.data_type = 'FLOAT_VECTOR'
        a.inputs['Name'].default_value = nm
        return a.outputs['Attribute']

    def vm(op, a, b=None, scale=None):
        n_ = N.new('ShaderNodeVectorMath')
        n_.operation = op
        for i_, v_ in enumerate((a, b)):
            if v_ is None:
                continue
            if isinstance(v_, (tuple, list)):
                n_.inputs[i_].default_value = v_
            else:
                L(v_, n_.inputs[i_])
        if scale is not None:
            if isinstance(scale, (int, float)):
                n_.inputs['Scale'].default_value = scale
            else:
                L(scale, n_.inputs['Scale'])
        return n_.outputs[0] if op not in ('DOT_PRODUCT', 'LENGTH') else n_.outputs[1]

    def sm(op, a, b=None):
        n_ = N.new('ShaderNodeMath')
        n_.operation = op
        for i_, v_ in enumerate((a, b)):
            if v_ is None:
                continue
            if isinstance(v_, (int, float)):
                n_.inputs[i_].default_value = v_
            else:
                L(v_, n_.inputs[i_])
        return n_.outputs[0]

    st = N.new('GeometryNodeInputSceneTime')
    w = sm('MULTIPLY', st.outputs['Seconds'], TAU / 15.0)
    arg = vm('ADD', vm('SCALE', attr('kk'), scale=w), attr('ph'))
    off = vm('MULTIPLY', vm('SINE', arg), amp)
    if fall:
        top, height = fall
        sep_u = N.new('ShaderNodeSeparateXYZ')
        L(attr('u'), sep_u.inputs[0])
        prog = sm('FRACT', sm('ADD', sep_u.outputs[0], sm('MULTIPLY', st.outputs['Seconds'], 1 / 15.0 * 2)))
        dz = sm('MULTIPLY', prog, -height)
        cz = N.new('ShaderNodeCombineXYZ')
        L(dz, cz.inputs[2])
        off = vm('ADD', off, cz.outputs[0])
    spn = N.new('GeometryNodeSetPosition')
    L(m2p.outputs['Points'], spn.inputs['Geometry'])
    L(off, spn.inputs['Offset'])
    iop = N.new('GeometryNodeInstanceOnPoints')
    L(spn.outputs['Geometry'], iop.inputs['Points'])
    L(instance_geo_fn(N, L), iop.inputs['Instance'])
    rot_e = vm('ADD', vm('SCALE', vm('SINE', vm('ADD', arg, (1.3, 0.4, 2.2))), scale=0.9),
               vm('SCALE', attr('ph'), scale=1.0))
    e2r = N.new('FunctionNodeEulerToRotation')
    L(rot_e, e2r.inputs[0])
    L(e2r.outputs[0], iop.inputs['Rotation'])
    scl = attr('sz')
    if show:
        t0, t1, t2, t3 = show
        mr1 = N.new('ShaderNodeMapRange')
        mr1.interpolation_type = 'SMOOTHSTEP'
        L(st.outputs['Seconds'], mr1.inputs['Value'])
        mr1.inputs['From Min'].default_value, mr1.inputs['From Max'].default_value = t0, t1
        mr2 = N.new('ShaderNodeMapRange')
        mr2.interpolation_type = 'SMOOTHSTEP'
        L(st.outputs['Seconds'], mr2.inputs['Value'])
        mr2.inputs['From Min'].default_value, mr2.inputs['From Max'].default_value = t3, t2
        gate = sm('MULTIPLY', mr1.outputs['Result'], mr2.outputs['Result'])
        scl = vm('SCALE', scl, scale=gate)
    L(scl, iop.inputs['Scale'])
    out = iop.outputs['Instances']
    if mat:
        smt = N.new('GeometryNodeSetMaterial')
        L(out, smt.inputs['Geometry'])
        smt.inputs['Material'].default_value = mat
        out = smt.outputs['Geometry']
    L(out, go.inputs[0])
    mod = ob.modifiers.new(name, 'NODES')
    mod.node_group = ng
    return ob


dust_mat, _ = glow_mat('Dust', (1.0, 0.86, 0.66, 1), 1.6, transparent=0.35)


def ico(N, L):
    n_ = N.new('GeometryNodeMeshIcoSphere')
    n_.inputs['Radius'].default_value = 0.0028
    n_.inputs['Subdivisions'].default_value = 1
    return n_.outputs['Mesh']


dust = gn_drift('Dust', 700, ((-2.4, 2.4), (-1.2, 6.2), (0.25, 4.8)), (0.12, 0.09, 0.16), ico, dust_mat, seed=11)
dust.visible_shadow = False
dust.visible_glossy = False

stray = make_feather('Feather.Ivory.Stray', SAND, fx, 0.12)
stray.hide_render = True
stray.location = (0, 0, -5)


def stray_geo(N, L):
    oi = N.new('GeometryNodeObjectInfo')
    oi.inputs['Object'].default_value = stray
    oi.inputs['As Instance'].default_value = False
    oi.transform_space = 'ORIGINAL'
    return oi.outputs['Geometry']


# Each feather falls 3.4 m in 7.5 s, visible from just after the bass hit
# until the orbit ends.
strays = gn_drift('Stray feathers', 26, ((-1.9, 1.9), (-0.7, 3.2), (3.4, 3.4)), (0.35, 0.25, 0.08), stray_geo,
                  show=(OPEN1 / FPS + 0.1, OPEN1 / FPS + 0.6, 13.0, 13.6), fall=(3.4, 3.5), seed=23)
strays.visible_shadow = False
print('CHAPEL OK', len(CANDLE_SPOTS), 'candles')
