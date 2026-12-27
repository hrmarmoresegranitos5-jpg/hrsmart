import json,soundfile as sf,numpy as np
T=json.load(open('voz/roteiro-armazem-2/tempos.json'));tot=0
for k,p in T.items():
    y,sr=sf.read(f'vz/{k}.wav');a=np.where(np.abs(y)>.01)[0];i=max(0,a[0]/sr-.05);f=a[-1]/sr+.12
    sf.write(f'vz/{k}.wav',y[int(i*sr):int(f*sr)],sr);T[k]=[[max(0,x-i),z-i,w] for x,z,w in p];tot+=f-i;print(k,round(f-i,2),' '.join(f'{w}@{x-i:.1f}' for x,z,w in p[::3]))
json.dump(T,open('tempos.json','w'),ensure_ascii=False);print(tot)
