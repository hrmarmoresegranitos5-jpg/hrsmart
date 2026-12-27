# trilha e efeitos próprios, feitos na hora: 128 bpm, tom maior, palmas e corda dedilhada
import numpy as np,json,soundfile as sf,subprocess
from scipy.signal import resample_poly,butter,sosfilt
from scipy.ndimage import maximum_filter1d,uniform_filter1d
SR=48000;J=json.load(open('linha.json'));L=J['L'];T=J['tot'];INI=J['ini'];N=int(T*SR);rg=np.random.default_rng(7)
P=lambda f:440*2**((f-69)/12);bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
def e(n,a,r):t=np.arange(n)/SR;return np.minimum(1,t/a)*np.exp(-t/r)
m=np.zeros((N,2));s=np.zeros((N,2))
def poe(d,t,y,g=1,pan=0):
    i=int(t*SR)
    if i<0 or i>=N:return
    y=y[:N-i];d[i:i+len(y),0]+=y*g*(1-max(0,pan));d[i:i+len(y),1]+=y*g*(1+min(0,pan))
def corda(f,d=.5):
    n=int(d*SR);t=np.arange(n)/SR;return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(5+3.2*k))/k**1.15 for k in range(1,7))*np.minimum(1,t/.002)
def pad(f,d):n=int(d*SR);t=np.arange(n)/SR;return sum(np.sin(2*np.pi*f*(1+x)*t) for x in(-.003,0,.003))*np.minimum(1,t/.05)*np.clip((d-t)/.1,0,1)
B=60/128;bar=4*B
AC=[(43,[67,71,74]),(38,[66,69,74]),(40,[67,71,76]),(36,[67,72,76])] # sol, ré, mi menor, dó
MEL=[[79,None,78,79,83,None,79,None],[78,None,76,78,81,None,78,74],[79,None,78,79,83,None,86,83],[84,None,83,79,76,79,81,83]]
quebra=[(i,i+d) for k,i,d in L if k in('suporte',)]
for b in range(int(T/bar)+1):
    t0=b*bar;r,a=AC[b%4];ult=t0>T-bar*1.1;qb=any(x-.3<t0<y-.4 for x,y in quebra)
    for x in a:poe(m,t0,pad(P(x-12),bar),.022,.2)
    for q in(.5,1.5,2.5,3.5):
        for k,x in enumerate(a):poe(m,t0+q*B,corda(P(x),.3),.07,.35 if k%2 else -.35)
    if b%8>=2 or b%8<1:
        for q,x in enumerate(MEL[b%4]):
            if x:poe(m,t0+q*B/2,corda(P(x),.45),.075,.15)
    if ult:continue
    for q,k in((0,0),(.75,0),(1.5,12),(2,0),(2.75,7),(3.5,12)):
        n=int(.3*SR);t=np.arange(n)/SR;poe(m,t0+q*B,np.tanh(2*np.sin(2*np.pi*P(r+k)*t))*e(n,.004,.14),.16)
    if not qb:
        for q in range(4):n=int(.3*SR);t=np.arange(n)/SR;poe(m,t0+q*B,np.sin(2*np.pi*(49*t+3.4*(1-np.exp(-t*34))))*e(n,.001,.1),.42)
    for q in(1,3):
        for z in(0,.011,.023):n=int(.18*SR);poe(m,t0+q*B+z,bp(rg.standard_normal(n),1100,6800)*e(n,.001,.045),.1)
    for q in range(8):n=int(.07*SR);poe(m,t0+q*B/2,bp(rg.standard_normal(n),7000,15000)*e(n,.001,.035 if q%2 else .012),.1,.3)
m*=np.clip((T-np.arange(N)/SR)/.6,0,1)[:,None]
def sobe(d=.32):n=int(d*SR);t=np.arange(n)/SR;return bp(rg.standard_normal(n),500,7000)*(t/d)**2*np.clip((d-t)/.04,0,1)
def clique():n=int(.07*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*(520*t+900*t*t))*e(n,.002,.018)
def pop():n=int(.14*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*(260*t+2600*t*t))*e(n,.002,.045)
def sino(f,d=1.1):n=int(d*SR);t=np.arange(n)/SR;return (np.sin(2*np.pi*f*t)+.4*np.sin(4.02*np.pi*f*t))*np.exp(-t/.28)*np.minimum(1,t/.003)
def baque():n=int(.6*SR);t=np.arange(n)/SR;return (np.sin(2*np.pi*(45*t+5*(1-np.exp(-t*20))))*np.exp(-t/.17)+.25*bp(rg.standard_normal(n),200,3000)*np.exp(-t/.05))*np.minimum(1,t/.002)
I={k:i for k,i,_ in L}
for k,i,d in L[1:]:poe(s,i-.24,sobe(),.2)
for k,v in J['toques'].items():
    for t,q in v:
        if q=='tap':poe(s,I[k]+t,clique(),.34)
for k,v in J['selos'].items():
    for t in v:poe(s,I[k]+t,pop(),.24);poe(s,I[k]+t+.05,sino(P(91),.6),.06)
for t in J['em']['treina']:poe(s,I['treina']+t,pop(),.3)
for t in(0,.18):poe(s,I['abre']+t,baque(),.45)
for i in range(8):poe(s,I['abre']+.1+i*.05,clique(),.16)
poe(s,I['suporte']+.1,baque(),.35);poe(s,I['suporte']+.55,sino(P(86)),.12)
for t in J['em']['preco']:
    poe(s,I['preco']+t,baque(),.45)
    for q in range(12):poe(s,I['preco']+t+.06+q*.05,clique(),.09)
    poe(s,I['preco']+t+.7,sino(P(91)),.11);poe(s,I['preco']+t+.78,sino(P(95)),.11)
poe(s,I['fim'],baque(),.4);poe(s,I['fim']+J['em']['fim'][0],baque(),.4);poe(s,I['fim']+J['em']['fim'][0]+.05,sino(P(91)),.12)
v=np.zeros(N)
for k,i,d in L:
    y,sr=sf.read(f'vz/{k}.wav');y=resample_poly(y,2,1);y=sosfilt(butter(2,85,'high',fs=SR,output='sos'),y);y=y/np.sqrt(np.mean(y[np.abs(y)>.02]**2))*.13;j=int((i+INI)*SR);v[j:j+len(y)]+=y[:N-j]
v=np.tanh(v*1.5)/1.5
a=uniform_filter1d(maximum_filter1d((np.abs(v)>.012).astype(np.float32),int(.3*SR)),int(.22*SR));m*=(1-.6*a)[:,None];s*=(1-.35*a)[:,None]
x=v[:,None]*1.25+m*.55+s*.6;sf.write('mix.wav',x/np.abs(x).max()*.9,SR)
subprocess.run('ffmpeg -y -loglevel error -i mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=9 -ar 48000 -c:a aac -b:a 160k som.m4a',shell=True,check=True)
r=lambda q:20*np.log10(np.sqrt((q[a>.9]**2).mean())+1e-9);print('voz acima da música, dB',r(v*1.25)-r(m.mean(1)*.55))
