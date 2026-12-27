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
def tecla(f,d=.9):n=int(d*SR);t=np.arange(n)/SR;return (np.sin(2*np.pi*f*t+.9*np.exp(-t/.2)*np.sin(4*np.pi*f*t)))*np.minimum(1,t/.004)*np.exp(-t/.4)*np.clip((d-t)/.06,0,1)
B=60/108;bar=4*B;A1=[(41,[60,63,68,72]),(37,[60,65,68,72]),(44,[59,63,68,70]),(39,[58,63,67,70])];A2=[(37,[60,65,68,72]),(39,[58,63,67,70]),(41,[60,63,68,72]),(36,[58,64,67,70])];AC=A1
for b in range(int(T/bar)+1):
    t0=b*bar;r,a=(A2 if (b//8)%3==2 else A1)[b%4];fim=t0>T-bar*1.3
    for q in((0,.75,2.5) if b%2 else (0,1.5,2.75)):
        for k,x in enumerate(a):poe(m,t0+q*B,tecla(P(x)),.045,.25 if k%2 else -.25)
    if fim:continue
    for q,k in((0,0),(.75,0),(1.5,12),(2.5,0),(3.25,7)):
        n=int(.4*SR);t=np.arange(n)/SR;poe(m,t0+q*B,np.tanh(1.8*np.sin(2*np.pi*P(r+k)*t))*e(n,.005,.18),.15)
    if b>=1:
        for q in range(4):n=int(.3*SR);t=np.arange(n)/SR;poe(m,t0+q*B,np.sin(2*np.pi*(47*t+3*(1-np.exp(-t*32))))*e(n,.002,.1),.36)
        for q in(1,3):n=int(.2*SR);poe(m,t0+q*B,bp(rg.standard_normal(n),1100,6500)*e(n,.001,.05),.13)
        for q in range(8):n=int(.07*SR);poe(m,t0+q*B/2,bp(rg.standard_normal(n),6500,14000)*e(n,.002,.03 if q%2 else .012),.09,.3)
m*=np.minimum(1,np.arange(N)/SR/.15)[:,None]*np.clip((T-np.arange(N)/SR)/1.5,0,1)[:,None]
def sobe():n=int(.45*SR);t=np.arange(n)/SR;return bp(rg.standard_normal(n),600,6500)*(t/.45)**2*np.clip((.45-t)/.05,0,1)
def clique():n=int(.07*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*(520*t+900*t*t))*e(n,.002,.018)
def sino(f,d=1.2):n=int(d*SR);t=np.arange(n)/SR;return (np.sin(2*np.pi*f*t)+.4*np.sin(4.02*np.pi*f*t))*np.exp(-t/.3)*np.minimum(1,t/.003)
def bip():n=int(.11*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*2300*t)*np.clip((.11-t)/.01,0,1)*np.minimum(1,t/.003)
I={k:i for k,i,_ in L}
for k,i,d in L[1:]:poe(s,i-.3,sobe(),.16)
for k,v in J['toques'].items():
    for t,q in v:
        if q=='tap':poe(s,I[k]+t,clique(),.3)
poe(s,I['vende']+1.3,bip(),.16);poe(s,I['troca']+1.7,bip(),.16)
for q in range(26):n=int(.035*SR);poe(s,I['cupom']+1.5+q*.057,bp(rg.standard_normal(n),900,5200)*e(n,.002,.012),.16)
for k,t,f in(('pede',1.35,81),('pede',1.47,88),('chega',.85,83),('chega',.98,88),('chega',4.4,86),('avise',3.6,86),('avalia',4.5,86),('cupom',.75,88),('rede',2.1,86),('orca',6.5,86),('nota',3.4,88),('caixa',3.4,81)):poe(s,I[k]+t,sino(P(f)),.11)
v=np.zeros(N)
for k,i,d in L:
    y,sr=sf.read(f'vz/{k}.wav');y=resample_poly(y,2,1);y=sosfilt(butter(2,85,'high',fs=SR,output='sos'),y);y=y/np.sqrt(np.mean(y[np.abs(y)>.02]**2))*.13;j=int((i+INI)*SR);v[j:j+len(y)]+=y[:N-j]
v=np.tanh(v*1.5)/1.5
a=uniform_filter1d(maximum_filter1d((np.abs(v)>.012).astype(np.float32),int(.3*SR)),int(.22*SR));m*=(1-.62*a)[:,None];s*=(1-.4*a)[:,None]
x=v[:,None]*1.25+m*.6+s*.62;sf.write('mix.wav',x/np.abs(x).max()*.9,SR)
subprocess.run('ffmpeg -y -loglevel error -i mix.wav -af loudnorm=I=-15:TP=-1.5:LRA=9 -ar 48000 -c:a aac -b:a 160k som.m4a',shell=True,check=True)
r=lambda q:20*np.log10(np.sqrt((q[a>.9]**2).mean())+1e-9);print('voz acima da música, dB',r(v*1.25)-r(m.mean(1)*.6))
