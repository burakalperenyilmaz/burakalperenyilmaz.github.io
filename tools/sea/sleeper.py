"""Exports the app's mascot, the sleeper, as one glTF file.
usage: sleeper.py <app repo>/tool/render/sleeper.py OUT.glb        needs pip install bpy

The shapes are the app's own (its render script builds them); this only sorts the parts
that sea.js shows, hides and moves: body, cheeks, the eyes, the mouths, sprout and bloom.
"""
import importlib.util, sys
spec = importlib.util.spec_from_file_location("app_sleeper", sys.argv[1]); app = importlib.util.module_from_spec(spec); spec.loader.exec_module(app)
S = app.Sleeper("pose", 1); bpy = S.bpy; scene = S.s
seen = set(scene.objects); parts = {}
def take():
    new = [o for o in scene.objects if o not in seen]; seen.update(new); return new
def put(name, objs): parts.setdefault(name, []).extend(objs)
def face(eyes, mouth, keep):
    S.face((eyes, eyes), mouth)
    bpy.context.view_layer.update()
    for o in take():
        mat = o.data.materials[0].name.split(".")[0]
        x = sum((o.matrix_world @ S.Vector(c)).x for c in o.bound_box) / 8
        name = "cheeks" if mat == "blush" else (mouth if abs(x) < .2 else eyes)
        if name in keep: put(name, [o])
        else: bpy.data.objects.remove(o)
S.body(S.skin()); put("body", take())
face("shut", "smile", ("shut", "smile", "cheeks")); face("open", "yawn", ("open", "yawn")); face("glad", "grin", ("glad", "grin"))
S.sprout(1.0, 0.0); put("sprout", take())
S.sprout(1.0, 1.0); put("bloom", take())
for o in scene.objects: o.select_set(False)
root = bpy.data.objects.new("sleeper", None); scene.collection.objects.link(root)
for name, objs in parts.items():
    for o in objs:
        if o.type == "CURVE": o.data.bevel_resolution = 4
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.convert(target="MESH")
    objs = list(bpy.context.selected_objects)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    o.name = name; o.parent = root; o.select_set(False)
root.select_set(True)
for o in root.children: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=sys.argv[2], export_format="GLB", use_selection=True, export_yup=False, export_apply=True, export_animations=False, export_texcoords=False, export_lights=False, export_cameras=False)
print({o.name: len(o.data.vertices) for o in root.children})
