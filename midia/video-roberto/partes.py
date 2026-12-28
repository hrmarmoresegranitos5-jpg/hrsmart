# junta as cenas e corta o vídeo em partes de até 58 s, sempre na troca de cena (Instagram)
import json,subprocess,sys
NOME=sys.argv[1] if len(sys.argv)>1 else 'video';MAX=57
sh=lambda c:subprocess.run(c,shell=True,check=True)
L=json.load(open('linha.json'))['L'];tot=sum(x[2] for x in L);np=int(-(-tot//MAX));alvo=tot/np
ps=[[]];ac=0
for k,_,d in L:
    if ps[-1] and len(ps)<np and ac+d/2>alvo*len(ps):ps.append([])
    ps[-1].append((k,d));ac+=d
def faz(cs,sai):
    open('lista.txt','w').write(''.join(f"file 'seg/{k}.mp4'\n" for k,_ in cs))
    sh(f"python3 som.py {','.join(k for k,_ in cs)} som.m4a")
    sh(f'ffmpeg -y -loglevel error -f concat -safe 0 -i lista.txt -i som.m4a -map 0:v -map 1:a -c:v libx264 -preset medium -crf 24 -pix_fmt yuv420p -r 30 -c:a copy -movflags +faststart "{sai}"');print(sai,round(sum(d for _,d in cs),1),'s')
if len(ps)>1:
    for i,c in enumerate(ps):
        assert sum(d for _,d in c)<=MAX;faz(c,f'{NOME} - parte {i+1} de {len(ps)}.mp4')
faz([(k,d) for k,_,d in L],f'{NOME} - completo.mp4')
