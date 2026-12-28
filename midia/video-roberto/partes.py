# junta as cenas e corta o vídeo em partes de até 58 s, sempre na troca de cena (Instagram)
import json,subprocess,sys
NOME=sys.argv[1] if len(sys.argv)>1 else 'video';MAX=58
sh=lambda c:subprocess.run(c,shell=True,check=True)
L=json.load(open('linha.json'))['L'];tot=sum(x[2] for x in L);np=int(-(-tot//MAX));alvo=tot/np
it=[(k,d) for k,_,d in L]
from itertools import combinations
while 1: # a divisão mais igual que couber no limite
    ps=min(([it[a:b] for a,b in zip((0,)+c,c+(len(it),))] for c in combinations(range(1,len(it)),np-1)),key=lambda p:max(sum(d for _,d in q) for q in p))
    if max(sum(d for _,d in q) for q in ps)<=MAX:break
    np+=1
def faz(cs,sai):
    open('lista.txt','w').write(''.join(f"file 'seg/{k}.mp4'\n" for k,_ in cs))
    sh(f"python3 som.py {','.join(k for k,_ in cs)} som.m4a")
    sh(f'ffmpeg -y -loglevel error -f concat -safe 0 -i lista.txt -i som.m4a -map 0:v -map 1:a -c:v libx264 -preset medium -crf 24 -pix_fmt yuv420p -r 30 -c:a copy -movflags +faststart "{sai}"');print(sai,round(sum(d for _,d in cs),1),'s')
if len(ps)>1:
    for i,c in enumerate(ps):
        assert sum(d for _,d in c)<=MAX;faz(c,f'{NOME} - parte {i+1} de {len(ps)}.mp4')
faz([(k,d) for k,_,d in L],f'{NOME} - completo.mp4')
