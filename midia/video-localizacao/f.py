import sys,subprocess,numpy as np,wave
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':1080,'height':1920});g.on('pageerror',lambda e:print('PG',e));g.goto('http://localhost:8123/vl.html');g.evaluate('document.fonts.ready');g.wait_for_timeout(500);D=g.evaluate('DUR');print(D,g.evaluate('TOQ'))
    if sys.argv[1]=='prev':
        I=g.evaluate('INI');P=[('abre',4),('casa',3),('clipe',1.5),('clipe',7.3),('mais',6.5),('loc',1),('loc',6.4),('perm',4),('atual',2),('atual',7),('atual',10.2),('pronto',7),('repete',5),('fim',7)]
        for i,(k,t) in enumerate(P):g.evaluate(f'Q({I[k]+t})');g.screenshot(path=f'p{i}.jpg',type='jpeg',quality=80)
    else:
        n=round(D*30);f=subprocess.Popen('ffmpeg -y -loglevel error -f image2pipe -c:v mjpeg -framerate 30 -i - -vf scale=720:1280:flags=lanczos,format=yuv420p -c:v libx264 -crf 21 -preset medium -movflags +faststart m.tmp.mp4'.split(),stdin=subprocess.PIPE)
        for k in range(n):g.evaluate(f'Q({k/30})');f.stdin.write(g.screenshot(type='jpeg',quality=92))
        f.stdin.close();assert f.wait()==0
        SR=48000;N=int(D*SR);a=np.zeros(N);P=lambda m:440*2**((m-69)/12);import soundfile as sf
        def poe(t,y):i=int(t*SR);y=y[:max(0,N-i)];a[i:i+len(y)]+=y
        def nota(t,m,v,d):k=np.arange(int(d*SR))/SR;poe(t,v*np.sin(2*np.pi*P(m)*k)*np.exp(-k/(d*.4))*np.minimum(1,k/.03))
        I=g.evaluate('INI')
        for k,t in I.items():
            subprocess.run(f'ffmpeg -y -loglevel error -i voz/roteiro-localizacao/{k}.mp3 -ac 1 -ar {SR} v_{k}.wav',shell=True,check=True);y,_=sf.read(f'v_{k}.wav');poe(t,y*(.11/np.sqrt((y[np.abs(y)>.02]**2).mean())))
        AC=[[53,60,65,69],[50,57,62,65],[46,58,62,65],[48,55,60,64]]
        for x in range(int(D/.8)):c=AC[(x//4)%4];nota(x*.8,c[[0,2,3,1][x%4]]+12,.007,1.8);nota(x*.8,c[0],.008,2) if x%4==0 else 0
        for t in g.evaluate('TOQ'):k=np.arange(int(.09*SR))/SR;poe(t,.2*np.sin(2*np.pi*(560*k+900*k*k))*np.exp(-k/.022))
        a*=np.clip((D-np.arange(N)/SR)/1,0,1);sf.write('m.wav',a,SR)
        subprocess.run('ffmpeg -y -loglevel error -i m.tmp.mp4 -i m.wav -map 0:v -map 1:a -c:v copy -af loudnorm=I=-15:TP=-1.5:LRA=7,aresample=48000 -c:a aac -b:a 128k -movflags +faststart m.mp4'.split(),check=True)
    b.close()
