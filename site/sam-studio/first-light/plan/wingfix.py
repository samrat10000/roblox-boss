# Wing fix test: sweep wings back so they show depth from the side, and give the feathers shading.
import bpy, math
from mathutils import Matrix, Vector as V, Quaternion
BACKTINT=(0.74,0.63,0.5,1)
SWEEP = math.radians(float(__import__('os').environ.get('SWEEP','28')))
def apply_wingfix():
    for s,sgn in (('Wing.L',-1),('Wing.R',1)):
        r=bpy.data.objects[s]
        # extra yaw so the tips sweep toward +y (behind Sam), as a constant child-of style offset via delta rotation
        r.delta_rotation_quaternion = Quaternion((0,0,1), 0)  # reset
        # wing roots are rotated; apply the sweep in world space through a parent-space quaternion
        q_world = Quaternion((0,0,1), sgn*SWEEP)
        pq = r.parent.matrix_world.to_quaternion()
        r.delta_rotation_quaternion = r.rotation_quaternion.inverted() @ (pq.inverted() @ q_world @ pq) @ r.rotation_quaternion
    done=set()
    for s in ('Wing.L.mesh','Wing.R.mesh'):
        for m in bpy.data.objects[s].data.materials:
            if m.name in done or m.name.startswith('Quill'): continue
            done.add(m.name); nt=m.node_tree; N=nt.nodes; L=nt.links
            bsdf=N['Principled BSDF']
            ao=N.new('ShaderNodeAmbientOcclusion'); ao.samples=8; ao.inputs['Distance'].default_value=0.08
            ramp=N.new('ShaderNodeMapRange'); ramp.inputs['To Min'].default_value=0.3; ramp.inputs['To Max'].default_value=1.0
            L.new(ao.outputs['AO'],ramp.inputs['Value'])
            mix=N.new('ShaderNodeMix'); mix.data_type='RGBA'; mix.blend_type='MULTIPLY'; mix.inputs['Factor'].default_value=1.0
            src = bsdf.inputs['Base Color'].links[0].from_socket if bsdf.inputs['Base Color'].is_linked else None
            if src: L.new(src, mix.inputs['A'])
            else: mix.inputs['A'].default_value = bsdf.inputs['Base Color'].default_value
            L.new(ramp.outputs['Result'], mix.inputs['B'])
            geo=N.new('ShaderNodeNewGeometry')
            mul=N.new('ShaderNodeMix'); mul.data_type='RGBA'; mul.blend_type='MULTIPLY'; mul.inputs['Factor'].default_value=1.0
            L.new(mix.outputs['Result'], mul.inputs['A']); mul.inputs['B'].default_value=BACKTINT
            mix2=N.new('ShaderNodeMix'); mix2.data_type='RGBA'
            L.new(geo.outputs['Backfacing'], mix2.inputs['Factor'])
            L.new(mul.outputs['Result'], mix2.inputs['A']); L.new(mix.outputs['Result'], mix2.inputs['B'])
            L.new(mix2.outputs['Result'], bsdf.inputs['Base Color'])
            bsdf.inputs['Sheen Weight'].default_value=0.35; bsdf.inputs['Sheen Tint'].default_value=(1,0.9,0.75,1)
            bsdf.inputs['Subsurface Weight'].default_value=0.15; bsdf.inputs['Subsurface Radius'].default_value=(0.02,0.015,0.01)
            bsdf.inputs['Subsurface Scale'].default_value=0.02
