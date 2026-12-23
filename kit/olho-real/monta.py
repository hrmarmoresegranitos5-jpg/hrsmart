import cv2,numpy as np,os
S=1.15;rng=np.random.default_rng(3)
def L_(i): return cv2.imread(f'f/e{i:03d}.png').astype('f4')/255
def pol(p,des=0):
    m=np.zeros(B.shape[:2],'f4');cv2.fillPoly(m,[(np.array(p)*S).astype('i4')],1.)
    return cv2.GaussianBlur(m,(0,0),des) if des else m
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
lum=lambda i:(i@np.array([.114,.587,.299],'f4'))
B=L_(38);H,W=B.shape[:2];Y,X=np.mgrid[0:H,0:W].astype('f4');xd,yd=X/S,Y/S
SOB=[(272,395),(285,310),(330,255),(430,198),(560,196),(700,228),(850,300),(975,415),(990,500),(850,468),(700,415),(560,388),(420,372),(342,392),(330,450),(285,440)]
ms=pol(SOB,9);mo=pol([(330,560),(1050,560),(1080,1000),(330,1000)],25)
def grade(i):
    l=lum(i)[...,None];azul=ss(-.05,.06,(i[...,0]-i[...,2]))[...,None]
    c=np.concatenate([l*.72,l*.85,l*1.05],-1)                       # castanho
    esc=ss(.62,.38,l[...,0])[...,None]
    k=np.clip(ms[...,None]*ss(.80,.55,l[...,0])[...,None]*ss(-.16,-.02,(i[...,0]-i[...,2]))[...,None]+mo[...,None]*azul*esc*.8,0,1)
    o=i*(1-k)+c*k; o=o*(1-ms[...,None]*k*.24)
    o=np.clip(o,0,1);o=o*.8+.2*o*o*(3-2*o);o[...,0]*=.965;o[...,2]*=1.012
    return np.clip(o,0,1)
B=grade(B)
def enche(img,falta,q=6,n=1500):
    a=cv2.resize(img,None,fx=1/q,fy=1/q,interpolation=cv2.INTER_AREA);f=cv2.resize(falta,None,fx=1/q,fy=1/q,interpolation=cv2.INTER_AREA)>.02
    v=(~f).astype('f4')[...,None];o=a*v
    acc=o.copy();w=v.copy()
    for s in(4,10,25,60,140):                                             # chute inicial
        g=cv2.GaussianBlur(a*v,(0,0),s);h=cv2.GaussianBlur(v[...,0],(0,0),s)[...,None];u=np.clip(h*8,0,1)*(1-np.clip(w,0,1));acc+=u*g/np.maximum(h,1e-6);w+=u
    o=a*v+(1-v)*acc/np.maximum(w,1e-6)
    for _ in range(n): o=np.where(f[...,None],cv2.blur(o,(3,3)),a)
    return cv2.resize(o,(W,H),interpolation=cv2.INTER_CUBIC)
def pele_tex(y0,x0,h,w):
    t=B[y0:y0+h,x0:x0+w];t=t-cv2.GaussianBlur(t,(0,0),9);t=np.concatenate([t,t[::-1]],0);t=np.concatenate([t,t[:,::-1]],1);r=np.tile(t,(H//t.shape[0]+1,W//t.shape[1]+1,1));return r[:H,:W]
# ---- sobrancelha ao natural
lado=[(384,150),(371,235),(352,300),(338,360),(327,420),(326,470),(900,470),(1100,470),(1100,150)]
rosto=pol(lado);buraco=(cv2.dilate(pol(SOB),np.ones((23,23)))>0).astype('f4')
fora=(pol([(p[0]+(18 if i<6 else 0),p[1]) for i,p in enumerate(lado)])<.5)*((yd>100)&(yd<520)&(xd<430))
fr=enche(B,np.maximum(buraco,fora.astype('f4')))
chapa=fr+pele_tex(20,560,190,560)
l=lum(B)
nb=cv2.resize(rng.normal(size=(11,11)).astype('f4'),(W,H),interpolation=cv2.INTER_CUBIC)
u=np.clip((xd-290)/680,0,1)
falha=np.clip(.62+.17*nb-.34*np.exp(-((u-.62)/.10)**2)-.22*np.exp(-((u-.30)/.08)**2)-.25*ss(.80,1,u),.10,.95)
cim=np.interp(xd[0],[300,430,560,700,850,980],[250,200,200,232,304,420]);bai=np.interp(xd[0],[300,342,420,560,700,850,980],[430,388,372,386,412,466,498])
v=(yd-cim)/(bai-cim);corpo=ss(.02,.38,v)*ss(1.02,.62,v)                      # bordas ralas, miolo mais cheio
esc=np.clip((lum(chapa)-l)/(lum(chapa)-.12),0,1)                            # quanto cada ponto é pelo
fino=np.clip((cv2.GaussianBlur(l,(0,0),4)-l)*9,0,1)
a=np.clip(esc*(.16+.50*corpo*falha)+fino*.42*(.35+.65*falha),0,1)
a=cv2.GaussianBlur(a.astype('f4'),(0,0),.7)
cor_p=chapa*.0+np.array([.145,.215,.305],'f4')
Aq=chapa*(1-a[...,None])+cor_p*a[...,None]
mb=cv2.GaussianBlur(cv2.erode(buraco,np.ones((9,9))),(0,0),6)*ss(338,400,xd-.12*(yd-300)*0)
A=B*(1-mb[...,None])+Aq*mb[...,None]
# ---- cílios curtos
LX=[430,505,560,640,740,850,990,1060];LY=[742,768,806,820,814,788,754,742]
lin=np.interp(xd[0],LX,LY).astype('f4');lin=cv2.GaussianBlur(lin[None],(0,0),12)[0]
CIL=[(405,800),(490,775),(560,815),(640,829),(740,823),(850,797),(1000,764),(1015,800),(880,860),(815,900),(800,1000),(760,1000),(740,940),(640,945),(570,962),(470,970),(425,900)]
bc=(cv2.dilate(pol(CIL),np.ones((9,9)))>0).astype('f4');bf=np.maximum(bc,((yd>lin-30)&(yd<lin+20)&(xd>440)&(xd<1030)).astype('f4'));cil=enche(B,bf,4,2500)+pele_tex(1250,660,120,260)*.8
sombra=1-.26*np.exp(-np.clip(yd-lin,0,999)/26)*ss(470,600,xd)*ss(1000,900,xd);cil=cil*sombra[...,None]
al=np.clip((lum(cil)-.05-l)/(lum(cil)-.30),0,1)*cv2.GaussianBlur(bc,(0,0),3)
s=.56;dl=np.clip(yd-lin,0,999);inc=np.interp(xd[0],[430,520,640,760,1000],[-1.3,-.85,-.35,-.02,-.1]).astype('f4')
mx=(xd+inc*dl*(1/s-1))*S;my=np.where(yd>lin,lin+dl/s,yd)*S
a2=cv2.remap(al,mx.astype('f4'),my.astype('f4'),cv2.INTER_LINEAR);c2=.80*cv2.remap(B,mx.astype('f4'),my.astype('f4'),cv2.INTER_LINEAR)
ral=np.interp(xd[0]+dl*-inc*.0,np.linspace(400,1050,60),np.clip(rng.normal(.70,.26,60),.15,1)).astype('f4');ral=ral*(1-ss(4,16,dl))*0+np.clip(ral+.5*np.exp(-dl/6),0,1)
a2=(np.clip(a2*1.1,0,1)*ral)[...,None];mc=cv2.GaussianBlur(bc*(yd>lin+1),(0,0),2.5)[...,None]
A=A*(1-mc)+(cil*(1-a2)+c2*a2)*mc
# ---- saída
D='/home/claude/hrsmart/unhas/olho/';u8=lambda i:(np.clip(i,0,1)*255+.5).astype('u1');wp=lambda n,i,q:cv2.imwrite(D+n,u8(i),[cv2.IMWRITE_WEBP_QUALITY,q])
f=lambda n,a,b:ss(0,1,np.minimum((np.arange(n)-3)/a,(n-4-np.arange(n))/b)).astype('f4')
x,y,w,h=276,206,924,960;m=(f(h,24,30)[:,None]*f(w,16,40)[None])[...,None]
wp('antes.webp',A[y:y+h,x:x+w]*m+B[y:y+h,x:x+w]*(1-m),80);
b2=cv2.copyMakeBorder(B,0,280,0,0,cv2.BORDER_REFLECT);g=cv2.GaussianBlur(b2,(0,0),22);k=ss(1520,1640,np.arange(1900,dtype='f4'))[:,None,None];wp('pele.webp',b2*(1-k)+g*k,80)
x,y,w,h=360,510,900,640;m=(f(h,60,70)[:,None]*f(w,40,70)[None])[...,None];pw,ph=720,512
F=list(range(38,60));sh=np.zeros((ph*5,pw*5,3),'f4')
for n,i in enumerate(F):
    q=grade(L_(i));q=q[y:y+h,x:x+w]*m+B[y:y+h,x:x+w]*(1-m)
    sh[n//5*ph:n//5*ph+ph,n%5*pw:n%5*pw+pw]=cv2.resize(q,(pw,ph),interpolation=cv2.INTER_AREA)
wp('abre.webp',sh,72);wp('aberto.webp',q,82);print(len(F),B.shape)
v=B.copy();v[y:y+h,x:x+w]=q
cv2.imwrite('m.jpg',u8(cv2.resize(np.hstack([k[150:1200,230:1300] for k in(A,B,v)]),None,fx=.62,fy=.62,interpolation=cv2.INTER_AREA)))
