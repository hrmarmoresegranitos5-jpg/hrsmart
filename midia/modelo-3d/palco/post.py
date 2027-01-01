# Peças do acabamento: letra com sombra e brilho, vinheta e grão.
import cv2,numpy as np,os,math
AQUI=os.path.dirname(os.path.abspath(__file__));KIT=os.environ.get('KIT',os.path.join(AQUI,'../../../kit'))
def _kit(p):   # Archivo do kit no peso pedido
    d=f'/tmp/archivo-{p}.ttf'
    if not os.path.exists(d):
        from fontTools.ttLib import TTFont;from fontTools.varLib.instancer import instantiateVariableFont as fx
        f=TTFont(KIT+'/fontes/archivo.woff2');f.flavor=None;e={a.axisTag:a.defaultValue for a in f['fvar'].axes};e['wght']=p;fx(f,e,inplace=True);f.save(d)
    return d
from PIL import Image,ImageDraw,ImageFont
W,H=1080,1920;FPS=30
cl=lambda x:min(1,max(0,x));p=lambda t,a,b:cl((t-a)/(b-a));out=lambda k:1-(1-k)**3;back=lambda k:1+2.2*(k-1)**3+1.2*(k-1)**2
def word(s,size,font='anton.ttf',ls=0,wght=None,grad=True):
    f=ImageFont.truetype(_kit(wght or 800) if font=='kit' else os.path.join(AQUI,font),size*2)
    w=sum(f.getlength(c)+ls*2 for c in s)-ls*2;a,d=f.getmetrics();im=Image.new('L',(int(w)+80,a+d+80));dr=ImageDraw.Draw(im);x=40
    if ls:
        for c in s:dr.text((x,40),c,255,font=f);x+=f.getlength(c)+ls*2
    else:dr.text((40,40),s,255,font=f)
    bb=im.getbbox();im=im.crop((bb[0]-20,bb[1]-20,bb[2]+20,bb[3]+20)).resize(((bb[2]-bb[0]+40)//2,(bb[3]-bb[1]+40)//2),Image.LANCZOS);m=np.array(im,np.float32)/255
    h=m.shape[0];g=np.linspace(0,1,h)[:,None];sh=1-.20*np.exp(-((g-.56)/.06)**2)-.10*g if grad else np.ones((h,1));return m,(np.ones_like(m)*sh)[...,None]*np.array([1,1,1],np.float32)
def paste(im,m,c,cx,cy,sc,al,sweep=None,shadow=True):
    h,w=m.shape
    if abs(sc-1)>1e-3:
        w2,h2=max(2,int(w*sc)),max(2,int(h*sc));m=cv2.resize(m,(w2,h2),interpolation=cv2.INTER_AREA if sc<1 else cv2.INTER_CUBIC);c=cv2.resize(c,(w2,h2));h,w=h2,w2
    if sweep is not None:
        yy,xx=np.mgrid[:h,:w];b=np.exp(-(((xx+yy*.5)-sweep*(w+h))/55.)**2)[...,None];c=np.clip(c*.93+b*.6,0,1.3)
    M=np.float32([[1,0,cx-w/2],[0,1,cy-h/2]]);mm=cv2.warpAffine(m,M,(W,H));cc=cv2.warpAffine(c.astype(np.float32),M,(W,H))
    if shadow:s=cv2.GaussianBlur(cv2.resize(mm,(W//4,H//4)),(0,0),6);s=cv2.resize(s,(W,H));im*=(1-.75*al*s)[...,None]
    a=(mm*al)[...,None];im*=1-a;im+=cc*a
yy,xx=np.mgrid[:H,:W].astype(np.float32);vig=1-.42*np.clip((((xx/W-.5)/.75)**2+((yy/H-.5)/.72)**2),0,1)**1.6
gL=np.exp(-((xx-330)/430)**2-((yy-660)/470)**2);gB=np.clip((yy-1480)/330,0,1);rg=np.random.default_rng(1);GR=[rg.normal(0,.005,(H,W,1)).astype(np.float32) for _ in range(6)]
