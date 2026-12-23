import warnings;warnings.filterwarnings('ignore')
import bpy, numpy as np, math, sys, time
from mathutils import Vector
from scipy.ndimage import gaussian_filter as GF
AQ='/home/claude/olho3d/'
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def ga(x,s): return np.exp(-(x/s)**2)
def smax(a,b,k): h=np.clip(.5+.5*(a-b)/k,0,1); return b*(1-h)+a*h+k*h*(1-h)
X0,X1=-1.52,1.50
def canto(x): return -.10+.075*(x+1.5)          # linha dos cantos, o de fora mais alto
def u_(x): return np.clip((x-X0)/(X1-X0),0,1)
def mU(x,a):
    u=u_(x); f=(1-np.abs(2*u**.90-1)**2.15)*(1-.35*np.exp(-u/.07))
    ab=canto(x)+.60*f
    return mL(x,a)*(1-a)+ab*a+.010*(1-a)*ss(0,.06,u)*ss(0,.06,1-u)
def mL(x,a):
    u=u_(x); f=(1-np.abs(2*u**1.12-1)**2.2)*(1-.45*np.exp(-u/.08))
    return canto(x)-(.46-.05*(1-a))*f
def vinco(x,a):
    u=(x-X0)/(X1-X0); f=1-np.abs(2*np.clip(u,-.12,1.16)-1.04)**2.4
    return canto(x)+(.80+.06*a)*f+.10
def alt(x,z,a):
    zb=-.30; h=alt0(x,np.maximum(z,zb),a); f0=rosto(x,zb+0*z); f1=rosto(x,z)
    B=np.maximum(alt0(x,zb+0*z,a)-f0,0); t=np.clip((zb-z)/1.35,0,1); m=-.38
    S=(1-t)**2*(1+2*t)*B+m*1.35*t*(1-t)**2*np.clip(B/.5,0,1)
    r=np.where(z<zb,f1+np.maximum(S,0)+0*h,h)
    r=r+.012*ga(z-(mL(x,a)-.20),.14)*ss(1.5,.8,np.abs(x))
    for zz,k,am in((-.02,.10,.009),(-.20,-.12,.007),(.16,.26,.005)):
        r=r-am*ga(z-canto(x)-zz-k*(x-1.5),.022)*ss(1.55,1.9,x)*ss(2.6,2.0,x)
    return r
def rosto(x,z):
    f=.60-.085*np.clip(x-1.0,0,9)**2+.20*np.clip(-1.75-x,0,9)**1.7
    f=f+.50*ga(z-2.05-.05*x,.85)*(1-.25*ss(.5,3,x))-.10*ga(z-1.05,.35)*ga(x+1.3,.8)
    f=f+.10*ss(-1.3,-3.2,z)-.05*ga(z+1.15+.05*x,.22)*ss(1.6,.3,np.abs(x+.4))
    return f
def alt0(x,z,a):
    f=rosto(x,z)
    e=1-(x/1.74)**2-((z+.02)/np.where(z<0,1.62,1.40))**2
    l=1.315*np.sqrt(np.clip(e,0,1))-2.2*np.clip(-e,0,9)
    h=smax(f,l,.26+.25*ss(.8,1.4,z))
    zc=vinco(x,a); d=z-zc; lado=ss(-1.75,-1.1,x)*ss(1.95,1.2,x)
    dob=(.035+.085*a)
    h=h+lado*(dob*ss(-.03,.10,d)*np.exp(-np.clip(d,0,9)/.75)-(.013+.062*a)*ga(d+.015,.035+.03*(1-a)))
    h=h-lado*.012*ga(d-.16,.03)*(1-a)
    return h
def limpa():
    for c in(bpy.data.objects,bpy.data.meshes,bpy.data.hair_curves,bpy.data.lights,bpy.data.cameras):
        for o in list(c): c.remove(o)
def malha(nome,co,fa,mat,cor=None):
    m=bpy.data.meshes.new(nome); m.vertices.add(len(co)); m.vertices.foreach_set('co',co.astype('f4').ravel())
    m.loops.add(fa.size); m.loops.foreach_set('vertex_index',fa.astype('i4').ravel())
    m.polygons.add(len(fa)); m.polygons.foreach_set('loop_start',np.arange(0,fa.size,4,dtype='i4'))
    m.update(calc_edges=True); m.polygons.foreach_set('use_smooth',np.ones(len(fa),bool))
    if cor is not None:
        at=m.attributes.new('cor','FLOAT_COLOR','POINT'); at.data.foreach_set('color',cor.astype('f4').ravel())
    o=bpy.data.objects.new(nome,m); bpy.context.collection.objects.link(o); m.materials.append(mat); return o
def grade(nr,nc,des=0):
    i=np.arange(nr*nc).reshape(nr,nc)+des
    return np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4)
def pele(a,mat):
    x=np.concatenate([np.linspace(-4.6,-1.75,90,endpoint=False),np.linspace(-1.75,1.75,420),np.linspace(1.75,4.6,90)[1:]]);nc=len(x)
    v=np.linspace(0,1,330)**1.75
    U=mU(x,a);L=mL(x,a);ab=ss(.0,.05,U-L)       # onde há abertura
    lab=np.linspace(0,1,14)
    def folha(M,fim,s):
        # borda molhada: volta para dentro até o globo, com quina arredondada
        P=[];lt=[]
        for t in lab[:-1]:
            an=(1-t)*math.pi/2
            esp=.135
            z=M+s*(.030*(1-math.sin(math.pi/2*t))*-1+.0)*1*ab
            P.append((x,z*0+M-s*.0+s*(-.022*np.sin(an)**.8)*ab*1.0, -alt(x,M,a)+(esp*(1-t)**1.2+.0)*ab)); lt.append(1-t)
        Z=M+(fim-M)*v[:,None]
        # quina arredondada
        q=.022*np.exp(-np.abs(Z-M)/.018)*ab
        X=np.broadcast_to(x,Z.shape)
        Y=-(alt(X,Z,a)-q)
        bx=np.stack([np.stack([p[0],p[1],p[2]+.022*ab],-1) for p in P])
        co=np.concatenate([bx[:,:,[0,2,1]],np.stack([X,Y,Z],-1)])
        bord=np.concatenate([np.array(lt)[:,None]*np.ones(nc),np.zeros(Z.shape)])*ab
        return co,bord
    cu,bu=folha(U,4.6,1);cl,bl=folha(L,-4.4,-1)
    nr=cu.shape[0]
    co=np.concatenate([cu.reshape(-1,3),cl.reshape(-1,3)])
    fa=np.concatenate([grade(nr,nc)[:, ::-1],grade(nr,nc,nr*nc)])
    b=np.concatenate([bu.ravel(),bl.ravel()])
    X,Z=co[:,0],co[:,2]; sup=np.concatenate([np.ones(nr*nc),np.zeros(nr*nc)])
    M=np.where(sup>0,mU(X,a),mL(X,a)); d=np.abs(Z-M); den=ss(1.75,1.2,np.abs(X))
    base=np.array([.585,.372,.275]); c=np.tile(base,(len(X),1))
    def mis(cor,k): 
        nonlocal c; k=np.clip(k,0,1)[:,None]; c=c*(1-k)+np.array(cor)*k
    mis([.42,.195,.125],.55*ga(np.hypot((X+1.9)/.75,(Z+.25)/.8),1))      # canto interno
    mis([.42,.24,.17],.26*ga(Z+.95+.10*X,.42)*ss(2,.4,np.abs(X+.4)))   # sombra natural embaixo
    mis([.375,.185,.12],.55*sup*ss(-.02,.05,Z-M)*ss(.75,.0,Z-vinco(X,a))*den) # pálpebra
    mis([.20,.100,.068],.66*ga(Z-vinco(X,a)-.03,.17)*sup*ss(1.95,1.0,np.abs(X-.15))) # côncavo, sombra marrom suave
    mis([.60,.35,.235],.35*ga(np.hypot((X-.1)/.55,(Z-vinco(X,a)+.38)/.22),1)*sup) # luz na pálpebra móvel
    mis([.44,.17,.12],.45*ga(d,.075)*den)                               # borda rosada
    mis([.05,.026,.020],.88*sup*ga(d,.042)*ss(-1.35,-.5,X)*den)         # raiz dos cílios
    mis([.60,.35,.235],.30*ga(Z-2.75,.35))
    mis([.62,.27,.20],b*.95)                                             # mucosa
    cor=np.concatenate([c,b[:,None]],1)
    return malha('pele',co,fa,mat,cor)
def fios(nome,lista,mat):
    # lista de (pontos Nx3, raio na raiz)
    h=bpy.data.hair_curves.new(nome); n=len(lista[0][0]); h.add_curves([n]*len(lista))
    P=np.concatenate([p for p,_ in lista]); t=np.linspace(0,1,n)
    Rr=np.concatenate([r*np.clip(1.04-t**1.7,.05,1) for _,r in lista])
    h.attributes['position'].data.foreach_set('vector',P.astype('f4').ravel())
    if 'radius' not in h.attributes: h.attributes.new('radius','FLOAT','POINT')
    h.attributes['radius'].data.foreach_set('value',Rr.astype('f4'))
    o=bpy.data.objects.new(nome,h); bpy.context.collection.objects.link(o); h.materials.append(mat); return o
def normal(x,z,a,e=.02):
    hx=(alt(x+e,z,a)-alt(x-e,z,a))/(2*e);hz=(alt(x,z+e,a)-alt(x,z-e,a))/(2*e)
    n=np.array([-hx,-1,-hz]);return n/np.linalg.norm(n)
def cilios(a,mat):
    R=np.random.default_rng(11);L=[];t=np.linspace(0,1,12)
    # ---- de cima
    grupos=np.sort(R.uniform(-1.22,1.46,40))
    for i in range(225):
        x=R.uniform(-1.24,1.47); g=grupos[np.argmin(np.abs(grupos-x))]
        s=(x+.05)/1.45; fila=R.uniform(0,.045)
        z=mU(x,a)+.006+fila; p0=np.array([x,-alt(x,z,a)+.012,z])
        comp=(.56+.44*ss(-1.2,.75,x)-.16*ss(1.15,1.5,x))*R.normal(1,.13)*(1 if R.random()>.14 else .6)
        # inclinação da pálpebra: gira com o globo
        th=math.asin(np.clip((mU(x,a))/1.32,-1,1))
        incl=(-.45+R.normal(0,.08))+(-.62*(1-a))+.42*th            # raiz sai para frente e para baixo
        curva=(1.75+R.normal(0,.20))*(.62+.38*a)
        fan=.78*s*abs(s)**.35+R.normal(0,.075); tor=R.normal(0,.10)
        xt=(g-x)*.55
        an=incl+curva*t**1.05
        fw=np.cumsum(np.cos(an))/12*comp; up=np.cumsum(np.sin(an))/12*comp
        lat=(fan*t+tor*t**2)*comp*.95+xt*t**1.6
        P=np.stack([p0[0]+lat,p0[1]-fw*.92,p0[2]+up],-1); P[0]=p0
        L.append((P,R.uniform(.0046,.0066)))
    for i in range(92):
        x=R.uniform(-1.05,1.44); s=(x+.05)/1.45
        z=mL(x,a)-.012-R.uniform(0,.03); p0=np.array([x,-alt(x,z,a)+.01,z])
        comp=(.24+.15*ss(-1,.9,x))*R.normal(1,.17); incl=-.45+R.normal(0,.10)-.10*a; curva=-.55+1.0*R.normal(.55,.2)
        an=incl-.65*np.sin(t*2.2)+curva*t**2
        fw=np.cumsum(np.cos(an))/12*comp; up=np.cumsum(np.sin(an))/12*comp
        lat=((.60*s*abs(s)**.3+R.normal(0,.12))*t+R.normal(0,.12)*t**2)*comp
        P=np.stack([p0[0]+lat,p0[1]-fw*.8,p0[2]+up],-1);P[0]=p0
        L.append((P,R.uniform(.0028,.0040)))
    fios('cilios',L,mat)
def eixo(x):  # linha do meio da sobrancelha e meia largura
    u=(x+1.95)/4.45
    z=1.78+.50*np.sin(np.clip(u/.70,0,1)*math.pi/2)**1.3-1.05*np.clip(u-.66,0,1)**1.55*2.0
    w=.235*ss(-.05,.13,u)*(1-.80*ss(.50,1.0,u))+.006
    return u,z,w
def sobrancelha(a,mat):
    R=np.random.default_rng(4);L=[];t=np.linspace(0,1,9);so=.03
    for i in range(640):
        u0=R.uniform(0,1)**.93; x=-1.95+4.45*u0; u,zc,w=eixo(x)
        k=np.clip(R.normal(0,.50),-1.1,1.1)
        if R.random()<.42*(1-ss(0,.16,u0)): continue
        z=zc+k*w-.04+.0
        # direção: sobe no começo, deita para fora, o de cima desce, o de baixo sobe
        an=(.95*(1-ss(0,.30,u0))+.40*(1-ss(.2,.75,u0))-.50*ss(.62,1,u0))-.42*k*(ss(.08,.3,u0))+R.normal(0,.13)
        comp=(.40+.20*ss(0,.25,u0)-.20*ss(.7,1,u0))*R.normal(1,.17); cur=R.normal(-.25,.25)-.25*(1-ss(0,.3,u0))
        A=an+cur*t; xx=x+np.cumsum(np.cos(A))/9*comp; zz=z+np.cumsum(np.sin(A))/9*comp
        lift=.006+.030*np.sin(t*2.6)*R.uniform(.4,1.3)
        yy=-(alt(xx,zz,a)+lift); L.append((np.stack([xx,yy,zz+so],-1),R.uniform(.0024,.0042)))
    # penugem quase invisível em volta
    fios('sobrancelha',L,mat)
def penugem(a,mat):
    R=np.random.default_rng(9);L=[];t=np.linspace(0,1,6)
    for i in range(1500):
        x=R.uniform(-3.4,3.4);z=R.uniform(-2.9,3.0)
        if mL(x,a)-.35<z<vinco(x,a)+.1 and abs(x)<1.7: continue
        an=R.normal(-.5 if z<0 else .35,.35);c=R.uniform(.10,.22)
        xx=x+t*c*math.cos(an);zz=z+t*c*math.sin(an)
        L.append((np.stack([xx,-(alt(xx,zz,a)+.002+.035*np.sin(t*2.2)),zz],-1),.0011))
    fios('penugem',L,mat)
def globo(mats):
    # esclera elíptica + íris no fundo + córnea
    n=260;m=200
    th=np.linspace(0,1,m);ph=np.linspace(0,2*np.pi,n)
    ri=.575;rx=1.62;R=1.2
    r=ri+(1.19-ri)*np.sin(th*np.pi/2);T,P=np.meshgrid(r,ph,indexing='ij')
    ex=1+(rx/R-1)*ss(.62,1.19,T)
    X=T*np.cos(P)*ex;Z=T*np.sin(P);Y=-np.sqrt(np.clip(R*R-T**2,0,9))
    malha('esclera',np.stack([X,Y,Z],-1).reshape(-1,3),grade(m,n)[:,::-1],mats['esclera'])
    r=np.linspace(0,.60,60);T,P=np.meshgrid(r,ph,indexing='ij')
    Y=-1.035+.05*(1-(T/.60)**2)*0+.045*ss(.60,.18,T)*1.0-.0*T
    malha('iris',np.stack([T*np.cos(P),Y,T*np.sin(P)],-1).reshape(-1,3),grade(60,n)[:,::-1],mats['iris'])
    r=1.18*np.linspace(0,1,170)**.9;T,P=np.meshgrid(r,ph,indexing='ij')
    ex=1+(rx/R-1)*ss(.62,1.19,T)
    Y=-np.sqrt(np.clip(1.206**2-T**2,0,9))-.10*ss(.70,0,T)**.9
    malha('cornea',np.stack([T*np.cos(P)*ex,Y,T*np.sin(P)],-1).reshape(-1,3),grade(170,n)[:,::-1],mats['cornea'])
def bolha(nome,c,s,mat,ru=.0,seed=1):
    n,m=70,50;p=np.linspace(0,2*np.pi,n);q=np.linspace(0,np.pi,m);Q,P=np.meshgrid(q,p,indexing='ij')
    k=1+ru*(np.sin(5*P+seed)*np.sin(4*Q)+.6*np.sin(9*P)*np.sin(7*Q+seed))
    co=np.stack([c[0]+s[0]*k*np.sin(Q)*np.cos(P),c[1]+s[1]*k*np.sin(Q)*np.sin(P),c[2]+s[2]*k*np.cos(Q)],-1)
    return malha(nome,co.reshape(-1,3),grade(m,n),mat)
def lagrima(a,mat):
    x=np.linspace(-1.30,1.36,220);z=mL(x,a)+.012;q=np.linspace(0,2*np.pi,14)
    ex=1+(1.62/1.2-1)*.55
    e=1-(x/1.60)**2-(z/1.2)**2;y=-1.206*np.sqrt(np.clip(e,.02,1))-.012
    r=.021;co=np.stack([np.broadcast_to(x[:,None],(220,14)),y[:,None]+r*np.cos(q),z[:,None]+r*np.sin(q)],-1)
    malha('lagrima',co.reshape(-1,3),grade(220,14),mat)
# ---------- materiais
def nos(nome):
    m=bpy.data.materials.new(nome); m.use_nodes=True; t=m.node_tree; return m,t,t.nodes,t.links
def P_(n): return [k for k in n if k.type=='BSDF_PRINCIPLED'][0]
def materiais():
    M={}
    m,t,n,l=nos('pele');p=P_(n);at=n.new('ShaderNodeAttribute');at.attribute_name='cor'
    geo=n.new('ShaderNodeNewGeometry')
    def ruido(sc,det=4,ro=.55,esc=None):
        x=n.new('ShaderNodeTexNoise');x.inputs['Scale'].default_value=sc;x.inputs['Detail'].default_value=det;x.inputs['Roughness'].default_value=ro
        if esc: 
            mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=esc;l.new(geo.outputs['Position'],mp.inputs['Vector']);l.new(mp.outputs[0],x.inputs['Vector'])
        else: l.new(geo.outputs['Position'],x.inputs['Vector'])
        return x
    def mat_(op,a,b,c=None):
        x=n.new('ShaderNodeMath');x.operation=op
        for i,v in enumerate((a,b)+((c,) if c is not None else ())):
            if isinstance(v,(int,float)): x.inputs[i].default_value=v
            else: l.new(v,x.inputs[i])
        return x.outputs[0]
    def mistura(fac,a,cor,modo='MULTIPLY'):
        x=n.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type=modo;l.new(fac,x.inputs[0]) if not isinstance(fac,float) else setattr(x.inputs[0],'default_value',fac)
        l.new(a,x.inputs[6]);x.inputs[7].default_value=(*cor,1);return x.outputs[2]
    def faixa(v,a,b,c=0,d=1):
        x=n.new('ShaderNodeMapRange');l.new(v,x.inputs[0]);
        for i,k in enumerate((a,b,c,d)): x.inputs[i+1].default_value=k
        return x.outputs[0]
    c=mistura(faixa(ruido(2.6,5,.6).outputs[0],.42,.72,0,.55),at.outputs['Color'],(1.0,.82,.77))
    c=mistura(faixa(ruido(11,4,.6).outputs[0],.45,.75,0,.50),c,(.86,.76,.70))
    c=mistura(faixa(ruido(38,3,.6).outputs[0],.52,.75,0,.42),c,(.86,.74,.68))
    sar=n.new('ShaderNodeTexVoronoi');sar.inputs['Scale'].default_value=2.3;l.new(geo.outputs['Position'],sar.inputs['Vector'])
    c=mistura(faixa(sar.outputs['Distance'],.055,.03,0,.42),c,(.62,.42,.33))
    l.new(c,p.inputs['Base Color'])
    p.inputs['Subsurface Weight'].default_value=.85;p.inputs['Subsurface Radius'].default_value=(1.0,.36,.18);p.inputs['Subsurface Scale'].default_value=.075
    ro=mat_('SUBTRACT',faixa(ruido(16,4,.6).outputs[0],.3,.7,.33,.50),mat_('MULTIPLY',at.outputs['Alpha'],.27))
    l.new(ro,p.inputs['Roughness']);p.inputs['Specular IOR Level'].default_value=.42
    # relevo: poros, trama fina, linhas da pálpebra
    por=n.new('ShaderNodeTexVoronoi');por.inputs['Scale'].default_value=17;por.feature='F1'
    dis=n.new('ShaderNodeVectorMath');dis.operation='ADD';l.new(geo.outputs['Position'],dis.inputs[0]);l.new(ruido(9).outputs[1],dis.inputs[1]);l.new(dis.outputs[0],por.inputs['Vector'])
    h1=mat_('MULTIPLY',faixa(por.outputs['Distance'],.0,.34,-1,0),.0150)
    tr=n.new('ShaderNodeTexVoronoi');tr.feature='DISTANCE_TO_EDGE';tr.inputs['Scale'].default_value=34
    mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.62,1,1.25);mp.inputs['Rotation'].default_value=(0,.25,0);l.new(dis.outputs[0],mp.inputs['Vector']);l.new(mp.outputs[0],tr.inputs['Vector'])
    h2=mat_('MULTIPLY',faixa(tr.outputs['Distance'],0,.16,-1,0),.0085)
    h3=mat_('MULTIPLY',ruido(7,3,.6,(.55,1,5)).outputs[0],.016)
    h4=mat_('MULTIPLY',ruido(70,3,.7).outputs[0],.0040)
    H=mat_('ADD',mat_('ADD',h1,h2),mat_('ADD',h3,h4))
    bu=n.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.85;bu.inputs['Distance'].default_value=1;l.new(H,bu.inputs['Height']);l.new(bu.outputs[0],p.inputs['Normal'])
    M['pele']=m
    def img(n,l,arq,ex,ez):
        i=n.new('ShaderNodeTexImage');i.image=bpy.data.images.load(AQ+arq,check_existing=True);i.extension='EXTEND'
        g=n.new('ShaderNodeNewGeometry');s=n.new('ShaderNodeSeparateXYZ');l.new(g.outputs['Position'],s.inputs[0]);co=n.new('ShaderNodeCombineXYZ')
        for k,(ax,e) in enumerate((('X',ex),('Z',ez))):
            q=n.new('ShaderNodeMath');q.operation='MULTIPLY_ADD';l.new(s.outputs[ax],q.inputs[0]);q.inputs[1].default_value=.5/e;q.inputs[2].default_value=.5;l.new(q.outputs[0],co.inputs[k])
        l.new(co.outputs[0],i.inputs[0]);return i
    m,t,n,l=nos('esclera');p=P_(n);l.new(img(n,l,'esclera.png',1.7,1.2).outputs[0],p.inputs['Base Color']);p.inputs['Subsurface Weight'].default_value=.6;p.inputs['Subsurface Radius'].default_value=(1,.5,.35);p.inputs['Subsurface Scale'].default_value=.06;p.inputs['Roughness'].default_value=.5;p.inputs['Specular IOR Level'].default_value=.1;M['esclera']=m
    m,t,n,l=nos('iris');p=P_(n);i=img(n,l,'iris.png',.60,.60);l.new(i.outputs[0],p.inputs['Base Color']);p.inputs['Roughness'].default_value=.65;p.inputs['Specular IOR Level'].default_value=.12
    bu=n.new('ShaderNodeBump');bu.inputs['Distance'].default_value=.05;bu.inputs['Strength'].default_value=.8;l.new(i.outputs[0],bu.inputs['Height']);l.new(bu.outputs[0],p.inputs['Normal']);M['iris']=m
    m,t,n,l=nos('cornea');out=[k for k in n if k.type=='OUTPUT_MATERIAL'][0]
    tr=n.new('ShaderNodeBsdfTransparent');gl=n.new('ShaderNodeBsdfGlossy');gl.inputs['Roughness'].default_value=.035;fr=n.new('ShaderNodeFresnel');fr.inputs[0].default_value=1.40;mx=n.new('ShaderNodeMixShader')
    no=n.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=4;ge=n.new('ShaderNodeNewGeometry');l.new(ge.outputs['Position'],no.inputs['Vector']);bu=n.new('ShaderNodeBump');bu.inputs['Distance'].default_value=.012;l.new(no.outputs[0],bu.inputs['Height']);l.new(bu.outputs[0],gl.inputs['Normal'])
    l.new(fr.outputs[0],mx.inputs[0]);l.new(tr.outputs[0],mx.inputs[1]);l.new(gl.outputs[0],mx.inputs[2]);l.new(mx.outputs[0],out.inputs[0]);M['cornea']=m
    m,t,n,l=nos('carne');p=P_(n);p.inputs['Base Color'].default_value=(.50,.185,.14,1);p.inputs['Subsurface Weight'].default_value=.8;p.inputs['Subsurface Radius'].default_value=(1,.3,.2);p.inputs['Subsurface Scale'].default_value=.06;p.inputs['Roughness'].default_value=.18;M['carne']=m
    for nome,c,ro in(('cilio',(.010,.0065,.005),.38),('pelo',(.060,.034,.021),.45),('penugem',(.50,.34,.22),.5)):
        m,t,n,l=nos(nome);p=P_(n);p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=ro;p.inputs['Specular IOR Level'].default_value=.45
        if nome=='penugem': p.inputs['Alpha'].default_value=.35
        M[nome]=m
    return M
def luz(nome,pos,alvo,tam,en,cor):
    d=bpy.data.lights.new(nome,'AREA');d.shape='RECTANGLE';d.size,d.size_y=tam;d.energy=en;d.color=cor
    o=bpy.data.objects.new(nome,d);bpy.context.collection.objects.link(o);o.location=pos;o.rotation_euler=(Vector(alvo)-Vector(pos)).to_track_quat('-Z','Y').to_euler();o.visible_glossy=nome.startswith('jan');return o
def monta(a,M,W=900,H=780,spp=64,corte=None):
    limpa(); pele(a,M['pele'])
    if a>0.02: globo(M); bolha('caruncula',(-1.37,-.625,-.165),(.13,.12,.085),M['carne'],.05); bolha('plica',(-1.24,-.47,-.14),(.15,.20,.26),M['carne'],.0); lagrima(a,M['cornea'])
    cilios(a,M['cilio']); sobrancelha(a,M['pelo']); penugem(a,M['penugem'])
    # janela grande à esquerda e acima, com rebatedor do outro lado
    luz('jan1',(-9.5,-15,10.5),(0,0,.2),(4.1,8.5),2300,(1,.965,.92)); luz('jan2',(-4.9,-16.6,10.5),(0,0,.2),(4.1,8.5),2100,(1,.965,.92))
    luz('reb',(15,-9,-2),(0,0,0),(12,12),420,(1,.88,.78)); luz('baixo',(1,-10,-13),(0,0,-.5),(12,5),130,(1,.90,.84))
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o)
    c.sensor_width=36;c.lens=150;D=6.7*150/36;o.location=(.10,-1-D,.62+.6);alvo=Vector((.10,-1,.62));o.rotation_euler=(alvo-o.location).to_track_quat('-Z','Y').to_euler()
    c.dof.use_dof=True;c.dof.focus_distance=D-.02;c.dof.aperture_fstop=1.1
    # fstop em unidades de cena: ajuste fino do desfoque
    c.dof.aperture_fstop=.55
    s=bpy.context.scene;s.camera=o;s.render.engine='CYCLES';s.cycles.samples=spp;s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.03;s.cycles.use_denoising=True;s.cycles.denoiser='OPENIMAGEDENOISE'
    s.cycles_curves.shape='RIBBONS';s.cycles.max_bounces=4;s.cycles.transparent_max_bounces=12;s.cycles.caustics_reflective=False;s.cycles.caustics_refractive=False
    s.render.resolution_x,s.render.resolution_y=W,H;s.render.resolution_percentage=100;s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=.55
    w=bpy.data.worlds[0] if bpy.data.worlds else bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;b=[k for k in w.node_tree.nodes if k.type=='BACKGROUND'][0];b.inputs[0].default_value=(.75,.68,.62,1);b.inputs[1].default_value=.22
    s.render.image_settings.file_format='PNG'
    r=s.render;r.use_border=bool(corte);r.use_crop_to_border=False
    if corte: r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=corte
def rende(arq): bpy.context.scene.render.filepath=arq; bpy.ops.render.render(write_still=True)
CORTE=(.20,.89,.17,.67)
if __name__=='__main__':
    M=materiais();W,H,spp=map(int,sys.argv[1:4])
    for a in map(float,sys.argv[4].split(',')):
        t=time.time();monta(a,M,W,H,spp,CORTE if len(sys.argv)>5 else None);rende(f'/home/claude/olho3d/q/r{a:.3f}.png');print('OK',a,round(time.time()-t,1))
