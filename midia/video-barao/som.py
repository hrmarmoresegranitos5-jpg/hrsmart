import numpy as np,json,soundfile as sf,subprocess
from scipy.signal import resample_poly,butter,sosfilt
from scipy.ndimage import maximum_filter1d,uniform_filter1d
SR=48000;J=json.load(open('linha.json'));L=J['L'];T=J['tot'];INI=J['ini'];N=int(T*SR);rg=np.random.default_rng(3)
P=lambda f:440*2**((f-69)/12)
def bp(x,a,b):return sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
def e(n,a,r):t=np.arange(n)/SR;return np.minimum(1,t/a)*np.exp(-t/r)
m=np.zeros((N,2));s=np.zeros((N,2))
def poe(d,t,y,g=1,pan=0):
    i=int(t*SR)
    if i<0 or i>=N:return
    y=y[:N-i];d[i:i+len(y),0]+=y*g*(1-max(0,pan));d[i:i+len(y),1]+=y*g*(1+min(0,pan))
def rhodes(f,d=1.1,v=1):
    n=int(d*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*f*t+1.1*v*np.exp(-t/.25)*np.sin(2*np.pi*f*t)+.18*np.exp(-t/.06)*np.sin(2*np.pi*14*f*t))*np.minimum(1,t/.004)*np.exp(-t/.55)*np.clip((d-t)/.06,0,1)
B=60/100;bar=4*B
AC=[(38,[60,64,65,69]),(43,[59,62,65,69]),(36,[59,62,64,67]),(45,[58,61,64,67])]  # Dm7 G7 C7M A7: samba-lounge
nb=int(T/bar)+1;capit=[i for k,i,_ in L if k in('mesas','cozinha','caixa','dono')]
for b in range(nb):
    t0=b*bar;r,a=AC[b%4];fim=t0>T-bar*1.4
    for q in((0,1.5,2.5) if b%2 else (0,1.5,3)):
        for x in a:poe(m,t0+q*B+rg.uniform(0,.008),rhodes(P(x),.95),.052,.2 if x%2 else -.2)
    if fim:continue
    for q,k in((0,0),(1.5,7),(2,0),(3.5,7 if b%4!=3 else 1)):
        n=int(.5*SR);t=np.arange(n)/SR;poe(m,t0+q*B,np.tanh(1.5*(np.sin(2*np.pi*P(r+k)*t)+.25*np.sin(4*np.pi*P(r+k)*t)))*e(n,.006,.24),.17)
    if b>=1:
        for q in range(4):
            n=int(.28*SR);t=np.arange(n)/SR;poe(m,t0+q*B,np.sin(2*np.pi*(46*t+7*(1-np.exp(-t*30))/3))*e(n,.002,.1),.34)
        for q in(.75,1.5,2.75,3.5):n=int(.09*SR);t=np.arange(n)/SR;poe(m,t0+q*B,(np.sin(2*np.pi*1750*t)+.5*np.sin(2*np.pi*2600*t))*e(n,.001,.014),.07,-.3)
        for q in range(16):n=int(.06*SR);poe(m,t0+q*B/4,bp(rg.standard_normal(n),5500,13000)*e(n,.006,.016),(.1 if q%4==0 else .055),.35)
    if b%4 in(1,3):
        for q,x in((0,76),(.75,74),(1.5,72),(2.5,69)) if b%4==1 else ((0,72),(.5,74),(1.5,76),(2.25,79)):poe(m,t0+q*B,rhodes(P(x),.8,1.6),.05,.4)
m*=np.minimum(1,np.arange(N)/SR/.3)[:,None]*np.clip((T-np.arange(N)/SR)/1.6,0,1)[:,None]
def sobe():n=int(.45*SR);t=np.arange(n)/SR;return bp(rg.standard_normal(n),600,6500)*(t/.45)**2*np.clip((.45-t)/.05,0,1)
def clique():n=int(.07*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*(520*t+900*t*t))*e(n,.002,.018)
def sino(f,d=1.2):n=int(d*SR);t=np.arange(n)/SR;return (np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*2.01*f*t))*np.exp(-t/.32)*np.minimum(1,t/.003)
def vidro():
    n=int(1.3*SR);t=np.arange(n)/SR;return sum(g*np.sin(2*np.pi*f*t)*np.exp(-t/d) for f,g,d in((2130,1,.32),(3390,.7,.22),(4870,.45,.14),(6240,.3,.08)))*np.minimum(1,t/.001)+.5*bp(rg.standard_normal(n),2500,9000)*np.exp(-t/.02)
def serve(d):n=int(d*SR);t=np.arange(n)/SR;x=bp(rg.standard_normal(n),300,2400)+.6*bp(rg.standard_normal(n),4000,11000);return x*np.minimum(1,t/.25)*np.clip((d-t)/.6,0,1)*(1+.35*np.sin(2*np.pi*9*t+2*np.sin(2*np.pi*1.7*t)))
I={k:i for k,i,_ in L}
for k,i,d in L[1:]:poe(s,i-.3,sobe(),.2 if i in capit or k=='qr' else .11)
for i in capit:poe(s,i+.1,sino(P(81)),.07)
poe(s,I['abre']+.05,serve(2.6),.11);poe(s,I['qr']+4.1,serve(2.2),.09);poe(s,I['foto']+1.2,serve(3),.08)
poe(s,I['qr']+3.4,sino(P(88),.5),.1)
for k,v in J['toques'].items():
    for t,q in v:
        if q=='tap':poe(s,I[k]+t,clique(),.3)
for q in(1.75,1.9,2.05):poe(s,I['pede']+q,clique(),.1)
for q in(1.7,1.9):poe(s,I['muda']+q,clique(),.1)
poe(s,I['pede']+3.25,vidro(),.13);poe(s,I['fim']+.55,vidro(),.15)
poe(s,I['mesas']+5.3,sino(P(83)),.12);poe(s,I['mesas']+5.45,sino(P(88)),.12);poe(s,I['mesas']+6.6,sino(P(86)),.1)
poe(s,I['lanca']+6,sino(P(86)),.12);poe(s,I['cozinha']+5.1,sino(P(86)),.13);poe(s,I['caixa']+6.7,sino(P(90)),.1);poe(s,I['parte']+1.8,sino(P(83)),.1)
v=np.zeros(N)
for k,i,d in L:
    y,sr=sf.read(f'vz/{k}.wav');y=resample_poly(y,2,1);y=sosfilt(butter(2,85,'high',fs=SR,output='sos'),y);y=y/np.sqrt(np.mean(y[np.abs(y)>.02]**2))*.13;j=int((i+INI)*SR);v[j:j+len(y)]+=y[:N-j]
v=np.tanh(v*1.5)/1.5
a=uniform_filter1d(maximum_filter1d((np.abs(v)>.012).astype(np.float32),int(.3*SR)),int(.22*SR));m*=(1-.6*a)[:,None];s*=(1-.4*a)[:,None]
x=v[:,None]*1.25+m*.62+s*.62;sf.write('mix.wav',x/np.abs(x).max()*.9,SR)
subprocess.run('ffmpeg -y -loglevel error -i mix.wav -af loudnorm=I=-15:TP=-1.5:LRA=9 -ar 48000 -c:a aac -b:a 160k som.m4a',shell=True,check=True)
r=lambda q:20*np.log10(np.sqrt((q[a>.9]**2).mean())+1e-9)
print('voz acima da música, dB',r(v*1.25)-r(m.mean(1)*.62))
