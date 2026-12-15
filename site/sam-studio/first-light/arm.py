"""A Roblox-style left arm for SAM A01 (the model has no skeleton).

The jacket sleeve hangs with a slight bend so the hand rests at the pocket.
build_arm() makes the whole arm (upper sleeve, pink band, lower sleeve, hand)
one piece that turns at the shoulder, and adds a 'Straight' shape key that
unbends the forearm so a raised arm is one straight block with the hand on the
end, the way Roblox arms move.
"""
import bpy
from mathutils import Vector as V, Matrix, Quaternion

SHOULDER = V((0.155, 0.0, 0.655))
ELBOW = V((0.152, 0.0, 0.535))
WRIST = V((0.136, -0.047, 0.464))
UPPER = ('outer.black_hooded_jacket.027', 'outer.black_hooded_jacket.028')
SLEEVE = 'outer.black_hooded_jacket.026'
HAND = 'hands.standard.001'
# Straight pose: the hand sits centred on the end of the straightened cuff and
# sticks out below it, a little bigger than the pocket fist, like a Roblox hand.
CUFF_END = V((0.155, -0.011, 0.425))
HAND_SCALE = 1.7
HAND_OUT = 0.004  # how far the hand centre sits past the cuff end


def _smooth(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def _parent_keep(o, parent):
    mw = o.matrix_world.copy()
    o.parent = parent
    o.matrix_parent_inverse = parent.matrix_world.inverted() @ mw @ o.matrix_basis.inverted()


def build_arm(O, body):
    """Call with the body at rest (location 0, no rotation). Returns (shoulder, elbow, key block)."""
    coll = body.users_collection[0]
    unbend = (WRIST - ELBOW).normalized().rotation_difference(V((0, 0, -1)))
    # Straight shape key on the lower sleeve: blend the unbend in below the elbow.
    sleeve = O[SLEEVE]
    if not sleeve.data.shape_keys:
        sleeve.shape_key_add(name='Basis')
    kb = sleeve.shape_key_add(name='Straight')
    mw, mi = sleeve.matrix_world, sleeve.matrix_world.inverted()
    for i, v in enumerate(sleeve.data.vertices):
        p = mw @ v.co
        w = _smooth((ELBOW.z + 0.02 - p.z) / 0.05)
        q = Quaternion().slerp(unbend, w)
        kb.data[i].co = mi @ (ELBOW + q @ (p - ELBOW))
    kb.value = 0.0

    def empty(name, loc, parent):
        e = bpy.data.objects.new(name, None)
        coll.objects.link(e)
        e.empty_display_size = 0.03
        e.parent = parent
        e.matrix_parent_inverse = Matrix.Identity(4)
        e.location = parent.matrix_world.inverted() @ loc
        e.rotation_mode = 'QUATERNION'
        bpy.context.view_layer.update()
        return e

    shoulder = empty('Pivot.Arm.L', SHOULDER, body)
    elbow = empty('Pivot.Elbow.L', ELBOW, shoulder)
    for n in UPPER + (SLEEVE,):
        _parent_keep(O[n], shoulder)
    # The hand rides on the elbow pivot, so while the arm straightens it swings
    # with the cuff; its own small move (out of the pocket onto the cuff end)
    # is blended on top.
    hand = O[HAND]
    # Move the hand's origin from the body origin to the fist itself, so it
    # turns about its own centre while it blends.
    cl = sum((v.co for v in hand.data.vertices), V()) / len(hand.data.vertices)
    mw0 = hand.matrix_world.copy()
    hand.data.transform(Matrix.Translation(-cl))
    hand.matrix_world = mw0 @ Matrix.Translation(cl)
    bpy.context.view_layer.update()
    _parent_keep(hand, elbow)
    bpy.context.view_layer.update()
    ps = [hand.matrix_world @ v.co for v in hand.data.vertices]
    c = sum(ps, V()) / len(ps)
    target = CUFF_END + V((0, 0, -HAND_OUT))
    # The pocket fist is already square to the body, so it only moves and grows:
    # that keeps it square to the straightened arm.
    M = Matrix.Translation(target) @ Matrix.Scale(HAND_SCALE, 4) @ Matrix.Translation(-c)
    P0 = elbow.matrix_world @ hand.matrix_parent_inverse
    swing = Matrix.Translation(ELBOW) @ unbend.to_matrix().to_4x4() @ Matrix.Translation(-ELBOW)
    P1 = swing @ P0
    B0 = hand.matrix_basis.copy()
    hand['rest_basis'] = [x for row in B0 for x in row]
    hand['straight_basis'] = [x for row in (P1.inverted() @ M @ P0 @ B0) for x in row]
    hand.rotation_mode = 'QUATERNION'
    return shoulder, elbow, kb, unbend


def hand_basis(hand, straight):
    """Location, rotation, scale of the hand for a straightness 0..1."""
    def mat(key):
        m = list(hand[key])
        return Matrix([m[0:4], m[4:8], m[8:12], m[12:16]]).decompose()
    l0, r0, s0 = mat('rest_basis')
    l1, r1, s1 = mat('straight_basis')
    return l0.lerp(l1, straight), r0.slerp(r1, straight), s0.lerp(s1, straight)


def pose(shoulder, elbow, kb, unbend, q_shoulder, straight, hand=None):
    shoulder.rotation_quaternion = q_shoulder
    elbow.rotation_quaternion = Quaternion().slerp(unbend, straight)
    kb.value = straight
    if hand is not None:
        hand.location, hand.rotation_quaternion, hand.scale = hand_basis(hand, straight)


def aim(direction):
    """Shoulder rotation that points the straight arm along `direction`."""
    return V((0, 0, -1)).rotation_difference(V(direction).normalized())
