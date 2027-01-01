# Trilha e efeitos de cinema, tudo feito por conta (nada de música dos outros). Não roda sozinho: monta_fala.py executa e mistura com a voz.
# m = música, s = efeitos. HIT queda · KICK chute · REL pisada · LAND encaixa · SIT senta (a festa entra) · TX letreiro
import numpy as np,soundfile as sf,subprocess,sys,os
from scipy.signal import resample_poly,butter,sosfilt,fftconvolve
from scipy.ndimage import maximum_filter1d,uniform_filter1d
VOZ=sys.argv[1] if len(sys.argv)>1 else '';OUT=sys.argv[2] if len(sys.argv)>2 else 'som.m4a'
SR=48000;T=float(os.environ.get('T','15.2'));N=int(T*SR);rg=np.random.default_rng(3);P=lambda f:440*2**((f-69)/12)
m=np.zeros((N,2));s=np.zeros((N,2));v=np.zeros(N);tt=lambda d:np.arange(int(d*SR))/SR;nz=lambda d:rg.standard_normal(int(d*SR))
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x);lp=lambda x,a:sosfilt(butter(2,a,'low',fs=SR,output='sos'),x)
def poe(d,t,y,g=1,pan=0):
    i=int(t*SR)
    if i<0:y=y[-i:];i=0
    if i<N:y=y[:N-i];d[i:i+len(y),0]+=y*g*(1-max(0,pan));d[i:i+len(y),1]+=y*g*(1+min(0,pan))
HIT,KICK,REL,LAND,JUMP,SIT,TX=2.12,5.0,6.12,6.85,7.62,8.3,9.62
def boom(f=42,d=1.6,r=.42):t=tt(d);x=np.sin(2*np.pi*(f*t+5*(1-np.exp(-t*22))))*np.exp(-t/r);return np.tanh(2.2*(x+.55*lp(nz(d),900)*np.exp(-t/.10)+.35*bp(nz(d),1500,8000)*np.exp(-t/.03)))
def vup(d,a=300,b=5000,pw=2):
    t=tt(d);u=t/d;return bp(nz(d),a,b)*np.where(u<.75,(u/.75)**pw,((1-u)/.25)**1)
def stab(notes,d,g=1,br=9):
    t=tt(d);e=np.minimum(1,t/.018)*np.clip((d-t)/.10,0,1)*(.55+.45*np.exp(-t/.22));x=0
    for n in notes:
        f=P(n)
        for q in(-.003,0,.003):
            for k in range(1,br):x=x+np.sin(2*np.pi*f*k*(1+q)*t+k*q*900)/k**1.05
    return x*e*.12*g
def tom(f,d=.5):t=tt(d);return np.tanh(1.6*(np.sin(2*np.pi*(f*t+1.6*(1-np.exp(-t*30))))*np.exp(-t/.14)+.25*bp(nz(d),300,3000)*np.exp(-t/.02)))
def sino(f,d=1.4):t=tt(d);return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t/(.5/k))/k for k in(1,2.76,5.4))*np.minimum(1,t/.002)
# 1. voo pelo túnel
from math import isfinite
GY=[-78+i*4.6 for i in range(14)]
for i,y in enumerate(GY):
    q=((y+88)/73)**(1/1.15)
    # io inverso (3q²-2q³ não é usado: curva própria)
    t=1.45*q;poe(s,t-.11,vup(.2,500,7000),.30+.018*i,(-1)**i*.5);poe(s,t-.02,tom(120-3*i,.25),.10)
t=tt(HIT);poe(m,0,np.sin(2*np.pi*(38*t+7*t*t))*(t/HIT)**1.2*.5+lp(nz(HIT)[:len(t)],400+0)*(t/HIT)**2*.6,.5);poe(m,.0,stab([38,45,50],HIT-.25,1,6)*(tt(HIT-.25)/HIT)**1.5,.8)
t=tt(.42);poe(s,HIT-.42,np.sin(2*np.pi*(1700*t-1500*t*t))*(t/.42)**2,.16);poe(s,HIT-.45,vup(.5,400,9000,1.5),.5)
poe(s,HIT,boom(36,2.4,.7),1.1);poe(m,HIT,stab([26,38,45,50,53],1.6),.75)
# 2. tensão
for i in range(12):
    t0=2.75+i*.1875
    if t0<4.55:poe(m,t0,tom(62 if i%4 else 50),.20 if i%4 else .42);poe(m,t0,bp(nz(.05),6000,14000)*np.exp(-tt(.05)/.01),.12,.3)
for i,(a,n) in enumerate([(2.75,[38,50]),(3.5,[38,50,53]),(4.25,[36,48,52])]):poe(m,a,stab(n,.7,.8,7),.42)
poe(s,3.35,sino(P(98),.9),.05)          # brilho nos óculos
poe(m,4.35,vup(.65,300,9000,2),.34);poe(s,4.8,vup(.24,300,5000),.45)
# 3. chute em câmera lenta
poe(s,KICK,boom(52,1.3,.3),1.05);poe(s,KICK,bp(nz(.3),900,7000)*np.exp(-tt(.3)/.045),.7);t=tt(.6);poe(s,KICK+.05,np.sin(2*np.pi*(90*t-45*t*t))*np.exp(-t/.3),.45);poe(s,KICK+.42,vup(.7,250,3500),.38,.5)
for i in range(26):poe(s,KICK+.05+rg.random()*.8,sino(P(rg.integers(92,108)),.25),.018,rg.uniform(-.8,.8))
# 4. pisada, 7 no ar e encaixe
poe(s,REL,boom(60,.8,.18),.75);poe(s,REL+.05,vup(LAND-REL-.05,300,6000,1.2),.5)
for i in range(4):poe(s,REL+.1+i*.16,vup(.14,700,5000),.28,(-1)**i*.4)
poe(s,LAND,boom(38,2,.55),1.1);poe(m,LAND,stab([31,43,50,55,59],1.0),.7)
for i,n in enumerate((79,83,86,91)):poe(s,LAND+.1+i*.09,sino(P(n)),.07,-.6+.4*i)
B=60/128
for i in range(16):poe(m,SIT-16*B/4+i*B/4 if SIT-16*B/4+i*B/4>LAND+.1 else -1e3,bp(nz(.16),400,7000)*np.exp(-tt(.16)/.04),.05+.02*i)
poe(s,JUMP,vup(.5,400,7000,1),.35);poe(m,JUMP-.05,vup(SIT-JUMP+.05,500,10000,2.5),.3)
# 5. festa
poe(s,SIT,boom(44,1.6,.4),.85)
AC=[(31,[55,59,62,67]),(38,[57,62,66,69]),(40,[55,59,64,71]),(36,[55,60,64,67])];b=0;t=SIT
ME=[74,71,74,79, 78,74,69,74, 76,79,83,79, 81,79,78,79]
while t<T-.1:
    r,a=AC[(b//4)%4];fim=t>T-2.0
    if b%4==0:poe(m,t,stab([r,r+12]+a,B*(4.5 if fim else 1.9)),.42);poe(m,t,boom(46,.8,.2),.3)
    if fim:b+=1;t+=B;continue
    if b%4==2:poe(m,t+B/2,stab([r+12]+a,B*1.1),.32)
    x=tt(.3);poe(m,t,np.sin(2*np.pi*(47*x+3.4*(1-np.exp(-x*32))))*np.exp(-x/.11),.55)
    if b%2:poe(m,t,bp(nz(.25),900,7500)*np.exp(-tt(.25)/.06),.30)
    for q in range(4):poe(m,t+q*B/4,bp(nz(.06),7000,15000)*np.exp(-tt(.06)/(.03 if q==2 else .012)),.11,.25);x=tt(.2);poe(m,t+q*B/4,np.tanh(2*np.sin(2*np.pi*P(r+(12 if q==2 else 0))*x))*np.exp(-x/.09)*np.minimum(1,x/.004),.16 if q else .0)
    poe(m,t,sino(P(ME[b%16]),.8),.075,-.25);poe(m,t+B/2,sino(P(ME[b%16]+ (3 if b%2 else 5)),.5),.03,.35)
    b+=1;t+=B
for i in range(3):poe(s,TX+i*.17,tom(85-i*8,.4),.5);poe(s,TX-.12+i*.17,vup(.16,600,8000),.25)
poe(s,TX+1.2,vup(.5,3000,14000,1),.12);poe(s,TX+1.4,sino(P(95),1.4),.05)
for i,(a,x) in enumerate([(.15,-.5),(.6,.5),(1.15,0),(1.75,-.6),(2.3,.6),(2.9,-.3),(3.5,.4),(4.1,-.6),(4.7,.6)]):
    d=1.2;t=tt(d);cr=(rg.random(len(t))<.0022)*rg.random(len(t))*np.exp(-t/.45);t0=SIT+a;x_=tt(.4);poe(s,t0-.4,np.sin(2*np.pi*(900*x_+900*x_*x_))*(x_/.4)**2*.5,.05,x);poe(s,t0,boom(65,.8,.12),.30,x);poe(s,t0+.15,bp(np.convolve(cr,np.exp(-np.arange(90)/18))[:len(t)]*rg.standard_normal(len(t)),2500,12000),.5,x)
# sala grande
ir=nz(1.8)*np.exp(-tt(1.8)/.38);ir=bp(ir,200,6000);ir/=np.sqrt((ir**2).sum())
dry=m*.4+s*.7
for c in(0,1):w=fftconvolve(dry[:,c],np.roll(ir,c*331))[:N];(m if 0 else s)[:,c]+=w*.24
