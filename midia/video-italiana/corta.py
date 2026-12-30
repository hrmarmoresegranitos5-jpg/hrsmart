import json,soundfile as sf,numpy as np
T=json.load(open('voz/roteiro-italiana-1/tempos.json'));tot=0
for k,p in T.items():
    y,sr=sf.read(f'vz/{k}.wav');a=np.where(np.abs(y)>.01)[0];i=max(0,a[0]/sr-.03);f=a[-1]/sr+.06
    
    y=y[int(i*sr):int(f*sr)];p=[[max(0,x-i),z-i,w] for x,z,w in p]
    q=np.convolve(np.abs(y),np.ones(240)/240,'same')>.006;c=[];j=0
    while j<len(q):
        if q[j]:j+=1;continue
        h=j
        while h<len(q) and not q[h]:h+=1
        if h-j>.1*sr and j>0 and h<len(q):c.append((j+int(.05*sr),h-int(.04*sr)))
        j=h
    m=np.ones(len(y),bool)
    for a_,b_ in c:m[a_:b_]=0
    tira=lambda t:t-sum(max(0,min(t*sr,b_)-a_) for a_,b_ in c)/sr
    y=y[m];T[k]=p=[[tira(x),tira(z),w] for x,z,w in p];f=len(y)/sr;i=0;sf.write(f'vz/{k}.wav',y,sr);tot+=f
    print(k,round(f-i,2),' '.join(f'{w}@{x:.1f}' for x,z,w in p))
json.dump(T,open('tempos.json','w'),ensure_ascii=False);print(tot)
