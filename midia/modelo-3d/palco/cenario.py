# Palco da virada: túnel de luz, portal de LED, colunas, feixes, números com lâmpadas, fogos, papel picado, ondas de choque, câmera e a atuação do boneco na abertura.
# K = hora de cada acontecimento; actor(t) = pose; camera(t) = câmera; fx(t) = faíscas; bake() grava as posições; perframe() vale para um quadro.
import bpy,sys,os,json,math,numpy as np,random,time;AQUI=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,AQUI)
import boneco as model,rig
from boneco import link,principled
from mathutils import Vector as V,Matrix as Mx,Euler
from skimage.morphology import skeletonize
from PIL import Image,ImageDraw,ImageFont
ROT=json.load(open('roteiro.json' if os.path.exists('roteiro.json') else os.path.join(AQUI,'roteiro.json')));DEST=tuple(ROT.get('destaque',(1,.006,.012)))   # cor de destaque: LED, número novo, gravata
FPS=30;T_END=14.2;NF=int(T_END*FPS)
K=dict(drop=1.72,hit=2.12,rise=2.75,kick=5.0,rel=6.12,land=6.85,jump=7.62,sit=8.3)
io=lambda k:k*k*(3-2*k);lin=lambda k:k;inn=lambda k:k**3;out=lambda k:1-(1-k)**3;out5=lambda k:1-(1-k)**5
def kf(t,*a):
    A=lambda v:np.array(v,float)
    if t<=a[0][0]:return A(a[0][1])
    for p,q in zip(a,a[1:]):
        if t<q[0]:
            k=(q[2] if len(q)>2 else io)((t-p[0])/(q[0]-p[0]));return A(p[1])*(1-k)+A(q[1])*k
    return A(a[-1][1])
damp=lambda t,t0,a,f,d:0 if t<t0 else a*math.sin((t-t0)*f)*math.exp(-(t-t0)*d)
bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene
P=model.build(DEST);M=P['M']
def emit(n,c,e):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;t.nodes.clear();x=t.nodes.new('ShaderNodeEmission');x.inputs[0].default_value=(*c,1);x.inputs[1].default_value=e;o=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(x.outputs[0],o.inputs[0]);m.cycles.emission_sampling='NONE';m['e']=1;return m
def box(n,l,d,mat,bev=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=l);o=bpy.context.object;o.name=n;o.scale=d;bpy.ops.object.transform_apply(location=False,scale=True);o.data.materials.append(mat)
    if bev:b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=3
    return o
def torus(n,r,w,mat,loc,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=w,major_segments=160,minor_segments=8,location=loc,rotation=rot);o=bpy.context.object;o.data.materials.append(mat);return o
# ---- cenário preto
fl=principled('piso',(.006,.006,.008),.12,Coat_Weight=1,Coat_Roughness=.03);t=fl.node_tree;b=next(x for x in t.nodes if x.type=='BSDF_PRINCIPLED')
c=t.nodes.new('ShaderNodeTexCoord');n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=1.1;n.inputs['Detail'].default_value=5;r=t.nodes.new('ShaderNodeMapRange');r.inputs[1].default_value=.35;r.inputs[2].default_value=.7;r.inputs[3].default_value=.05;r.inputs[4].default_value=.3
t.links.new(c.outputs['Object'],n.inputs['Vector']);t.links.new(n.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],b.inputs['Roughness'])
bpy.ops.mesh.primitive_plane_add(size=260);bpy.context.object.data.materials.append(fl)
pr=principled('preto',(.012,.012,.014),.22,Coat_Weight=.6);bk=principled('fundo',(.008,.008,.0095),.35,.3)
LW=emit('ledw',(1,.97,.94),9);LR=emit('ledr',DEST,3.2);LP=emit('portal',(1,.96,.94),3.);LG=emit('gate',(1,.97,.94),11);LGr=emit('gater',DEST,4.5)
bpy.ops.mesh.primitive_cylinder_add(radius=4.6,depth=.10,vertices=160,location=(0,-.4,.0));o=bpy.context.object;o.data.materials.append(pr);D0=.05
torus('r1',4.62,.022,LW,(0,-.4,.055));torus('r2',5.6,.016,LR,(0,-.4,.02))
torus('p1',4.7,.055,LP,(0,4.6,3.1),(math.pi/2,0,0));torus('p2',5.05,.10,pr,(0,4.65,3.1),(math.pi/2,0,0));torus('p3',5.4,.025,LR,(0,4.6,3.1),(math.pi/2,0,0))
# colunas em círculo e parede de lâminas
for i in range(-9,10):
    a=math.radians(90+i*10.5);R=13;x,y=R*math.cos(a),R*math.sin(a)-1
    if i==0:continue
    o=box('col',(x,y,6),(1.1,1.1,12),bk,.06);o.rotation_euler.z=a
    u=box('le',(x-.62*math.cos(a),y-.62*math.sin(a),5.5),(.05,.05,11),LR if i%3==0 else LW);u.rotation_euler.z=a
for i in range(40):
    x=-24+i*1.23;box('lam',(x,17+.3*math.sin(i*1.7),8),(.55,.5,16+3*math.sin(i*.9)),bk,.04)
# túnel de entrada: portais de luz
GY=[-78+i*4.6 for i in range(14)]
for i,y in enumerate(GY):
    m=LGr if i%4==2 else LG;w,h=2.6,5.6
    fr=torus('g',2.9,.045,m,(0,y,2.6),(math.pi/2,0,0)) if i%2 else None
    if not fr:
        for l,d in (((-w,y,h/2),(.07,.07,h)),((w,y,h/2),(.07,.07,h)),((0,y,h),(2*w+.07,.07,.07))):box('g',l,d,m)
    for sx in(-1,1):box('gp',(sx*(3.6),y+2.3,3.5),(.7,1.6,7),bk,.05)
# feixes de luz
bm=bpy.data.materials.new('feixe');bm.use_nodes=True;t=bm.node_tree;t.nodes.clear();e=t.nodes.new('ShaderNodeEmission');tr=t.nodes.new('ShaderNodeBsdfTransparent');ad=t.nodes.new('ShaderNodeAddShader');co=t.nodes.new('ShaderNodeTexCoord');se=t.nodes.new('ShaderNodeSeparateXYZ');lw=t.nodes.new('ShaderNodeLayerWeight');lw.inputs[0].default_value=.35
mt=t.nodes.new('ShaderNodeMath');mt.operation='MULTIPLY';p1=t.nodes.new('ShaderNodeMath');p1.operation='SUBTRACT';p1.inputs[0].default_value=1;p2=t.nodes.new('ShaderNodeMath');p2.operation='POWER';p2.inputs[1].default_value=2.2;m2=t.nodes.new('ShaderNodeMath');m2.operation='MULTIPLY';m2.inputs[1].default_value=.075
o=t.nodes.new('ShaderNodeOutputMaterial');L=t.links.new;L(co.outputs['Generated'],se.inputs[0]);L(lw.outputs['Facing'],p1.inputs[1]);L(p1.outputs[0],p2.inputs[0]);L(p2.outputs[0],mt.inputs[0]);L(se.outputs[2],mt.inputs[1]);L(mt.outputs[0],m2.inputs[0]);L(m2.outputs[0],e.inputs[1]);L(e.outputs[0],ad.inputs[0]);L(tr.outputs[0],ad.inputs[1]);L(ad.outputs[0],o.inputs[0]);bm.cycles.emission_sampling='NONE'
bm.node_tree.nodes.clear();t=bm.node_tree;N=t.nodes.new;L=t.links.new
def ma(op,*v):
    n=N('ShaderNodeMath');n.operation=op
    for i,x in enumerate(v):
        if isinstance(x,(int,float)):n.inputs[i].default_value=x
        else:L(x,n.inputs[i])
    return n.outputs[0]
co=N('ShaderNodeTexCoord');se=N('ShaderNodeSeparateXYZ');L(co.outputs['Object'],se.inputs[0]);X_,Z_=se.outputs[0],se.outputs[2]   # z: 0 (alto) a -15
wd=ma('ADD',ma('MULTIPLY',Z_,-.105),.10);u=ma('SUBTRACT',1,ma('DIVIDE',ma('ABSOLUTE',X_),wd));val=ma('MULTIPLY',ma('POWER',ma('MAXIMUM',u,0),1.5),ma('MULTIPLY',ma('POWER',ma('MAXIMUM',ma('ADD',1,ma('DIVIDE',Z_,15)),0),1.3),.30))
e=N('ShaderNodeEmission');L(val,e.inputs[1]);ad=N('ShaderNodeAddShader');tr=N('ShaderNodeBsdfTransparent');o=N('ShaderNodeOutputMaterial');L(e.outputs[0],ad.inputs[0]);L(tr.outputs[0],ad.inputs[1]);L(ad.outputs[0],o.inputs[0])
beams=[]
for x,y in((-5.5,6.2),(5.5,6.4),(-3,6.6),(3,6.8)):
    me=bpy.data.meshes.new('f');me.from_pydata([(-1.7,0,-15),(1.7,0,-15),(.1,0,0),(-.1,0,0)],[],[(0,1,2,3)]);me.materials.append(bm);o=link(bpy.data.objects.new('f',me));o.location=(x,y,13);o.visible_shadow=False;o.visible_diffuse=False;beams.append(o)
# ---- números
F=bpy.data.fonts.load(os.path.join(AQUI,'anton.ttf'));H=2.4
chrome=principled('porcelana',(.80,.80,.82),.16,.0,Coat_Weight=1,Coat_Roughness=.04);lat=principled('lateral',(.03,.03,.035),.18,.9);red=principled('laca',tuple(c*.6 for c in DEST),.16,Coat_Weight=1,Coat_Roughness=.03);sock=principled('bocal',(.5,.5,.52),.25,1)
def digit(ch,face,tag):
    cu=bpy.data.curves.new('t','FONT');cu.body=ch;cu.font=F;cu.size=3;cu.extrude=.27;cu.bevel_depth=.045;cu.bevel_resolution=4;cu.resolution_u=10;ob=link(bpy.data.objects.new('t',cu));dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(ob.evaluated_get(dg));bpy.data.objects.remove(ob)
    n=len(me.vertices);a=np.empty(n*3);me.vertices.foreach_get('co',a);a=a.reshape(-1,3);lo,hi=a.min(0),a.max(0);k=H/(hi[1]-lo[1]);w=(hi[0]-lo[0])*k
    a=np.c_[(a[:,0]-(lo[0]+hi[0])/2)*k,-a[:,2],(a[:,1]-lo[1])*k];me.vertices.foreach_set('co',a.ravel());me.materials.clear();me.materials.append(face);me.materials.append(lat)
    me.update();fr=[1 if abs(p.normal[1])<.75 else 0 for p in me.polygons];me.polygons.foreach_set('material_index',fr);G=link(bpy.data.objects.new('d'+tag,None));o=link(bpy.data.objects.new('m'+tag,me));o.parent=G
    # lâmpadas de camarim no meio do traço
    f=ImageFont.truetype(os.path.join(AQUI,'anton.ttf'),400);bb=f.getbbox(ch);im=Image.new('L',(bb[2]-bb[0]+8,bb[3]-bb[1]+8));ImageDraw.Draw(im).text((4-bb[0],4-bb[1]),ch,255,font=f);A=np.pad(np.array(im)>128,2);sk=np.argwhere(skeletonize(A));h,wi=A.shape;pts=[]
    from scipy.ndimage import distance_transform_edt as dt;dd=dt(A)
    sk=[q for q in sk if dd[tuple(q)]>22]
    for q in sk:
        if all((q[0]-z[0])**2+(q[1]-z[1])**2>27**2 for z in pts):pts.append(q)
    em=emit('b'+tag,(1,.93,.85),0);bpy.ops.mesh.primitive_uv_sphere_add(segments=14,ring_count=8,radius=.045);sp=bpy.context.object;v0=np.array([v.co for v in sp.data.vertices]);f0=[tuple(p.vertices) for p in sp.data.polygons];bpy.data.objects.remove(sp);vs=[];fs=[]
    for i,(yy,xx) in enumerate(pts):
        c=np.array([((xx-6)/(wi-12)-.5)*w,-.335,(1-(yy-6)/(h-12))*H]);vs.append(v0+c);fs+=[tuple(z+i*len(v0) for z in q) for q in f0]
    mb=bpy.data.meshes.new('b');mb.from_pydata(np.vstack(vs).tolist(),[],fs);mb.polygons.foreach_set('use_smooth',[True]*len(fs));mb.materials.append(em);ob=link(bpy.data.objects.new('b',mb));ob.parent=G
    G['w']=w;z=a[(a[:,2]>.6)&(a[:,2]<.8)];G['gx']=float(z[:,0].mean());G.rotation_mode='QUATERNION';return G,em
Dg=[digit('2',chrome,'a'),digit('0',chrome,'b'),digit('2',chrome,'c'),digit(ROT['velho'],chrome,'6'),digit(ROT['novo'],red,'7')]
X=[-2.04,-.68,.68,2.04]
def setm(o,m,f):
    l,q,c=m.decompose();
    if 'q' in o and q.dot(rig.Mx.Identity(3).to_quaternion().__class__(o['q']))<0:q=-q
    o['q']=list(q);o.location=l;o.rotation_quaternion=q;o.scale=c
    for a in('location','rotation_quaternion','scale'):o.keyframe_insert(a,frame=f)
# ---- câmera lenta no chute: tempo físico
def slow(t):
    a=K['kick'];d=t-a
    if d<0:return 0
    return d*.28 if d<.45 else .126+(d-.45)*1.0
# ---- o 7 ao lado dele, em pé no chão
SC7=1.0;S7=(-1.41,-1.74)
_v=np.empty(len(bpy.data.objects['m7'].data.vertices)*3);bpy.data.objects['m7'].data.vertices.foreach_get('co',_v);_v=_v.reshape(-1,3)
def edge(z):q=_v[np.abs(_v[:,2]-z)<.16];return float(q[:,0].max()) if len(q) else .5
_E=[edge(z) for z in np.arange(0,2.41,.1)]
def z7(t):return max(0,(K['hit']-t)/(K['hit']-K['drop']))*15
def sq7(t):return kf(t,(K['rel']-.10,0),(K['rel']-.0,.10,out),(K['rel']+.07,-.06))[()]+damp(t,K['hit'],.07,20,7)
# ---- atuação
B=lambda **k:{**rig.STAND,**k}
YA=62
def actor(t):
    k=K;ST=rig.STAND
    x=kf(t,(k['hit'],.15),(4.3,.15),(4.72,.0),(5.0,.42,inn),(5.45,.46),(5.9,.12),(6.4,.12),(7.0,.3),(7.5,.7),(k['jump'],.75),(k['sit'],2.02,lin))[()]
    y=kf(t,(k['hit'],-1.75),(4.3,-1.75),(5.0,-1.0),(5.5,-1.1),(5.9,-1.55),(7.0,-1.15),(k['jump'],-1.0),(k['sit'],-.12,lin))[()]
    z=D0;seat=t>=k['sit']
    if t<k['hit']:z=D0+max(0,(k['hit']-t)/(k['hit']-k['drop']))*15
    if t>k['jump']:
        j=min(1,(t-k['jump'])/(k['sit']-k['jump']));SZ=D0+H-1.95*rig.S+.03;z=D0+(SZ-D0)*j+4*j*(1-j)*1.55
    yaw=kf(t,(3.55,0),(4.3,38),(4.72,40),(5.0,YA,inn),(5.6,YA),(5.9,-14),(6.2,-8),(6.6,22),(7.0,8),(7.4,0))[()]
    # agachado de herói
    c=kf(t,(k['hit']-.02,.35),(k['hit']+.06,1.0,out),(k['rise'],.93),(3.4,0),(4.45,0),(4.72,.25),(5.0,.05),(5.5,0),(5.85,.05),(k['rel'],.22,inn),(6.4,0),(7.25,0),(7.52,.75),(k['jump'],0,inn))[()]
    c+=damp(t,k['hit'],.10,16,5)
    cr=1.25*c;lean=[-0,0,0]
    lean=kf(t,(k['hit']-.3,(-14,0,0)),(k['hit']+.08,(34,6,0),out),(k['rise'],(30,5,0)),(3.4,(-3,0,0)),(4.4,(0,0,0)),(4.72,(12,0,-16)),(5.0,(-26,0,20),inn),(5.45,(-24,0,14)),(5.95,(0,0,0)),(6.0,(4,0,-10)),(6.14,(-6,0,14),inn),(6.7,(-4,0,0)),(7.2,(0,0,0)),(7.52,(24,0,0)),(k['jump']+.1,(-8,0,0)),(k['sit'],(4,0,0)),(8.8,(-4,0,0)))
    head=kf(t,(k['hit'],(18,0,0)),(k['rise']-.15,(20,0,0)),(3.2,(-6,0,0)),(3.7,(0,0,0)),(4.1,(0,4,26)),(4.72,(4,0,20)),(5.0,(10,0,-8)),(5.5,(10,0,0)),(6.05,(-6,0,0)),(6.5,(-20,0,25)),(6.85,(0,0,40)),(7.2,(0,0,0)),(7.5,(-14,0,14)),(k['sit'],(6,0,0)),(8.9,(0,0,0)))
    head=np.array(head);sq=0
    # mãos (espaço do tronco)
    hL=kf(t,(4.25,(-2.4,-.9,6.2)),(4.72,(-2.1,.6,4.6)),(5.0,(-1.9,1.4,4.8)),(5.45,(-1.9,1.4,4.8)),(5.85,(-2.5,-1.0,4.2)),(6.06,(-2.4,-1.1,3.9)),(6.35,(-2.75,-1.3,7.7),out),(6.7,(-2.75,-1.4,7.5)),(6.9,(-2.7,-1.4,5.6)),(7.2,(-2.3,-.8,3.9)),(7.5,(-2.3,1.3,4.2)),(k['jump']+.12,(-2.7,-.6,7.2)),(k['sit'],(-2.3,-1.5,5.6)),(8.7,(-2.35,-1.75,5.15)))
    fL=kf(t,(4.3,(0,-.3,-1)),(4.8,(.8,-.4,0)),(5.6,(.8,-.4,0)),(5.9,(.4,-.3,1)),(6.1,(.4,-.3,1)),(6.4,(.5,-.9,0)),(6.55,(.5,-.9,0)),(6.85,(.5,-.9,0)),(7.2,(1,0,0)),(7.5,(1,0,0)),(7.75,(0,-1,0)))
    aL=kf(t,(4.3,(-.3,-1,0)),(4.8,(-.3,0,-1)),(5.5,(-.3,.2,-1)),(5.9,(-.3,-1,0)),(6.1,(-.3,-1,-.1)),(6.4,(.0,-.4,1)),(6.55,(.15,-.5,1)),(6.85,(.1,-.7,.6)),(7.2,(-.1,-.1,-1)),(7.5,(-.1,.3,-1)),(k['jump']+.12,(-.2,0,1)),(8.7,(.05,-.05,1)))
    wl=kf(t,(4.12,1),(4.42,0))[()]
    hz=kf(t,(k['hit'],1.42),(k['rise'],1.42),(3.4,1.95))[()]
    WL=((S7[0]+float(np.interp(hz+.16,np.arange(0,2.41,.1),_E))+.075,S7[1]-.0,D0+z7(t)+hz),(.06,-.12,1),(-1,0,0))
    hR=kf(t,(k['hit']-.12,(2.5,-.6,6.8)),(k['hit']+.02,(1.3,-2.0,2.6),out),(k['rise'],(1.3,-2.0,2.6)),(3.3,(2.35,-.5,3.5)),(4.4,(2.35,-.4,3.5)),(4.72,(2.1,-1.7,4.8)),(5.0,(2.4,1.0,4.2),inn),(5.5,(2.5,.6,4.2)),(6.0,(2.4,-.7,3.8)),(7.0,(2.4,-.3,3.5)),(7.5,(2.4,1.3,4.2)),(k['jump']+.12,(2.8,-.6,7.3)),(k['sit'],(1.7,-1.6,4.6)),(8.62,(1.12,-.72,4.02)))
    fR=kf(t,(7.2,(0,-1,0)),(7.5,(-1,0,0)),(k['jump']+.12,(0,-1,0)),(k['sit'],(0,-.5,-1)),(8.6,(0,-.18,-1)))
    aR=kf(t,(k['hit'],(0,-.4,-1)),(k['rise'],(0,-.5,-1)),(3.3,(.1,-.2,-1)),(4.5,(.1,-.2,-1)),(4.72,(-.1,-.8,.6)),(5.0,(.3,.3,-1)),(6.0,(.1,-.2,-1)),(7.5,(.1,.3,-1)),(k['jump']+.12,(.3,-.2,1)),(k['sit'],(-.1,-1,.2)),(8.6,(-.12,-1,-.08)))
    # pés (espaço do personagem)
    A=.95
    pL=kf(t,(k['hit']-.05,(-1.0,.3,A+.2)),(k['hit'],(-1.35,-.55,A)),(k['rise'],(-1.35,-.55,A)),(3.4,(-1.05,0,A)),(4.4,(-1.05,0,A)),(4.72,(-.8,-.1,A)),(5.5,(-.7,-.1,A)),(5.9,(-1.05,0,A)),(k['jump']+.05,(-1.05,0,A)),(k['jump']+.3,(-1.0,.4,1.7)),(k['sit'],(-.95,-1.45,1.75)))
    pR=kf(t,(k['hit']-.05,(1.0,.3,A+.2)),(k['hit'],(1.45,.75,A)),(k['rise'],(1.45,.75,A)),(3.4,(1.05,0,A)),(4.35,(1.05,0,A)),(4.72,(.9,1.9,A+1.1)),(5.0,(.45,-2.55,3.15),inn),(5.2,(.45,-2.45,3.9)),(5.5,(.5,-2.3,3.5)),(5.85,(1.0,-.7,A+1.25)),(5.97,(1.0,-.7,A+1.3)),(k['rel'],(1.05,-.1,A),inn),(k['jump']+.05,(1.05,0,A)),(k['jump']+.3,(1.0,.5,1.6)),(k['sit'],(.95,-1.45,1.75)))
    ptR=kf(t,(4.35,0),(4.72,45),(5.0,-35,inn),(5.5,-45),(5.85,-8),(k['rel'],0),(k['jump']+.05,0),(k['jump']+.25,40),(k['sit'],-4))[()];ptL=kf(t,(k['jump']+.05,0),(k['jump']+.25,40),(k['sit'],-4))[()]
    kn=(.35,-1,.1);kp=lambda s:(s*.35,-1,.1)
    if seat:
        a=t-k['sit'];e=min(1,a/.5)
        pL=pL+np.array([0,-.30*math.sin(a*4.4)*e-abs(damp(t,k['sit'],.5,9,4)),.10*(1-math.cos(a*4.4))*e]);pR=pR+np.array([0,-.30*math.sin(a*4.4+2.6)*e-abs(damp(t,k['sit'],.5,9,4)),.1*(1-math.cos(a*4.4+2.6))*e])
        ptL+=-14*math.sin(a*4.4)*e;ptR+=-14*math.sin(a*4.4+2.6)*e
        cr=damp(t,k['sit'],.22,15,5);lean=np.array(lean)+[1.2*math.sin(a*2.2),2.4*math.sin(a*2.2)*e,0];head+=[2.5*math.sin(a*4.4)*e+damp(t,k['sit'],9,13,4),4*math.sin(a*2.2+.6)*e,7*math.sin(a*1.1)*e]
        hL=hL+np.array([0,-.25*max(0,math.sin(a*4.4))*e*(a<2.6 or a>4),.22*math.sin(a*4.4)*e*(a<2.6)]);kp=lambda s:(s*.1,-1,.9)
        sq=damp(t,k['sit'],.06,15,5)
    else:
        idle=math.sin(t*2.6);head+=[idle*.8,0,0];hL=hL+[0,0,.04*idle]
        if 3.3<t<4.4:cr+=.03*(1+idle)
    return dict(root=(x,y,z),yaw=yaw,lean=tuple(lean),crouch=cr,head=tuple(head),handL=(tuple(hL),tuple(fL),tuple(aL),float(wl)),worldL=WL,handR=(tuple(hR),tuple(fR),tuple(aR)),shapeL='o' if t<7.5 else 't',shapeR='c' if t<7.5 else 'o',footL=(tuple(pL),ptL,-22),footR=(tuple(pR),ptR,22 if t<4.4 or t>5.6 else 4),kneeL=kp(-1),kneeR=kp(1),sq=sq)
G7=Dg[4][0]
cam=bpy.data.cameras.new('c');co=link(bpy.data.objects.new('c',cam));s.camera=co;cam.sensor_fit='VERTICAL';cam.sensor_height=36;cam.clip_end=300;co.rotation_mode='QUATERNION'
def camera(t):
    k=K
    p=kf(t,(0,(0,-88,2.4)),(1.45,(.0,-15,1.5),lambda q:q**1.15),(2.05,(-1.3,-8.6,.55),out),(2.8,(-1.5,-8.6,.6)),(3.5,(-1.0,-8.6,1.8)),(4.4,(.1,-7.6,1.5)),(5.0,(-1.0,-8.0,.75)),(5.5,(-2.3,-7.8,.8)),(6.0,(-1.0,-10.9,1.4)),(6.3,(-.7,-11.2,1.4)),(6.9,(.2,-11.4,1.3)),(7.6,(.6,-11.4,1.2)),(8.35,(1.3,-9.0,3.3)),(9.35,(1.0,-7.9,3.6)),(10.25,(.35,-13.9,2.7)),(T_END,(-.85,-14.2,2.9)))
    a=kf(t,(0,(0,-60,2.6)),(.9,(0,0,2.2),lin),(1.45,(0,0,1.9)),(1.75,(.1,-1,3.2)),(2.12,(-.4,-1.7,1.2)),(2.8,(-.55,-1.7,1.45)),(3.5,(-.6,-1.5,1.95)),(4.4,(.7,-1,1.75)),(5.0,(.95,-.6,1.5)),(5.5,(1.3,-.4,1.8)),(5.9,(-.1,-.6,2.2)),(6.15,(.0,-.5,2.6)),(6.5,(.45,-.4,2.9)),(6.9,(.5,-.3,1.9)),(7.6,(.9,-.3,2.0)),(8.35,(1.75,-.2,3.6)),(9.35,(1.72,-.2,3.75)),(10.25,(0,0,2.95)),(T_END,(0,0,2.95)))
    f=kf(t,(0,20),(1.45,24),(2.1,33),(3.4,43),(4.4,40),(5.2,35),(6.2,35),(7.7,36),(8.4,50),(9.35,52),(10.25,43),(T_END,44))[()]
    sh=lambda t0,q:0 if t<t0 else q*math.exp(-(t-t0)*6.5);q=sh(k['hit'],.17)+sh(k['kick'],.08)+sh(k['land'],.17)+sh(k['rel'],.09)+sh(k['sit'],.05);n=np.array([math.sin(t*83),0,math.cos(t*71)])*q
    roll=kf(t,(0,-14),(1.1,10),(1.9,-5),(2.6,-4),(3.5,0),(4.9,-5),(5.5,-6),(6.2,0))[()]+q*22*math.sin(t*60)
    return V(p+n),V(a+n*.8),f,roll
rnd=random.Random(4)
conf=[(rnd.uniform(-5,5),rnd.uniform(-6,2.5),rnd.uniform(5,12),rnd.uniform(.9,1.7),rnd.uniform(0,6.3),rnd.uniform(2,7),V((rnd.gauss(0,1),rnd.gauss(0,1),rnd.gauss(0,1))).normalized(),rnd.random()) for _ in range(330)]
conf=[(x,(y+3.2 if .2<x<3.6 and y<.9 else y),*q) for x,y,*q in conf]
CM=[principled('cw',(.8,.8,.82),.25),principled('cr',tuple(c*.65 for c in DEST),.25),principled('cs',(.75,.75,.78),.12,1)]
SW=emit('sw',(1,.86,.7),22);SR=emit('sr',DEST,6);DU=emit('du',(1,.95,.9),14)
fxo=link(bpy.data.objects.new('fx',bpy.data.meshes.new('fx')));fxm=[SW,SR,DU]+CM
def bursts():
    q=[(K['hit'],(.15,-1.75,.1),150,5.2,.75,0,9,.35),(K['kick'],(1.35,-.5,.95),130,6.0,.9,0,6,1.),(K['rel'],(.4,-1.7,.1),70,3.6,.5,0,9,.35),(K['land'],(2.04,0,.1),170,5.5,.8,0,9,.35),(K['sit'],(2.04,0,2.4),60,3.2,.7,1,9,1.)]
    fw=[(.15,-3.0,7.6,0),(.6,2.9,8.0,1),(1.15,-.2,8.8,0),(1.75,-3.3,6.6,1),(2.3,3.3,7.0,0),(2.9,-1.6,8.6,0),(3.5,2.0,8.4,1),(4.1,-3.2,7.6,0),(4.7,3.0,7.4,0)]
    return q+[(K['sit']+a,(x,5.5,z),170,4.6,1.5,c,1.6,9.) for a,x,z,c in fw]
BU=[(b,[(V((random.Random(i*999+j).gauss(0,1),random.Random(i*77+j).gauss(0,1),random.Random(i*13+j).gauss(0,1))).normalized(),random.Random(i+j*31).uniform(.45,1) if b[7]<2 else random.Random(i+j*31).uniform(.86,1)) for j in range(b[2])]) for i,b in enumerate(bursts())]
def fx(t):
    v=[];f=[];mi=[]
    def rod(a,b,w,m):
        d=b-a
        if d.length<1e-4:return
        n=d.cross(V((0,1,0)));n=(n.normalized() if n.length>1e-6 else V((1,0,0)))*w;q=d.cross(n).normalized()*w;i=len(v);v.extend([a+n*.3,a+q*.3,a-n*.3,a-q*.3,b+n,b+q,b-n,b-q])
        for e in((0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)):f.append(tuple(i+z for z in e));mi.append(m)
    for (t0,c,_,sp,life,col,g,up),ps in BU:
        d=slow(t)-slow(t0)+0 if t0==K['kick'] else t-t0
        if t<t0 or d>life:continue
        c=V(c);big=up>2;u=d/life
        for j,(dr,q) in enumerate(ps):
            dr=dr.copy()
            if up<.9:dr.z=abs(dr.z)*.55
            elif t0==K['kick']:dr=(dr+V((1.1,-.3,.4)))
            if t0==K['kick'] and False:pass
            dk=2.6 if big else 2.0;pos=lambda a:c+dr*q*sp*(1-math.exp(-a*dk))/dk*(1.0)+V((0,0,-.5*g*a*a*(.6 if big else 1)))
            a1=d;a0=max(0,d-(.16 if big else .05)*(1-u*.4));e=pos(a1);b=pos(a0)
            if e.z<.06:continue
            w=(.030 if big else .014)*(1-u)**.6*(1 if (j*7%5) or not big else 1.6);rod(b,e,w,1 if (col and j%3) else 0)
    # subida dos fogos
    for a,x,z,c in [(.15,-3.0,7.6,0),(.6,2.9,8.0,1),(1.15,-.2,8.8,0),(1.75,-3.3,6.6,1),(2.3,3.3,7.0,0),(2.9,-1.6,8.6,0),(3.5,2.0,8.4,1),(4.1,-3.2,7.6,0),(4.7,3.0,7.4,0)]:
        d=t-(K['sit']+a)+.4
        if 0<d<.4:rod(V((x,5.5,z*out(d/.4)-1.0)),V((x,5.5,z*out(d/.4))),.03,0)
    # rastro da queda
    if K['drop']<t<K['hit']+.12:
        z=D0+max(0,(K['hit']-t)/(K['hit']-K['drop']))*15
        for i in range(26):r=random.Random(i);x,y=r.gauss(.15,.28),-1.75+r.gauss(0,.22);h=r.uniform(1.5,7);z0=z+r.uniform(.6,2.5);rod(V((x,y,z0+h)),V((x,y,z0)),.012+.014*r.random(),1 if i%3==0 else 0)
    # onda de choque
    for t0,x,y in((K['hit'],.15,-1.75),(K['land'],2.04,0),(K['rel'],.35,-1.6)):
        d=t-t0
        if 0<=d<.5:
            u=d/.5;r=.4+5.2*out(u);w=.10*(1-u)**1.5
            for i in range(72):
                a=i/72*2*math.pi;b=(i+1)/72*2*math.pi;j=len(v);v.extend([V((x+math.cos(q)*rr,y+math.sin(q)*rr,.075)) for q,rr in((a,r),(b,r),(b,r+w),(a,r+w))]);f.append((j,j+1,j+2,j+3));mi.append(2)
    if t>K['sit']:
        for i,(x,y,z,vv,ph,sp,ax,c) in enumerate(conf):
            a=t-K['sit'];zz=z-vv*a*1.15
            if zz<.07:zz=.07;R=Mx.Rotation(ph,3,'Z')
            else:R=Mx.Rotation(ph+a*sp,3,ax)
            q=V((x+.25*math.sin(a*1.6+ph),y+.2*math.cos(a*1.3+ph),zz));j=len(v);v.extend([q+R@V(e) for e in((-.05,-.028,0),(.05,-.028,0),(.05,.028,0),(-.05,.028,0))]);f.append((j,j+1,j+2,j+3));mi.append(3+(0 if c<.4 else 1 if c<.72 else 2))
    me=bpy.data.meshes.new('fx');me.from_pydata([tuple(q) for q in v],[],f);[me.materials.append(m) for m in fxm]
    if f:me.polygons.foreach_set('material_index',mi)
    old=fxo.data;fxo.data=me;bpy.data.meshes.remove(old)
# ---- luzes
def area(l,t,e,sz,c=(1,1,1)):
    d=bpy.data.lights.new('a','AREA');d.energy=e;d.size=sz;d.color=c;o=link(bpy.data.objects.new('a',d));o.location=l;o.rotation_euler=(V(t)-V(l)).to_track_quat('-Z','Y').to_euler();return o
keyl=area((-4.5,-8,6.5),(.3,-.6,1.4),900,3.2,(1,.98,.96));area((-5.5,3.2,5),(0,-1,1.6),620,2.2,(.85,.92,1));area((5.8,2.6,4.6),(.5,-1,1.7),700,2.2,(1,.93,.88));area((5.5,-6,1.6),(1,-.6,1.3),70,2.5,tuple(.12+.88*c for c in DEST));area((0,-1,9),(0,-.5,0),260,3)
fl=bpy.data.lights.new('fl','POINT');fl.shadow_soft_size=.4;flo=link(bpy.data.objects.new('fl',fl))
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.0045,.0045,.006,1)
def bulbs(i,t):
    k=K
    if i==3:return 5*(1 if t<2.12 else (.25+.75*(math.sin(t*47)*math.sin(t*31)>-.1)) if t<k['kick'] else 0)
    if i==4:return 2.2 if t<k['land'] else 6.5
    if t<k['kick']:return 5
    t0=k['land']+.05+(2-i)*.09
    return 1.0 if t<t0 else 6.5+12*math.exp(-(t-t0)*7)
def bake(frames):
    for f in frames:
        t=f/FPS;k=K;rig.pose(P,actor(t),f);bpy.context.view_layer.update()
        for i in range(3):
            hop=lambda t0,a:0 if t<t0+(2-i)*.04 else a*abs(math.sin((t-t0-(2-i)*.04)*12))*math.exp(-(t-t0-(2-i)*.04)*6);z=hop(k['hit'],.10)+hop(k['land'],.34)+hop(k['rel'],.10)+hop(k['sit'],.07)
            setm(Dg[i][0],Mx.Translation((X[i],0,D0+z))@Mx.Rotation(damp(t,k['land']+(2-i)*.04,.05*(-1)**i,15,5)+damp(t,k['kick'],.02,20,6),4,'Y'),f)
        # 6
        d=slow(t);G=Dg[3][0]
        if t<k['kick']:q=.012*max(0,min(1,(t-4.2)/.4));m=Mx.Translation((X[3]+q*math.sin(t*90),0,D0))@Mx.Rotation(q*1.3*math.sin(t*77),4,'Y')
        else:m=Mx.Translation((X[3]+d*9.5,-d*3.2,D0+H/2+d*6.0-d*d*6))@Euler((d*3,d*8.5,-d*2.5)).to_matrix().to_4x4()@Mx.Translation((0,0,-H/2))
        setm(G,m,f)
        # 7
        held=lambda t:Mx.Translation((S7[0],S7[1],D0+z7(t)))@Mx.Rotation(math.radians(6)+damp(t,k['hit'],.05,19,6),4,'Z')@Mx.Diagonal((SC7*(1+.35*sq7(t)),SC7*(1+.35*sq7(t)),SC7*(1-sq7(t)),1))
        if t<k['rel']+.05:m=held(t)
        elif t<k['land']:
            u=(t-k['rel']-.05)/(k['land']-k['rel']-.05);h=held(k['rel']+.08);l,q,c=h.decompose();c0=h@V((0,0,H/2));p=c0.lerp(V((X[3],0,D0+H/2)),u)+V((0,-2.2*math.sin(u*math.pi),4*u*(1-u)*3.7));sc=SC7+(1-SC7)*out(u)
            r=Mx.Rotation(2*math.pi*u,4,'Y');e=q.slerp(Mx.Identity(3).to_quaternion(),io(min(1,u*1.2)));m=Mx.Translation(p)@r@e.to_matrix().to_4x4()@Mx.Diagonal((sc,sc,sc,1))@Mx.Translation((0,0,-H/2))
        else:z=damp(t,k['land'],.07,20,7)+damp(t,k['sit'],.035,17,6);m=Mx.Translation((X[3],0,D0))@Mx.Rotation(damp(t,k['land'],.05,17,6),4,'Y')@Mx.Diagonal((1+z*.5,1+z*.5,1-z,1))
        setm(G7,m,f)
        for i,(g,em) in enumerate(Dg):
            e=next(n for n in em.node_tree.nodes if n.type=='EMISSION').inputs[1];e.default_value=bulbs(i,t);e.keyframe_insert('default_value',frame=f)
        p,a,fv,ro=camera(t);q=(a-p).to_track_quat('-Z','Y')@Euler((0,0,math.radians(ro))).to_quaternion()
        if 'q' in co and q.dot(q.__class__(co['q']))<0:q=-q
        co['q']=list(q);co.location=p;co.rotation_quaternion=q;cam.lens=fv
        for n in('location','rotation_quaternion'):co.keyframe_insert(n,frame=f)
        cam.keyframe_insert('lens',frame=f)
        for i,b in enumerate(beams):
            sg=(-1)**i;am=1+.6*(t>k['sit']);b.rotation_euler=(0,math.radians(-sg*(10+13*am*math.sin(t*1.1+i*1.4))),0);b.keyframe_insert('rotation_euler',frame=f)
def perframe(t):
    fx(t);e=0;loc=(0,-2,2);c=(1,.9,.8)
    for t0,l,q,dc in((K['hit'],(.15,-2.4,.6),900,9),(K['kick'],(1.35,-1.2,1.0),420,5),(K['land'],(2.04,-1,.5),900,9)):
        if t0<=t<t0+.6:e=q*math.exp(-(t-t0)*dc);loc=l
    for a,x,z,cc in [(.15,-3.0,7.6,0),(.6,2.9,8.0,1),(1.15,-.2,8.8,0),(1.75,-3.3,6.6,1),(2.3,3.3,7.0,0),(2.9,-1.6,8.6,0),(3.5,2.0,8.4,1),(4.1,-3.2,7.6,0),(4.7,3.0,7.4,0)]:
        d=t-K['sit']-a
        if 0<=d<.45:e=1500*math.exp(-d*6);loc=(x,3.4,z);c=tuple(.13+.87*c for c in DEST) if cc else (1,.9,.8)
    fl.energy=e;flo.location=loc;fl.color=c
def setup(w=720,h=1280,spp=12,blur=True):
    r=s.render;r.engine='CYCLES';c=s.cycles;c.samples=spp;c.use_adaptive_sampling=True;c.adaptive_threshold=.12;c.adaptive_min_samples=4;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=3;c.diffuse_bounces=1;c.glossy_bounces=2;c.transparent_max_bounces=10;c.transmission_bounces=0;c.volume_bounces=0;c.caustics_reflective=False;c.caustics_refractive=False;c.sample_clamp_indirect=4;c.use_light_tree=True
    try:c.denoising_quality='BALANCED';c.denoising_prefilter='FAST'
    except Exception as e:print(e)
    r.use_persistent_data=True;r.resolution_x=w;r.resolution_y=h;r.use_motion_blur=blur;r.motion_blur_shutter=.45;s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.render.image_settings.file_format='PNG';r.image_settings.compression=5;s.view_settings.exposure=.25
