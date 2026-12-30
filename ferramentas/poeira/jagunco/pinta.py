import numpy as np,cv2,ctypes,json,sys
from PIL import Image,ImageDraw,ImageFont
W=2048;D=np.load('malha.npz');P,N,U,M,I,ao_v=[D[k] for k in('P','N','U','M','I','ao')];AT=D['atlas'];MATS=list(D['mats']);NO=np.array(D['nomes'])
L=ctypes.CDLL('./ras.so');pos=np.zeros((W*W,3),'f4');nor=np.zeros((W*W,3),'f4');ida=np.full(W*W,-1,'i4');sel=AT[I];f=lambda a:np.ascontiguousarray(a).ctypes.data_as(ctypes.c_void_p)
s3=np.repeat(sel,3);u=U[s3].astype('f4');p=P[s3].astype('f4');n=N[s3].astype('f4');i=I[sel].astype('i4');L.ras(f(u),f(p),f(n),f(i),len(i),W,f(pos),f(nor),f(ida))
V=ida>=0;x,y,z=pos[V].T;nx,ny,nz=(nor[V]/np.maximum(np.linalg.norm(nor[V],axis=1,keepdims=True),1e-6)).T;pc=ida[V];mt=np.array([MATS.index(q) for q in ['tinta']])
matp=np.zeros(len(AT),int)
for k in range(len(AT)):matp[k]=M[I==k][0]
mt=matp[pc];nm=NO[pc];TI=mt==MATS.index('tinta')
ao=cv2.resize(cv2.bilateralFilter(np.load('ao.npy')[::-1].astype('f4').copy(),7,.12,2.),(W,W),interpolation=cv2.INTER_CUBIC).ravel()[V];ao=np.clip(ao,0,1)
print('ocupa',V.mean())
def hexc(h):
  c=np.array([int(h[k:k+2],16) for k in(1,3,5)])/255.;return c
def sm(a,b,t):t=np.clip((t-a)/(b-a),0,1);return t*t*(3-2*t)
rng=np.random.default_rng(5)
def nuvem(e,oct=4,s=0):
  """ruído suave por posição"""
  r=np.zeros(len(x),'f4');a=1.;t=0
  G=np.random.default_rng(s).random((64,64,64)).astype('f4')
  from scipy.ndimage import map_coordinates
  for o in range(oct):
    k=e*2**o;r+=a*map_coordinates(G,[(x*k+7)%63,(y*k+3)%63,(z*k+11)%63],order=1,mode='wrap');t+=a;a*=.55
  return r/t
NZ=nuvem(3.1);NF=nuvem(38,3,1);NG=nuvem(150,2,2)
# ---------- adesivos em vetor: uma arte por lado, projetada ----------
PX=520
F=lambda n,s:ImageFont.truetype({'x':'bc800.ttf','b':'bc700.ttf','m':'bc500.ttf','o':'bo.ttf'}[n],s)
LO=Image.open('f/lonas.png').convert('RGB')
def tela(w,h):return Image.new('RGBA',(int(w*PX),int(h*PX)),(0,0,0,0))
def texto(im,cx,cy,t,alt,cor,fo='x',incl=0,larg=None,ancora='m'):
  """texto com altura de maiúscula em metros"""
  s=4;f=F(fo,200);b=f.getbbox('H');k=alt*PX/(b[3]-b[1])*1.;bb=f.getbbox(t);w,h=bb[2]-bb[0]+40,320;T=Image.new('L',(w+120,h),0);ImageDraw.Draw(T).text((60-bb[0],40-b[1]),t,font=f,fill=255)
  if incl:T=T.transform(T.size,Image.AFFINE,(1,incl,-incl*140,0,1,0),Image.BICUBIC)
  a=k if larg is None else min(k,larg*PX/w);T=T.resize((max(1,int(T.width*a)),max(1,int(T.height*k))),Image.LANCZOS);x0=int(cx*PX-(T.width/2 if ancora=='m' else 60*a));y0=int(cy*PX-(40+(b[3]-b[1])/2)*k)
  im.paste(Image.new('RGBA',T.size,cor+(255,)),(x0,y0),T);return T.width/PX
def ret(im,x0,y0,x1,y1,cor,r=0,inc=0):
  g=Image.new('L',(im.width,im.height),0);d=ImageDraw.Draw(g)
  if inc:d.polygon([(x0*PX+inc*PX,y0*PX),(x1*PX+inc*PX,y0*PX),(x1*PX,y1*PX),(x0*PX,y1*PX)],fill=255)
  else:d.rounded_rectangle([x0*PX,y0*PX,x1*PX,y1*PX],r*PX,fill=255)
  im.paste(Image.new('RGBA',im.size,cor+(255,)),(0,0),g)
def logo(im,cx,cy,larg,qual):
  bx={'hr':(150,28,872,224),'smart':(150,296,880,474),'rally':(0,572,1024,696),'pilao':(40,828,984,966)}[qual];c=LO.crop(bx);h=larg*c.height/c.width;c=c.resize((int(larg*PX),int(h*PX)),Image.LANCZOS);im.paste(c,(int((cx-larg/2)*PX),int((cy-h/2)*PX)));return h
def placa(im,cx,cy,l,num):
  h=l*.86;ret(im,cx-l/2,cy-h/2,cx+l/2,cy+h/2,(20,20,22),.012);e=.006;ret(im,cx-l/2+e,cy-h/2+e,cx+l/2-e,cy+h/2-e,(246,246,244),.008)
  ret(im,cx-l/2+e,cy-h/2+e,cx+l/2-e,cy-h/2+h*.24,(214,48,34),.008);texto(im,cx,cy-h/2+h*.13,'SERTÃO BRUTO RALLY',h*.095,(255,255,255),'x',0,l*.90)
  texto(im,cx,cy+h*.115,str(num),h*.46,(18,18,20),'o',0,l*.9)
def chave(im,cx,cy,r):
  d=ImageDraw.Draw(im);c=lambda x,y:(x*PX,y*PX);d.polygon([c(cx,cy-r),c(cx+r*1.05,cy+r*.8),c(cx-r*1.05,cy+r*.8)],fill=(28,92,200,255),outline=(255,255,255,255));d.polygon([c(cx+r*.12,cy-r*.45),c(cx-r*.30,cy+r*.25),c(cx-.0*r,cy+r*.22),c(cx-r*.12,cy+r*.68),c(cx+r*.32,cy-r*.0),c(cx+r*.02,cy+r*.02)],fill=(214,48,34,255))
def extintor(im,cx,cy,r):
  d=ImageDraw.Draw(im);q=lambda a:[(cx-a)*PX,(cy-a)*PX,(cx+a)*PX,(cy+a)*PX];d.ellipse(q(r),fill=(214,48,34,255));d.ellipse(q(r*.82),fill=(255,255,255,255));texto(im,cx,cy,'E',r*1.05,(214,48,34),'x')
def olha(im,a,b):
  """cor e cobertura da arte nos pontos (metros)"""
  A=np.asarray(im).astype('f4')/255.;A[...,:3]*=A[...,3:];n=len(a);H=-(-n//4096);q=lambda t:np.pad((t*PX-.5).astype('f4'),(0,H*4096-n)).reshape(H,4096);r=cv2.remap(A,q(a),q(b),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=0).reshape(-1,4)[:n];return r
def arte(num,c1,c2,esc,nome,nav,fundo_escuro):
  """devolve cor (linear 0-1 em sRGB) para as chapas pintadas"""
  c1,c2,esc=map(hexc,(c1,c2,esc));C=np.tile(c1,(len(x),1));ax=np.abs(x);lat=np.abs(nx)
  def faixa(m,c):
    nonlocal C;m=m[:,None];C=C*(1-m)+c*m
  aa=.0016
  rampa=lambda d:sm(-aa,aa,d)
  # frente: cor 2 avança em diagonal; atrás: sobe em diagonal até a cabine
  d1=z-(.98-.95*(y-.62));d2=(-z)-(.98-.80*(y-.62))
  # no capô a cor 2 entra pelos lados em ponta
  cima=(nm=='capo')|(nm=='nariz')&(y>1.0)&(ax<.62);d1=np.where(cima,(ax-(.60-.42*np.clip((z-1.05)/.97,0,1)**1.3))*.8,d1)
  cab=np.isin(nm,['cabine','moldporta','teto','costas']);d1=np.where(cab,-1,d1);d2=np.where(cab,-1,d2)
  faixa(rampa(d1),c2);faixa(rampa(d2),c2)
  # filetes: um vão e um risco escuro acompanhando a diagonal, com dentes
  for d in(d1,d2):
    faixa(rampa(d+.060)*rampa(-d-.026)*(~cab),esc)
    faixa(rampa(d+.082)*rampa(-d-.072)*(~cab),c2)
  # estilhaços geométricos junto da diagonal
  g=np.random.default_rng(num)
  for d,sg in((d1,1),(d2,-1)):
    t=y*1.;k=np.floor((y-.55)/.085);ph=(y-.55)/.085-k;am=(np.sin(k*12.9+num)*43758.5)%1*.085;tri=am*(1-np.abs(ph*2-1));faixa(rampa(-d+tri-.0)*rampa(d)*(lat>.35)*0,esc)
  # centro do capô e teto em preto fosco
  meio=(ny>.35)&(z>1.0)&(ax<.7);w=.150+.125*np.clip((2.02-z)/.97,0,1);dm=(w-ax);faixa(rampa(dm)*meio*(y>1.0),esc);faixa(rampa(dm+.022)*rampa(-dm-.010)*meio*(y>1.0),c1 if num!=315 else c2)
  # saia escura embaixo
  faixa(rampa(.688-y-.02*np.sin(z*0))*(lat>.4)*(np.abs(z)<.78),esc)
  fosco=np.zeros(len(x));fosco=np.maximum(fosco,rampa(dm)*meio*(y>1.0))
  # ---- adesivos ----
  claro=(250,250,248);esco=(18,18,20);txt=esco if not fundo_escuro else claro
  for lado in(1,-1):
    im=tela(4.6,1.6);X=lambda zz:2.3-zz*lado;Y=lambda yy:1.95-yy   # x da tela, y da tela
    placa(im,X(.10),Y(.945),.40,num);chave(im,X(.505),Y(1.03),.030);extintor(im,X(.505),Y(.945),.030)
    for k,q in enumerate(('hr','smart')):
      l=.36;xx=X(-.095+(.40 if k else 0)*1.) if 0 else X(.10)+(-.205 if (k==0)==(lado>0) else .205)*1.;h=l*{'hr':.2715,'smart':.2438}[q];ret(im,xx-l/2-.008,Y(.728)-.052,xx+l/2+.008,Y(.728)+.052,(16,24,22) if q=='hr' else (18,20,44),.006);logo(im,xx,Y(.728),l,q)
    # paralama de trás e da frente
    # nomes no alto da porta
    texto(im,X(-.15),Y(1.742),nome.upper(),.026,txt,'b',0,.46);
    A=olha(im,2.3-z*lado,1.95-y);m=(lat>.30)*(x*lado>0);C=C*(1-A[:,3:]*m[:,None])+A[:,:3]*m[:,None]
  im=tela(2.4,1.6);X=lambda a:1.2+a;Y=lambda yy:1.95-yy
  logo(im,X(0),Y(.985),.40,'rally');A=olha(im,1.2+x,1.95-y);m=((nz>.55)&(z>1.9)&(y<1.02)).astype(float);C=C*(1-A[:,3:]*m[:,None])+A[:,:3]*m[:,None]
  im=tela(2.4,1.6);X=lambda a:1.2-a
  texto(im,X(.33),Y(1.010),'JAGUNÇO',.082,claro if num!=301 else esco,'x',.12,.42);placa(im,X(-.40),Y(.990),.215,num);l=.20
  ret(im,X(.435)-l/2-.006,Y(.925)-.031,X(.435)+l/2+.006,Y(.925)+.031,(16,24,22),.005);logo(im,X(.435),Y(.925),l,'hr');ret(im,X(.205)-l/2-.006,Y(.925)-.031,X(.205)+l/2+.006,Y(.925)+.031,(18,20,44),.005);logo(im,X(.205),Y(.925),l,'smart')
  A=olha(im,1.2-x,1.95-y);m=((nz<-.55)&(z<-1.9)).astype(float);C=C*(1-A[:,3:]*m[:,None])+A[:,:3]*m[:,None]
  # cima: número no teto (atrás da tomada não cabe: dos dois lados) e nome da prova no capô
  im=tela(2.4,5.);X=lambda a:1.2+a;Y=lambda zz:2.5+zz
  for s in(1,-1):texto(im,X(s*.41),Y(-.20),str(num),.13,txt,'o',0,.24)
  texto(im,X(0),Y(1.62),str(num),.12,claro,'o',0,.30);logo(im,X(0),Y(1.82),.27,'rally')
  A=olha(im,1.2+x,2.5+z);m=((ny>.6)&(y>1.0)).astype(float);C=C*(1-A[:,3:]*m[:,None])+A[:,:3]*m[:,None];return np.clip(C,0,1),fosco
def faz(num,c1,c2,esc,nome,nav,escuro):
  cor,fosco=arte(num,c1,c2,esc,nome,nav,escuro);rr=np.full(len(x),.355);me=np.zeros(len(x))
  rr=np.where(fosco>.5,.66,rr);rr+=(NZ-.5)*.04
  # poeira nos cantos, embaixo e riscos na borda de baixo
  pob=np.clip(sm(.80,.30,ao)*.38+sm(.86,.62,y)*.30*(NZ+.3),0,.62)*(.55+.9*(NF-.35));pob=np.clip(pob,0,.55);po=hexc('#8a5a3c')
  def dif(nomes):return np.isin(nm,nomes)
  pl=(mt==MATS.index('plastico'))|(mt==MATS.index('preto'));base=np.where(pl[:,None],np.array([.115,.117,.122])*(1+.35*(NG[:,None]-.5)),cor);rr=np.where(pl,.66+.1*(NF-.5),rr)
  al=mt==MATS.index('aluminio');base=np.where(al[:,None],np.array([.60,.60,.61])*(1+.18*(NF[:,None]-.5)),base);rr=np.where(al,.42+.25*(NF-.5),rr);me=np.where(al,1,me)
  ac=mt==MATS.index('aco');base=np.where(ac[:,None],np.array([.17,.17,.18]),base);rr=np.where(ac,.5,rr);me=np.where(ac,1,me)
  # carbono: trama de verdade
  ca=mt==MATS.index('carbono');a=np.floor(x/.007);b=np.floor(z/.007);tr=((a+b)%4<2)*1.;base=np.where(ca[:,None],(np.array([.085,.087,.092])*(1+.55*(tr[:,None]-.5))),base);rr=np.where(ca,.30,rr)
  # adesivo do para-brisa
  ad=mt==MATS.index('adesivo');im=Image.new('RGBA',(int(1.2*PX),int(.5*PX)),(14,28,24,255));cy=.25
  yy=y;q0=1.176+(1.752-1.176)*.5035/.62;h=(yy-q0)/.0929*.1
  texto(im,.262,cy,'PILÃO ARCADO',.028,(224,186,96),'x',0,.24);logo(im,.60,cy,.30,'hr');texto(im,.94,cy,'HR SMART',.030,(224,186,96),'x',0,.24)
  A=olha(im,.60+x,.25-(yy-q0)*1.12);base=np.where(ad[:,None],A[:,:3],base);rr=np.where(ad,.35,rr)
  # nome da cidade na soleira
  for lado in(1,-1):
    im=tela(2.,.4);texto(im,1.,.2,'PILÃO ARCADO · BAHIA',.036,(236,236,232),'x',.12);A=olha(im,1.-z*lado,.2-(y-.565));m=(nm=='soleira')*(x*lado>0)*(np.abs(nx)>.5);base=base*(1-A[:,3:]*m[:,None])+A[:,:3]*m[:,None]
  base=base*(1-pob[:,None])+po*pob[:,None];rr=rr*(1-pob)+.9*pob;me=np.where(pob>.3,0,me)
  s=np.clip(ao,0,1)**1.15*.86+.14;base=base*np.clip(s,0,1)[:,None]
  img=np.zeros((W*W,3),'f4');img[V]=base;img=img.reshape(W,W,3);R=np.zeros(W*W,'f4');R[V]=np.clip(rr,.04,1)*.45+.5*(me>.5);R=R.reshape(W,W)
  # relevo miúdo: grão do plástico, trama, casca de laranja, solda e parafuso da chapa
  hh=np.zeros(W*W,'f4');alt=np.where(pl,(NG-.5)*.00055,np.where(ca,tr*.00018,np.where(al|ac,(NG-.5)*.0002,0.)));hh[V]=alt;hh=hh.reshape(W,W);VV=V.reshape(W,W);gx=np.zeros_like(hh);gy=np.zeros_like(hh)
  gx[:,1:-1]=(hh[:,2:]-hh[:,:-2])/2*(VV[:,2:]&VV[:,:-2]);gy[1:-1]=(hh[2:]-hh[:-2])/2*(VV[2:]&VV[:-2]);esc_=TEX;nxp=np.clip(-gx*esc_,-.6,.6);nyp=np.clip(-gy*esc_,-.6,.6)
  px=np.dstack([nxp*.5+.5,nyp*.5+.5,R])
  # amostras de material no alto
  SW={'tinta':(.8,.8,.8,.36,0),'adesivo':(.1,.1,.1,.4,0),'plastico':(.105,.107,.112,.62,0),'preto':(.040,.040,.042,.88,0),'metal':(.74,.74,.75,.24,1),'aco':(.20,.20,.21,.46,1),'vidro':(1,1,1,.1,0),'borracha':(.10,.085,.075,.92,0),'luz':(1,.99,.94,.25,0),'vermelho':(.72,.10,.06,.38,0),'aluminio':(.66,.66,.67,.36,1),'carbono':(.09,.09,.1,.3,0),'lente':(1,1,1,.1,0),'refletor':(.86,.86,.88,.14,1),'letra':(.93,.93,.94,.22,1)}
  n=len(MATS)
  for k,m in enumerate(MATS):
    a,b=int((k/n*.95+.01)*W),int(((k+1)/n*.95+.01)*W);g=1+(np.random.default_rng(k).random((36,b-a,1))-.5)*.10;c=SW[m];img[:36,a:b]=np.array(c[:3])*g;px[:36,a:b]=(.5,.5,c[3]*.45+.5*c[4])
  return dil(np.clip(img,0,1),VV),dil(np.clip(px,0,1),VV,1)
def dil(im,VV,neu=0):
  """estica as bordas para não aparecer costura de longe"""
  m=VV.copy();m[:36]=1;a=(im*255+.5).astype('u1');
  if neu:a[~m]=(128,128,60)
  k=np.ones((3,3),'u1')
  for _ in range(8):
    nb=cv2.dilate(a*m[...,None].astype('u1'),k);nv=cv2.dilate(m.astype('u1'),k).astype(bool)&~m;a[nv]=nb[nv];m|=nv
  if not neu:a[~m]=(60,50,45)
  return a
# metros por pixel médio do atlas
t=sel.nonzero()[0];a3=P.reshape(-1,3,3)[t];u3=U.reshape(-1,3,2)[t];A3=.5*np.linalg.norm(np.cross(a3[:,1]-a3[:,0],a3[:,2]-a3[:,0]),axis=1).sum();e1=u3[:,1]-u3[:,0];e2=u3[:,2]-u3[:,0];AU=.5*np.abs(e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0]).sum();TEX=W*np.sqrt(AU/A3);print('pixels por metro',TEX)
CARROS={303:('#f1f1ef','#b80c18','#15161a','Heitor Canudos · Beto Amaral','',0),301:('#b80c18','#f1f1ef','#15161a','Vicente Canudos · Kléber Nunes','',1),315:('#23272f','#f05c00','#0f1013','Armando Prado · Rafa Coutinho','',1)}
if __name__=='__main__':
  for n in [int(q) for q in sys.argv[1:]] or CARROS:
    c,p=faz(n,*CARROS[n]);Image.fromarray(c).save(f'cor{n}.png')
    if n==303:Image.fromarray(p).save('px.png')
