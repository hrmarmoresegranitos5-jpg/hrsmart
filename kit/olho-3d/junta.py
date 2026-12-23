import cv2,numpy as np,os
import cor as K
class Z:
    def normal(self,*a): return np.zeros(a[2],'f4')
np.random.default_rng=lambda s:Z()
D='/home/claude/hrsmart/unhas/olho/';os.makedirs(D,exist_ok=True)
base=K.cor(cv2.imread('q/base.png')).astype('f4')
ab=K.cor(cv2.imread('q/r1.000.png')).astype('f4');t=np.clip((np.arange(780)-640)/130,0,1)[:,None,None];t=t*t*(3-2*t);base[:780]=ab*(1-t)+base[:780]*t
x,y,w,h=180,258,621,390
f=lambda n,a,b:np.minimum(np.clip((np.arange(n)-3)/a,0,1),np.clip((n-4-np.arange(n))/b,0,1))
m=(f(h,34,50)[:,None]*f(w,34,40)[None,:]).astype('f4');m=(m*m*(3-2*m))[...,None]
S=np.zeros((h*6,w*5,3),'uint8')
for i in range(29):
    q=K.cor(cv2.imread(f'q/s{i:02d}.png'))[y:y+h,x:x+w].astype('f4')
    if i==0: print('dif',np.abs(q-base[y:y+h,x:x+w]).mean())
    r=q*m+base[y:y+h,x:x+w]*(1-m);r=np.clip(r+.5,0,255).astype('uint8');S[i//5*h:i//5*h+h,i%5*w:i%5*w+w]=r
    if i==0: base[y:y+h,x:x+w]=r
cv2.imwrite(D+'pele.webp',base.astype('uint8'),[cv2.IMWRITE_WEBP_QUALITY,84]);cv2.imwrite(D+'abre.webp',S,[cv2.IMWRITE_WEBP_QUALITY,76])
# antes do trabalho (olho fechado)
x,y,w,h=96,96,772,552
q=K.cor(cv2.imread('q/antes.png'))[y:y+h,x:x+w].astype('f4')
m=(f(h,16,60)[:,None]*f(w,24,24)[None,:]).astype('f4');m=(m*m*(3-2*m))[...,None]
cv2.imwrite(D+'antes.webp',(q*m+base[y:y+h,x:x+w]*(1-m)+.5).astype('uint8'),[cv2.IMWRITE_WEBP_QUALITY,84])
