from kit import *
import kit
# ---------- linhas mestras (x para o lado, y para cima, z para a frente) ----------
ZE=1.42                      # eixo
_c=dobra([(0,2.262,0),(.83,2.226,0),(1.055,2.085,0),(1.10,1.82,0),(1.10,-1.84,0),(1.055,-2.05,0),(.93,-2.135,0),(0,-2.15,0)],.16,7)[:,:2]
_s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(_c,axis=0),axis=1))];UM=_s[-1]
def C(u):
  a=np.abs(u);return np.c_[np.interp(a,_s,_c[:,0]),np.interp(a,_s,_c[:,1])]
def Cn(u):  # normal para dentro
  a=np.abs(u);e=.02;t=C(np.clip(a+e,0,UM))-C(np.clip(a-e,0,UM));t/=np.linalg.norm(t,axis=1,keepdims=True);n=np.c_[t[:,1],-t[:,0]]
  n[a<e]=[0,-1];n[a>UM-e]=[0,1];return n
_iz=np.argsort(_c[:,1]);
def uz(z):  # u da lateral para um z
  m=_c[:,0]>.90;return np.interp(-np.asarray(z,float),-_c[m,1],_s[m])
def ux(x,tras=False):
  k=len(_s)//2;return np.interp(x,_c[:k,0],_s[:k]) if not tras else np.interp(-np.asarray(x,float),-_c[k:,0],_s[k:])
# caixa de roda: hexagonal, cantos redondos
def arco(s,e=0):
  t=np.linspace(0,np.pi,34);c,n=np.cos(t),np.sin(t);A=np.c_[.612*np.sign(c)*np.abs(c)**.90,.45+.595*n**.86]
  p=Polygon([(.612,.30)]+[tuple(q) for q in A]+[(-.612,.30)]);p=p.buffer(e,join_style=1,quad_segs=6) if e else p
  return affinity.translate(p if s>0 else affinity.scale(p,-1,1,origin=(0,0)),s*ZE,0)
AR=[arco(1),arco(-1)]
_ab=unary_union(AR)
F1,F2=.046,.215              # faixa cheia e fim do chanfro do paralama
bx=interp([.40,.56,.66,.80,.925,.945,1.10,1.20],[.800,.834,.850,.856,.862,.858,.846,.836])
def dist(z,y):return shapely.distance(_ab,shapely.points(np.c_[z,y]))
def _su(t):return np.where(t<.12,t*t/.24,np.where(t>.88,1-(1-t)**2/.24,t))/1. if 0 else t*t*(3-2*t)*.35+t*.65
def ofs(u,y):
  a=np.abs(u);c=C(a);z=c[:,1];b=bx(y);d=dist(z,y);w=1-_su(lin(F1,F2,d));w=np.maximum(w,ss(1.60,1.79,z));w=np.maximum(w,ss(1.60,1.79,-z))
  xf=1.10-.030*ss(.98,1.2,y)-.012*ss(.75,.45,y)
  lat=1.10-(b+(xf-b)*w)
  # frente: nariz inclinado, com quebra na linha dos faróis; trás: tampa quase em pé
  kf=ss(ux(1.02),ux(.80),a)*(z>0);fr=np.interp(y,[.60,.74,.82,1.0,1.10],[.02,.0,.0,.020,.05]);tr=np.interp(y,[.55,.78,1.05,1.2],[.0,.0,.012,.03]);kt=(ss(1.0,.86,c[:,0]))*(z<0)
  return lat*(1-kf)*(1-kt)+fr*kf+tr*kt
# altura das chapas de cima
yin=interp([2.10,2.02,1.80,1.42,1.05,.95,.60,-.40,-.80,-1.42,-2.0,-2.15],[1.084,1.096,1.128,1.164,1.182,1.186,1.172,1.168,1.172,1.176,1.170,1.160])
ycr=interp([2.10,2.0,1.80,1.42,1.05,.70,-.40,-.75,-1.2,-1.6,-2.0,-2.15],[1.090,1.118,1.162,1.196,1.190,1.174,1.170,1.180,1.206,1.210,1.194,1.178])
def e_(z):return np.interp(z,[-2.2,-.80,-.70,.95,1.05,2.04],[.72,.72,.716,.716,.624,.584])
def T(x,z):
  a=np.abs(x);e=e_(z);return yin(z)+(ycr(z)-yin(z))*ss(0,1,(a-e)/.20)
RO=lambda u:np.interp(np.abs(u),[0,ux(.8),uz(1.7),uz(.75),uz(.55),uz(-.55),uz(-.75),uz(-1.9),UM],[.050,.052,.055,.048,.034,.034,.048,.050,.035])
Y0=.95
def topo(u):
  """ponto onde a quina de cima começa, e a altura do ombro"""
  r=RO(u);s=np.full(len(u),1.05)
  for _ in range(4):
    c=C(u)+Cn(u)*(ofs(u,s)+r)[:,None];s=T(c[:,0],c[:,1])-r
  return c,s,r
def Ei(u):
  a=np.abs(u);c=C(a);x=c[:,0];z=c[:,1];o=np.c_[e_(np.clip(z,-2.035,2.04)),np.clip(z,-2.035,2.04)]
  f=(z>0)&(x<.82);o[f]=np.c_[np.minimum(x[f]*.584/.80,.584),np.full(f.sum(),2.044)]
  f=(z<0)&(x<.93);o[f]=np.c_[np.minimum(x[f]*.72/.90,.72),np.full(f.sum(),-2.035)];return o
LT,LO=.22,.075
def B(q):
  u,v=q[:,0],q[:,1];a=np.abs(u);sg=np.where(u<0,-1.,1.);n=Cn(a);p=C(a);c,s,r=topo(a);out=np.zeros((len(u),3))
  # lateral
  y=s-(v-LO);k=ofs(a,y);L=p+n*k[:,None];lat=np.c_[L[:,0],y,L[:,1]]
  # quina
  t=np.clip(v/LO,0,1)*np.pi/2;k0=ofs(a,s);rr=r;Q=p+n*(k0+rr-rr*np.sin(t))[:,None];qui=np.c_[Q[:,0],s+rr*np.cos(t),Q[:,1]]
  # cima
  t=np.clip(-v/LT,0,1.3);E=Ei(a);H=c+(E-c)*t[:,None];top=np.c_[H[:,0],T(H[:,0],H[:,1]),H[:,1]]
  out=np.where((v>=LO)[:,None],lat,np.where((v>=0)[:,None],qui,top));out[:,0]*=sg;return out
def vy(u,y):
  u=np.atleast_1d(np.asarray(u,float));return LO+topo(np.abs(u))[1]-y
def zyuv(P):
  """polígono em (z,y) da lateral -> (u,v)"""
  P=reamostra(np.array(P)[:, :2],.03);u=uz(P[:,0]);return np.c_[u,vy(u,P[:,1])]
def geo_zy(g):return unary_union([Polygon(zyuv(list(p.exterior.coords)[:-1])).buffer(0) for p in polys(g)])
def linha(z0,z1,y,n=24):
  z=np.linspace(z0,z1,n);u=uz(z);return np.c_[u,vy(u,y)]
ACABA=[geo_zy(a) for a in AR]
# ---------- cabine ----------
_t=np.array([0,.55,.70,.80,1.02,2.26,2.38,3.05]);HC=.62;YB=1.176;YR=1.752
_bx=interp(_t,[0,.548,.672,.706,.716,.716,.690,0]);_bz=interp(_t,[1.030,.978,.925,.86,.655,-.60,-.735,-.765])
_rx=interp(_t,[0,.440,.536,.560,.566,.566,.545,0]);_rz=interp(_t,[.318,.288,.246,.200,.09,-.49,-.585,-.605])
TM=3.05
def G(q,dentro=0.):
  t,h=q[:,0],q[:,1];a=np.abs(t);k=h/HC;bu=.020*np.sin(np.pi*np.clip(k,0,1));x=_bx(a)+(_rx(a)-_bx(a))*k;z=_bz(a)+(_rz(a)-_bz(a))*k;y=YB+(YR-YB)*k
  fx=x/.72;fz=np.where(z>-.2,1,-1)*np.clip(1-a/1.0,0,1)*(z>0)+np.where(z<0,-1,0)*ss(2.26,2.5,a)
  x=x+(bu-dentro)*ss(.55,.95,a)*(1-ss(2.26,2.5,a));z=z+(bu-dentro)*fz;y=y+0*fx
  return np.c_[x*np.sign(np.where(t==0,1,t)),y,z]
_tt=np.linspace(.80,2.40,161)
def zyth(P):
  P=reamostra(np.array(P)[:, :2],.03);o=[]
  for z,y in P:
    k=(y-YB)/(YR-YB);zz=_bz(_tt)+(_rz(_tt)-_bz(_tt))*k;o.append((np.interp(-z,-zz,_tt),k*HC))
  return np.array(o)
def yt(x,z):  # teto
  return YR+.046-.018*(np.abs(x)/.56)**2.4-.016*np.abs((z+.15)/.46)**2.6
PORTA=[(-.40,.62),(.60,.62),(.60,1.10),(.53,1.28),(.07,1.775),(-.40,1.775)]
def monta():
  kit.PEC.clear()
  h=.055
  # ===== lateral direita (depois espelha) =====
  u=uz
  cor_=uz(2.06);tras=ux(.86,True)
  # paralama dianteiro
  por=Polygon(PORTA);base=[(cor_,-LT),(u(.60),-LT)]+[(u(.60),vy(u(.60),.62)[0])]+[tuple(p) for p in linha(.60,1.0,.62)]+[tuple(p) for p in linha(1.0,2.06,.70)]
  # vincos: contorno do chanfro do paralama + linha de caráter
  vin=[]
  for A in AR:
    for e in (F1-.004,F1+.006,F2-.004,F2+.006):
      l=np.array(A.buffer(e,join_style=1,quad_segs=6).exterior.coords);l=l[(l[:,1]>.45)&(l[:,1]<1.12)]
      # quebra em pedaços contínuos
      cut=np.where(np.linalg.norm(np.diff(l,axis=0),axis=1)>.12)[0]
      for s in np.split(l,cut+1):
        if len(s)>3:uu=u(s[:,0]);vin.append(np.c_[uu,vy(uu,s[:,1])])
  # onde o chanfro cruza o ombro, a quebra segue reta por cima
  zz=np.linspace(1.99,-1.99,1600);uu=u(zz);sh=topo(uu)[1];dd=dist(zz,sh)
  for e in (F1,(F1+F2)/2,F2):
    for k in np.where(np.diff(np.sign(dd-e))!=0)[0]:vin.append([(uu[k],-LT),(uu[k],LO+.02)])
  vin+=[linha(.72,-.74,.935),[(0,LO),(UM,LO)],[(0,0),(UM,0)],[(0,LO/2),(UM,LO/2)]]
  par=Polygon(base).buffer(0).difference(ACABA[0].buffer(.004))
  painel('paralama',B,par,'tinta',h,vin)
  # porta (parte de baixo)
  pz=[(u(z),-LT) for z in np.linspace(.60,-.40,12)]
  por=Polygon(pz+[tuple(p) for p in linha(-.40,.60,.62)]).buffer(0);painel('porta',B,por,'tinta',h,vin,folga=.0035)
  # lateral traseira
  pz=[(u(z),-LT) for z in np.linspace(-.40,-2.03,16)]
  qua=Polygon(pz+[(tras,-LT),(tras,vy(tras,.74)[0])]+[(x,vy(x,.74)[0]) for x in np.linspace(tras,u(-1.95),6)[1:]]+[tuple(p) for p in linha(-1.9,-.40,.62)]).buffer(0).difference(ACABA[1].buffer(.004));painel('lateral',B,qua,'tinta',h,vin)
  # moldura preta das caixas de roda: perfil varrido
  for i,A in enumerate(AR):
    l=reamostra(np.array(A.exterior.coords)[:-1],.05);l=l[l[:,1]>.50];k=np.argmax(np.linalg.norm(np.roll(l,-1,0)-l,axis=1));l=np.roll(l,-(k+1),0)
    zc=(1 if i==0 else -1)*ZE;yy=.45
    n=np.c_[l[:,0]-zc,l[:,1]-yy];n/=np.linalg.norm(n,axis=1,keepdims=True)
    uu=u(l[:,0]);X=C(uu)[:,0]-ofs(uu,l[:,1]);Zc=C(uu)[:,1]
    pf=[(-.020,-.050),(-.022,.004),(-.012,.013),(.010,.013),(.026,.007),(.030,-.004),(.022,-.012),(.004,-.014),(.0,-.050)]
    V=[];m=len(pf)
    for (z,y),no,x in zip(np.c_[Zc,l[:,1]],n,X):
      for a,b in pf:V.append((x+b,y+no[1]*a,z+no[0]*a))
    F=[]
    for a in range(len(l)-1):
      for b in range(m-1):q=a*m+b;F+=[(q,q+1,q+m+1),(q,q+m+1,q+m)]
    V=np.array(V);F=np.array(F);c_=V[F];nn=np.cross(c_[:,1]-c_[:,0],c_[:,2]-c_[:,0]);out=(nn[:,0]).sum();F=F if out>0 else F[:,::-1]
    add(V,F,'plastico','moldura',grade_uv(V,m),.55,40)
    for k in np.linspace(3,len(l)-4,9).astype(int):torno([(0,.006),(.006,.005),(.008,0)],'metal','paraf',(X[k]+.0105,l[k,1]+n[k,1]*.004,Zc[k]+n[k,0]*.004),'x',6,.4)
    # caixa por dentro
    P2=np.array(l);tb=[]
    for (z,y),x in zip(np.c_[Zc,l[:,1]],X):tb+=[(x-.03,y,z),(.60,min(y,.97),z)]
    F=[]
    for a in range(len(l)-1):q=2*a;F+=[(q,q+2,q+3),(q,q+3,q+1)]
    V=np.array(tb);F=np.array(F);c_=V[F];nn=np.cross(c_[:,1]-c_[:,0],c_[:,2]-c_[:,0]);cc=c_.mean(1)-[.8,.6,zc];F=np.where(((nn*cc).sum(1)>0)[:,None],F[:,::-1],F);add(V,F,'preto','caixaroda',None,.25,40)
  espelha(0)
  # ===== frente inteira =====
  uf=cor_;fx=np.linspace(uf,-uf,44)
  gr=Polygon(uvf([(-.545,.800),(.545,.800),(.545,1.006),(-.545,1.006)],[.022]*4))
  fas=Polygon([(-uf,-LT),(uf,-LT)]+[(x,vy(x,.745)[0]) for x in fx]).buffer(0)
  far=Polygon(uvf([(.572,.822),(.838,.822),(.838,1.004),(.572,1.004)],[.028]*4))
  fae=affinity.scale(far,-1,1,origin=(0,0))
  painel('nariz',B,fas.difference(gr).difference(far).difference(fae),'tinta',.05,[[(-uf,0),(uf,0)],[(-uf,LO/2),(uf,LO/2)],[(-uf,LO),(uf,LO)],[(x,vy(x,.968)[0]) for x in fx]],aba=.03)
  # grade: moldura, colmeia de verdade e fundo
  def fundo(rec):
    def f(q):
      p=B(q);n=nsup(B,q);n=np.where((n[:,2]<0)[:,None],-n,n);return p-n*rec
    return f
  mg=gr.buffer(-.002);painel('moldgrade',fundo(-.004),mg.difference(mg.buffer(-.016)),'plastico',.05,folga=.001,r=.004,aba=.05)
  painel('fundograde',fundo(.075),gr.buffer(-.004),'preto',.12,folga=0,r=.001,aba=.002,dens=.2)
  x0,y0,x1,y1=gr.bounds;mf=mg.buffer(-.008);n=6;p_=(y1-y0)/n
  mal=unary_union([box(x0,y0+p_*(k+.5)-.0085,x1,y0+p_*(k+.5)+.0085) for k in range(n)]+[box(a-.005,y0,a+.005,y1) for a in(-.27,.27)]).intersection(mf)
  painel('lamina',fundo(.010),mal,'plastico',.2,folga=0,r=.003,aba=.026,dens=.35)
  letras('SERTÃO',.40,.060,.903,fundo(-.002))
  # faróis: caixa, dois canhões, filete de LED e lente
  for s_,P in((1,far),(-1,fae)):
    painel('cxfarol',fundo(.045),P.buffer(-.002),'preto',.08,folga=0,r=.001,aba=.002,dens=.5)
    painel('aroafrol',fundo(.0),P.buffer(-.0015).difference(P.buffer(-.011)),'plastico',.05,folga=0,r=.003,aba=.045)
    painel('led',fundo(.016),P.buffer(-.014).difference(P.buffer(-.020)),'luz',.05,folga=0,r=.0015,aba=.01)
    painel('lente',fundo(.004),P.buffer(-.009),'lente',.06,folga=0,r=.001,aba=.001,dens=.2)
    for x,rr in((.643,.052),(.767,.052)):
      c=B(np.array([[s_*ux(x),vy(ux(x),.913)[0]]]))[0];d=np.array([s_*.04,0,1]);d/=np.linalg.norm(d);rt=R('y',s_*2)
      torno([(0,-.042),(rr*.55,-.040),(rr*.80,-.028),(rr*.97,-.010)],'refletor','ref',c-d*.004,'z',16,.5,rt);torno([(rr*.97,-.010),(rr*1.02,-.004),(rr*1.08,-.004),(rr*1.1,-.012),(rr*1.1,-.04)],'aco','aro',c-d*.004,'z',16,.5,rt)
      torno([(0,-.006),(rr*.34,-.009),(rr*.48,-.020),(rr*.50,-.04)],'luz','bulbo',c-d*.004,'z',14,.4,rt);torno([(rr*.80,-.020),(rr*.84,-.005),(rr*.92,-.003),(rr*.97,-.012)],'luz','halo',c-d*.002,'z',22,.4,rt)
  # ===== capô =====
  def Hc(q):
    x,z=q[:,0],q[:,1];a=np.abs(x);d=1-ss(.315,.375,a);cab=lin(2.02,1.80,z)*lin(1.05,1.14,z)
    return np.c_[x,T(np.minimum(a,e_(z)),z)+.026*d*cab+.012*(1-(a/.66)**2),z]
  global CAPOF;CAPOF=Hc
  cap=Polygon([(-.624,1.05),(.624,1.05),(.584,2.04),(-.584,2.04)])
  ven=[Polygon(arred([(.425,z),(.545,z),(.540,z+.036),(.420,z+.036)],.010)) for z in(1.17,1.24,1.31,1.38)];vee=[affinity.scale(v,-1,1,origin=(0,0)) for v in ven]
  tom=Polygon(arred([(-.150,1.30),(.150,1.30),(.185,1.66),(-.185,1.66)],[.06,.06,.006,.006]))
  vc=[[(s_*k,z) for z in np.linspace(1.08,2.0,10)] for s_ in(1,-1) for k in(.315,.345,.375)]+[[(-.6,1.80),(.6,1.80)],[(-.6,1.14),(.6,1.14)]]
  painel('capo',Hc,cap.difference(unary_union(ven+vee)).difference(tom.buffer(-.012)),'tinta',.06,vc,folga=.0035,r=.006,aba=.022)
  for P in ven+vee:
    painel('fundov',lambda q:Hc(q)-[0,.03,0],P,'preto',.2,folga=0,r=.001,aba=.002,dens=.3);b=P.bounds;m=np.array([[(b[0]+b[2])/2,(b[1]+b[3])/2]]);y=Hc(m)[0,1]
    caixa((m[0,0],y+.004,m[0,1]+.004),(b[2]-b[0]+.006,.004,.040),'plastico','persiana',.0015,R('x',16),.4)
  def Tc(q):
    x,z=q[:,0],q[:,1];a=np.abs(x);w=.150+.035*lin(1.30,1.66,z);k=ss(1.29,1.52,z)*.064
    return np.c_[x,Hc(q)[:,1]+.002+k*(1-ss(w-.050,w,a)),z]
  painel('tomcapo',Tc,tom,'tinta',.035,[[(s_*(.150+.035*lin(1.30,1.66,z)-.050),z) for z in(1.36,1.66)] for s_ in(1,-1)],folga=0,r=.004,aba=.014)
  xs=np.linspace(-.172,.172,21);z=1.650;q=np.c_[xs,np.full(21,z)]
  V=np.vstack([Hc(q)-[0,.004,.016],Tc(q)-[0,.004,.016]]);F=[]
  for i in range(20):F+=[(i,i+1,i+22),(i,i+22,i+21)]
  add(V,F,'preto','bocacapo',None,.3)
  for x in(-.085,0,.085):caixa((x,Hc(np.array([[x,z]]))[0,1]+.030,z-.006),(.005,.052,.016),'plastico','div',.0015,None,.3)
  for x,z in((.50,1.95),(-.50,1.95),(.53,1.12),(-.53,1.12)):
    y=Hc(np.array([[x,z]]))[0,1];torno([(0,.012),(.006,.012),(.008,.009),(.008,.004),(.020,.003),(.022,0)],'metal','pino',(x,y,z),'y',12,.5)
  # ===== churrasqueira (base do para-brisa) =====
  def Co(q):return np.c_[q[:,0],T(np.minimum(np.abs(q[:,0]),.70),q[:,1])-.010+.0*q[:,0],q[:,1]]
  bz=np.linspace(-.80,.80,33);cp=[(t,0) for t in bz];gb=G(np.array(cp));co=Polygon([(-.655,1.046),(.655,1.046)]+[(x,z-.012) for x,_,z in gb[::-1]]+[(-.70,.86)][:0]).buffer(0)
  painel('grelhavidro',Co,co,'plastico',.08,folga=.002,r=.003,aba=.03,dens=.6)
  for s_ in(1,-1):
    # limpador deitado
    y=1.196;P=[(s_*.10,y+.004,.985),(s_*.30,y+.012,.975),(s_*.52,y+.014,.940)];tubo(curva(P,4),.006,'aco','limp',6,dens=.3);torno([(0,.02),(.013,.018),(.016,0)],'plastico','eixo',(s_*.10,y-.012,.985),'y',10,.3)
  # ===== cabine =====
  cabine();teto();colunas();cacamba();parachoques();baixo();interior();miudezas()
def uvf(P,r):
  """polígono (x,y) na frente -> (u,v)"""
  Q=reamostra(arred(P,r,5),.03);uu=np.array([np.sign(x)*ux(abs(x)) for x in Q[:,0]]);return np.c_[uu,vy(uu,Q[:,1])]
def cabine():
  por=Polygon(zyth([(-.40,1.12),(.60,1.12),(.60,1.12),(.545,1.24),(.07,1.775),(-.40,1.775)])).buffer(0)
  por=Polygon(zyth([(-.40,1.10),(.60,1.10),(.53,1.28),(.104,1.738),(-.40,1.738)])).buffer(0)
  jan=Polygon(arred(zyth([(-.350,1.225),(.462,1.225),(.462,1.27),(.075,1.700),(-.350,1.700)])[::1],.0)).buffer(-.012).buffer(.012)
  jan=Polygon(arred([tuple(zyth([p])[0]) for p in[(-.352,1.222),(.500,1.222),(.480,1.262),(.108,1.686),(-.352,1.686)]],[.03,.02,.05,.05,.03]))
  qv=Polygon(arred([tuple(zyth([p])[0]) for p in[(-.640,1.235),(-.445,1.225),(-.445,1.686),(-.560,1.680)]],[.025,.02,.02,.03]))
  faixa=box(-2.38,-.03,2.38,HC+.006)
  esp=lambda p:affinity.scale(p,-1,1,origin=(0,0))
  # para-brisa: borda preta colada
  pb=Polygon(arred([(-.600,.028),(.600,.028),(.575,.555),(-.575,.555)],.045));
  vt=[[(s*t,-.03),(s*t,HC)] for s in(1,-1) for t in(.66,.75,.84,.95,2.27)]
  quadro=faixa.difference(pb).difference(por).difference(esp(por)).difference(qv).difference(esp(qv))
  painel('cabine',G,quadro,'tinta',.07,vt,folga=.003,r=.006,aba=.020)
  painel('parabrisa',lambda q:G(q,.004),pb.buffer(.004),'vidro',.10,folga=0,r=.001,aba=.002,dens=.35)
  painel('borrachapb',lambda q:G(q,.002),pb.difference(pb.buffer(-.016)),'preto',.08,folga=-.001,r=.002,aba=.01,dens=.5)
  painel('faixa',lambda q:G(q,-.0012),box(-.60,.462,.60,.545).intersection(pb.buffer(-.012)),'adesivo',.08,folga=0,r=.0008,aba=.003,dens=1.)
  for f in(lambda p:p,esp):
    painel('moldporta',G,f(por.intersection(faixa).difference(jan)),'tinta',.06,[],folga=.0035,r=.005,aba=.020)
    painel('vidroporta',lambda q:G(q,.007),f(jan.buffer(.006)),'vidro',.10,folga=0,r=.001,aba=.002,dens=.35)
    painel('borporta',lambda q:G(q,.003),f(jan.difference(jan.buffer(-.012))),'preto',.08,folga=-.001,r=.002,aba=.008,dens=.5)
    painel('vidroq',lambda q:G(q,.007),f(qv.buffer(.005)),'vidro',.12,folga=0,r=.001,aba=.002,dens=.3)
    painel('borq',lambda q:G(q,.003),f(qv.difference(qv.buffer(-.010))),'preto',.08,folga=-.001,r=.002,aba=.008,dens=.4)
  # traseira da cabine: vidro com moldura
  fx=box(2.38,-.05,3.05,HC+.006)
  def Gt(q):  # t contínuo de um canto ao outro passando pelo centro de trás
    t=q[:,0]+0.;s=np.where(t>TM,-1,1);t=np.where(t>TM,2*TM-t,t);p=G(np.c_[t,q[:,1]]);p[:,0]*=s;return p
  tz=box(2.38,-.03,2*TM-2.38,HC+.006);vz=Polygon(arred([(2.52,.10),(2*TM-2.52,.10),(2*TM-2.55,.52),(2.55,.52)],.04))
  painel('costas',Gt,tz.difference(vz),'tinta',.08,folga=.0,r=.004,aba=.02);painel('vidrotras',lambda q:Gt(q),vz.buffer(-.002),'vidro',.12,folga=0,r=.001,aba=.002,dens=.3)
  painel('bortras',Gt,vz.difference(vz.buffer(-.014)),'preto',.08,folga=-.001,r=.003,aba=.008,dens=.4)
def teto():
  tt=np.concatenate([np.linspace(0,3.05,60)]);p=G(np.c_[tt,np.full(60,HC)]);o=np.r_[p[:,[0,2]],(p[::-1][:,[0,2]]*[-1,1])[1:-1]]
  po=Polygon(o).buffer(0).buffer(.004)
  painel('teto',lambda q:np.c_[q[:,0],yt(q[:,0],q[:,1]),q[:,1]],po,'tinta',.07,[[(s*x,.24),(s*x,-.58)] for s in(1,-1) for x in(.30,.33,.40,.43)],folga=0,r=.028,aba=.040)
  # tomada de ar do teto
  def Tm(q):
    x,z=q[:,0],q[:,1];a=np.abs(x);k=ss(-.60,-.05,z);al=.074*k*(1-lin(.215,.262,a)**1.5)
    return np.c_[x,yt(x,z)+.004+al,z]
  po=Polygon(arred([(-.262,-.58),(.262,-.58),(.262,.06),(-.262,.06)],[.10,.10,.012,.012]))
  painel('tomada',Tm,po,'carbono',.045,[[(s*.215,.06),(s*.215,-.5)] for s in(1,-1)],folga=0,r=.003,aba=.010)
  # boca: placa preta recuada com divisória
  P=[];xs=np.linspace(-.24,.24,21);z=.045
  V=np.vstack([np.c_[xs,yt(xs,np.full(21,z)),np.full(21,z-.012)],np.c_[xs,Tm(np.c_[xs,np.full(21,z)])[:,1]-.003,np.full(21,z-.012)]]);F=[]
  for i in range(20):F+=[(i,i+1,i+22),(i,i+22,i+21)]
  add(V,F,'preto','boca',None,.3);
  for x in(-.12,0,.12):caixa((x,yt(np.array([x]),np.array([z]))[0]+.038,z-.004),(.006,.066,.03),'carbono','div',.002,None,.3)
  # barras de LED do teto
  for s in(1,-1):
    c=np.array([s*.42,1.865,.225]);caixa(c-[0,0,.022],(.250,.066,.050),'plastico','barra',.010,None,.6);caixa(c+[0,0,.0045],(.232,.050,.006),'refletor','fundoled',.002,None,.5)
    for k in range(4):torno([(0,.006),(.016,.004),(.021,-.002)],'luz','led',c+[(-.087+k*.058),0,.0055],'z',10,.35)
    painel('lente',lambda q,c=c:np.c_[q[:,0],q[:,1],np.full(len(q),c[2]+.013)],box(c[0]-.118,c[1]-.027,c[0]+.118,c[1]+.027),'lente',.2,folga=0,r=.001,aba=.001,dens=.2)
    for k in(-.09,.09):tubo([(c[0]+k,1.79,.19),(c[0]+k,1.84,.198)],.006,'aco','pe',6,dens=.2)
    # antenas
    tubo([(s*.53,1.76,-.55),(s*.53,1.815,-.555)],.014,'preto','base',8,dens=.3);tubo([(s*.53,1.815,-.555),(s*.53,2.12,-.60),(s*.53,2.40,-.70),(s*.53,2.62,-.82)],.0035,'preto','antena',5,dens=.2)
def colunas():
  """colunas que descem do teto até o fim da caçamba, com vão no meio"""
  ini=len(kit.PEC)
  def S(d):
    def f(q):
      z,y=q[:,0],q[:,1];k=(y-YB)/(YR-YB);x=.7175-.150*k+.020*np.sin(np.pi*np.clip(k,0,1))-.012*lin(-1.2,-1.95,z);return np.c_[x+.004-d,y,z]
    return f
  t=np.linspace(0,1,14);z=-.515-1.415*t;y=1.758-.545*t-.045*np.sin(np.pi*t)
  fora=[(-.620,1.150),(-.505,1.745)]+list(zip(z,y))+[(-1.945,1.150)]
  P=Polygon(fora).buffer(-.010).buffer(.010)
  v=Polygon(arred([(-.735,1.268),(-1.420,1.268),(-.690,1.560)],[.035,.045,.045],6))
  painel('coluna',S(0),P.difference(v),'tinta',.07,[],folga=.001,r=.007,aba=.040)
  painel('colunad',S(.040),P.difference(v).buffer(-.006),'preto',.15,folga=0,r=.001,aba=.001,dens=.3,ref=(-1,0,0))
  # tela do vão
  for k in range(6):
    a=-.80-.10*k;yy=1.560-(-.690-a)*(1.560-1.268)/.73-.03
    if yy>1.29:tubo([(S(.02)(np.array([[a,1.262]]))[0]),(S(.02)(np.array([[a,yy]]))[0])],.0045,'aco','tela',5,dens=.2)
  for yy in(1.33,1.40,1.47):
    zf=-.690-(1.560-yy)*.73/.292+.05;zi=-.70-.03*(1.56-yy)/.29;tubo([(S(.02)(np.array([[zi,yy]]))[0]),(S(.02)(np.array([[zf,yy]]))[0])],.0045,'aco','tela',5,dens=.2)
  for zz in(-.75,-1.10,-1.50,-1.88):torno([(0,.004),(.005,.003),(.006,0)],'metal','paraf',S(0)(np.array([[zz,1.215]]))[0]+[.002,0,0],'x',6,.3)
  espelha(ini)
def grade_uv(V,m):
  Q=np.asarray(V).reshape(-1,m,3);a=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q[:,m//2],axis=0),axis=1))];b=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q[len(Q)//2],axis=0),axis=1))]
  return np.stack(np.broadcast_arrays(a[:,None],b[None]),2).reshape(-1,2)
def letras(txt,larg,alt,yc,f,mat='letra',nome='letra',fonte='bc800.ttf'):
  from fontTools.ttLib import TTFont
  from fontTools.pens.recordingPen import DecomposingRecordingPen
  t=TTFont('/home/claude/vq/'+fonte);gs=t.getGlyphSet();cm=t.getBestCmap();x=0;L=[]
  for ch in txt:
    g=cm[ord(ch)];p=DecomposingRecordingPen(gs);gs[g].draw(p);cs=[];c=[]
    for op,a in p.value:
      if op=='moveTo':c=[a[0]]
      elif op=='lineTo':c.append(a[0])
      elif op=='qCurveTo':
        P=[c[-1]]+list(a);ps=P[1:-1];s0=np.array(P[0],float)
        for i,q in enumerate(ps):
          q=np.array(q,float);e=np.array(P[-1],float) if i==len(ps)-1 else (q+np.array(ps[i+1],float))/2
          for k in(.33,.67,1):c.append(tuple((1-k)**2*s0+2*k*(1-k)*q+k*k*e))
          s0=e
      elif op=='curveTo':
        s0=np.array(c[-1],float);A=[np.array(q,float) for q in a]
        for k in(.25,.5,.75,1):c.append(tuple((1-k)**3*s0+3*k*(1-k)**2*A[0]+3*k*k*(1-k)*A[1]+k**3*A[2]))
      elif op in('closePath','endPath'):cs.append(c)
    G_=Polygon()
    for c in cs:G_=G_.symmetric_difference(Polygon(c).buffer(0))
    L.append(affinity.translate(G_,x,0));x+=gs[g].width+18
  ymax=max(l.bounds[3] for l in L if l.bounds[3]<720) if 1 else 700
  for l in L:
    l=affinity.translate(affinity.scale(l,larg/x,alt/700,origin=(0,0)),-larg/2,yc-alt/2).simplify(.0007)
    for q in polys(l):
      e=lambda c:[(np.sign(X)*float(ux(abs(X))),vy(ux(abs(X)),Y)[0]) for X,Y in list(c.coords)[:-1]]
      painel(nome,f,Polygon(e(q.exterior),[e(i) for i in q.interiors]).buffer(0),mat,.2,folga=0,r=.0012,aba=.010,dens=.3)
def cacamba():
  esp=lambda p:affinity.scale(p,-1,1,origin=(0,0))
  # tampa traseira: painel inteiro com rebaixo
  ut=ux(.86,True);D=2*UM
  def Bt(q):
    u=q[:,0];s=np.where(u>UM,-1,1);a=np.where(u>UM,D-u,u);p=B(np.c_[a,q[:,1]]);p[:,0]*=s
    y=p[:,1];k=lin(.86,.83,a*0+np.abs(p[:,0])/.72*.80)  # rebaixo do centro
    c,sh,_=topo(a);r=lin(.0,.02,.60-np.abs(p[:,0]))*lin(0,.02,y-.895)*lin(0,.02,1.105-y)*(q[:,1]>LO);p[:,2]+=.012*r;return p
  us=np.linspace(ut,D-ut,40);pt=Polygon([(ut,-LT),(D-ut,-LT)]+[(x,vy(np.array([min(x,D-x)]),.74)[0]) for x in us[::-1]]).buffer(0)
  def ptz(P):
    Q=reamostra(np.array(P,float),.04);o=[]
    for x,y in Q:a=float(ux(abs(x),True));o.append((a if x>0 else D-a,vy(a,y)[0]))
    return Polygon(o)
  luz=ptz(arred([(.755,.900),(.845,.900),(.845,1.115),(.755,1.115)],.015));lue=ptz(arred([(-.755,.900),(-.845,.900),(-.845,1.115),(-.755,1.115)],.015))
  vi=[]
  for a,b in((.895,1.105),(.915,1.085)):
    x=.60 if a==.895 else .58;r=np.array(ptz([(x,a),(x,b),(-x,b),(-x,a)]).exterior.coords);vi.append(r)
  vi+=[[(ut,0),(D-ut,0)],[(ut,LO),(D-ut,LO)]]
  rec=ptz(arred([(-.27,.60),(.27,.60),(.235,.868),(-.235,.868)],[0,0,.03,.03]))
  painel('fundoesc',lambda q:Bt(q)+[0,0,.05],rec.intersection(pt.buffer(-.002)),'aco',.12,folga=0,r=.001,aba=.002,dens=.5)
  painel('tampa',Bt,pt.difference(luz).difference(lue).difference(rec),'tinta',.055,vi,folga=.003,r=.004,aba=.03)
  fu=lambda rec:(lambda q:Bt(q)+[0,0,rec])
  for P in(luz,lue):
    painel('cxlanterna',fu(.030),P,'preto',.2,folga=0,r=.001,aba=.002,dens=.5);painel('arolant',fu(-.003),P.buffer(-.001).difference(P.buffer(-.010)),'plastico',.06,folga=0,r=.002,aba=.03,dens=.5)
  # trinco
  caixa((0,1.072,-2.128),(.16,.034,.02),'plastico','trinco',.005)
  # caixa da caçamba por dentro: piso, laterais, frente
  y0=.86
  caixa((0,y0,-1.42),(1.40,.012,1.30),'preto','piso',.003,None,.35)
  for s in(1,-1):caixa((s*.722,1.01,-1.42),(.012,.33,1.33),'preto','ladocac',.003,None,.35)
  caixa((0,1.01,-.775),(1.44,.32,.014),'preto','frentecac',.003,None,.35)
  for k in range(7):caixa((-.54+k*.18,y0+.010,-1.42),(.05,.010,1.24),'preto','friso',.004,None,.2)
  # santantônio com travessas
  for s in(1,-1):
    tubo(dobra([(s*.660,.88,-.86),(s*.660,1.28,-.845),(s*.585,1.585,-.815),(0,1.600,-.81)],.13,5),.024,'aco','gaiola',10,dens=.5,tampa=True)
  tubo([(.62,1.36,-.84),(-.62,1.36,-.84)],.018,'aco','gaiola',8,dens=.4)
  tubo([(.57,1.57,-.82),(-.655,1.02,-.86)],.018,'aco','gaiola',8,dens=.4)
  # suporte da luz de freio alta
  caixa((0,1.757,-.640),(.34,.040,.055),'plastico','luzalta',.008,None,.5)
  # macaco, galão, ferramentas e cinta
  tubo([(.50,.90,-1.02),(.50,.90,-1.62)],.045,'vermelho','macaco',12,dens=.4);tubo([(.50,.90,-1.60),(.50,.90,-1.72)],.022,'metal','haste',10,dens=.3)
  caixa((-.50,.94,-1.05),(.26,.15,.24),'aluminio','caixaf',.012,None,.5);caixa((-.50,1.02,-1.05),(.27,.012,.25),'aluminio','tampaf',.004,None,.4)
  for z in(-1.02,-1.90):
    for s in(1,-1):torno([(0,.01),(.018,.008),(.02,0)],'aco','argola',(s*.60,.868,z),'y',10,.2)
def fita(P,larg,esp,mat,nome,dens=.6,cima=(0,1,0)):
  P=np.array(P,float);return tubo(P,1,mat,nome,perfil=[(-larg/2,-esp/2),(larg/2,-esp/2),(larg/2,esp/2),(-larg/2,esp/2)],dens=dens)
def parachoques():
  # ---- dianteiro: chapa dobrada em perfil, contornando a frente ----
  un=uz(1.965);us=np.r_[-np.linspace(un,.0001,26),np.linspace(.0001,un,26)[1:]]
  pr=[(.752,.115),(.750,.012),(.744,-.030),(.726,-.046),(.642,-.046),(.622,-.036),(.556,.050),(.544,.085),(.560,.110)]  # (y, recuo)
  n=Cn(us);n[:,0]*=np.sign(us);c=C(us);c[:,0]*=np.sign(us);alt=1-.55*ss(ux(.70),un,np.abs(us))
  V=[]
  for i in range(len(us)):
    for y,o in pr:yy=.735-(.735-y)*alt[i];p=c[i]+n[i]*o;V.append((p[0],yy,p[1]))
  m=len(pr);F=[]
  for i in range(len(us)-1):
    for k in range(m-1):q=i*m+k;F+=[(q,q+m,q+m+1),(q,q+m+1,q+1)]
  V=np.array(V);F=np.array(F);t=V[F[len(F)//2]];
  if np.cross(t[1]-t[0],t[2]-t[0])[2]<0:F=F[:,::-1]
  add(V,F,'plastico','pchoque',grade_uv(V,m),.8,24)
  # neblina em nicho, entrada central com barras
  for s in(1,-1):
    x=s*.60;c=B(np.array([[s*ux(.60),vy(ux(.60),.80)[0]]]))[0];z=c[2]+.046
    caixa((x,.676,z-.012),(.150,.070,.03),'preto','nicho',.012,R('y',s*7),.5)
    for k in(-.034,.034):
      torno([(0,.0),(.014,.003),(.022,.008)],'refletor','neb',(x+k,.676,z+.004-abs(k)*.0),'z',12,.35,R('y',s*7));torno([(.022,.008),(.026,.010),(.028,.004),(.028,-.01)],'aco','aroneb',(x+k,.676,z+.004),'z',12,.35,R('y',s*7));torno([(0,.006),(.007,.004),(.009,0)],'luz','ledneb',(x+k,.676,z+.005),'z',8,.3,R('y',s*7))
  caixa((0,.676,2.297),(.70,.058,.03),'preto','entrada',.010,None,.5)
  for k in range(3):caixa((0,.658+.018*k,2.312),(.69,.005,.010),'plastico','lamina',.0015,None,.35)
  # protetor de cárter em alumínio com furos e reforços
  def Sk(q):
    x,t=q[:,0],q[:,1];return np.c_[x,.585-.215*t/.62-.010*np.cos(np.pi*np.clip(np.abs(x)/.40,0,1)),2.215-.60*(t/.62)**1.25]
  sk=Polygon(arred([(-.40,0),(.40,0),(.33,.62),(-.33,.62)],.03));fu=[Point(x,t).buffer(.021,quad_segs=3) for t in(.10,.20) for x in(-.24,-.12,0,.12,.24)]
  painel('carter',Sk,sk.difference(unary_union(fu)),'aluminio',.10,folga=0,r=.003,aba=.006,dens=.7,ref=(0,-1,.3))
  for x in(-.30,.30):
    P=Sk(np.array([[x*(1-.16*t/.62),t] for t in np.linspace(.03,.58,7)]));tubo(P+[0,-.006,.006],.007,'aluminio','reforco',6,dens=.3)
  # ganchos
  for s in(1,-1):
    P=[(s*.445,.600,2.22),(s*.445,.600,2.318),(s*.445,.572,2.343),(s*.445,.545,2.318),(s*.445,.545,2.225)];tubo(dobra(P,.025,3),.0105,'vermelho','gancho',8,dens=.4)
  # quebra-mato
  q=dobra([(-.375,.640,2.29),(-.375,.725,2.405),(-.350,1.005,2.405),(.350,1.005,2.405),(.375,.725,2.405),(.375,.640,2.29)],.10,6);tubo(q,.0235,'aco','quebra',10,dens=.6)
  tubo([(-.368,.795,2.405),(.368,.795,2.405)],.016,'aco','quebra',8,dens=.4)
  for s in(1,-1):tubo([(s*.355,.965,2.400),(s*.30,.965,2.275)],.013,'aco','quebra',7,dens=.3);caixa((s*.375,.660,2.302),(.075,.085,.016),'aco','sapata',.004,None,.3)
  # ---- traseiro ----
  un=uz(-1.90);us=np.linspace(un,UM-.0001,20);n=Cn(us);c=C(us);alt=1-.3*ss(uz(-2.0),un,us);V=[];P1=np.r_[c+0,(c[::-1]*[-1,1])];N1=np.r_[n,(n[::-1]*[-1,1])];A1=np.r_[alt,alt[::-1]]
  pr=[(.742,.10),(.735,.03),(.726,.000),(.715,-.022),(.640,-.026),(.625,-.012),(.585,.05),(.590,.08)]
  for p,nn,a in zip(P1,N1,A1):
    for y,o in pr:q=p+nn*o;V.append((q[0],.733-(.733-y)*a,q[1]))
  m=len(pr);F=[]
  for i in range(len(P1)-1):
    for k in range(m-1):q=i*m+k;F+=[(q,q+m,q+m+1),(q,q+m+1,q+1)]
  V=np.array(V);F=np.array(F);t=V[F[len(F)//2]]
  if np.cross(t[1]-t[0],t[2]-t[0])[2]>0:F=F[:,::-1]
  add(V,F,'plastico','pchoquet',grade_uv(V,m),.7,24)
  for s in(1,-1):
    # escape
    x=s*.16;torno([(.041,-.30),(.041,-.02),(.047,-.012),(.049,0),(.047,.004),(.043,.002),(.040,-.03),(.038,-.16),(0,-.16)],'metal','escape',(x,.795,-2.36),'z',18,.6,R('y',180))
    P=[(s*.34,.585,-2.13),(s*.34,.585,-2.20),(s*.34,.560,-2.222),(s*.34,.535,-2.20),(s*.34,.535,-2.13)];tubo(dobra(P,.022,3),.0105,'vermelho','gancho',8,dens=.4)
    # luz de ré
    caixa((s*.62,.680,-2.178),(.12,.036,.014),'refletor','re',.004,None,.4)
def baixo():
  for s in(1,-1):
    # soleira com degrau e tubo de proteção
    P=[(.905,.612),(.915,.600),(.925,.520),(.918,.505),(.820,.455),(.70,.455),(.70,.612)];z=np.linspace(.80,-.80,9);V=[(s*x,y,zz) for zz in z for x,y in P];m=len(P);F=[]
    for i in range(8):
      for k in range(m-1):q=i*m+k;F+=[(q,q+1,q+m+1),(q,q+m+1,q+m)]
    F=np.array(F);V=np.array(V);t=V[F[0]];nn=np.cross(t[1]-t[0],t[2]-t[0]);F=F if nn[0]*s>0 or abs(nn[0])<1e-9 and nn[1]>0 else F[:,::-1]
    # tampa das pontas
    add(V,F,'plastico','soleira',grade_uv(V,m),.6,28)
    caixa((s*.945,.500,0),(.052,.052,1.22),'aco','estribo',.012,None,.5)
    for z in(.42,0,-.42):caixa((s*.875,.490,z),(.11,.030,.05),'aco','apoio',.006,None,.2);caixa((s*.945,.528,z),(.044,.006,.26),'aluminio','piso',.002,None,.3)
    # para-barros
    for z0,z1 in((.752-.02,.752-.012),(-2.110,-2.102)):pass
  # chassi e fundo
  caixa((0,.50,0),(1.36,.05,1.75),'preto','fundo',.01,None,.25);caixa((0,.55,1.42),(.80,.14,1.35),'preto','berco',.02,None,.25);caixa((0,.57,-1.50),(.80,.14,1.05),'preto','bercot',.02,None,.25)
  for s in(1,-1):
    caixa((s*.42,.52,0),(.07,.10,3.9),'aco','longarina',.008,None,.25)
    # parede do cofre e da caixa de roda
    for z,l in((1.42,1.18),(-1.42,1.24)):caixa((s*.612,.82,z),(.012,.36,l),'preto','parede',.003,None,.25)
  caixa((0,.86,1.02),(1.36,.60,.012),'preto','corta',.003,None,.25)
  for s in(1,-1):
    # para-barro: a cor avisa o jogo que balança
    for z in(.722,-2.112):
      p=caixa((s*.965,.50,z),(.235,.30,.006),'borracha','parabarro',.002,None,.5);p['mole']=1
def interior():
  caixa((0,1.075,.66),(1.24,.12,.22),'preto','painel',.035,None,.5);caixa((0,.80,.05),(.20,.30,1.0),'preto','tunel',.03,None,.3)
  caixa((0,.90,-.60),(1.20,.60,.02),'preto','fundocab',.004,None,.3)
  for s in(1,-1):
    # gaiola
    tubo(dobra([(s*.640,.66,.80),(s*.652,1.16,.80),(s*.528,1.700,.200),(s*.528,1.712,-.50),(s*.600,1.20,-.62),(s*.600,.62,-.62)],.09,4),.019,'aco','gaiolai',8,dens=.4)
    tubo([(s*.640,.98,.74),(s*.605,.98,-.60)],.017,'aco','gaiolai',7,dens=.3);tubo([(s*.640,.70,.70),(s*.605,.98,-.60)],.017,'aco','gaiolai',7,dens=.3)
    # banco concha
    x=s*.36
    for q in(1,-1):
      caixa((x+q*.215,.86,-.12),(.030,.20,.42),'preto','banco',.012,None,.3);caixa((x+q*.205,1.18,-.41),(.028,.52,.16),'preto','banco',.012,R('x',-12),.3);caixa((x+q*.155,1.475,-.42),(.030,.17,.18),'preto','orelha',.012,R('x',-8),.3)
    caixa((x,1.16,-.475),(.42,.74,.035),'preto','encosto',.015,R('x',-12),.4)
    for q in(.075,-.075):caixa((x+q,1.30,-.468),(.045,.42,.012),'vermelho','cinto',.003,R('x',-12),.3)
  tubo([(-.528,1.702,.200),(.528,1.702,.200)],.019,'aco','gaiolai',8,dens=.4);tubo([(-.505,1.712,-.50),(.505,1.712,-.50)],.019,'aco','gaiolai',8,dens=.4);tubo([(.50,1.70,-.48),(-.50,1.70,.20)],.017,'aco','gaiolai',7,dens=.3)
def miudezas():
  # retrovisores
  for s in(1,-1):
    c=np.array([s*1.035,1.335,.5105]);
    V=caixa(c,(.165,.112,.085),'plastico','espelho',.028,None,.6,None);caixa(c-[0,0,.042],(.140,.088,.004),'refletor','vidroesp',.004,None,.4)
    tubo(dobra([(s*.71,1.225,.60),(s*.86,1.245,.56),(s*.985,1.295,.515)],.05,4),.012,'plastico','braco',8,dens=.3)
    # maçaneta embutida e dobradiças
    X=lambda z,y:C(uz(np.array([z])))[0,0]-ofs(uz(np.array([z])),np.array([y]))[0]
    xm=X(-.29,1.045);caixa((s*(xm-.001),1.045,-.29),(.012,.046,.150),'preto','nicho',.004,None,.5);caixa((s*(xm+.010),1.052,-.285),(.012,.018,.125),'plastico','macaneta',.005,None,.5)
    for y in(.74,1.02):caixa((s*(X(.60,y)+.004),y,.600),(.012,.060,.040),'plastico','dobradica',.004,None,.3)
    # saída de ar atrás da roda dianteira
    # bocal de combustível
    x=X(-.56,1.02);torno([(0,.010),(.030,.010),(.034,.006),(.046,.005),(.049,0)],'metal','bocal',(s*x,1.02,-.565),'x',18,.6,None if s>0 else R('y',180))
    for k in range(6):a=k*np.pi/3;torno([(0,.003),(.004,.002),(.0045,0)],'aco','pf',(s*(x+.005),1.02+.040*np.sin(a),-.565+.040*np.cos(a)),'x',6,.2,None if s>0 else R('y',180))
