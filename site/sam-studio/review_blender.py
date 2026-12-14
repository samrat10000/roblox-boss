"""Blender 4.5 background conversion for a fresh review.cjs output directory."""
import sys
from pathlib import Path
import bpy

args = sys.argv[sys.argv.index("--") + 1:]
if len(args) != 1 or not bpy.app.background:
    raise RuntimeError("Run in background with -- <review directory>")
root = Path(args[0]).resolve(strict=True)
if not (root / "study.obj").is_file() or not (root / "study.mtl").is_file():
    raise FileNotFoundError("Expected review.cjs OBJ and MTL")
if any((root / name).exists() for name in ("study.blend", "study.glb")):
    raise FileExistsError("Use a fresh review directory")
textures = [line.split(maxsplit=1)[1] for line in
            (root / "study.mtl").read_text().splitlines() if line.startswith("map_Kd ")]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.wm.obj_import(filepath=str(root / "study.obj"), use_split_groups=True,
                      use_split_objects=False)
meshes = [o for o in bpy.context.scene.objects if o.type == 'MESH']
assert meshes
for obj in meshes:
    if obj.data.validate():
        raise ValueError("Invalid mesh " + obj.name)
    obj.data.update()
for name in textures:
    assert any(i.name == name and i.size[0] > 0 for i in bpy.data.images), name
sizes = sorted(tuple(i.size) for i in bpy.data.images if i.name in textures)
for mat in bpy.data.materials:
    if mat.use_nodes:
        node = mat.node_tree.nodes.get("Principled BSDF")
        if node:
            node.inputs["Roughness"].default_value = 0.84
for area in bpy.context.screen.areas:
    if area.type == 'VIEW_3D':
        view = area.spaces.active
        view.region_3d.view_location = (0, 0, .49)
        view.region_3d.view_rotation = (.70710678, .70710678, 0, 0)
        view.region_3d.view_distance = 1.55
        view.region_3d.view_perspective = 'ORTHO'
        view.overlay.show_overlays = False
        view.shading.type = 'SOLID'
        view.shading.light = 'FLAT'
        view.shading.color_type = 'TEXTURE'
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(root / "study.blend"))
bpy.ops.export_scene.gltf(filepath=str(root / "study.glb"), export_format='GLB')
count = len(meshes)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(root / "study.glb"))
assert sum(o.type == 'MESH' for o in bpy.context.scene.objects) == count
assert sorted(tuple(i.size) for i in bpy.data.images if i.size[0]) == sizes
print("Verified GLB", count, "meshes, texture dimensions", sizes)
