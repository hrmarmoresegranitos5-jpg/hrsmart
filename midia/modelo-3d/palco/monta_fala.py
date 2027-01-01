# Junta tudo: abertura + ele falando (boca acertada com a voz) + final. Legenda por pedaço, trilha, letreiro, som no padrão HR.
# Uso: python3 monta_fala.py voz/ (ou voz.wav) s 9.5,20 = quadros prontos · a = som · v 0 1 saida.mp4 = imagem · tudo = vídeo pronto em video.mp4
import sys,json,re,subprocess,os,glob;import numpy as np,cv2,soundfile as sf
AQUI=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,AQUI)
import post,voz;from post import W,H,word,paste,p,out,vig,gL,gB,GR,back
from scipy.signal import resample_poly,butter,sosfilt
R=json.load(open('roteiro.json'));IDS=[f['id'] for f in R['falas']];TXT={f['id']:f['texto'] for f in R['falas']}
VW=sys.argv[1];MODO=sys.argv[2];SR=48000;FPS=30
WD=[word(x,250) for x in R['letreiro']];BC=word(R['marca'],104,ls=5);MM=word(R['submarca'],34,'kit',6,700,False);COR=np.array(R.get('destaque',(1,.006,.012)),np.float32)*.9
_s,_w=voz.falas(VW,IDS);SOM=dict(zip(IDS,_s));PAL=dict(zip(IDS,_w or [None]*len(IDS)));DU={i:len(SOM[i])/SR for i in IDS}
# ---- hora de cada fala. Abertura presa aos golpes: 2.12 queda, 5.0 chute, 6.85 encaixa, 8.3 senta
T8=8.72;A=R['abertura'];ini={A[0]:2.42};ini[A[1]]=2.42+DU[A[0]]+.06;ini[A[2]]=6.15
if ini[A[1]]+DU[A[1]]>5.35:ini[A[0]]=max(1.7,5.35-DU[A[1]]-.06-DU[A[0]]);ini[A[1]]=ini[A[0]]+DU[A[0]]+.06
t=max(T8,ini[A[2]]+DU[A[2]]+.05);T8=t;cen=[]
for sh,ls in R['cenas']:
    t0=t;t+=.25 if not cen else .13
    for i,q in enumerate(ls):t+=.15 if i else 0;ini[q]=t;t+=DU[q]
    t+=.28;cen.append((sh,t0,t))
TF=t;t+=.28
for q in R['fim']:ini[q]=t;t+=DU[q]+.18
T=max(t+.8,TF+4.6);NT=int(T*FPS);at=[ini[i] for i in IDS];VZ=[SOM[i] for i in IDS];D=[DU[i] for i in IDS]
env=np.zeros(NT+2)
for a,v in zip(at,VZ):
    for f in range(int(a*FPS),min(NT,int((a+len(v)/SR)*FPS)+1)):
        j=int((f/FPS-a)*SR);x=v[max(0,j-600):j+1000];env[f]=np.sqrt((x**2).mean()) if len(x) else 0
env=np.clip((env-.02)/.17,0,1)**.75;env=np.convolve(env,[.2,.6,.2],'same')
CAP=[]
for q in IDS:
    if q in R['fim']:continue   # no fim o letreiro já diz
    ps=TXT[q].split('|');co=voz.inicios(TXT[q],PAL[q],DU[q])+[DU[q]+.12]
    for j,x in enumerate(ps):CAP.append((ini[q]+co[j],ini[q]+co[j+1],x))
CI={q:word(q,58,'kit',0,800,False) for _,_,q in CAP}
info={sh:json.load(open(f'fl/{sh}.json')) for sh in('s1','s2','s3','s4') if os.path.exists(f'fl/{sh}.json')}
import glob
QF={sh:np.array(sorted(int(x[-8:-4]) for x in glob.glob(f'fl/{sh}_*.png'))) for sh in('s1','s2','s3','s4')}
def boca(im,q,o):
    cx,cy,ux,uy,vx,vy=[a*b for a,b in zip(q,(W,H,W,H,W,H))];L=abs(vy)*1.5+4;x0,x1,y0,y1=[int(v) for v in(max(0,cx-L),min(W,cx+L),max(0,cy-L*.4),min(H,cy+L))]
    if x1-x0<4 or y1-y0<4:return im
    yy,xx=np.mgrid[y0:y1,x0:x1].astype(np.float32);dx,dy=xx-cx,yy-cy;de=ux*vy-uy*vx;u=(dx*vy-dy*vx)/de;v=(ux*dy-uy*dx)/de
    d=(.27*o-.105*max(0,1-o*3.5))*np.exp(-(u/.50)**4);a,b,c=.02,.14,.84;b2=b+d
    s=np.where(v<a,v,np.where(v<b2,a+(v-a)*(b-a)/(b2-a),np.where(v<c,b+(v-b2)*(c-b)/(c-b2),v)))-v
    im=im.copy();im[y0:y1,x0:x1]=cv2.remap(im,(xx+s*vx).astype(np.float32),(yy+s*vy).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);return im
def ler(pth):return cv2.imread(pth).astype(np.float32)/255
_dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);_c={}
def par(a,b):
    if (a,b) not in _c:
        _c.clear();A,B=cv2.imread(a),cv2.imread(b);g=[cv2.cvtColor(x,cv2.COLOR_BGR2GRAY) for x in(A,B)];_c[(a,b)]=(A.astype(np.float32)/255,B.astype(np.float32)/255,_dis.calc(g[0],g[1],None),_dis.calc(g[1],g[0],None))
    return _c[(a,b)]
def meio(a,b,u):
    A,B,F1,F2=par(a,b)
    if u<.02:return A
    h,w=A.shape[:2];yy,xx=np.mgrid[:h,:w].astype(np.float32);R=lambda I,F,k:cv2.remap(I,xx-F[...,0]*k,yy-F[...,1]*k,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    a1,b1=R(A,F1,u),R(B,F2,1-u);dif=np.abs(a1-b1).max(2,keepdims=True);k=u+(float(u>.5)-u)*np.clip(dif*6-.4,0,1);return a1*(1-k)+b1*k
def cena(f):
    t=f/FPS
    if t<T8:i=int(t*30);return ler(f'fr/{min(i,261):04d}.png'),None,i/30
    for sh,a,b in cen:
        if a<=t<b:
            fs=QF[sh];n=fs[-1]+1;k=(t-a)*30;L_=(b-a)*30;k=k*(n-1)/L_ if L_>n-1 else k;j=max(1,int(np.searchsorted(fs,k,'right')));j=min(j,len(fs)-1);i0,i1=int(fs[j-1]),int(fs[j]);u=float(np.clip((k-i0)/(i1-i0),0,1))
            A=meio(f'fl/{sh}_{i0:04d}.png',f'fl/{sh}_{i1:04d}.png',u);return A,np.array(info[sh][str(i0)])*(1-u)+np.array(info[sh][str(i1)])*u,99
    k=min(467.,300+(t-TF)*30);i=int(k)//2*2;i=min(i,466);j=i+2 if i<466 else 467
    return meio(f'fr/{i:04d}.png',f'fr/{j:04d}.png',min(1,(k-i)/(j-i))),None,99
def quadro(f):
    t=f/FPS;a,q,ti=cena(f);im=cv2.resize(a,(W,H),interpolation=cv2.INTER_LANCZOS4);im=np.clip(im+.55*(im-cv2.GaussianBlur(im,(0,0),1.6)),0,1)
    if q is not None:im=boca(im,q,float(env[f]))
    s=cv2.resize(im,(270,480),interpolation=cv2.INTER_AREA);lum=s.max(2,keepdims=True);sat=lum-s.min(2,keepdims=True);b=s*np.clip((lum-.86)/.14+(sat>.5)*(lum>.8)*.5,0,1);bl=cv2.GaussianBlur(b,(0,0),3)*.22+cv2.GaussianBlur(b,(0,0),12)*.24+cv2.GaussianBlur(b,(0,0),36)*.15;bl=cv2.resize(bl,(W,H),interpolation=cv2.INTER_CUBIC);im=np.clip(1-(1-im)*(1-np.clip(bl,0,1)),0,1)
    im=(np.clip((im-.012)*1.03,0,1)*vig[...,None])[...,::-1].copy();TX=TF+.12
    if t>=TF-.1:
        k=out(p(t,TX-.2,TX+.5));im*=(1-.62*k*gL)[...,None];im*=(1-.55*k*gB)[...,None]
        for i,(m,c) in enumerate(WD):
            t0=TX+i*.2;g=p(t,t0,t0+.28)
            if g>0:sw=p(t,TX+1.3+i*.12,TX+2.1+i*.12);paste(im,m,c,64+(m.shape[1]-20)/2,425+i*248,1.9-.9*back(g)+.012*p(t,TX+.6,TX+5),min(1,g*2.5),sw if 0<sw<1 else None)
        g=p(t,TX+1.1,TX+1.55)
        if g>0:
            paste(im,*BC,W/2,1700+26*(1-out(g)),1,g);paste(im,*MM,W/2,1796+26*(1-out(g)),1,g);lw=int(130*out(g));h2=MM[0].shape[1]/2+8
            for x0 in(W/2-h2-lw,W/2+h2):im[1794:1798,int(x0):int(x0+lw)]=COR*g+im[1794:1798,int(x0):int(x0+lw)]*(1-g)
    for a0,b0,c in CAP:
        if a0<=t<b0:
            m,cc=CI[c];g=out(p(t,a0,a0+.12));fit=min(1,960/m.shape[1]);h,w=m.shape[0]*fit,m.shape[1]*fit;Y=1545
            hh,ww=int(h/2+16),int(w/2+22);im[Y-hh:Y+hh,W//2-ww:W//2+ww]*=1-.55*g;paste(im,m,cc,W/2,Y,fit*(.92+.08*g),g)
    for tk,am in((2.12,.22),(5.0,.2),(6.85,.35),(8.3,.22),(TX,.18)):
        if tk<=t<tk+.16:im+=am*(1-(t-tk)/.16)
    for _,a0,_ in cen:
        if a0<=t<a0+.12:im+=.10*(1-(t-a0)/.12)
    im*=p(t,-.15,.10);im+=GR[f%6];return (np.clip(im,0,1)*255+.5).astype(np.uint8)
print('falas',{k:round(v,2) for k,v in ini.items()},'cenas',[(c,round(a,1),round(b,1)) for c,a,b in cen],'total',round(T,2),flush=True)
if MODO=='s':
    for f in map(float,sys.argv[3].split(',')):cv2.imwrite(f'd_{f}.jpg',quadro(int(f*FPS))[...,::-1],[1,92])
elif MODO=='v':
    a,b=[int(NT*float(x)) for x in sys.argv[3:5]];ff=subprocess.Popen(f'ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r 30 -i - -c:v libx264 -b:v 9M -maxrate 14M -bufsize 20M -preset fast -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 {sys.argv[5]}',shell=True,stdin=subprocess.PIPE)
    for f in range(a,b):ff.stdin.write(quadro(f).tobytes())
    ff.stdin.close();ff.wait()
elif MODO=='a':
    # trilha: abertura igual, cama suave na conversa, festa no fim
    os.makedirs('tr',exist_ok=True);src=open(os.path.join(AQUI,'som.py')).read().split("if VOZ:")[0]
    def trilha(T_,**tr):
        g={'__name__':'x'};c=src.replace("os.environ.get('T','15.2')",f"'{T_}'")
        for a,b in tr.get('sub',[]):assert a in c,a;c=c.replace(a,b)
        av=sys.argv;sys.argv=['som.py'];exec(c,g);sys.argv=av;return g['m'],g['s'],g
    m1,s1,G=trilha(T8+1.2,sub=[("fim=t>T-2.0","fim=True"),("[(.15,-.5),(.6,.5),(1.15,0)","[(.15,-.5),(.6,.5)][:2] or [(1.15,0)")])
    N=int(T*SR);M=np.zeros((N,2));S=np.zeros((N,2))
    def soma(d,x,t,g=1,fo=None):
        i=int(t*SR);x=x[:N-i].copy()
        if fo:k=np.clip((fo-(t+np.arange(len(x))/SR))/.9,0,1);x*=k[:,None]
        d[i:i+len(x)]+=x*g
    soma(M,m1,0,1,T8+.9);soma(S,s1,0,1,T8+.9)
    P=G['P'];tt=G['tt'];rg=np.random.default_rng(5)
    def piano(n,d=3.2,g=1):t=tt(d);f=P(n);return g*sum(np.sin(2*np.pi*f*k*(1+.0004*k*k)*t)*np.exp(-t*(.9+.75*k))/k**1.35 for k in range(1,8))*np.minimum(1,t/.004)
    def corda(n,d):t=tt(d);f=P(n);e=np.minimum(1,t/.9)*np.clip((d-t)/.9,0,1);return e*sum(np.sin(2*np.pi*f*k*(1+q)*t+q*5e3+.015*np.sin(2*np.pi*5*t))/k**1.6 for k in range(1,7) for q in(-.0025,.0,.0028))
    AC=[(43,[62,67,71]),(40,[59,64,67]),(36,[60,64,67]),(38,[57,62,66]),(43,[59,62,67]),(47,[62,66,71]),(36,[60,64,67]),(38,[62,66,69])];MEL=[74,79,78,74,76,74,71,69];L_=TF-T8;nb=max(6,round(L_/2.5));ba=L_/nb;pp=lambda d,t,x,g,pan=0:(lambda i,z:d.__setitem__((slice(i,i+len(z)),slice(None)),d[i:i+len(z)]+z))(int(t*SR),np.c_[x*g*(1-max(0,pan)),x*g*(1+min(0,pan))][:max(0,N-int(t*SR))])
    Q=np.zeros((N,2))
    for i in range(nb):
        t=T8+i*ba;r_,a=AC[i%8];c=.7+.6*i/nb
        for x in[r_]+a:pp(Q,max(0,t-.2),corda(x,ba+1.0),.020*c,(-.3 if x%2 else .3))
        for j,x in enumerate([r_+12,a[0],a[1],a[2],a[1]+12,a[2],a[1],a[0]]):pp(Q,t+j*ba/8,piano(x),.050*c*(1.25 if j==0 else .8),.25*(-1)**j)
        pp(Q,t,piano(r_),.07*c);pp(Q,t+ba*.02,piano(MEL[i%8],3.5),.055*c,.1)
    k=np.clip((TF+.5-np.arange(N)/SR)/.6,0,1);Q*=k[:,None]
    ir=G['ir'];from scipy.signal import fftconvolve
    for c in(0,1):Q[:,c]+=fftconvolve(Q[:,c],np.roll(ir,c*331))[:N]*.35
    M+=Q*1.5;t=tt(.9);pp(S,TF-.85,G['bp'](rg.standard_normal(len(t)),500,9000)*(t/.9)**2.3,.32)
    m2,s2,_=trilha(8.3+T-TF);a0=int(8.3*SR);soma(M,m2[a0:],TF);soma(S,s2[a0:],TF,.8)
    v=np.zeros(N);lp=G['lp']
    for a,x in zip(at,VZ):
        w=x+.18*lp(x,200);e=fftconvolve(w,ir[:int(.7*SR)])[:len(w)+int(.5*SR)]*.045;e[:len(w)]+=w;j=int(a*SR);k_=min(len(e),N-j);v[j:j+k_]+=e[:k_]
    from scipy.ndimage import maximum_filter1d as mx,uniform_filter1d as un
    a=un(mx((np.abs(v)>.02).astype(np.float32),int(.3*SR)),int(.22*SR));M*=(1-.68*a)[:,None];S*=(1-.62*a)[:,None];fo=np.clip((T-np.arange(N)/SR)/.6,0,1)[:,None]
    x=np.tanh((v[:,None]*1.35+(M*.5+S*.55)*fo)*1.05);sf.write('mixd.wav',x/np.abs(x).max()*.95,SR);subprocess.run('ffmpeg -y -loglevel error -i mixd.wav -af "volume=-2dB,lowpass=f=16500,acompressor=threshold=0.25:ratio=3:attack=5:release=120:makeup=1.6,aresample=192000,alimiter=limit=0.63:level=disabled:attack=1:release=50,aresample=48000" -c:a aac -aac_coder twoloop -aac_tns 0 -aac_pns 0 -aac_is 0 -aac_ms 0 -b:a 256k som.m4a',shell=True,check=True)   # sem essas chaves o AAC passa de 0 dB e estoura no celular
    fala=a>.9;print('voz acima da trilha dB',round(20*np.log10(np.sqrt((v[fala]**2).mean())*1.35/np.sqrt((((M*.5+S*.55)[fala].mean(1))**2).mean())),1))

elif MODO=='tudo':
    me=[sys.executable,os.path.abspath(__file__),VW];subprocess.run(me+['a'],check=True);ps=[subprocess.Popen(me+['v',a,b,f'parte{i}.mp4'],stdout=subprocess.DEVNULL) for i,(a,b) in enumerate((('0','0.5'),('0.5','1')))];assert not any([q.wait() for q in ps])
    open('partes.txt','w').write("file parte0.mp4\nfile parte1.mp4\n");subprocess.run('ffmpeg -y -loglevel error -f concat -i partes.txt -i som.m4a -map 0:v -map 1:a -c:v libx264 -b:v 4.5M -maxrate 7M -bufsize 10M -preset fast -pix_fmt yuv420p -c:a copy -shortest -movflags +faststart video.mp4',shell=True,check=True)
    subprocess.run("ffmpeg -hide_banner -i video.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E ' I:|Peak:' | tail -2; ffprobe -v error -show_entries format=duration,size -of csv=p=0 video.mp4; ffmpeg -y -loglevel error -i video.mp4 -vf \"select='not(mod(n,30))',scale=180:-1,tile=8x6\" -vsync 0 -frames:v 1 confere.jpg",shell=True);cv2.imwrite('capa.jpg',quadro(int((TF+2.6)*FPS))[...,::-1],[1,88])
