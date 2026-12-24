import bpy, math, addon_utils
def reset(size=512, samples=64, transparent=True, h=None):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    addon_utils.enable("cycles", default_set=True)
    s=bpy.context.scene
    s.render.engine='CYCLES'
    s.cycles.device='CPU'; s.cycles.samples=samples; s.cycles.use_denoising=True
    s.cycles.max_bounces=10; s.cycles.transparent_max_bounces=12; s.cycles.transmission_bounces=8
    s.render.resolution_x=size; s.render.resolution_y=h or size
    s.render.film_transparent=transparent
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
    s.view_settings.view_transform='Standard'
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True
    bg=w.node_tree.nodes.get('Background'); bg.inputs[0].default_value=(0.004,0.012,0.012,1); bg.inputs[1].default_value=1
    return s
def mat(name, base=(1,1,1), rough=.2, metal=0, trans=0, ior=1.45, emit=None, estr=0, coat=0, alpha=1):
    m=bpy.data.materials.new(name); m.use_nodes=True
    b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*base,1); b.inputs['Roughness'].default_value=rough
    b.inputs['Metallic'].default_value=metal; b.inputs['Transmission Weight'].default_value=trans
    b.inputs['IOR'].default_value=ior; b.inputs['Coat Weight'].default_value=coat; b.inputs['Alpha'].default_value=alpha
    if emit: b.inputs['Emission Color'].default_value=(*emit,1); b.inputs['Emission Strength'].default_value=estr
    return m
def area(loc, rot, size, power, color=(1,1,1), sy=None):
    d=bpy.data.lights.new('a','AREA'); d.energy=power; d.size=size; d.color=color
    if sy: d.shape='RECTANGLE'; d.size_y=sy
    o=bpy.data.objects.new('a',d); o.location=loc; o.rotation_euler=rot; bpy.context.collection.objects.link(o); return o
def look(o, t=(0,0,0)):
    from mathutils import Vector
    o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
def cam(loc, t=(0,0,0), lens=70):
    c=bpy.data.cameras.new('c'); c.lens=lens; o=bpy.data.objects.new('c',c); o.location=loc; bpy.context.collection.objects.link(o); look(o,t); bpy.context.scene.camera=o; return o
def smooth(o, sub=0):
    for p in o.data.polygons: p.use_smooth=True
    if sub: m=o.modifiers.new('s','SUBSURF'); m.levels=sub; m.render_levels=sub
def render(path):
    bpy.context.scene.render.filepath=path; bpy.ops.render.render(write_still=True)

def core(c, hot=(1,1,.95), e=1.0):
    """Hot in the middle, coloured at the rim, like a filament behind glass."""
    m=bpy.data.materials.new('core'); m.use_nodes=True; t=m.node_tree; t.nodes.clear()
    lw=t.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.5
    r=t.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(*hot,1); r.color_ramp.elements[0].position=.05
    r.color_ramp.elements[1].color=(*[x*.55 for x in c],1); r.color_ramp.elements[1].position=.95
    mid=r.color_ramp.elements.new(.45); mid.color=(*c,1)
    em=t.nodes.new('ShaderNodeEmission'); lp=t.nodes.new('ShaderNodeLightPath'); mx=t.nodes.new('ShaderNodeMapRange')
    # seen as itself, lights the glass around it more
    mx.inputs[3].default_value=7*e; mx.inputs[4].default_value=1.05*e
    mm=t.nodes.new('ShaderNodeMath'); mm.operation='MAXIMUM'; t.links.new(lp.outputs['Is Camera Ray'],mm.inputs[0]); t.links.new(lp.outputs['Is Transmission Ray'],mm.inputs[1]); t.links.new(mm.outputs[0],mx.inputs[0])
    out=t.nodes.new('ShaderNodeOutputMaterial')
    t.links.new(lw.outputs['Facing'],r.inputs[0]); t.links.new(r.outputs[0],em.inputs[0]); t.links.new(mx.outputs[0],em.inputs[1]); t.links.new(em.outputs[0],out.inputs[0]); return m
def rimglow(c, base, e=1.2, rough=.25):
    """Dark body whose edge carries the colour."""
    m=mat('rg',base,rough,coat=1); t=m.node_tree; b=t.nodes['Principled BSDF']
    lw=t.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.35
    p=t.nodes.new('ShaderNodeMath'); p.operation='POWER'; p.inputs[1].default_value=1.6
    q=t.nodes.new('ShaderNodeMath'); q.operation='MULTIPLY_ADD'; q.inputs[1].default_value=e; q.inputs[2].default_value=.1*e
    t.links.new(lw.outputs['Facing'],p.inputs[0]); t.links.new(p.outputs[0],q.inputs[0]); t.links.new(q.outputs[0],b.inputs['Emission Strength']); b.inputs['Emission Color'].default_value=(*c,1); return m
