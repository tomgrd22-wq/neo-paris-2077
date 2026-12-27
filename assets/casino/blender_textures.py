import bpy, math, sys, os
OUT='/tmp/bl/out'; os.makedirs(OUT,exist_ok=True)
RES=int(os.environ.get('RES','1024'))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=1; sc.cycles.device='CPU'
bpy.ops.mesh.primitive_plane_add(size=2); ob=bpy.context.active_object
TAU=2*math.pi
def setup(name):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear()
    out=nt.nodes.new('ShaderNodeOutputMaterial'); em=nt.nodes.new('ShaderNodeEmission'); nt.links.new(em.outputs[0],out.inputs[0])
    img=nt.nodes.new('ShaderNodeTexImage'); im=bpy.data.images.new(name,RES,RES,float_buffer=False); img.image=im; nt.nodes.active=img
    ob.data.materials.clear(); ob.data.materials.append(m)
    tc=nt.nodes.new('ShaderNodeTexCoord'); sep=nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['UV'],sep.inputs[0])
    return nt,em,im,sep.outputs[0],sep.outputs[1]
def M(nt,op,a,b=None,v2=None):
    n=nt.nodes.new('ShaderNodeMath'); n.operation=op
    for i,x in enumerate([a,b] if b is not None else [a]):
        if isinstance(x,(int,float)): n.inputs[i].default_value=x
        else: nt.links.new(x,n.inputs[i])
    if b is None and op in ('ADD','MULTIPLY','SUBTRACT','POWER','MAXIMUM','MINIMUM','GREATER_THAN','LESS_THAN','MODULO','DIVIDE'):
        n.inputs[1].default_value=v2 if v2 is not None else 0
    return n.outputs[0]
def comb(nt,x,y,z):
    n=nt.nodes.new('ShaderNodeCombineXYZ')
    for i,v in enumerate([x,y,z]):
        if isinstance(v,(int,float)): n.inputs[i].default_value=v
        else: nt.links.new(v,n.inputs[i])
    return n.outputs[0]
def noise4(nt,u,v,ru,rv,scale=1,detail=6,rough=.55,dist=0,ofs=0):
    """bruit 4D sans raccord : (u,v) sur un tore -> la texture se répète parfaitement"""
    cu=M(nt,'MULTIPLY',M(nt,'COSINE',M(nt,'MULTIPLY',u,TAU)),ru); su=M(nt,'MULTIPLY',M(nt,'SINE',M(nt,'MULTIPLY',u,TAU)),ru)
    cv=M(nt,'MULTIPLY',M(nt,'COSINE',M(nt,'MULTIPLY',v,TAU)),rv); sv=M(nt,'MULTIPLY',M(nt,'SINE',M(nt,'MULTIPLY',v,TAU)),rv)
    n=nt.nodes.new('ShaderNodeTexNoise'); n.noise_dimensions='4D'
    nt.links.new(comb(nt,M(nt,'ADD',cu,ofs),su,cv),n.inputs['Vector']); nt.links.new(sv,n.inputs['W'])
    n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=detail; n.inputs['Roughness'].default_value=rough
    if 'Distortion' in n.inputs: n.inputs['Distortion'].default_value=dist
    return n.outputs['Fac']
def ramp(nt,fac,stops):
    r=nt.nodes.new('ShaderNodeValToRGB'); cr=r.color_ramp
    while len(cr.elements)>2: cr.elements.remove(cr.elements[-1])
    for i,(p,c) in enumerate(stops):
        e=cr.elements[i] if i<2 else cr.elements.new(p); e.position=p; e.color=(c[0],c[1],c[2],1)
    nt.links.new(fac,r.inputs[0]); return r.outputs[0]
def mixc(nt,a,b,f,mode='MIX'):
    n=nt.nodes.new('ShaderNodeMix'); n.data_type='RGBA'; n.blend_type=mode
    for slot,val in ((6,a),(7,b),(0,f)):
        if isinstance(val,(int,float)): n.inputs[slot].default_value=val
        elif isinstance(val,tuple): n.inputs[slot].default_value=(val[0],val[1],val[2],1)
        else: nt.links.new(val,n.inputs[slot])
    return n.outputs[2]
def frac(nt,x): return M(nt,'FRACT',x)
def bake(name,nt,em,im,col):
    nt.links.new(col,em.inputs['Color'])
    bpy.ops.object.bake(type='EMIT',width=RES,height=RES,margin=0)
    im.filepath_raw=OUT+'/'+name+'.png'; im.file_format='PNG'; im.save(); print('baked',name,flush=True)
def bw(nt,f): return comb(nt,f,f,f)
def srgb(c): return tuple((x/255)**2.2 for x in c)

# ── FEUTRE vert ──
nt,em,im,u,v=setup('felt')
fine=noise4(nt,u,v,8,8,scale=6,detail=4); big=noise4(nt,u,v,1,1,scale=2.5,detail=3,ofs=3)
col=ramp(nt,M(nt,'ADD',M(nt,'MULTIPLY',fine,.6),M(nt,'MULTIPLY',big,.4)),[(0.25,srgb((10,62,36))),(0.75,srgb((22,112,64)))])
bake('felt',nt,em,im,col)
nt,em,im,u,v=setup('felt_h'); bake('felt_h',nt,em,im,bw(nt,noise4(nt,u,v,8,8,scale=6,detail=4)))

# ── BOIS (noyer verni) ──
def woodfac(nt,u,v):
    d=noise4(nt,u,v,1.2,1.2,scale=2.2,detail=5,ofs=7)
    g=M(nt,'SINE',M(nt,'MULTIPLY',M(nt,'ADD',M(nt,'MULTIPLY',v,10),M(nt,'MULTIPLY',d,.9)),TAU))
    g=M(nt,'ADD',M(nt,'MULTIPLY',g,.5),.5)
    f=noise4(nt,u,v,.7,28,scale=1.6,detail=7,rough=.65,ofs=11)
    return M(nt,'ADD',M(nt,'MULTIPLY',M(nt,'POWER',g,1.6),.55),M(nt,'MULTIPLY',f,.45))
nt,em,im,u,v=setup('wood'); bake('wood',nt,em,im,ramp(nt,woodfac(nt,u,v),[(0.15,srgb((38,18,9))),(0.55,srgb((92,48,22))),(0.95,srgb((150,88,42)))]))
nt,em,im,u,v=setup('wood_h'); bake('wood_h',nt,em,im,bw(nt,woodfac(nt,u,v)))

# ── MÉTAL brossé (doré) ──
nt,em,im,u,v=setup('gold')
br=noise4(nt,u,v,.6,40,scale=1.5,detail=8,rough=.7)
bake('gold',nt,em,im,ramp(nt,br,[(0.3,srgb((140,98,30))),(0.6,srgb((214,170,72))),(0.85,srgb((246,214,130)))]))
nt,em,im,u,v=setup('metal')
br=noise4(nt,u,v,.6,40,scale=1.5,detail=8,rough=.7)
bake('metal',nt,em,im,ramp(nt,br,[(0.3,srgb((26,22,34))),(0.65,srgb((52,46,64))),(0.9,srgb((84,78,98)))]))
nt,em,im,u,v=setup('metal_h'); bake('metal_h',nt,em,im,bw(nt,noise4(nt,u,v,.6,40,scale=1.5,detail=8,rough=.7)))

# ── CUIR capitonné (murs, rebords) ──
def tuft(nt,u,v,N=6):
    a=frac(nt,M(nt,'MULTIPLY',M(nt,'ADD',u,v),N)); b=frac(nt,M(nt,'MULTIPLY',M(nt,'SUBTRACT',u,v),N))
    da=M(nt,'ABSOLUTE',M(nt,'SUBTRACT',a,.5)); db=M(nt,'ABSOLUTE',M(nt,'SUBTRACT',b,.5))
    edge=M(nt,'MINIMUM',da,db)                      # 0 sur les coutures en diagonale
    puff=M(nt,'POWER',M(nt,'MINIMUM',M(nt,'MULTIPLY',edge,4),1),.5)
    btn=M(nt,'LESS_THAN',M(nt,'ADD',M(nt,'MULTIPLY',M(nt,'ABSOLUTE',M(nt,'SUBTRACT',da,.5)),1),M(nt,'ABSOLUTE',M(nt,'SUBTRACT',db,.5))),.08)
    return puff,btn
nt,em,im,u,v=setup('leather')
puff,btn=tuft(nt,u,v); n1=noise4(nt,u,v,6,6,scale=5,detail=8,rough=.6,ofs=5)
base=ramp(nt,M(nt,'ADD',M(nt,'MULTIPLY',puff,.75),M(nt,'MULTIPLY',n1,.25)),[(0.1,srgb((22,6,18))),(0.6,srgb((70,16,48))),(0.95,srgb((110,34,78)))])
col=mixc(nt,base,srgb((200,160,80)),btn)
bake('leather',nt,em,im,col)
nt,em,im,u,v=setup('leather_h'); puff,btn=tuft(nt,u,v); n1=noise4(nt,u,v,6,6,scale=5,detail=8,rough=.6,ofs=5)
bake('leather_h',nt,em,im,bw(nt,M(nt,'ADD',M(nt,'MULTIPLY',puff,.85),M(nt,'MULTIPLY',n1,.15))))

# ── MOQUETTE de casino ──
def carpet_parts(nt,u,v,N=6):
    cu=frac(nt,M(nt,'MULTIPLY',u,N)); cv=frac(nt,M(nt,'MULTIPLY',v,N))
    du=M(nt,'ABSOLUTE',M(nt,'SUBTRACT',cu,.5)); dv=M(nt,'ABSOLUTE',M(nt,'SUBTRACT',cv,.5))
    dia=M(nt,'ADD',du,dv); rad=M(nt,'SQRT',M(nt,'ADD',M(nt,'MULTIPLY',du,du),M(nt,'MULTIPLY',dv,dv)))
    ring=M(nt,'MULTIPLY',M(nt,'GREATER_THAN',dia,.36),M(nt,'LESS_THAN',dia,.42))
    ring2=M(nt,'MULTIPLY',M(nt,'GREATER_THAN',dia,.46),M(nt,'LESS_THAN',dia,.48))
    dot=M(nt,'LESS_THAN',rad,.11); petal=M(nt,'MULTIPLY',M(nt,'LESS_THAN',rad,.25),M(nt,'GREATER_THAN',rad,.17))
    corner=M(nt,'GREATER_THAN',dia,.86)
    return ring,ring2,dot,petal,corner
nt,em,im,u,v=setup('carpet')
ring,ring2,dot,petal,corner=carpet_parts(nt,u,v)
fib=noise4(nt,u,v,40,40,scale=4,detail=3,ofs=9); mott=noise4(nt,u,v,2,2,scale=3,detail=4,ofs=13)
bg=ramp(nt,M(nt,'ADD',M(nt,'MULTIPLY',fib,.5),M(nt,'MULTIPLY',mott,.5)),[(0.2,srgb((28,6,26))),(0.8,srgb((62,12,52)))])
c=mixc(nt,bg,srgb((214,160,40)),M(nt,'MAXIMUM',ring,corner))
c=mixc(nt,c,srgb((140,30,120)),ring2); c=mixc(nt,c,srgb((235,60,190)),dot); c=mixc(nt,c,srgb((20,120,150)),petal)
c=mixc(nt,c,bw(nt,M(nt,'ADD',M(nt,'MULTIPLY',fib,.5),.75)),1.0,'MULTIPLY')
bake('carpet',nt,em,im,c)
nt,em,im,u,v=setup('carpet_h'); bake('carpet_h',nt,em,im,bw(nt,noise4(nt,u,v,40,40,scale=4,detail=3,ofs=9)))

# ── PLAFOND à caissons ──
def coffer(nt,u,v,N=4):
    cu=frac(nt,M(nt,'MULTIPLY',u,N)); cv=frac(nt,M(nt,'MULTIPLY',v,N))
    e=M(nt,'MINIMUM',M(nt,'MINIMUM',cu,M(nt,'SUBTRACT',1,cu)),M(nt,'MINIMUM',cv,M(nt,'SUBTRACT',1,cv)))
    h=M(nt,'MINIMUM',M(nt,'MULTIPLY',M(nt,'MAXIMUM',M(nt,'SUBTRACT',e,.06),0),9),1)
    gold=M(nt,'MULTIPLY',M(nt,'GREATER_THAN',e,.055),M(nt,'LESS_THAN',e,.075))
    return h,gold
nt,em,im,u,v=setup('ceiling'); h,gold=coffer(nt,u,v); n1=noise4(nt,u,v,4,4,scale=4,detail=5,ofs=17)
c=ramp(nt,M(nt,'ADD',M(nt,'MULTIPLY',h,.7),M(nt,'MULTIPLY',n1,.3)),[(0.0,srgb((8,5,12))),(1.0,srgb((34,22,44)))]); c=mixc(nt,c,srgb((190,150,70)),gold)
bake('ceiling',nt,em,im,c)
nt,em,im,u,v=setup('ceiling_h'); h,gold=coffer(nt,u,v); bake('ceiling_h',nt,em,im,bw(nt,h))
print('DONE')
