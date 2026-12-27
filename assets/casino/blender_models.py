import bpy, bmesh, math, os
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
OUT='/tmp/bl/models'
C=bpy.context
MATS={}
def M(name,col=(.5,.5,.5),metal=0,rough=.5,emit=None,es=0):
    if name in MATS:return MATS[name]
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1);b.inputs['Metallic'].default_value=metal;b.inputs['Roughness'].default_value=rough
    if emit:
        k='Emission Color' if 'Emission Color' in b.inputs else 'Emission'
        b.inputs[k].default_value=(*emit,1);b.inputs['Emission Strength'].default_value=es
    MATS[name]=m;return m
# matériaux nommés (remplacés/texturés côté site par leur nom)
WOOD=M('Wood',(.25,.12,.05),0,.35);GOLD=M('Gold',(.85,.62,.25),1,.25);CHROME=M('Chrome',(.9,.9,.92),1,.12)
LEATHER=M('Leather',(.25,.05,.15),0,.45);FELT=M('Felt',(.05,.35,.18),0,.95);FELTR=M('FeltRed',(.35,.04,.12),0,.95)
BLACK=M('BlackGloss',(.02,.02,.025),0,.15);DARK=M('DarkMetal',(.08,.07,.1),.8,.35);ACC=M('Accent',(1,.2,.8),0,.3,(1,.2,.8),3)
GLASS=M('Glass',(.8,.9,1),0,.05);WHITE=M('Ivory',(.95,.93,.88),0,.3);RED=M('Red',(.8,.05,.1),0,.3)
LED=M('Led',(1,.8,.4),0,.3,(1,.75,.35),4);SCREEN=M('Screen',(.02,.02,.04),0,.2)
def sel(o):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);C.view_layer.objects.active=o
def fin(o,mat,bevel=0,seg=2,smooth=True,sub=0):
    o.data.materials.clear();o.data.materials.append(mat);sel(o)
    if bevel:
        md=o.modifiers.new('b','BEVEL');md.width=bevel;md.segments=seg;md.limit_method='ANGLE'
    if sub:
        md=o.modifiers.new('s','SUBSURF');md.levels=sub;md.render_levels=sub
    if smooth:
        bpy.ops.object.shade_smooth()
        try: bpy.ops.object.shade_auto_smooth(angle=math.radians(35))
        except Exception:
            try:o.data.use_auto_smooth=True;o.data.auto_smooth_angle=math.radians(35)
            except Exception:pass
    return o
def cube(name,size,loc,mat,bevel=.01,seg=3,parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=C.active_object;o.name=name;o.scale=size;bpy.ops.object.transform_apply(scale=True)
    fin(o,mat,bevel,seg);o.parent=parent;return o
def cyl(name,r,d,loc,mat,v=32,rot=(0,0,0),bevel=.005,parent=None,r2=None):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(vertices=v,radius=r,depth=d,location=loc,rotation=rot)
    else: bpy.ops.mesh.primitive_cone_add(vertices=v,radius1=r,radius2=r2,depth=d,location=loc,rotation=rot)
    o=C.active_object;o.name=name;fin(o,mat,bevel,2);o.parent=parent;return o
def sphere(name,r,loc,mat,parent=None,seg=24):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,radius=r,location=loc);o=C.active_object;o.name=name;fin(o,mat);o.parent=parent;return o
def torus(name,R,r,loc,mat,rot=(0,0,0),parent=None,maj=48,mn=12):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=maj,minor_segments=mn,location=loc,rotation=rot);o=C.active_object;o.name=name;fin(o,mat,0);o.parent=parent;return o
def lathe(name,pts,mat,loc=(0,0,0),steps=48,parent=None):
    """profil (r,z) tourné autour de Z"""
    me=bpy.data.meshes.new(name);bm=bmesh.new()
    rings=[]
    for i in range(steps):
        a=2*math.pi*i/steps;rings.append([bm.verts.new((r*math.cos(a),r*math.sin(a),z)) for r,z in pts])
    for i in range(steps):
        A=rings[i];B=rings[(i+1)%steps]
        for j in range(len(pts)-1):
            bm.faces.new((A[j],B[j],B[j+1],A[j+1]))
    bm.to_mesh(me);bm.free();o=bpy.data.objects.new(name,me);C.collection.objects.link(o);o.location=loc
    fin(o,mat,0);o.parent=parent;return o
def empty(name,loc,parent=None):
    o=bpy.data.objects.new(name,None);C.collection.objects.link(o);o.location=loc;o.parent=parent;return o
def root(name):
    o=bpy.data.objects.new(name,None);C.collection.objects.link(o);return o

# ═══ 1. MACHINE À SOUS (face vers -Y, hauteur 2.1 m, largeur 1.1) ═══
R=root('SlotMachine')
cube('cab_base',(1.0,.85,.95),(0,0,.475),DARK,.03,parent=R)
cube('cab_body',(1.0,.7,.9),(0,.08,1.4),DARK,.03,parent=R)
# fronton arrondi
bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=.5,depth=.6,location=(0,.12,1.85),rotation=(math.pi/2,0,0));o=C.active_object;o.name='cab_top';
bm=bmesh.new();bm.from_mesh(o.data)
for v in [v for v in bm.verts if v.co.y< -0.0]: v.co.y=max(v.co.y,-0.0)
bm.to_mesh(o.data);bm.free();o.scale=(1,1,.55);bpy.ops.object.transform_apply(scale=True);fin(o,DARK,.02);o.parent=R
cube('top_glass',(.86,.04,.22),(0,-.19,2.0),ACC,.01,parent=R)  # panneau lumineux du fronton (nom 'Accent')
# encadrement chromé de l'écran et fenêtre des rouleaux
cube('screen_frame',(.88,.06,.54),(0,-.28,1.5),CHROME,.02,parent=R)
cube('screen_recess',(.78,.08,.44),(0,-.29,1.5),BLACK,.005,parent=R)
empty('ReelAnchor',(0,-.24,1.5),R)
cube('screen2',(.8,.04,.32),(0,-.3,1.05),SCREEN,.01,parent=R)   # écran de gains
# tablette de boutons inclinée
pan=cube('button_deck',(.98,.32,.08),(0,-.38,.93),BLACK,.02,parent=R);pan.rotation_euler=(math.radians(-14),0,0)
for i,col in enumerate([(1,.2,.2),(1,.8,.1),(.2,.8,1),(.2,1,.4),(1,.3,.9)]):
    m=M('Btn%d'%i,col,0,.3,col,2.5);b=cyl('btn%d'%i,.045,.03,(-.36+i*.18,-.42,.985),m,24,(math.radians(-14),0,0),parent=R)
cube('coin_slot',(.12,.02,.06),(.36,-.44,1.15),CHROME,.005,parent=R)
cube('tray',(.7,.18,.1),(0,-.5,.6),CHROME,.02,parent=R)
# bandes LED latérales + grilles de haut-parleur
for sx in (-.505,.505):
    cube('side_led',(.015,.5,1.6),(sx,.05,1.15),ACC,.004,parent=R)
for sx in (-.3,.3):
    for k in range(5): cube('grille',(.18,.01,.012),(sx,-.43,.72+k*.03),CHROME,.002,parent=R)
# levier
lv=empty('Lever',(.56,0,1.25),R)
cyl('lever_base',.06,.12,(.56,0,1.25),CHROME,24,(0,math.pi/2,0),parent=R)
cyl('lever_rod',.022,.62,(.6,0,1.56),CHROME,16,parent=lv)
sphere('lever_knob',.07,(.6,0,1.88),RED,lv)
# ═══ 2. ROULETTE : table + cuvette + tourelle ═══
R=root('RouletteTable')
cube('rt_top',(4.4,2.2,.08),(0,0,.9),FELT,.01,parent=R)
for sx in (-1,1):
    cube('rt_rail_l',(4.6,.16,.1),(0,sx*1.12,.94),LEATHER,.05,4,parent=R)
for sy in (-1,1):
    cube('rt_rail_s',(.16,2.4,.1),(sy*2.22,0,.94),LEATHER,.05,4,parent=R)
cube('rt_apron',(4.4,2.2,.12),(0,0,.8),WOOD,.03,parent=R)
for lx,ly in [(-1.9,-.9),(1.9,-.9),(-1.9,.9),(1.9,.9)]:
    lathe('rt_leg',[(0,0),(.06,0),(.07,.05),(.05,.12),(.04,.4),(.06,.5),(.045,.6),(.04,.72),(.06,.74),(0,.74)],WOOD,(lx,ly,0),24,R)
# cuvette bois de la roue (à gauche, centre x=-1.55)
lathe('rw_bowl',[(0,.9),(.62,.9),(.82,.92),(.86,1.0),(.84,1.08),(.8,1.1),(.72,1.07),(.7,1.02)],WOOD,(-1.55,0,0),64,R)
torus('rw_bowl_rim',.84,.025,(-1.55,0,1.08),GOLD,parent=R)
for k in range(8):
    a=k*math.pi/4;cube('rw_deflector',(.035,.08,.02),(-1.55+.76*math.cos(a),.76*math.sin(a),1.05),CHROME,.008,parent=R).rotation_euler=(0,0,a)
T=root('RouletteTurret')  # tourne avec la roue (centre en 0)
lathe('turret',[(0,.0),(.13,.0),(.1,.04),(.05,.09),(.03,.16),(.045,.19),(.02,.23),(0,.25)],CHROME,(0,0,0),32,T)
for k in range(4):
    a=k*math.pi/2;arm=cyl('turret_arm',.012,.26,(math.cos(a)*.13,math.sin(a)*.13,.11),CHROME,10,(0,math.pi/2,a),parent=T)
    sphere('turret_knob',.022,(math.cos(a)*.26,math.sin(a)*.26,.11),CHROME,T,12)
# ═══ 3. TABLE CHŌ-HAN + gobelet ═══
R=root('DiceTable')
cyl('dt_top',1.4,.08,(0,0,.92),FELTR,64,parent=R)
torus('dt_rail',1.42,.07,(0,0,.97),LEATHER,parent=R,maj=64)
torus('dt_rim',1.5,.02,(0,0,.94),GOLD,parent=R,maj=64)
lathe('dt_pedestal',[(0,0),(.6,0),(.62,.04),(.45,.1),(.3,.2),(.18,.45),(.24,.6),(.16,.72),(.3,.82),(.5,.88),(0,.88)],WOOD,(0,0,0),48,R)
C2=root('DiceCup')
lathe('cup',[(0,.36),(.17,.36),(.2,.33),(.22,.05),(.25,.02),(.25,0),(.23,0),(.2,.03),(.18,.33),(0,.34)],WOOD,(0,0,-.19),40,C2)
torus('cup_band',.215,.012,(0,0,-.1),GOLD,parent=C2,maj=40,mn=8)
torus('cup_band2',.2,.01,(0,0,.1),GOLD,parent=C2,maj=40,mn=8)
# ═══ 4. GRANDE ROUE (face vers -Y, centre à z=0) ═══
R=root('FortuneWheel')
F=empty('WheelSpin',(0,0,0),R)
torus('fw_rim',2.0,.08,(0,0,0),GOLD,(math.pi/2,0,0),F,96,12)
torus('fw_rim2',1.9,.03,(0,-.03,0),CHROME,(math.pi/2,0,0),F,96,8)
for k in range(24):
    a=k*2*math.pi/24;cyl('fw_peg',.018,.14,(math.cos(a)*1.95,-.06,math.sin(a)*1.95),CHROME,10,(math.pi/2,0,0),parent=F)
for k in range(12):
    a=k*2*math.pi/12;s=cyl('fw_spoke',.012,1.85,(math.cos(a)*.93,.03,math.sin(a)*.93),GOLD,8,(0,math.pi/2-a,0),parent=F)
    s.rotation_euler=(0,-a+math.pi/2,0)
lathe('fw_hub',[(0,0),(.3,0),(.28,.05),(.18,.1),(.08,.13),(0,.14)],GOLD,(0,-.02,0),40,F).rotation_euler=(-math.pi/2,0,0)
# pointeur (lame flexible) en haut
cube('fw_flap_base',(.18,.1,.12),(0,-.12,2.2),CHROME,.02,parent=R)
bpy.ops.mesh.primitive_cone_add(vertices=3,radius1=.1,depth=.32,location=(0,-.14,2.0),rotation=(0,math.pi,0));o=C.active_object;o.name='fw_pointer';fin(o,RED,.005);o.parent=R
# cadre décoratif
torus('fw_frame',2.2,.06,(0,.08,0),WOOD,(math.pi/2,0,0),R,96,10)
for k in range(32):
    a=k*2*math.pi/32;sphere('fw_bulb',.035,(math.cos(a)*2.2,-.02,math.sin(a)*2.2),LED,R,10)
# ═══ 5. PACHINKO (face vers -Y) ═══
R=root('Pachinko')
cube('pa_cab',(1.7,.5,2.6),(0,0,1.3),DARK,.04,parent=R)
bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=.85,depth=.5,location=(0,0,2.6),rotation=(math.pi/2,0,0));o=C.active_object;o.name='pa_top';o.scale=(1,.3/.85,1);bpy.ops.object.transform_apply(scale=True);fin(o,DARK,.02);o.parent=R
cube('pa_frame',(1.58,.06,2.04),(0,-.24,1.62),CHROME,.03,parent=R)
cube('pa_window',(1.46,.07,1.92),(0,-.25,1.62),BLACK,.005,parent=R)
empty('BoardAnchor',(0,-.27,1.62),R)
cube('pa_tray',(1.3,.3,.14),(0,-.36,.58),CHROME,.04,parent=R)
lathe('pa_dial',[(0,0),(.1,0),(.1,.04),(.07,.07),(0,.08)],CHROME,(.55,-.32,.75),32,R).rotation_euler=(math.pi/2,0,0)
cube('pa_led_l',(.03,.06,2.3),(-.86,-.22,1.4),ACC,.01,parent=R);cube('pa_led_r',(.03,.06,2.3),(.86,-.22,1.4),ACC,.01,parent=R)
for k in range(9): sphere('pa_bulb',.03,(-.64+k*.16,-.2,2.72),LED,R,10)
# ═══ 6. DRONE de course (bras + moteurs + hélices) ═══
R=root('Drone')
cube('dr_body',(.11,.16,.04),(0,0,0),DARK,.012,parent=R)
sphere('dr_canopy',.05,(0,-.02,.025),BLACK,R,16).scale=(1,1.4,.6)
cube('dr_led',(.1,.02,.01),(0,.075,.01),ACC,.004,parent=R)
for i,(sx,sy) in enumerate([(-1,-1),(1,-1),(-1,1),(1,1)]):
    arm=cube('dr_arm',(.13,.02,.015),(sx*.06,sy*.06,0),DARK,.004,parent=R);arm.rotation_euler=(0,0,math.atan2(sy,sx))
    cyl('dr_motor',.018,.03,(sx*.1,sy*.1,.012),CHROME,16,parent=R)
    p=empty('Prop%d'%i,(sx*.1,sy*.1,.03),R)
    for b in range(2):
        bl=cube('dr_blade',(.11,.014,.002),(sx*.1,sy*.1,.03),M('Prop',(.9,.9,.95),0,.2),.002,parent=p);bl.rotation_euler=(.12,0,b*math.pi/2)
# ═══ 7. TABLE de course de drones ═══
R=root('RaceTable')
cube('rc_top',(3.3,1.9,.06),(0,0,.86),M('Track',(.03,.08,.05),0,.6),.02,parent=R)
for sx in (-1,1): cube('rc_rail_l',(3.45,.1,.1),(0,sx*1.0,.9),LEATHER,.04,3,parent=R)
for sy in (-1,1): cube('rc_rail_s',(.1,2.05,.1),(sy*1.72,0,.9),LEATHER,.04,3,parent=R)
cube('rc_apron',(3.3,1.9,.14),(0,0,.76),WOOD,.03,parent=R)
for lx,ly in [(-1.5,-.8),(1.5,-.8),(-1.5,.8),(1.5,.8)]:
    lathe('rc_leg',[(0,0),(.06,0),(.07,.05),(.05,.12),(.04,.4),(.06,.5),(.045,.6),(.04,.68),(.06,.7),(0,.7)],WOOD,(lx,ly,0),24,R)
# arche de départ
for sx in (-.42,.42): cyl('rc_gate_post',.015,.3,(sx*.0+.0,-.6+sx*.0,1.04),CHROME,12,parent=R)
cube('rc_gate',(.06,.5,.05),(0,-.6,1.2),ACC,.01,parent=R)
# ═══ 8. TABLE DE BLACKJACK (demi-lune) ═══
R=root('BlackjackTable')
bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=1.8,depth=.08,location=(0,0,.92));o=C.active_object;o.name='bj_top'
bm=bmesh.new();bm.from_mesh(o.data)
for v in bm.verts:
    if v.co.y>0: v.co.y=0
bm.to_mesh(o.data);bm.free();fin(o,FELT,.01);o.parent=R
bpy.ops.mesh.primitive_torus_add(major_radius=1.82,minor_radius=.07,major_segments=64,minor_segments=12,location=(0,0,.97));o=C.active_object;o.name='bj_rail'
bm=bmesh.new();bm.from_mesh(o.data);dele=[v for v in bm.verts if v.co.y>0.02];bmesh.ops.delete(bm,geom=dele,context='VERTS');bm.to_mesh(o.data);bm.free();fin(o,LEATHER,0);o.parent=R
cube('bj_back',(3.7,.2,.12),(0,.02,.93),WOOD,.03,parent=R)
cube('bj_chiptray',(.7,.14,.04),(0,-.12,.975),CHROME,.01,parent=R)
for k in range(8): cyl('bj_chips',.03,.05,(-.3+k*.085,-.12,1.01),M('Chip%d'%(k%4),[(1,.2,.2),(.1,.5,1),(.1,.8,.3),(.95,.95,.95)][k%4],0,.4),16,parent=R)
cube('bj_shoe',(.2,.32,.12),(.75,-.25,1.02),BLACK,.02,parent=R)
lathe('bj_pedestal',[(0,0),(.5,0),(.52,.04),(.3,.12),(.2,.4),(.28,.7),(.4,.86),(0,.86)],WOOD,(0,-.6,0),40,R)

C.view_layer.update()
for o in bpy.data.objects:
    if o.parent is not None:
        o.matrix_parent_inverse=o.parent.matrix_world.inverted()
C.view_layer.update()
# ── UV automatiques (pour les textures appliquées côté site) ──
for o in bpy.data.objects:
    if o.type!='MESH':continue
    sel(o);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
    try: bpy.ops.uv.cube_project(cube_size=0.6)
    except Exception: bpy.ops.uv.smart_project()
    bpy.ops.object.mode_set(mode='OBJECT')
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=OUT+'/casino_models.glb',export_format='GLB',export_apply=True,export_yup=True,use_selection=False)
print('EXPORT OK',os.path.getsize(OUT+'/casino_models.glb'))
