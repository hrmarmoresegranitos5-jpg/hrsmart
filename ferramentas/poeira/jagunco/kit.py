import numpy as np, triangle as tr
from shapely.geometry import Polygon,LineString,Point,MultiPolygon,box
from shapely.ops import unary_union
from shapely import affinity
import shapely
PEC=[]  # peças: dict(V,F,uv,mat,nome,dens)
def interp(xs,ys):
  from scipy.interpolate import PchipInterpolator
  o=np.argsort(xs);p=PchipInterpolator(np.array(xs,float)[o],np.array(ys,float)[o]);a,b=min(xs),max(xs)
  return lambda t:p(np.clip(t,a,b))
def ss(a,b,x):
  t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def lin(a,b,x):return np.clip((x-a)/(b-a),0,1)
def reamostra(P,h):
  P=np.asarray(P,float);out=[]
  for i in range(len(P)):
    a,b=P[i],P[(i+1)%len(P)];n=max(1,int(np.ceil(np.linalg.norm(b-a)/h)))
    for k in range(n):out.append(a+(b-a)*k/n)
  return np.array(out)
def arred(pts,r,n=5):
  """polígono com cantos arredondados; r número ou lista"""
  P=np.asarray(pts,float);N=len(P);R=[r]*N if np.isscalar(r) else r;o=[]
  for i in range(N):
    a,b,c=P[i-1],P[i],P[(i+1)%N];u=a-b;v=c-b;lu,lv=np.linalg.norm(u),np.linalg.norm(v);u/=lu;v/=lv
    ang=np.arccos(np.clip(u@v,-1,1));rr=R[i]
    if rr<=0 or ang>3.1:o.append(b);continue
    d=min(rr/np.tan(ang/2),lu*.48,lv*.48);rr=d*np.tan(ang/2);bi=(u+v);bi/=np.linalg.norm(bi);ce=b+bi*(rr/np.sin(ang/2))
    p0,p1=b+u*d-ce,b+v*d-ce;a0=np.arctan2(p0[1],p0[0]);a1=np.arctan2(p1[1],p1[0]);da=(a1-a0+np.pi)%(2*np.pi)-np.pi
    m=max(2,int(np.ceil(abs(da)/(np.pi/2)*n))+1)
    for t in np.linspace(0,1,m):o.append(ce+rr*np.array([np.cos(a0+da*t),np.sin(a0+da*t)]))
  return np.array(o)
def nsup(f,q,e=1e-3):
  a=f(q+[e,0])-f(q-[e,0]);b=f(q+[0,e])-f(q-[0,e]);n=np.cross(a,b);return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
def polys(p):
  if p.is_empty:return []
  return [p] if p.geom_type=='Polygon' else [g for g in p.geoms if g.geom_type=='Polygon' and g.area>1e-6]
def tri2d(poly,h,vincos=(),grade=None):
  """triangula o polígono com pontos de malha e linhas de vinco"""
  vs=[];sg=[]
  def laco(c):
    c=reamostra(np.array(c)[:-1],h);i0=len(vs);vs.extend(map(tuple,c));n=len(c);sg.extend([(i0+k,i0+(k+1)%n) for k in range(n)]);return n
  ns=[laco(poly.exterior.coords)]+[laco(i.coords) for i in poly.interiors]
  if len(vincos):
    # junta e quebra as linhas onde se cruzam, sem pontos repetidos
    dentro=poly.buffer(-h*.12);g=shapely.node(shapely.set_precision(shapely.union_all([LineString(l) for l in vincos]).intersection(dentro),1e-5)) if not dentro.is_empty else None
    ids={}
    def pid(p):
      k=(round(p[0],5),round(p[1],5))
      if k not in ids:ids[k]=len(vs);vs.append(k)
      return ids[k]
    feito=set()
    for s in ([] if g is None else shapely.get_parts(g)):
      if s.geom_type!='LineString' or s.length<1e-4:continue
      m=max(2,int(s.length/h)+1);c=[pid(s.interpolate(t,True).coords[0]) for t in np.linspace(0,1,m)]
      for i,j in zip(c[:-1],c[1:]):
        if i!=j and (min(i,j),max(i,j)) not in feito:feito.add((min(i,j),max(i,j)));sg.append((i,j))
  hx,hy=grade or (h,h);x0,y0,x1,y1=poly.bounds;gx=np.arange(x0+hx/2,x1,hx);gy=np.arange(y0+hy/2,y1,hy)
  if len(gx) and len(gy):
    G=np.array(np.meshgrid(gx,gy)).T.reshape(-1,2);dn=poly.boundary;q=shapely.points(G);ok=shapely.contains(poly,q)&(shapely.distance(dn,q)>min(hx,hy)*.55)
    if len(vincos):
      ML=shapely.union_all([LineString(l) for l in vincos]);ok&=shapely.distance(ML,q)>min(hx,hy)*.4
    vs.extend(map(tuple,G[ok]))
  d=dict(vertices=np.array(vs),segments=np.array(sg));H=[list(Polygon(i).representative_point().coords[0]) for i in poly.interiors]
  if H:d['holes']=np.array(H)
  t=tr.triangulate(d,'p');return t['vertices'],t['triangles'],ns
def add(V,F,mat,nome,uv=None,dens=1.,ang=32,**k):
  PEC.append(dict(V=np.asarray(V,float),F=np.asarray(F,int),uv=uv,mat=mat,nome=nome,dens=dens,ang=ang,**k));return PEC[-1]
def painel(nome,f,poly,mat='tinta',h=.06,vincos=(),folga=.0028,r=.0055,aba=.018,dens=1.,grade=None,esp=False,forro=None,vira=False,ang=32,ref=None):
  """chapa: polígono no plano (a,b) levado à superfície f, com borda redonda e aba dobrada para dentro"""
  if not isinstance(poly,(Polygon,MultiPolygon)):poly=Polygon(poly)
  for pg in polys(poly.buffer(-folga-r,join_style=1,quad_segs=3)):
    pg=pg.simplify(.0006);v2,T,ns=tri2d(pg,h,vincos,grade);nb=sum(ns)
    # a triangulação preserva a ordem dos vértices de borda
    N=nsup(f,v2);P=f(v2);rf=P*[1,0,.5]+[0,.6,0] if ref is None else np.tile(np.array(ref,float),(len(P),1));sN=1. if (N*rf).sum()>=0 else -1.;N=N*sN
    c=P[T];fn=np.cross(c[:,1]-c[:,0],c[:,2]-c[:,0]);s=np.sign((fn*rf[T].mean(1)).sum()) or 1
    F=T if s>0 else T[:,::-1]
    V=[P];Fs=[F];uv=[v2];base=len(P);i0=0
    for n in ns:
      ix=np.arange(i0,i0+n);i0+=n;q=v2[ix];a=np.roll(q,1,0);b=np.roll(q,-1,0);t=b-a;t/=np.linalg.norm(t,axis=1,keepdims=True)+1e-12;no=np.c_[t[:,1],-t[:,0]]
      # para fora do material
      ma=shapely.contains(pg,shapely.points(q+no*2e-4))
      if ma.mean()>.5:no=-no
      ant=ix;nr=N[ix]
      for of,dp in ((.5*r,.14*r),(.87*r,.5*r),(r,r),(r,aba)) if mat=='tinta' else ((0,aba),) if nome=='colmeia' else ((r,r),(r,aba)) if r<=.003 else ((.62*r,.24*r),(r,r),(r,aba)):
        nv=f(q+no*of)-nr*dp;V.append(nv);uv.append(q+no*(of+dp*1.));j=np.arange(base,base+n);base+=n
        for k in range(n):
          k2=(k+1)%n;Q=[(ant[k],ant[k2],j[k2]),(ant[k],j[k2],j[k])];Fs.append(Q)
        ant=j
    V=np.vstack(V);F2=np.vstack([np.array(x) for x in Fs]);nt=len(T)
    # orienta a borda: normal para fora
    fb=F2[nt:];c=V[fb];fn=np.cross(c[:,1]-c[:,0],c[:,2]-c[:,0])
    # referência: normal da chapa + direção para fora
    cen=c.mean(1);orr=np.zeros(len(fb));
    from scipy.spatial import cKDTree
    kd=cKDTree(P[:nb]);_,w=kd.query(cen);
    ins=f(np.array([pg.representative_point().coords[0]]))
    # usa vértice inteiro: a aresta interna aponta para fora do polígono
    off=cen-P[w];e=off+N[w]*r*1.2;orr=(fn*e).sum(1);fb=np.where((orr<0)[:,None],fb[:,::-1],fb)
    add(V,np.vstack([F2[:nt],fb]),mat,nome,np.vstack(uv),dens,ang)
def caixa(c,t,mat,nome='cx',r=.006,rot=None,dens=.6,chanfro=None,afina=(1,1)):
  """caixa com quina chanfrada. c centro, t tamanho; afina = escala do topo (x,z)"""
  t=np.array(t,float)/2;r=min(r,min(t)*.6);V=[];ids={}
  for sx in(-1,1):
    for sy in(-1,1):
      for sz in(-1,1):
        k=np.array([1,1,1.]);k[0]*=afina[0] if sy>0 else 1;k[2]*=afina[1] if sy>0 else 1
        for a in range(3):
          p=t-r;p[a]=t[a];ids[(sx,sy,sz,a)]=len(V);V.append(p*[sx,sy,sz]*k)
  F=[]
  for a in range(3):
    b,c2=(a+1)%3,(a+2)%3
    for s in(-1,1):
      q=[]
      for u,v in((-1,-1),(1,-1),(1,1),(-1,1)):
        g=[0,0,0];g[a]=s;g[b]=u;g[c2]=v;q.append(ids[(*g,a)])
      F+=[(q[0],q[1],q[2]),(q[0],q[2],q[3])]
  for a in range(3):
    b,c2=(a+1)%3,(a+2)%3
    for sb in(-1,1):
      for sc in(-1,1):
        q=[]
        for sa,ax in((-1,b),(1,b),(1,c2),(-1,c2)):
          g=[0,0,0];g[a]=sa;g[b]=sb;g[c2]=sc;q.append(ids[(*g,ax)])
        F+=[(q[0],q[1],q[2]),(q[0],q[2],q[3])]
  for sx in(-1,1):
    for sy in(-1,1):
      for sz in(-1,1):F.append(tuple(ids[(sx,sy,sz,a)] for a in range(3)))
  V=np.array(V);F=np.array(F);c_=V[F];n=np.cross(c_[:,1]-c_[:,0],c_[:,2]-c_[:,0]);F=np.where(((n*c_.mean(1)).sum(1)<0)[:,None],F[:,::-1],F)
  if rot is not None:V=V@np.asarray(rot).T
  return add(V+c,F,mat,nome,None,dens,40)
def R(ax,g):
  a=np.radians(g);c,s=np.cos(a),np.sin(a)
  return np.array({'x':[[1,0,0],[0,c,-s],[0,s,c]],'y':[[c,0,s],[0,1,0],[-s,0,c]],'z':[[c,-s,0],[s,c,0],[0,0,1]]}[ax])
def curva(P,n=6):
  """Catmull-Rom"""
  P=np.array(P,float)
  if len(P)<3:return P
  Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[]
  for i in range(1,len(Q)-2):
    for t in np.linspace(0,1,n,endpoint=False):
      a,b,c,d=Q[i-1:i+3];o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
  o.append(P[-1]);return np.array(o)
def dobra(P,r,n=4):
  """linha quebrada com dobras redondas, como tubo de gaiola"""
  P=np.array(P,float);o=[P[0]]
  for i in range(1,len(P)-1):
    a,b,c=P[i-1],P[i],P[i+1];u=a-b;v=c-b;lu,lv=np.linalg.norm(u),np.linalg.norm(v);u/=lu;v/=lv;d=min(r,lu*.45,lv*.45);p0,p1=b+u*d,b+v*d
    for t in np.linspace(0,1,n+1):o.append((1-t)**2*p0+2*t*(1-t)*b+t*t*p1)
  o.append(P[-1]);return np.array(o)
def tubo(P,r,mat,nome='tb',seg=8,fecha=False,dens=.5,tampa=True,perfil=None):
  """tubo ou perfil varrido ao longo de P. perfil: pontos 2D (n, b)"""
  P=np.array(P,float);n=len(P);T=np.gradient(P,axis=0) if not fecha else np.roll(P,-1,0)-np.roll(P,1,0);T/=np.linalg.norm(T,axis=1,keepdims=True)
  u=np.cross(T[0],[0,1,0]);
  if np.linalg.norm(u)<.2:u=np.cross(T[0],[1,0,0])
  u/=np.linalg.norm(u);pr=np.array([[np.cos(a),np.sin(a)] for a in np.linspace(0,2*np.pi,seg,endpoint=False)])*r if perfil is None else np.array(perfil,float);seg=len(pr);V=[]
  for i in range(n):
    u=u-T[i]*(u@T[i]);u/=np.linalg.norm(u);w=np.cross(T[i],u);V.append(P[i]+pr[:,:1]*u+pr[:,1:]*w)
  V=np.vstack(V);F=[]
  for i in range(n if fecha else n-1):
    for k in range(seg):
      a,b=i*seg+k,i*seg+(k+1)%seg;c,d=((i+1)%n)*seg+k,((i+1)%n)*seg+(k+1)%seg;F+=[(a,b,d),(a,d,c)]
  if tampa and not fecha:
    for i,s in((0,1),(n-1,-1)):
      o=[i*seg+k for k in range(seg)]
      for k in range(1,seg-1):F.append((o[0],o[k+1],o[k]) if s>0 else (o[0],o[k],o[k+1]))
  V=np.array(V);F=np.array(F);
  # confere orientação pelo volume
  c=V[F];vol=(c[:,0]*np.cross(c[:,1],c[:,2])).sum()
  if not fecha or True:
    cen=np.repeat(P,seg,0);q=c[0];nn=np.cross(q[1]-q[0],q[2]-q[0])
    if nn@(q.mean(0)-P[0:2].mean(0))<0:F=F[:,::-1]
  return add(V,F,mat,nome,None,dens,45)
def torno(perf,mat,nome='tn',c=(0,0,0),eixo='z',seg=16,dens=.6,rot=None):
  """perfil (raio, altura) girado. eixo z = altura para a frente"""
  perf=np.array(perf,float);m=len(perf);V=[];F=[]
  for k in range(seg):
    a=2*np.pi*k/seg
    for r,h in perf:V.append((r*np.cos(a),r*np.sin(a),h))
  for k in range(seg):
    for i in range(m-1):
      a,b=k*m+i,((k+1)%seg)*m+i;F+=[(a,b,b+1),(a,b+1,a+1)]
  V=np.array(V);F=np.array(F);c_=V[F];ar=np.linalg.norm(np.cross(c_[:,1]-c_[:,0],c_[:,2]-c_[:,0]),axis=1);F=F[ar>1e-12]
  M={'z':np.eye(3),'x':np.array([[0,0,1],[1,0,0],[0,1,0]]),'y':np.array([[0,1,0],[0,0,1],[1,0,0]])}[eixo];V=V@M.T
  if rot is not None:V=V@np.asarray(rot).T
  return add(V+c,F,mat,nome,None,dens,38)
def espelha(ini,fim=None):
  """copia as peças de ini em diante para o lado esquerdo"""
  for p in PEC[ini:fim]:
    q=dict(p);V=p['V'].copy();V[:,0]*=-1;q['V']=V;q['F']=p['F'][:,::-1];q['esp']=1
    if p['uv'] is not None:q['uv']=p['uv']*[-1,1]
    PEC.append(q)
def tris():return sum(len(p['F']) for p in PEC)
