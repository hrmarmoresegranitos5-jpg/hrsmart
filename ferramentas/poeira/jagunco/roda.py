import sys;sys.path.insert(0,'/home/claude/v')
from kit import *;import kit,bpy
R0,LG=.500,.166;NB=20
def pol(x,t,r):x,t,r=np.broadcast_arrays(x,t,r);return np.stack([x,r*np.cos(t),r*np.sin(t)],-1).astype(float)
def giro(V,a):c,s=np.cos(a),np.sin(a);return np.c_[V[:,0],V[:,1]*c-V[:,2]*s,V[:,1]*s+V[:,2]*c]
U=[]  # unidades: V,F,mat,nome,giros,ang
def un(V,F,mat,nome,g,ang=35,so=None):
  V=np.asarray(V,float);F=np.asarray(F,int);U.append(dict(V=V,F=F,mat=mat,nome=nome,g=g,ang=ang))
def vol(V,F):
  c=np.asarray(V)[np.asarray(F)];return (c[:,0]*np.cross(c[:,1],c[:,2])).sum()
def fecha_vol(V,F):F=np.asarray(F);V=np.asarray(V,float);W=V-V.mean(0);return F if vol(W,F)>0 else F[:,::-1]
def bloco(P,ri,ro,ch,quebra=None,simples=False):
  """gomo do pneu: contorno (x,t) em ordem, da carcaça ri até ro, com quina chanfrada"""
  P=np.array(P,float);c=P.mean(0);n=len(P);top=lambda q:ro-.016*(np.abs(q[:,0])/.16)**2.6
  k=lambda f:c+(P-c)*f;L=[(k(1.10),lambda q:np.full(len(q),ri))]
  if not simples:L.append((P,lambda q:top(q)-ch))
  L.append((k(1-ch/.030*.55) if not simples else P,top));V=[];F=[]
  for q,r in L:V.append(pol(q[:,0],q[:,1],r(q)))
  m=len(L)
  for l in range(m-1):
    for i in range(n):a,b=l*n+i,l*n+(i+1)%n;F+=[(a,b,b+n),(a,b+n,a+n)]
  V=np.vstack(V);V=np.vstack([V,V[-n:].mean(0)]);z=len(V)-1
  for i in range(n):F.append(((m-1)*n+i,(m-1)*n+(i+1)%n,z))
  F=np.array(F);t=V[F[-1]];nn=np.cross(t[1]-t[0],t[2]-t[0]);F=F if nn@(t.mean(0)*[0,1,1])>0 else F[:,::-1];return V,F
def monta(leve=0):
  U.clear();G=[2*np.pi*k/NB for k in range(NB)];d=2*np.pi/NB
  # carcaça: um gomo de 1/NB na banda; flanco em meia volta
  xs=np.array([-.150,-.09,0,.09,.150]);ts=[0,d/2,d];V=[];F=[]
  for t in ts:
    for x in xs:V.append(pol(x,t,.470-.012*(abs(x)/.15)**3))
  for i in range(2):
    for k in range(4):q=i*5+k;F+=[(q,q+5,q+6),(q,q+6,q+1)]
  V=np.array(V).reshape(-1,3);F=np.array(F);t=V[F[0]];F=F if np.cross(t[1]-t[0],t[2]-t[0])@(t.mean(0)*[0,1,1])>0 else F[:,::-1];un(V,F,'borracha','banda',G,60)
  fl=[(.458,.150),(.448,.157),(.405,.1645),(.360,.1655),(.345,.1680),(.337,.1655),(.290,.158),(.250,.143),(.236,.130),(.222,.122)] if not leve else [(.458,.150),(.405,.1645),(.345,.167),(.250,.143),(.222,.122)]
  ns=20 if not leve else 12
  for s in(1,-1):
    V=[pol(s*x,np.pi*i/ns,r) for i in range(ns+1) for r,x in fl];m=len(fl);F=[]
    for i in range(ns):
      for k in range(m-1):q=i*m+k;F+=[(q,q+m,q+m+1),(q,q+m+1,q+1)]
    V=np.array(V).reshape(-1,3);F=np.array(F);t=V[F[2*(m//2)]];F=F if np.cross(t[1]-t[0],t[2]-t[0])[0]*s>0 else F[:,::-1];un(V,F,'borracha','flanco' if s>0 else 'flancod',[0,np.pi],50)
  # gomos: par central em seta e ombros largos alternados
  for s in(1,-1):
    o=0 if s>0 else d/2
    q=lambda L:[(s*x,o+t*d) for x,t in L]
    A=[(.006,.02),(.030,-.02),(.066,.16),(.070,.50),(.044,.56),(.034,.40),(.006,.34)];un(*bloco(q(A),.462,R0,.006,simples=leve),'borracha','gomo',G,32)
    B=[(.080,.20),(.108,.12),(.150,.10),(.158,.16),(.158,.50),(.150,.56),(.098,.60),(.082,.50)];un(*bloco(q(B),.455,R0,.007,simples=leve),'borracha','ombro',G,32)
    if not leve:
      # garra que desce pelo flanco
      C_=[(.70,.0),(.92,.0),(.92,.26),(.70,.20)];V=[];lv=[(.489,.150,.0),(.470,.1655,0),(.425,.1715,.02),(.408,.1660,.05)]
      for r,x,e in lv:V+=[pol(s*x,o+(.14+e)*d,r),pol(s*x,o+(.52-e)*d,r)]
      V+=[pol(s*(x-.012),o+(.10+e)*d,r-.004) for r,x,e in lv]+[pol(s*(x-.012),o+(.56-e)*d,r-.004) for r,x,e in lv]
      V=np.array(V);F=[]
      for i in range(3):
        a=2*i;F+=[(a,a+1,a+3),(a,a+3,a+2)];b=8+i;F+=[(b,a,a+2),(b,a+2,b+1)];b=12+i;F+=[(a+1,b,b+1),(a+1,b+1,a+3)]
      F=np.array(F);cc=V[F];nn=np.cross(cc[:,1]-cc[:,0],cc[:,2]-cc[:,0]);F=F if (nn[:,0]).sum()*s>0 else F[:,::-1];un(V,F,'borracha','garra',G,32)
  # ----- aro -----
  def coroa(pf,seg,mat,nome,giros,ang=30):
    a=2*np.pi/len(giros);m=len(pf);V=[pol(x,a*i/seg,r) for i in range(seg+1) for r,x in pf];F=[]
    for i in range(seg):
      for k in range(m-1):q=i*m+k;F+=[(q,q+m,q+m+1),(q,q+m+1,q+1)]
    V=np.array(V).reshape(-1,3);F=np.array(F);cc=V[F];ar=np.linalg.norm(np.cross(cc[:,1]-cc[:,0],cc[:,2]-cc[:,0]),axis=1);F=F[ar>1e-10];un(V,F,mat,nome,giros,ang)
  O=[k*np.pi/4 for k in range(8)]
  # anel que prende o pneu (de fora para dentro, virado para +x)
  an=[(.226,.108),(.2275,.126),(.2245,.1335),(.2175,.1365),(.2030,.1365),(.1975,.1330),(.1955,.126),(.1955,.100)]
  coroa(an if not leve else an[1:4:2]+an[4:7:2],6 if not leve else 4,'anel','anel',O)
  # tambor por dentro
  coroa([(.1955,.100),(.186,.085),(.178,.030),(.176,-.10),(.200,-.125),(.222,-.128)] if not leve else [(.1955,.100),(.178,.03),(.178,-.11),(.222,-.128)],5 if not leve else 3,'aroesc','tambor',O,40)
  if not leve:
    for k in range(3):
      a=(k+.5)*np.pi/12;V0=len(U)
      h=6;P=[(.0052*np.cos(q*np.pi/3),.0052*np.sin(q*np.pi/3)) for q in range(6)];c=pol(0.,a,.2105);V=[c+[.1360,y,z] for y,z in P]+[c+[.1425,y*.85,z*.85] for y,z in P];F=[(i,(i+1)%6,6+(i+1)%6) for i in range(6)]+[(i,6+(i+1)%6,6+i) for i in range(6)]+[(6,6+i,7+i) for i in range(1,5)];V=np.array(V);F=np.array(F)
      cc=V[F];F=np.where(((np.cross(cc[:,1]-cc[:,0],cc[:,2]-cc[:,0])*(cc.mean(1)-(c+[.137,0,0]))).sum(1)<0)[:,None],F[:,::-1],F);un(V,F,'paraf','paraf',O,40)
  # raio: um de oito, em Y, côncavo
  g=np.pi/8*0.
  def raio(L,W,H,fundo):
    """L: raios ao longo; W meia largura; H altura da face"""
    V=[];n=len(L)
    for r,w,h in zip(L,W,H):
      ch=min(.0045,w*.4)
      for z,x in((-w,h-.022),(-w,h-ch),(-w+ch,h),(0,h-.0012),(w-ch,h),(w,h-ch),(w,h-.022)):V.append((x,r,z))
    F=[]
    for i in range(n-1):
      for k in range(6):q=i*7+k;F+=[(q,q+7,q+8),(q,q+8,q+1)]
    V=np.array(V);F=np.array(F);cc=V[F];s=np.cross(cc[:,1]-cc[:,0],cc[:,2]-cc[:,0])[:,0].sum();return V,(F if s>0 else F[:,::-1])
  L=[.052,.085,.120,.150] if not leve else [.05,.15];W=[.0205,.0175,.0155,.0175] if not leve else [.020,.017];H=[.088,.082,.088,.101] if not leve else [.088,.100]
  V,F=raio(L,W,H,0);un(V,F,'aro','raio',O,38)
  for s in(1,-1):
    V,F=raio([.0,.030,.056],[.0100,.0088,.0110],[.1005,.110,.121],0);a=s*np.radians(27);V=giro(V,a);V=V+[0,.146,s*.0065];un(V,F,'aro','garfo',O,38)
  # cubo e porcas
  coroa([(.066,.066),(.0655,.088),(.061,.094),(.043,.094),(.040,.091)] if not leve else [(.066,.066),(.064,.092),(.030,.096)],3 if not leve else 2,'aro','cubo',O,30)
  coroa([(.040,.091),(.0385,.112),(.033,.119),(.010,.121),(.0005,.121)] if not leve else [(.030,.096),(.028,.118),(.0005,.120)],2,'anel','tampao',O,30)
  if not leve:
    S6=[k*np.pi/3 for k in range(6)];c=np.array([0,.0525,0]);P=[(.0068*np.cos(q*np.pi/3),.0068*np.sin(q*np.pi/3)) for q in range(6)];V=np.array([c+[.093,y,z] for y,z in P]+[c+[.107,y*.8,z*.8] for y,z in P]);F=np.array([(i,(i+1)%6,6+(i+1)%6) for i in range(6)]+[(i,6+(i+1)%6,6+i) for i in range(6)]+[(6,6+i,7+i) for i in range(1,5)])
    cc=V[F];F=np.where(((np.cross(cc[:,1]-cc[:,0],cc[:,2]-cc[:,0])*(cc.mean(1)-(c+[.098,0,0]))).sum(1)<0)[:,None],F[:,::-1],F);un(V,F,'paraf','porca',S6,40)
    # válvula
    V=np.array([(.137,.187+y,z) for y,z in P[:3]])
  return [dict(u) for u in U]
def orienta(us):
  for u in us:
    if u['nome'] in('anel','cubo','tampao'):
      c=u['V'][u['F']];n=np.cross(c[:,1]-c[:,0],c[:,2]-c[:,0]);
      if n[:,0].sum()<0:u['F']=u['F'][:,::-1]
    if u['nome']=='tambor':
      c=u['V'][u['F']];n=np.cross(c[:,1]-c[:,0],c[:,2]-c[:,0]);
      if (n*(c.mean(1)*[0,1,1])).sum()>0:u['F']=u['F'][:,::-1]
  return us
if __name__=='__main__':
  import cv2,time;MT=['borracha','aro','aroesc','anel','paraf'];OUT={};uvref=None
  for nome,lv in(('roda',0),('rodal',1)):
    us=orienta(monta(lv));bpy.ops.wm.read_factory_settings(use_empty=True);ob=[]
    for i,u in enumerate(us):
      me=bpy.data.meshes.new(str(i));me.from_pydata(u['V'].tolist(),[],u['F'].tolist());me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.set_sharp_from_angle(angle=np.radians(u['ang']));o=bpy.data.objects.new(str(i),me);bpy.context.collection.objects.link(o);me.uv_layers.new(name='u');m=o.modifiers.new('w','WEIGHTED_NORMAL');m.keep_sharp=True;ob.append(o);o.select_set(True)
    bpy.context.view_layer.objects.active=ob[0]
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=np.radians(60),island_margin=.0,area_weight=0.,scale_to_bounds=False);bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();bpy.ops.object.mode_set(mode='OBJECT')
    # flanco: projeção reta, inteira, para o letreiro
    for o,u in zip(ob,us):
      l=o.data.uv_layers['u'];n=len(o.data.loops);uv=np.empty(n*2,'f4');l.uv.foreach_get('vector',uv)
      if u['nome'] in('flanco','flancod'):V=u['V'][u['F'].ravel()];uv=np.c_[V[:,1],V[:,2]].ravel().astype('f4')
      uv=uv.reshape(-1,2);vi=u['F'].ravel();a3=u['V'][u['F']];A=np.linalg.norm(np.cross(a3[:,1]-a3[:,0],a3[:,2]-a3[:,0]),axis=1).sum();q=uv.reshape(-1,3,2);e1=q[:,1]-q[:,0];e2=q[:,2]-q[:,0];a=np.abs(e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0]).sum();k=np.sqrt(A/max(a,1e-12))
      d={'flanco':.62,'flancod':.25,'raio':1.5,'garfo':1.5,'cubo':1.4,'tampao':1.3,'anel':1.2,'tambor':.6,'gomo':1.,'ombro':1.,'garra':.8,'banda':.7}.get(u['nome'],1.)
      l.uv.foreach_set('vector',(uv*(k if u['nome'] not in('flanco','flancod') else 1)*d).ravel().astype('f4'));u['d']=d
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.pack_islands(rotate=True,scale=True,margin_method='FRACTION',margin=.004,shape_method='CONCAVE');bpy.ops.object.mode_set(mode='OBJECT')
    dg=bpy.context.evaluated_depsgraph_get();P=[];N=[];T=[];M=[];I=[];pri=[]
    for i,(o,u) in enumerate(zip(ob,us)):
      e=o.evaluated_get(dg);me=e.to_mesh();n=len(me.loops);no=np.empty(n*3,'f4');me.corner_normals.foreach_get('vector',no);no=no.reshape(-1,3);uv=np.empty(n*2,'f4');me.uv_layers['u'].uv.foreach_get('vector',uv);V=u['V'][u['F'].ravel()]
      for k,a in enumerate(u['g']):P.append(giro(V,a));N.append(giro(no,a));T.append(uv.reshape(-1,2));M.append(np.full(n//3,MT.index(u['mat'])));I.append(np.full(n//3,i));pri.append(np.full(n//3,k==0))
    P,N,T,M,I,pri=map(np.concatenate,(P,N,T,M,I,pri));print(nome,'tri',len(M))
    # sombra de contato no primeiro de cada
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=200;w=bpy.data.worlds.new('w');sc.world=w;w.light_settings.distance=.15
    for o in ob:bpy.data.objects.remove(o)
    obs=[]
    for j,sel in enumerate((pri,~pri)):
      s3=np.repeat(sel,3);p=P[s3];me=bpy.data.meshes.new('J');me.from_pydata(p.tolist(),[],np.arange(len(p)).reshape(-1,3).tolist());l=me.uv_layers.new(name='u');l.uv.foreach_set('vector',T[s3].ravel());o=bpy.data.objects.new('J',me);bpy.context.collection.objects.link(o);obs.append(o)
    mA=bpy.data.materials.new('a');mA.use_nodes=True;im=bpy.data.images.new('ao',512,512,float_buffer=True);nd=mA.node_tree.nodes.new('ShaderNodeTexImage');nd.image=im;mA.node_tree.nodes.active=nd;obs[0].data.materials.append(mA)
    bpy.ops.object.select_all(action='DESELECT');obs[0].select_set(True);bpy.context.view_layer.objects.active=obs[0];sc.render.bake.margin=5;bpy.ops.object.bake(type='AO');a=np.empty(512*512*4,'f4');im.pixels.foreach_get(a)
    OUT[nome]=dict(P=P,N=N,U=T,M=M,I=I,pri=pri,ao=a.reshape(512,512,4)[::-1,:,0].copy(),nomes=[u['nome'] for u in us])
  import pickle;pickle.dump((MT,OUT),open('roda.pkl','wb'))
