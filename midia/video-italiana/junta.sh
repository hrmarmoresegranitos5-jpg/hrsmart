set -e
python3 filma.py cheio abre,monta,borda,fecha,caixa,tv,suporte > r1.txt 2>&1 & A=$!
python3 filma.py cheio moto,segue,mesa,dono,treina,preco,fim > r2.txt 2>&1 & B=$!
wait $A; wait $B
python3 som.py
python3 -c "
import json
J=json.load(open('linha.json'));open('l.txt','w').write(''.join(f'file seg/{k}.mp4\n' for k,_,_ in J['L']))"
ffmpeg -y -loglevel error -f concat -i l.txt -i som.m4a -map 0:v -map 1:a -c:v libx264 -preset medium -crf 22 -maxrate 6000k -bufsize 12M -pix_fmt yuv420p -c:a copy -shortest -movflags +faststart "Pizzaria Italiana - video.mp4"
