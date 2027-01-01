# Boneco base da HR Smart em 3D, feito por fórmula (sem arquivo de modelo). z=0 na sola, frente = -Y, cerca de 10 de altura; rig.S dá o tamanho no palco.
# Personagem de cliente: copie este arquivo e troque roupa, cabelo, chapéu e cores. Nunca guarde aqui o personagem de um cliente.
import bpy,numpy as np,math
from skimage.measure import marching_cubes
from mathutils import Vector,Matrix
def principled(n,col,rough=.5,metal=0,**k):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    for q,v in k.items():b.inputs[q.replace('_',' ')].default_value=v
    return m
def bump(m,scale,strength,kind='ShaderNodeTexNoise',dist=.02):
    t=m.node_tree;b=next(x for x in t.nodes if x.type=='BSDF_PRINCIPLED');c=t.nodes.new('ShaderNodeTexCoord');n=t.nodes.new(kind);n.inputs['Scale'].default_value=scale
    u=t.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=strength;u.inputs['Distance'].default_value=dist;t.links.new(c.outputs['Object'],n.inputs['Vector']);t.links.new(n.outputs[0],u.inputs['Height']);t.links.new(u.outputs[0],b.inputs['Normal'])
def mats(destaque=(1,.006,.012)):
    M={}
    M['white']=principled('white',(.82,.82,.84),.42,Coat_Weight=.25,Coat_Roughness=.3)
    M['beard']=principled('beard',(.84,.84,.86),.55,Sheen_Weight=.3)
    M['suit']=principled('suit',(.012,.012,.015),.62,Sheen_Weight=.55,Sheen_Roughness=.35);bump(M['suit'],70,.08)
    M['satin']=principled('satin',(.018,.018,.022),.28,Coat_Weight=.4)
    M['shirt']=principled('shirt',(.8,.8,.83),.6)
    M['red']=principled('red',tuple(c*.62 for c in destaque),.3,Sheen_Weight=.4,Coat_Weight=.3)
    M['black']=principled('black',(.006,.006,.008),.12,Coat_Weight=1)
    M['lens']=principled('lens',(.004,.004,.006),.03,Coat_Weight=1)
    M['shoe']=principled('shoe',(.006,.006,.007),.08,Coat_Weight=1)
    M['sole']=principled('sole',(.03,.03,.035),.5)
    M['skin']=principled('skin',(.50,.235,.125),.42,Coat_Weight=.15,Coat_Roughness=.35)
    M['hair']=principled('hair',(.022,.012,.008),.42,Sheen_Weight=.5,Sheen_Roughness=.3)
    M['vest']=principled('vest',(.055,.055,.062),.62,Sheen_Weight=.5,Sheen_Roughness=.35);bump(M['vest'],70,.08)
    M['pant']=principled('pant',(.022,.022,.026),.62,Sheen_Weight=.5);bump(M['pant'],70,.08)
    M['linen']=principled('linen',(.80,.80,.82),.58,Sheen_Weight=.3);bump(M['linen'],9,.10,dist=.05)
    M['steel']=principled('steel',(.78,.78,.80),.16,1);M['tooth']=principled('tooth',(.85,.84,.80),.2);M['mouth']=principled('mouth',(.05,.006,.006),.4);M['lip']=principled('lip',(.40,.155,.095),.4)
    M['tweed']=principled('tweed',(.10,.10,.11),.75,Sheen_Weight=.5);bump(M['tweed'],38,.5,dist=.03)
    M['boot']=principled('boot',(.085,.030,.012),.14,Coat_Weight=1)
    return M
def link(o):bpy.context.scene.collection.objects.link(o);return o
def sdf(n,f,lo,hi,h,mat):
    ax=[np.arange(l,u+h,h,dtype=np.float32) for l,u in zip(lo,hi)];X,Y,Z=np.meshgrid(*ax,indexing='ij');v,t,_,_=marching_cubes(f(X,Y,Z),0);v=v*h+np.array(lo)
    me=bpy.data.meshes.new(n);me.from_pydata(v.tolist(),[],t[:,::-1].tolist());me.polygons.foreach_set('use_smooth',[True]*len(t));me.materials.append(mat);me.update();return link(bpy.data.objects.new(n,me))
def ell(X,Y,Z,c,r):
    a=[(q-w)/e for q,w,e in zip((X,Y,Z),c,r)];k0=np.sqrt(sum(q*q for q in a))+1e-6;k1=np.sqrt(sum((q/e)**2 for q,e in zip(a,r)))+1e-6;return k0*(k0-1)/k1
def smin(a,b,k):h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*k*.25
smax=lambda a,b,k:-smin(-a,-b,k)
def cap(X,Y,Z,a,b,ra,rb=None):
    rb=ra if rb is None else rb;a=np.array(a,float);b=np.array(b,float);d=b-a;t=np.clip(((X-a[0])*d[0]+(Y-a[1])*d[1]+(Z-a[2])*d[2])/(d@d),0,1);return np.sqrt((X-a[0]-t*d[0])**2+(Y-a[1]-t*d[1])**2+(Z-a[2]-t*d[2])**2)-(ra+(rb-ra)*t)
def rbox(X,Y,Z,c,b,r):
    q=[np.abs(p-w)-e+r for p,w,e in zip((X,Y,Z),c,b)];return np.sqrt(sum(np.maximum(p,0)**2 for p in q))+np.minimum(np.maximum(np.maximum(q[0],q[1]),q[2]),0)-r
# tronco
PZ=[2.0,2.6,3.4,4.3,5.2,5.9,6.4,6.8];PW=[1.78,1.8,1.62,1.52,1.62,1.62,1.25,.7];PD=[1.3,1.34,1.25,1.2,1.25,1.2,.95,.6]
from scipy.interpolate import PchipInterpolator as PC
wz,dz=PC(PZ,PW,extrapolate=True),PC(PZ,PD,extrapolate=True)
def body(X,Y,Z,o=0):
    w=np.clip(wz(np.clip(Z,2.0,6.8)),.3,3)+o;d=np.clip(dz(np.clip(Z,2.0,6.8)),.3,3)+o;r=np.sqrt((X/w)**2+(Y/d)**2);return smax((r-1)*np.minimum(w,d)*.9,np.abs(Z-4.55)-2.35-o,.35)
def surfY(x,z,o=0):w=wz(z)+o;d=dz(z)+o;return -d*math.sqrt(max(0,1-(x/w)**2))
def half(z):return np.interp(z,[2.0,2.7,3.0,4.25,4.5,6.3],[.5,.25,-.5,-.5,0,.92])   # abertura do paletó
def patch(n,pts,o,th,mat,sub=2):   # remendo colado na superfície (x,z)
    me=bpy.data.meshes.new(n);v=[(x,surfY(x,z,o),z) for r in pts for x,z in r];c=len(pts[0]);f=[(i*c+j,i*c+j+1,(i+1)*c+j+1,(i+1)*c+j) for i in range(len(pts)-1) for j in range(c-1)]
    me.from_pydata(v,[],f);me.materials.append(mat);b=link(bpy.data.objects.new(n,me));s=b.modifiers.new('s','SOLIDIFY');s.thickness=th;s.offset=0;e=b.modifiers.new('e','BEVEL');e.width=.03;e.segments=2;u=b.modifiers.new('u','SUBSURF');u.levels=u.render_levels=sub;me.polygons.foreach_set('use_smooth',[True]*len(f));return b
def join(n,obs):
    dg=bpy.context.evaluated_depsgraph_get();ms=[];vs=[];fs=[];mi=[];k=0
    for o in obs:
        me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));m=me.materials[0]
        if m not in ms:ms.append(m)
        a=np.empty(len(me.vertices)*3);me.vertices.foreach_get('co',a);a=a.reshape(-1,3);R=np.array(o.matrix_world);a=a@R[:3,:3].T+R[:3,3];vs.append(a);fs+=[tuple(i+k for i in p.vertices) for p in me.polygons];mi+=[ms.index(m)]*len(me.polygons);k+=len(a)
    me=bpy.data.meshes.new(n);me.from_pydata(np.vstack(vs).tolist(),[],fs);[me.materials.append(m) for m in ms];me.polygons.foreach_set('material_index',mi);me.polygons.foreach_set('use_smooth',[True]*len(fs));me.update()
    for o in obs:bpy.data.objects.remove(o)
    return link(bpy.data.objects.new(n,me))
def build(destaque=(1,.006,.012)):
    M=mats(destaque);P={}
    # --- tronco
    def jac(X,Y,Z):
        b=body(X,Y,Z);w=half(Z);cut=smax(np.abs(X)-w,Y+.15,.1);return smax(b,-cut,.12)
    T=[sdf('jac',jac,(-2.2,-1.8,1.9),(2.2,1.8,7.1),.055,M['vest']),sdf('shi',lambda X,Y,Z:np.maximum(body(X,Y,Z,-.1),3.25-Z),(-2,-1.6,2.9),(2,1.6,7),.07,M['linen']),
       sdf('pel',lambda X,Y,Z:smin(ell(X,Y,Z,(0,0,2.75),(1.42,1.05,.85)),ell(X,Y,Z,(0,0,3.2),(1.35,1.0,.7)),.3),(-1.7,-1.4,1.6),(1.7,1.4,4.1),.07,M['pant'])]
    for s in(-1,1):   # lapelas, bolsos
        T.append(patch('bol',[[(s*x,z) for x in(.62,.82,1.02,1.22)] for z in(4.12,4.02,3.92)],.05,.07,M['pant'],1))
    for z in(4.1,3.65,3.2):T.append(sdf('bt',lambda X,Y,Z,z=z:ell(X,Y,Z,(0,surfY(0,z,.02),z),(.1,.06,.1)),(-.2,-1.6,z-.2),(.2,-.8,z+.2),.025,M['steel']))
    def tie(X,Y,Z):
        w=np.interp(Z,[4.1,5.45,5.75,6.05],[.34,.20,.16,.24]);yy=np.interp(Z,[4.0,5.0,5.7,6.1],[-1.24,-1.30,-1.30,-1.22]);d=smax(smax(np.abs(X)-w,np.abs(Y-yy)-.07,.06),np.abs(Z-5.0)-.9,.05);return smin(d,rbox(X,Y+1.30,Z,(0,0,5.78),(.24,.17,.20),.1),.05)
    T.append(sdf('tie',tie,(-.6,-1.7,3.9),(.6,-.8,6.3),.03,M['red']))
    def gola(X,Y,Z):
        a=np.abs(X);return np.minimum(1e3,smax(cap(a,Y,Z,(.24,-1.20,6.12),(.78,-1.12,5.72),.20,.10),np.abs(Y+1.2)-.16,.05))
    T.append(sdf('gola',gola,(-1.2,-1.6,5.3),(1.2,-.8,6.5),.035,M['linen']))
    P['torso']=join('torso',T)
    # --- cabeça (origem em z=6.5)
    H=[sdf('cr',lambda X,Y,Z:smin(smin(smin(ell(X,Y,Z,(0,0,8.35),(1.72,1.5,1.6)),ell(X,Y,Z,(0,-.42,7.32),(1.30,1.34,.98)),.7),ell(X,Y,Z,(0,-1.5,7.95),(.33,.42,.42)),.25),np.minimum(ell(X,Y,Z,(-1.75,.1,8.2),(.26,.38,.48)),ell(X,Y,Z,(1.75,.1,8.2),(.26,.38,.48))),.12),(-2.2,-2.1,6.6),(2.2,1.7,10.1),.055,M['skin'])]
    H.append(sdf('lip',lambda X,Y,Z:np.sqrt(np.maximum(0,(np.sqrt((X/.40)**2+((Z-7.20)/.17)**2)-1)*.17)**2*0+((np.sqrt((X/.44)**2+((Z-7.20)/.19)**2)-1)*.20)**2+(Y+1.72-.12*X*X)**2)-.075,(-.8,-2.1,6.8),(.8,-1.4,7.6),.028,M['lip']))
    H.append(sdf('boc',lambda X,Y,Z:ell(X,Y,Z,(0,-1.66,7.20),(.42,.12,.19)),(-.7,-2,6.8),(.7,-1.4,7.5),.03,M['mouth']))
    H.append(sdf('den',lambda X,Y,Z:smax(ell(X,Y,Z,(0,-1.70,7.22),(.38,.11,.17)),7.245-Z,.03),(-.7,-2,6.9),(.7,-1.4,7.6),.025,M['tooth']))
    for e in(-1,1):
        H.append(sdf('olho',lambda X,Y,Z,e=e:ell(X,Y,Z,(e*.66,-1.30,8.36),(.40,.24,.36)),(e*.66-.6,-1.8,7.8),(e*.66+.6,-.9,8.9),.03,M['tooth']))
        H.append(sdf('iris',lambda X,Y,Z,e=e:ell(X,Y,Z,(e*.62,-1.46,8.34),(.20,.11,.21)),(e*.62-.4,-1.8,8.0),(e*.62+.4,-1.2,8.7),.02,M['lens']))
        H.append(sdf('brilho',lambda X,Y,Z,e=e:ell(X,Y,Z,(e*.62-.07,-1.57,8.42),(.05,.03,.05)),(e*.62-.2,-1.7,8.3),(e*.62+.1,-1.45,8.55),.012,M['tooth']))
        H.append(sdf('palp',lambda X,Y,Z,e=e:smax(ell(X,Y,Z,(e*.66,-1.28,8.37),(.45,.29,.41)),8.62-.10*e*(X-e*.66)-Z,.03),(e*.66-.6,-1.9,8.2),(e*.66+.6,-.8,9.0),.028,M['skin']))
        H.append(sdf('sobr',lambda X,Y,Z,e=e:smin(cap(X,Y,Z,(e*.28,-1.57,8.90),(e*.72,-1.52,8.97),.11,.12),cap(X,Y,Z,(e*.72,-1.52,8.97),(e*1.12,-1.28,8.80),.13,.06),.1)-.012*np.sin(X*40+Z*25),(-1.5,-1.9,8.5),(1.5,-1,9.3),.028,M['hair']))
    def cab(X,Y,Z):
        d=ell(X,Y,Z,(0,.05,8.45),(1.82,1.60,1.62));d=smax(d,-(Y+.55-.25*(8.9-Z)),.1);d=smax(d,7.75-Z,.1)
        t=smin(ell(X,Y,Z,(.15,-.30,9.72),(1.45,1.42,.52)),ell(X,Y,Z,(-.45,-1.05,9.72),(.85,.62,.42)),.35);return smin(d,t,.25)-.022*np.sin(X*9+Y*3+2*np.sin(Y*2+Z))   # topete
    H.append(sdf('cab',cab,(-2.2,-2.1,7.4),(2.2,2,10.6),.05,M['hair']))
    # cartola
    def lat(prof,mat,seg=96,curl=0):
        v=[];f=[]
        for r,z in prof:
            for k in range(seg):
                t=k/seg*2*math.pi;x,y=r*math.cos(t),r*math.sin(t);v.append((x,y*.96,z+curl*max(0,r-1.7)**1.3*(1.0*(math.cos(t)**2)-.28*math.sin(t)**2)))
        n=len(prof);f=[(i*seg+k,i*seg+(k+1)%seg,(i+1)*seg+(k+1)%seg,(i+1)*seg+k) for i in range(n-1) for k in range(seg)]
        me=bpy.data.meshes.new('lat');me.from_pydata(v,[],f);me.polygons.foreach_set('use_smooth',[True]*len(f));me.materials.append(mat);o=link(bpy.data.objects.new('lat',me));u=o.modifiers.new('u','SUBSURF');u.levels=u.render_levels=1;return o
    h=[]
    bpy.context.view_layer.update();P['head']=join('head',H+h);P['head'].data.transform(Matrix.Translation((0,0,-6.5)))
    # --- mão (origem no punho, braço chega por -Z; punho fechado, polegar +Z; dedos para -Y)
    def fist(X,Y,Z):
        d=rbox(X,Y,Z,(0,-.05,.62),(.42,.42,.5),.3)
        for i,z in enumerate((.98,.72,.46,.22)):d=smin(d,cap(X,Y,Z,(-.32,-.42,z),(.34,-.46,z),.185-.012*i),.05)
        d=smin(d,cap(X,Y,Z,(.3,-.1,.8),(.36,-.05,1.25),.24,.21),.15);d=smin(d,cap(X,Y,Z,(.36,-.05,1.25),(.27,-.08,1.68),.2,.215),.12);return smin(d,cap(X,Y,Z,(0,0,-.05),(0,0,.3),.33),.2)
    cuff=lambda:lat([(.3,-.28),(.5,-.26),(.54,-.18),(.54,.02),(.5,.08),(.3,.08)],M['linen'],48)
    def closed(X,Y,Z):
        d=rbox(X,Y,Z,(0,-.05,.62),(.42,.42,.5),.3)
        for i,x in enumerate((-.33,-.11,.11,.33)):d=smin(d,cap(X,Y,Z,(x,-.10,1.02-.03*abs(i-1.5)),(x,-.44,.86),.17,.165),.045);d=smin(d,cap(X,Y,Z,(x,-.44,.86),(x,-.40,.52),.165,.15),.045)
        d=smin(d,cap(X,Y,Z,(.44,-.1,.35),(.42,-.5,.62),.19,.18),.1);d=smin(d,cap(X,Y,Z,(.42,-.5,.62),(.06,-.62,.66),.17,.16),.08);return smin(d,cap(X,Y,Z,(0,0,-.05),(0,0,.3),.33),.2)
    def opened(X,Y,Z):   # palma para -Y, dedos caindo de leve
        d=rbox(X,Y,Z,(0,0,.55),(.46,.23,.45),.2)
        for i,x in enumerate((-.36,-.12,.12,.36)):
            l=(.80,.95,.92,.74)[i];q=x*1.18;p0=(x,.02,.85);p1=(q,-.02,.85+l*.55);p2=(q*1.03,-.24,.85+l*.92);d=smin(d,cap(X,Y,Z,p0,p1,.165,.155),.05);d=smin(d,cap(X,Y,Z,p1,p2,.155,.14),.06)
        d=smin(d,cap(X,Y,Z,(.34,-.02,.35),(.72,-.06,.72),.2,.18),.12);d=smin(d,cap(X,Y,Z,(.72,-.06,.72),(.84,-.12,1.02),.175,.16),.06);return smin(d,cap(X,Y,Z,(0,0,-.05),(0,0,.3),.32),.2)
    P['hands']={}
    for tag,fn,hi in(('t',fist,2.1),('c',closed,1.5),('o',opened,2.1)):
        base=join('h'+tag,[sdf('f',fn,(-.95,-1.1,-.5),(1.25,.8,hi),.034,M['skin']),cuff()])
        for S_ in 'LR':
            o=link(bpy.data.objects.new('hand'+S_+tag,base.data.copy()))
            if S_=='R':o.data.transform(Matrix.Scale(-1,4,(1,0,0)));o.data.flip_normals()
            P['hands'][S_+tag]=o
        bpy.data.objects.remove(base)
    # --- sapato (origem no tornozelo, z=.95 acima da sola)
    def sh(X,Y,Z):
        d=smin(ell(X,Y,Z,(0,-1.0,-.38),(.82,1.0,.6)),ell(X,Y,Z,(0,.2,-.3),(.62,.8,.72)),.45);d=smax(d,-.72-Z,.05);d=d+.02*np.exp(-((Y+.62+.25*X*X)/.03)**2)*(Z>-.4);return smin(d,cap(X,Y,Z,(0,.12,-.2),(0,.12,.2),.55),.15)
    s=[sdf('s',sh,(-1.1,-2.3,-1.0),(1.1,1.3,.8),.05,M['boot'])]
    def so(X,Y,Z):
        a=np.minimum(((X/.88)**2+((Y+1.0)/1.08)**2)**.5-1,((X/.68)**2+((Y-.2)/.88)**2)**.5-1)*.8;w=smax(np.abs(X)-.75,np.abs(Y+.4)-.6,.2);a=smin(a,w,.3);return smax(a,np.abs(Z+.83)-.12,.06)
    s.append(sdf('so',so,(-1.1,-2.4,-1.05),(1.1,1.3,-.6),.05,M['sole']))
    for y,z in((-.42,.12),(-.62,.02)):
        s.append(sdf('l',lambda X,Y,Z,y=y,z=z:cap(X,Y,Z,(-.32,y,z),(.32,y,z),.05),(-.5,y-.2,z-.2),(.5,y+.2,z+.2),.025,M['sole']))
    P['shoeL']=join('shoeL',s);P['shoeR']=link(bpy.data.objects.new('shoeR',P['shoeL'].data))
    # --- braços e pernas (tubos)
    for n,r in(('armL',.62),('armR',.62),('legL',.9),('legR',.9)):
        c=bpy.data.curves.new(n,'CURVE');c.dimensions='3D';c.bevel_depth=1;c.bevel_resolution=7;c.resolution_u=10;c.use_fill_caps=True;s=c.splines.new('BEZIER');s.bezier_points.add(3)
        rr=(.66,.62,.58,.6) if n[0]=='a' else(.78,.76,.70,.76)
        for p,q in zip(s.bezier_points,rr):p.radius=q;p.handle_left_type=p.handle_right_type='FREE'
        c.materials.append(M['linen'] if n[0]=='a' else M['pant']);P[n]=link(bpy.data.objects.new(n,c))
    P['M']=M;return P
