# Exports the props of the Blender scene (tools/film/film.py) as one glTF file.
# usage: models.py OUT.glb
import os,sys,tempfile
OUTFILE=os.path.abspath(sys.argv[1]); FILM=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../film'); sys.path.insert(0,FILM)
src=open(FILM+'/film.py').read()
src=src[:src.index("cu_=bpy.data.cameras.new")].replace('os.path.abspath(__file__)','FILM+"/x"').replace('oc.resolution=12; oc.viewport_resolution=12','oc.resolution=2; oc.viewport_resolution=2')
sys.argv=['film.py','64','36','1',tempfile.mkdtemp(),'land','0']
exec(src)
for o in list(bpy.data.objects): o.select_set(False)
keep=[]
def name(root,n):
    root.name=n; keep.append(root)
    for c in root.children_recursive: keep.append(c)
# one of each tile
used={}
for i,(ro,ms,p,*_) in enumerate(TILES):
    k=i%len(KIND)
    if k in used: continue
    used[k]=1; ro.scale=(1,1,1); ro.location=(0,0,0); name(ro,f'tile{k}')
    for c in ro.children:
        if c.type=='MESH': c.name=f'badge{k}'
for n,c in zip(['lantern','crescent','drop','buoy','jelly','planet'],COMP): name(c[0],n)
name(ORB,'orb')
lh=empty((0,0,0))
for o in list(bpy.context.scene.objects):
    if o.type!='MESH' or not o.data.materials or o in keep: continue
    if o.data.materials[0] in (white,green,black,rock,lamp,win) or o.data.materials[0].name.startswith('gls'):
        o.location=(o.location.x-LX,o.location.y-LY,o.location.z); o.parent=lh
name(lh,'house')
bpy.context.view_layer.update()
dg=bpy.context.evaluated_depsgraph_get()
drop=[]
for o in keep:
    if o.type=='LIGHT' or o==arcO or o.hide_render: drop.append(o); continue
    if o.type=='CURVE': 
        o.data.resolution_u=4; o.data.bevel_resolution=2
for o in keep:
    if o in drop: continue
    o.hide_set(False); o.select_set(True)
bpy.context.view_layer.objects.active=ORB
bpy.ops.object.convert(target='MESH')
# join by material inside each root
for r in [o for o in bpy.data.objects if o.type=='EMPTY' and o.select_get()]:
    g={}
    for c in r.children:
        if c.type=='MESH' and c.select_get() and not c.name.startswith('badge'): g.setdefault(c.data.materials[0].name if c.data.materials else '',[]).append(c)
    for m,l in g.items():
        if len(l)<2: continue
        with bpy.context.temp_override(active_object=l[0],selected_editable_objects=l,object=l[0]): bpy.ops.object.join()
bpy.ops.export_scene.gltf(filepath=OUTFILE,export_format='GLB',use_selection=True,export_yup=False,export_apply=True,export_animations=False,export_texcoords=False,export_lights=False,export_cameras=False)
