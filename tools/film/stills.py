# The film's sea at five times of the day, and the lighthouse off and on.
# usage: stills.py W H SAMPLES OUTDIR land|port  dawn,morning,noon,dusk,night,off,on
import bpy, math, random, sys, os, time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from mathutils import Vector
W,H,S,OUT,ASP,FR=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],sys.argv[5],'0'
MASK='mask' in sys.argv
os.makedirs(OUT,exist_ok=True)
s=reset(W,S,False,H); s.view_settings.view_transform='Khronos PBR Neutral'; s.view_settings.exposure=.12
s.cycles.max_bounces=7; s.cycles.transmission_bounces=6; s.cycles.glossy_bounces=3; s.cycles.diffuse_bounces=1; s.cycles.caustics_reflective=False; s.cycles.caustics_refractive=False
s.cycles.use_adaptive_sampling=True; s.cycles.adaptive_threshold=.03; s.cycles.sample_clamp_indirect=4
s.render.use_persistent_data=True; s.render.image_settings.color_mode='RGBA' if MASK else 'RGB'; s.render.image_settings.compression=15
ss=lambda a,b,x:(lambda u:u*u*(3-2*u))(min(1,max(0,(x-a)/(b-a))))
mix=lambda a,b,u:a+(b-a)*u
vmix=lambda a,b,u:tuple(mix(p,q,u) for p,q in zip(a,b))
# ---- sky
w=s.world.node_tree; bg=w.nodes['Background']; bg.inputs[1].default_value=1.5
tc=w.nodes.new('ShaderNodeTexCoord'); sx=w.nodes.new('ShaderNodeSeparateXYZ'); r=w.nodes.new('ShaderNodeValToRGB')
w.links.new(tc.outputs['Generated'],sx.inputs[0]); w.links.new(sx.outputs['Z'],r.inputs[0]); w.links.new(r.outputs[0],bg.inputs[0])
e=r.color_ramp.elements; e[0].position=0; e[0].color=(.012,.078,.074,1); e[1].position=.5; e[1].color=(.001,.0042,.0068,1)
m=e.new(.06); m.color=(.007,.045,.047,1); m=e.new(.2); m.color=(.0028,.015,.021,1)
# ---- sea
bpy.ops.mesh.primitive_plane_add(size=1); sea=bpy.context.object
oc=sea.modifiers.new('o','OCEAN'); oc.geometry_mode='GENERATE'; oc.repeat_x=5; oc.repeat_y=7; oc.resolution=12; oc.viewport_resolution=12; oc.wave_scale=.22; oc.choppiness=.75; oc.wind_velocity=5.2; oc.spatial_size=26; oc.size=.62; oc.random_seed=7
sea.location=(-32,-9,0); smooth(sea)
sm=mat('sea',(.002,.020,.021),.085,0,0,1.33); sea.data.materials.append(sm)
bpy.ops.mesh.primitive_plane_add(size=1,location=(0,60,-.45)); sea2=bpy.context.object; sea2.scale=(700,240,1); sea2.data.materials.append(sm)
if MASK: sea.is_holdout=sea2.is_holdout=True
# ---- moon + stars
a=area((-26,112,34),(0,0,0),9,5200,(.62,1,.9)); look(a,(0,0,0))
bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,radius=3.0,location=(-31,140,38)); mo=bpy.context.object; smooth(mo); mm=mat('moon',(0,0,0),1,emit=(.86,1,.94),estr=1.15); mo.data.materials.append(mm); mt_=mm.node_tree
nz=mt_.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=.62; nz.inputs['Detail'].default_value=9; ob_=mt_.nodes.new('ShaderNodeTexCoord'); rp=mt_.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position=.4; rp.color_ramp.elements[0].color=(.42,.60,.56,1); rp.color_ramp.elements[1].position=.62; rp.color_ramp.elements[1].color=(.9,1,.96,1)
mt_.links.new(ob_.outputs['Object'],nz.inputs['Vector']); mt_.links.new(nz.outputs[0],rp.inputs[0]); mt_.links.new(rp.outputs[0],mt_.nodes['Principled BSDF'].inputs['Emission Color'])
random.seed(4); st=mat('st',(0,0,0),1,emit=(.8,1,.95),estr=1.2); stars=[]
me=bpy.data.meshes.new('stars'); vs=[];fs=[]
for k in range(420):
    x,z,q=random.uniform(-120,120),random.uniform(9,120),random.choice([.05,.06,.08,.13]); i=len(vs); vs+=[(x-q,170,z),(x,170,z-q),(x+q,170,z),(x,170,z+q)]; fs.append((i,i+1,i+2,i+3))
me.from_pydata(vs,[],fs); so=bpy.data.objects.new('stars',me); bpy.context.collection.objects.link(so); me.materials.append(st)
sh=mat('sh',(.0012,.0052,.0062),1)
from mathutils import noise
for yy,amp,seed,cc in [(146,7.5,3.1,(.0032,.017,.019)),(130,4.2,9.7,(.0012,.0056,.0066))]:
    n=420; vs=[];fs=[]
    for k in range(n+1):
        x=-150+300*k/n; h=amp*(.42+.6*noise.noise((x*.021,seed,0))+.26*noise.noise((x*.07,seed,1))+.10*noise.noise((x*.22,seed,2))+.03*noise.noise((x*.8,seed,3))); vs+=[(x,yy,-2),(x,yy,max(h,.12))]
        if k: a=2*k; fs.append((a-2,a,a+1,a-1))
    me=bpy.data.meshes.new('ridge'); me.from_pydata(vs,[],fs); q=bpy.data.objects.new('ridge',me); bpy.context.collection.objects.link(q); me.materials.append(mat('rdg',(0,0,0),1,emit=cc,estr=1.0))
# ---- helpers
def lathe(pts,m,seg=72):
    import bmesh
    me=bpy.data.meshes.new('l'); o=bpy.data.objects.new('l',me); bpy.context.collection.objects.link(o)
    bm=bmesh.new(); v=[bm.verts.new((r_,0,z)) for r_,z in pts]; es=[bm.edges.new((v[i],v[i+1])) for i in range(len(v)-1)]
    bmesh.ops.spin(bm,geom=v+es,cent=(0,0,0),axis=(0,0,1),angle=2*math.pi,steps=seg); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); me.materials.append(m); smooth(o); return o
def empty(loc=(0,0,0)):
    o=bpy.data.objects.new('e',None); o.location=loc; bpy.context.collection.objects.link(o); return o
def par(o,p): o.parent=p; return o
def sph(rad,loc,m,seg=64):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,radius=rad,location=loc); o=bpy.context.object; smooth(o); o.data.materials.append(m); return o
def poly(pts,m,depth=.05,bev=.018,y=0):
    cu=bpy.data.curves.new('p','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=depth; cu.bevel_depth=bev; cu.bevel_resolution=3
    for ring in pts:
        sp=cu.splines.new('POLY'); sp.points.add(len(ring)-1); sp.use_cyclic_u=True
        for i,(x,z) in enumerate(ring): sp.points[i].co=(x,z,0,1)
    o=bpy.data.objects.new('p',cu); bpy.context.collection.objects.link(o); o.rotation_euler=(math.pi/2,0,0); o.location=(0,y,0); cu.materials.append(m); return o
def arc(cx,cy,rad,a0,a1,n=28): return [(cx+rad*math.cos(math.radians(a0+(a1-a0)*i/n)),cy+rad*math.sin(math.radians(a0+(a1-a0)*i/n))) for i in range(n+1)]
def rrect(w_,h_,rad,n=10): return arc(w_-rad,h_-rad,rad,0,90,n)+arc(-w_+rad,h_-rad,rad,90,180,n)+arc(-w_+rad,-h_+rad,rad,180,270,n)+arc(w_-rad,-h_+rad,rad,270,360,n)
# ---- compass orb (the app's core), front faces -Y
ORB=empty(); R=1.0
sph(R,(0,0,0),mat('glass',(.80,1,.92),.0,0,1,1.12,coat=1),96).parent=ORB
par(sph(.90,(0,0,0),mat('body',(.002,.030,.019),.32,.2,coat=.6),96),ORB).scale=(1,.62,1)
gline=mat('gl',(.02,.4,.2),.3,emit=(.06,.9,.42),estr=1.1)
bpy.ops.mesh.primitive_torus_add(major_radius=.70,minor_radius=.0065,location=(0,-.40,0),rotation=(math.pi/2,0,0),major_segments=128); par(bpy.context.object,ORB).data.materials.append(gline)
tick=mat('tk',(.2,.7,.5),.4,emit=(.35,1,.7),estr=.9)
for k in range(60):
    an=k/60*2*math.pi; L=.075 if k%5==0 else .035
    bpy.ops.mesh.primitive_cube_add(size=1,location=(math.sin(an)*(.665-L/2),-.43,math.cos(an)*(.665-L/2)),rotation=(0,an,0)); q=bpy.context.object; q.scale=(.007,.006,L); q.data.materials.append(tick); q.parent=ORB
NEED=empty((0,-.56,0)); NEED.parent=ORB
def needle():
    wL=mat('n1',(.92,1,.96),.22,emit=(.8,1,.92),estr=.75); wD=mat('n2',(.62,.8,.72),.25,emit=(.5,.9,.72),estr=.42); gL=mat('n3',(.05,.62,.32),.22,emit=(.05,.8,.36),estr=.75); gD=mat('n4',(.01,.3,.16),.25,emit=(.02,.5,.22),estr=.4)
    L=.56;q=.155;d=.09
    me=bpy.data.meshes.new('n'); me.from_pydata([(0,0,L),(q,0,0),(-q,0,0),(0,0,-L),(0,-d,0),(0,d,0)],[],[(0,2,4),(0,4,1),(3,4,2),(3,1,4),(0,5,2),(0,1,5),(3,2,5),(3,5,1)])
    for m in(wL,wD,gL,gD): me.materials.append(m)
    for i,f in enumerate(me.polygons): f.material_index=[0,1,2,3,0,1,2,3][i]
    o=bpy.data.objects.new('n',me); bpy.context.collection.objects.link(o); o.parent=NEED
needle()
# progress arc around the orb
cu=bpy.data.curves.new('arc','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.022; cu.bevel_resolution=6; cu.use_fill_caps=True; sp=cu.splines.new('POLY'); sp.points.add(180)
for i in range(181): an=i/180*2*math.pi; sp.points[i].co=(1.26*math.sin(an),-.1,1.26*math.cos(an),1)
arcO=bpy.data.objects.new('arc',cu); bpy.context.collection.objects.link(arcO); cu.materials.append(mat('arc',(.05,.8,.45),.3,emit=(.06,.9,.42),estr=1.5)); arcO.parent=ORB
bpy.ops.mesh.primitive_torus_add(major_radius=1.26,minor_radius=.008,location=(0,-.1,0),rotation=(math.pi/2,0,0),major_segments=128); par(bpy.context.object,ORB).data.materials.append(mat('tr',(.1,.2,.16),.4,emit=(.2,.6,.45),estr=.25))
# studio lights that follow the orb for its long window reflections
RIG=empty()
for loc,sz,sy,pw,c in [((-3.2,-2.4,2.6),.5,3.2,85,(.8,1,.92)),((3.4,-1.6,1.4),.45,3.6,70,(.4,1,.75)),((0,1.8,4.0),3,None,60,(.5,.95,.9))]:
    l=area(loc,(0,0,0),sz,pw,c,sy); look(l,(0,0,0)); l.parent=RIG; l.visible_camera=False
orbL=bpy.data.lights.new('ol','POINT'); orbL.color=(.15,1,.55); orbL.shadow_soft_size=.8; oL=bpy.data.objects.new('ol',orbL); bpy.context.collection.objects.link(oL); oL.parent=ORB; oL.location=(0,-1.5,-.1)
# ---- notification tiles
GL=mat('glyph',(1,1,1),.3,emit=(1,1,1),estr=.55); RED=mat('red',(1,.05,.05),.25,coat=1,emit=(1,.06,.05),estr=.5)
def heart(k=.3): return [[(k*1.02*(16*math.sin(a)**3)/16,k*(13*math.cos(a)-5*math.cos(2*a)-2*math.cos(3*a)-math.cos(4*a))/14.5) for a in [i/48*2*math.pi for i in range(48)]]]
def play(): return [[(-.17,.25),(-.17,-.25),(.28,0)]]
def chat(): return [arc(0,.04,.28,-60,240)+[(-.27,-.33)][:1]]
def bell(): return [arc(0,.08,.19,0,180)+[(-.20,-.12),(-.29,-.2),(.29,-.2),(.20,-.12)],arc(0,-.26,.07,180,360,10)]
def cam_(): return [rrect(.27,.27,.09),arc(0,0,.135,0,359,30)]
def bolt(): return [[(.06,.32),(-.21,-.05),(-.02,-.05),(-.08,-.32),(.21,.07),(.02,.07)]]
def cart(): return [rrect(.24,.2,.05),]
def dots(): return [arc(x,0,.075,0,359,18) for x in(-.21,0,.21)]
KIND=[(heart,(.95,.10,.22)),(play,(.90,.07,.05)),(chat,(.03,.62,.22)),(bell,(.98,.33,.02)),(cam_,(.62,.09,.70)),(bolt,(.98,.52,.03)),(dots,(.06,.30,.95)),(heart,(.85,.12,.52)),(play,(.35,.12,.9)),(chat,(.04,.45,.95))]
def tile(kind,badge):
    fn,c=kind; root=empty()
    m=mat('t',c,.18,0,0,1.5,coat=1,emit=c,estr=.22); b=par(poly([rrect(.5,.5,.2)],m,.07,.05),root)
    g=par(poly(fn(),GL.copy(),.02,.008,y=-.145),root); mats=[(m,.22),(g.data.materials[0],.55)]
    if badge:
        q=par(sph(.155,(.45,-.12,.45),RED.copy(),32),root); mats.append((q.data.materials[0],.5))
    return root,mats
random.seed(21); TILES=[]
PL=[(-1.95,-.2,1.95,.52),(1.75,.3,2.45,.56),(-1.25,.9,2.85,.56),(2.25,-.3,1.35,.52),(-.35,1.2,3.4,.54),(.85,1.0,3.0,.6),(2.9,1.6,3.3,.62),(3.2,2.0,2.0,.64),(-1.42,-1.6,.62,.37),(1.55,-1.5,.62,.4),(-2.35,1.2,.95,.5),(-2.5,2.4,3.75,.6),(1.6,3.0,4.5,.6),(4.0,3.4,4.2,.62)]
# (x,y,z) around the orb, hand placed for a clear silhouette, size
P=[(-1.95,-.3,1.75,.62),(1.85,-.5,2.05,.58),(-2.65,.7,.95,.72),(2.6,.5,1.15,.78),(-.95,.9,2.75,.6),(.75,1.0,3.0,.66),(-3.7,1.8,2.25,.8),(3.75,1.7,2.55,.82),(-1.55,-1.5,.72,.46),(1.65,-1.4,.75,.5),(-4.9,3.4,1.2,.9),(5.1,3.2,1.35,.95),(-2.2,2.6,3.9,.8),(2.4,2.8,4.0,.8),(0.1,3.2,4.6,.8),(-5.9,5,3.4,1),(6.2,5,3.6,1)]
for i,p in enumerate(PL if ASP=='land' else P):
    ro,ms=tile(KIND[i%len(KIND)],i%3!=2); ro.scale=(p[3],)*3
    order=[8,9,2,3,0,1,10,11,4,5,6,7,12,13,14,15,16].index(i)
    TILES.append((ro,ms,p,[random.uniform(-.45,.45) for _ in range(3)],random.random()*6.28,.13+order*.0145))
# ---- companion lights
G=(0.05,0.75,0.42); C=(0.15,0.75,0.9); WM=(1,0.62,0.28); V=(0.45,0.35,0.95)
def glow(c,e_): return mat('glow',c,.3,emit=c,estr=e_)
def lantern():
    ro=empty(); n=9; pts=[(.38,-1.25)]
    for i in range(n*10+1):
        t=i/(n*10); pts.append((1.18*math.sin(math.pi*(.13+.74*t))**.6+.035*math.cos(t*n*2*math.pi),-1.2+2.4*t))
    pts.append((.38,1.25)); par(lathe(pts,mat('lp',(.45,.12,.02),.6,coat=.2,emit=(1,.30,.045),estr=1.05)),ro)
    for z in(-1.29,1.29): par(lathe([(0,z-.07),(.42,z-.07),(.42,z+.07),(0,z+.07)],mat('d',(.012,.03,.025),.25,.6)),ro)
    return ro,WM,60
def moonL():
    ro=empty(); a=sph(1.28,(0,0,0),mat('ml',(.5,.55,.95),.5,emit=(.36,.36,1),estr=.7,coat=.3)); b=sph(1.12,(.52,-.05,.3),st); b.scale=(1,3,1); md=a.modifiers.new('b','BOOLEAN'); md.operation='DIFFERENCE'; md.object=b; md.solver='EXACT'; b.hide_render=True; par(a,ro); par(b,ro); par(sph(.3,(.42,-.1,.25),glow((.75,.7,1),5)),ro); return ro,V,45
def dropL():
    ro=empty(); pts=[(0,1.4)]
    for i in range(1,60): a=i/59*math.pi; pts.append((max(1.12*math.sin(a)*math.sin(a/2)**1.35,0),1.42*math.cos(a)-.05))
    par(lathe(pts,mat('dg',(.6,.9,1),.04,0,1,1.3,coat=.6)),ro); par(sph(.5,(0,0,-.45),glow(C,6)),ro); return ro,C,45
def buoyL():
    ro=empty(); par(sph(1.2,(0,0,0),mat('bg',(.6,.95,.8),.03,0,1,1.3,coat=.6)),ro); par(sph(.55,(0,0,0),glow(G,6)),ro)
    bpy.ops.mesh.primitive_torus_add(major_radius=1.22,minor_radius=.05); q=bpy.context.object; smooth(q); q.data.materials.append(mat('mt',(.35,.9,.65),.18,1)); par(q,ro); return ro,G,45
def jellyL():
    ro=empty(); pts=[(0,1.05)]+[(1.2*math.sin(a),1.05*math.cos(a)) for a in [i/40*math.pi*.56 for i in range(1,41)]]; par(lathe(pts,mat('jg',(.8,.75,1),.08,0,1,1.25,coat=.6)),ro); par(sph(.45,(0,0,.4),glow(V,6)),ro)
    for k in range(9):
        a=k/9*2*math.pi; c2=bpy.data.curves.new('t','CURVE'); c2.dimensions='3D'; c2.bevel_depth=.035; sp=c2.splines.new('NURBS'); sp.points.add(5)
        for j in range(6): sp.points[j].co=(.72*math.cos(a)*(1-.07*j)+.1*math.sin(j*1.7+k),.72*math.sin(a)*(1-.07*j),-.12-.28*j,1)
        sp.use_endpoint_u=True; ob=bpy.data.objects.new('t',c2); bpy.context.collection.objects.link(ob); c2.materials.append(mat('tt',V,.3,emit=V,estr=1)); par(ob,ro)
    return ro,V,45
def planetL():
    ro=empty(); par(sph(.92,(0,0,0),mat('pl',(.03,.35,.32),.25,coat=1,emit=(.04,.6,.5),estr=.6)),ro); bpy.ops.mesh.primitive_torus_add(major_radius=1.42,minor_radius=.09,major_segments=96,rotation=(.35,.28,0)); q=bpy.context.object; q.scale=(1,1,.35); smooth(q); q.data.materials.append(mat('r',(.05,.4,.55),.25,.3,emit=(.1,.7,.95),estr=2)); par(q,ro); return ro,C,40
COMP=[]
# start, end position, size, delay
for f,p0,p1,sz,dl in [(lantern,(-9,9,0),(-2.5,5.4,.62),.50,.0),(moonL,(10,12,0),(2.5,5.2,.66),.46,.03),(dropL,(-13,15,0),(-4.7,9.5,.66),.5,.06),(buoyL,(12,16,0),(-.6,10.5,.6),.5,.05),(jellyL,(15,20,0),(1.4,8.0,.8),.44,.08),(planetL,(-16,22,0),(-7.4,14,.8),.55,.1)]:
    ro,c,pw=f(); l=bpy.data.lights.new('cl','POINT'); l.color=c; l.shadow_soft_size=.5; lo=bpy.data.objects.new('cl',l); bpy.context.collection.objects.link(lo); lo.parent=ro; lo.location=(0,-1.7,.2); COMP.append((ro,l,pw,p0,p1,sz,dl))
# ---- lighthouse
LX,LY=11.5,62
white=mat('w',(.62,.68,.64),.5); green=mat('gr',(.008,.24,.14),.4); black=mat('bk',(.01,.016,.016),.35,.4); rock=mat('rk',(.014,.024,.024),.9)
random.seed(9)
for k in range(38):
    a=random.uniform(0,6.28); d=random.uniform(0,4.8); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=random.uniform(.9,1.9)*(1.25-d/6),location=(LX+d*math.cos(a)*1.3,LY+d*math.sin(a)*.7,-.25+max(0,1.1-d*.28)*random.uniform(.6,1.1)))
    q=bpy.context.object; q.scale=(1.2,1,.62); q.rotation_euler=(random.random()*3,random.random()*3,random.random()*3); q.data.materials.append(rock)
    for v in q.data.vertices: v.co*=random.uniform(.86,1.1)
HH=11.4; rad=lambda z:1.34-.52*(z/HH); B=1.2
def at(o,z=B): o.location=(LX,LY,z); return o
for z0,z1,m in [(0,2.6,white),(2.6,5,green),(5,7.3,white),(7.3,9.4,green),(9.4,HH,white)]: at(lathe([(rad(z0),z0),(rad(z1),z1)],m))
at(lathe([(0,HH),(1.3,HH),(1.3,HH+.16),(0,HH+.16)],black))
for k in range(16):
    a=k/16*6.283; bpy.ops.mesh.primitive_cylinder_add(radius=.022,depth=.6,location=(LX+1.22*math.cos(a),LY+1.22*math.sin(a),B+HH+.46)); bpy.context.object.data.materials.append(black)
bpy.ops.mesh.primitive_torus_add(major_radius=1.22,minor_radius=.03,location=(LX,LY,B+HH+.76)); bpy.context.object.data.materials.append(black)
at(lathe([(.62,HH+.16),(.62,HH+1.35)],mat('gls',(.75,1,.92),.03,0,1,1.05)))
for k in range(8):
    a=k/8*6.283+.2; bpy.ops.mesh.primitive_cylinder_add(radius=.028,depth=1.2,location=(LX+.63*math.cos(a),LY+.63*math.sin(a),B+HH+.75)); bpy.context.object.data.materials.append(black)
at(lathe([(.82,HH+1.35),(.55,HH+1.75),(.12,HH+2.1),(.05,HH+2.5),(0,HH+2.6)],green))
warm=(1,.72,.32); LZ=B+HH+.75
lamp=mat('lm',warm,.3,emit=warm,estr=0); sph(.4,(LX,LY,LZ),lamp)
win=mat('wn',(.01,.01,.01),.3,emit=warm,estr=0)
for z in (1.8,4.0,6.4,8.6):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(LX-.25,LY-rad(z)+.0,B+z)); q=bpy.context.object; q.scale=(.26,.14,.46); q.data.materials.append(win)
def pt(loc,c,soft=.4):
    d=bpy.data.lights.new('p','POINT'); d.color=c; d.shadow_soft_size=soft; o=bpy.data.objects.new('p',d); o.location=loc; bpy.context.collection.objects.link(o); return d
pl1=pt((LX-1,LY-3.4,LZ+.3),warm); pl2=pt((LX-1.5,LY-4.2,4.5),warm); 
ml=area((LX-14,LY-16,13),(0,0,0),5,1100,(.5,1,.88)); look(ml,(LX,LY,6)); ml.visible_glossy=False; ml.visible_camera=False
# beam
bm_=bpy.data.materials.new('beam'); bm_.use_nodes=True; T=bm_.node_tree; T.nodes.clear()
co=T.nodes.new('ShaderNodeTexCoord'); sp_=T.nodes.new('ShaderNodeSeparateXYZ'); mr=T.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=0; mr.inputs[2].default_value=44; mr.inputs[3].default_value=1; mr.inputs[4].default_value=0
pw=T.nodes.new('ShaderNodeMath'); pw.operation='POWER'; pw.inputs[1].default_value=2.4
lw=T.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.5; inv=T.nodes.new('ShaderNodeMath'); inv.operation='SUBTRACT'; inv.inputs[0].default_value=1; p2=T.nodes.new('ShaderNodeMath'); p2.operation='POWER'; p2.inputs[1].default_value=2.2
ml1=T.nodes.new('ShaderNodeMath'); ml1.operation='MULTIPLY'; BK=T.nodes.new('ShaderNodeMath'); BK.operation='MULTIPLY'; BK.inputs[1].default_value=0
em=T.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value=(1,.70,.30,1); tr=T.nodes.new('ShaderNodeBsdfTransparent'); ad=T.nodes.new('ShaderNodeAddShader'); ou=T.nodes.new('ShaderNodeOutputMaterial')
L=T.links.new; L(co.outputs['Object'],sp_.inputs[0]); L(sp_.outputs['X'],mr.inputs[0]); L(mr.outputs[0],pw.inputs[0]); L(lw.outputs['Facing'],inv.inputs[1]); L(inv.outputs[0],p2.inputs[0]); L(pw.outputs[0],ml1.inputs[0]); L(p2.outputs[0],ml1.inputs[1]); L(ml1.outputs[0],BK.inputs[0]); L(BK.outputs[0],em.inputs[1]); L(em.outputs[0],ad.inputs[0]); L(tr.outputs[0],ad.inputs[1]); L(ad.outputs[0],ou.inputs[0])
BEAM=empty((LX,LY,LZ)); beams=[]
for sgn in(1,-1):
    o=lathe([(.32,0),(3.4,44)],bm_,64); 
    for v in o.data.vertices: x,y,z=v.co; v.co=(z,y,x)   # axis along +X
    o.rotation_euler=(0,0,0 if sgn>0 else math.pi); o.parent=BEAM; beams.append(o); o.visible_shadow=False
cu_=bpy.data.cameras.new('c'); CAM=bpy.data.objects.new('c',cu_); bpy.context.collection.objects.link(CAM); s.camera=CAM
LAND=ASP=='land'
def setup(t):
    oc.time=2+t*7.5
    # camera: hero -> tiles sink -> rise over the sea -> glide to the lighthouse
    a=ss(.10,.44,t); b=ss(.42,.70,t); c=ss(.66,1.0,t)
    if LAND:
        p=vmix((0,-9.2,1.75),(0,-7.4,1.55),a); p=vmix(p,(-.4,-11.6,4.4),b); p=vmix(p,(1.5,14,5.2),c)
        q=vmix((0,0,1.75),(0,0,1.45),a); q=vmix(q,(1.2,20,2.2),b); q=vmix(q,(6.5,62,7.0),c)
        cu_.lens=mix(mix(mix(34,38,a),29,b),40,c); cu_.shift_x=mix(mix(-.23,-.21,a),0,b); cu_.shift_y=0
    else:
        p=vmix((0,-11.6,1.9),(0,-9.6,1.6),a); p=vmix(p,(0,-10.5,4.6),b); p=vmix(p,(6,12,5.4),c)
        q=vmix((0,0,1.5),(0,0,1.25),a); q=vmix(q,(0,14,1.2),b); q=vmix(q,(11.0,62,5.6),c)
        cu_.lens=mix(mix(mix(37,40,a),30,b),38,c); cu_.shift_x=0; cu_.shift_y=mix(mix(-.14,-.12,a),-.05,b)
    CAM.location=p; look(CAM,q)
    # orb
    bob=.05*math.sin(t*19); orbz=mix(1.02,.80,a)+bob; ORB.location=(0,0,orbz); RIG.location=(0,0,orbz)
    ORB.rotation_euler=(.05*math.sin(t*15),.07*math.sin(t*12+1)*(1-.6*a),0)
    settle=1-ss(.12,.46,t); NEED.rotation_euler=(0,settle*(.95*math.sin(t*58+.9)+.35*math.sin(t*97)),0)
    cu.bevel_factor_end=max(.02,mix(.04,1,ss(.16,.72,t))); orbL.energy=mix(18,70,a)
    # tiles
    for ro,ms,P_,rt,ph,t0 in TILES:
        if not LAND: P_=(P_[0]*.72,)+P_[1:]
        k=ss(t0,t0+.135,t); dim=1-ss(t0-.02,t0+.07,t); x,y,z,_=P_
        z0=z+.10*math.sin(t*26+ph); ro.location=(x+.06*math.sin(t*18+ph*2),y,mix(z0,-1.5,k**1.5)); 
        ro.rotation_euler=(rt[0]*.5+k*1.0*(1 if rt[0]>0 else -1),rt[1]*.7+.16*math.sin(t*22+ph)+k*.8*rt[1]*2,rt[2]+(-x*.10))
        hid=k>=.999; 
        for o in ro.children: o.hide_render=hid
        for m,e0 in ms: m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=e0*(.04+.96*dim)
    # lights arrive
    for i,(ro,l,pw_,p0,p1,sz,dl) in enumerate(COMP):
        k=ss(.40+dl,.68+dl,t); x=mix(p0[0],p1[0],k); y=mix(p0[1],p1[1],k); 
        g=ss(.64+.02*i,.99,t); gx,gy=([(-12.6,-21),(-.1,-20),(-9.4,-25),(-6.1,-19),(6.5,-14),(-19.2,-12)] if LAND else [(-6.4,-21),(1.1,-20),(-4.2,-25),(-1.5,-19),(5.7,-14),(-10.1,-12)])[i]; x=mix(x,LX+gx,g); y=mix(y,LY+gy,g); sg=mix(sz,1.15,g); ro.location=(x,y,p1[2]*sg/sz+.06*math.sin(t*20+i*2)); ro.scale=(sg,)*3; ro.rotation_euler=(.06*math.sin(t*16+i),.09*math.sin(t*14+i*1.7),.25 if i==5 else 0)
        on=t>.38
        for o in ro.children:
            if o.type!='LIGHT' and not (o.name.startswith('Sphere') and o.scale[1]==3): o.hide_render=not on
        l.energy=pw_*sg*sg*2.2*k
    # lighthouse
    f=ss(.70,.78,t); fl=f*(1 if t>.775 else (.55+.45*math.sin(t*900)))
    lamp.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.05+16*fl
    win.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=4*fl
    pl1.energy=2600*fl; pl2.energy=900*fl; BK.inputs[1].default_value=.85*ss(.75,.84,t)
    BEAM.rotation_euler=(0,math.radians(-1.5),mix(.95,-.62,ss(.74,1.06,t)))
    for o in beams: o.hide_render=t<.75
    # horizon in screen space for the water shader

# ---- the same sea at five times of the day (stills)
which=sys.argv[6].split(',')
setup(.72)
def hide(o):
    o.hide_render=True
    for c in o.children: hide(c)
hide(ORB); hide(RIG)
for T_ in TILES: hide(T_[0])
for C_ in COMP: hide(C_[0])
for o in beams: o.hide_render=True
CAM.location=(0,-6,3.0) if LAND else (0,-6,3.6); look(CAM,(2.5,62,6.2) if LAND else (6.5,62,4.2)); cu_.lens=34 if LAND else 40; cu_.shift_x=cu_.shift_y=0
def ramp(stops):
    el=r.color_ramp.elements
    while len(el)>2: el.remove(el[1])
    el[0].position,el[0].color=stops[0][0],(*stops[0][1],1); el[-1].position,el[-1].color=stops[-1][0],(*stops[-1][1],1)
    for p,c in stops[1:-1]: n=el.new(p); n.color=(*c,1)
moonlight=a_moon=bpy.data.objects['a']; ridges=[o for o in bpy.data.objects if o.name.startswith('ridge')]
sun=bpy.data.lights.new('sun','SUN'); so_=bpy.data.objects.new('sun',sun); bpy.context.collection.objects.link(so_)
TIMES={
 #        sky stops (z,color)                                                              sun(color,energy,dir from)      glitter(color,power,pos)        ridge far, near        lamp  stars sea
 'dawn':([(0,(1.0,.42,.24)),(.07,(.86,.36,.30)),(.2,(.34,.24,.36)),(.55,(.07,.10,.22))],((1,.55,.35),1.2,(-6,8,2)),((1,.5,.28),16000,(-30,140,9)),((.40,.20,.24),(.12,.075,.11)),0,0,(.02,.03,.045)),
 'morning':([(0,(.95,.80,.58)),(.08,(.62,.74,.70)),(.25,(.20,.46,.58)),(.6,(.05,.22,.42))],((1,.86,.66),3.0,(-6,-2,5)),((1,.86,.62),15000,(-34,140,30)),((.34,.48,.50),(.10,.22,.23)),0,0,(.012,.075,.085)),
 'noon':([(0,(.72,.90,.90)),(.08,(.42,.76,.84)),(.25,(.12,.48,.70)),(.6,(.03,.22,.50))],((1,.97,.9),4.2,(-3,-5,9)),((.9,1,1),9000,(-26,120,60)),((.32,.55,.60),(.07,.26,.24)),0,0,(.01,.11,.13)),
 'dusk':([(0,(1.0,.34,.10)),(.06,(.72,.20,.17)),(.18,(.22,.09,.20)),(.5,(.022,.024,.085))],((1,.45,.2),.8,(-7,7,1.5)),((1,.38,.12),15000,(-30,140,8)),((.22,.07,.10),(.05,.022,.045)),.55,0.4,(.012,.012,.03)),
 'night':([(0,(.011,.030,.066)),(.06,(.007,.019,.048)),(.2,(.0032,.008,.026)),(.5,(.001,.0025,.010))],((.6,.8,1),.02,(-6,4,6)),((.72,.84,1),5200,(-26,112,34)),((.005,.011,.026),(.002,.0045,.012)),1,1,(.002,.008,.018)),
}
TIMES['off']=tuple(list(TIMES['night'][:4])+[0,1,TIMES['night'][6]]); TIMES['on']=TIMES['night']
if 'off' in which or 'on' in which:
    CAM.location=(0,2,3.2) if LAND else (0,-4,3.4); look(CAM,(6.5,62,4.8) if LAND else (11.5,62,5.4)); cu_.lens=38 if LAND else 44
for name in which:
    st_,sn,gl_,rg,lampk,stk,seac=TIMES[name]; ramp(st_); bg.inputs[1].default_value=1.0
    sun.color,sun.energy=sn[0],sn[1]; so_.location=sn[2]; look(so_,(0,0,0)); sun.angle=.05; sun.specular_factor=0; so_.visible_glossy=False
    moonlight.data.color=gl_[0]; moonlight.data.energy=gl_[1]; moonlight.location=gl_[2]; look(moonlight,(0,0,0)); moonlight.visible_camera=False
    if LAND and name=='night': mo.location=(-2,140,43); moonlight.location=(-4,112,34); look(moonlight,(0,0,0))   # clear of the clock on the page
    for o,c in zip(ridges,rg): o.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(*c,1)
    so.hide_render=stk<.9; mo.hide_render=name not in('night','off','on')
    sm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*seac,1)
    lamp.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.05+14*lampk; win.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=4*lampk
    pl1.energy=2600*lampk; pl2.energy=900*lampk; ml.data.energy=700 if lampk or name=='off' else 0
    render(os.path.abspath(f'{OUT}/{ASP}_{name}.png')); print('DAY',name,flush=True)
