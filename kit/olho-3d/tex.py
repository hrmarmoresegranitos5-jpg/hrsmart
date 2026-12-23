# texturas próprias: íris e esclera
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter as G, map_coordinates as MC
R=np.random.default_rng(5)
def ruido(nt,nr,st,sr):
    a=R.normal(size=(nr,nt)); a=G(a,(sr,st),mode=('nearest','wrap')); return (a-a.mean())/a.std()
nt,nr=2400,300
r=np.linspace(0,1,nr)[:,None]
fib=ruido(nt,nr,2.2,34)*.55+ruido(nt,nr,5,55)*.6+ruido(nt,nr,1.0,18)*.35
onda=ruido(nt,nr,26,26)
cor_a=np.array([.050,.020,.009]);cor_b=np.array([.150,.074,.034]);cor_c=np.array([.27,.155,.075])
m=np.clip(.36+.17*fib+.10*onda,0,1)
col=(r-(.44+.018*ruido(nt,1,30,.1)))  # colarete ondulado
m=m+.17*np.exp(-(col/.075)**2)-.12*np.exp(-((r-.33)/.06)**2)
cri=ruido(nt,nr,11,15); m-=.30*np.clip(cri-1.25,0,1.2)*np.exp(-((r-.56)/.13)**2)
m=np.clip(m,0,1)[...,None]
c=np.where(m<.6,cor_a+(cor_b-cor_a)*(m/.6),cor_b+(cor_c-cor_b)*((m-.6)/.4))
c*=1-.80*np.clip((r[...,None]-.80)/.20,0,1)**1.5
c*=1-.45*np.exp(-((r[...,None]-.33)/.05)**2)
N=1024;y,x=np.mgrid[0:N,0:N];X=(x-N/2+.5)/(N/2);Y=(y-N/2+.5)/(N/2);rr=np.hypot(X,Y);t=(np.arctan2(Y,X)/(2*np.pi)%1)*nt
o=np.stack([MC(c[...,k],[np.clip(rr,0,1)*(nr-1),t],order=1,mode='grid-wrap') for k in range(3)],-1)
borda=.315+.006*np.sin(np.arctan2(Y,X)*7+1)+.004*np.sin(np.arctan2(Y,X)*13)
p=np.clip((rr-borda)/.022,0,1)[...,None];o=o*p+.0015*(1-p)
def srgb(v): v=np.clip(v,0,1);return np.where(v<=.0031308,v*12.92,1.055*v**(1/2.4)-.055)
Image.fromarray((srgb(o)*255).astype('uint8')).save('iris.png')
# esclera: x -1.7..1.7, z -1.2..1.2
W,H=2040,1440;v=Image.new('L',(W,H),0);d=ImageDraw.Draw(v)
import random,math;random.seed(8)
def veia(px,py,an,w,l,f=0):
    pts=[(px,py)]
    for i in range(int(l)):
        an+=random.gauss(0,.24);px+=math.cos(an)*9;py+=math.sin(an)*9;pts.append((px,py))
        if f<3 and random.random()<.045: veia(px,py,an+random.choice([-1,1])*random.uniform(.4,.9),w*.65,l*.5,f+1)
    for i in range(len(pts)-1): d.line([pts[i],pts[i+1]],fill=int(235*(1-i/len(pts)*.75)*min(1,.35+w/4)),width=max(1,round(w)))
for lado in (0,1):
    for i in range(17): veia(120+random.random()*40 if lado==0 else W-140-random.random()*40,H/2+random.gauss(0,180),(0 if lado==0 else math.pi)+random.gauss(0,.22),random.uniform(1,3.0),random.uniform(22,52))
va=np.asarray(v.filter(ImageFilter.GaussianBlur(1.3))).astype(float)/255; vb=np.asarray(v.filter(ImageFilter.GaussianBlur(9))).astype(float)/255
Xs=np.linspace(-1.7,1.7,W)[None,:];Zs=np.linspace(1.2,-1.2,H)[:,None]
base=np.array([.74,.70,.655]);ros=np.array([.60,.27,.22]);n=G(R.normal(size=(H,W)),60);n/=n.std()
k=np.clip((np.abs(Xs+.02)-.72)/.75,0,1)**1.4*.42+.03*n; k=np.clip(k+.0*Zs,0,1)
s=base*(1-k[...,None])+ros*k[...,None]; s=s*(1-.50*va[...,None])+np.array([.50,.075,.06])*(.50*va[...,None]); s=s*(1-.35*vb[...,None])+ros*.35*vb[...,None]
lim=np.clip((np.hypot(Xs,Zs)-.585)/.075,0,1)[...,None];s=s*lim+np.array([.10,.065,.05])*(1-lim)
Image.fromarray((srgb(s)*255).astype('uint8')).save('esclera.png')
