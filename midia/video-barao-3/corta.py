# tira TODAS as pausas: começo, fim e meio das falas (Padrão HR 66), e acerta o tempo de cada palavra
import json,soundfile as sf,numpy as np,sys
R=sys.argv[1];V=json.load(open('tempos.json')) if len(sys.argv)>2 else {};T=json.load(open(R+'/tempos.json'));T={k:p for k,p in T.items() if len(sys.argv)<3 or k in sys.argv[2].split(',')}  # corta.py pasta [falas]: refaz só essas
tot=0
MAX=.07
for k,p in T.items():
    y,sr=sf.read(f'vz/{k}.wav');h=int(.01*sr);n=len(y)//h
    e=np.array([np.sqrt((y[i*h:(i+1)*h]**2).mean()) for i in range(n)]);alto=e>max(.006,e.max()*.025)
    ids=np.where(alto)[0];a,b=max(0,ids[0]-2),min(n,ids[-1]+5);fica=np.zeros(n,bool);i=a
    while i<b:
        if alto[i]:fica[i]=True;i+=1;continue
        j=i
        while j<b and not alto[j]:j+=1
        q=j-i;m=int(MAX/.01)
        if q>m:fica[i:i+m//2]=True;fica[j-(m-m//2):j]=True
        else:fica[i:j]=True
        i=j
    ac=np.concatenate([[0],np.cumsum(fica)])*.01;mapa=lambda t:float(ac[min(n,max(0,int(t/.01)))])
    o=[];ini=None
    for i in range(n+1):
        f=i<n and fica[i]
        if f and ini is None:ini=i
        if not f and ini is not None:o.append(y[ini*h:i*h].copy());ini=None
    x=int(.004*sr);w=np.linspace(0,1,x);out=o[0]
    for c in o[1:]:out=np.concatenate([out[:-x],out[-x:]*(1-w)+c[:x]*w,c[x:]])
    sf.write(f'vz/{k}.wav',out,sr);T[k]=[[mapa(x0),max(mapa(x0)+.06,mapa(z)),t] for x0,z,t in p];tot+=len(out)/sr;print(k,round(n*.01,2),'>',round(len(out)/sr,2))
# PONT: devolve a pontuação do roteiro para a legenda
TX=dict(json.load(open('hr/midia/roteiro-barao-3.json'))['falas'])
for k,p in T.items():
    ws=TX[k].split();i=0
    for w in p:
        n=w[2].lower().strip('.,!?')
        for j in range(i,min(i+4,len(ws))):
            if ws[j].lower().strip('.,!?')==n:w[2]=ws[j];i=j+1;break
json.dump({**V,**T},open('tempos.json','w'),ensure_ascii=False);print('fala',round(tot,1))
