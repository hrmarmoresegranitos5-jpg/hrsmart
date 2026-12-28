import sys,subprocess,numpy as np,wave
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':1080,'height':1920});g.on('pageerror',lambda e:print('PG',e));g.goto('http://localhost:8123/vl.html');g.evaluate('document.fonts.ready');g.wait_for_timeout(500);D=g.evaluate('DUR');print(D,g.evaluate('TOQ'))
    if sys.argv[1]=='prev':
        for i,t in enumerate([1.5,5.0,8.7,12.2,16.5,18.1,21.5,26]):g.evaluate(f'Q({t})');g.screenshot(path=f'p{i}.jpg',type='jpeg',quality=80)
    else:
        n=round(D*30);f=subprocess.Popen('ffmpeg -y -loglevel error -f image2pipe -c:v mjpeg -framerate 30 -i - -vf scale=720:1280:flags=lanczos,format=yuv420p -c:v libx264 -crf 21 -preset medium -movflags +faststart m.tmp.mp4'.split(),stdin=subprocess.PIPE)
        for k in range(n):g.evaluate(f'Q({k/30})');f.stdin.write(g.screenshot(type='jpeg',quality=92))
        f.stdin.close();assert f.wait()==0
        SR=44100;N=int(D*SR);a=np.zeros(N);P=lambda m:440*2**((m-69)/12)
        def nota(t,m,v,d):
            i=int(t*SR);k=np.arange(int(d*SR))/SR;y=(np.sin(2*np.pi*P(m)*k)+.3*np.sin(4*np.pi*P(m)*k))*np.exp(-k/(d*.35))*np.minimum(1,k/.006);y=y[:max(0,N-i)];a[i:i+len(y)]+=y*v
        AC=[[53,60,65,69],[50,57,62,65],[46,58,62,65],[48,55,60,64]]
        for x in range(int(D/.3)):
            c=AC[(x//8)%4];nota(x*.3,c[[0,2,3,1,2,3,1,2][x%8]]+12,.07,.7)
            if x%8==0:nota(x*.3,c[0]-12,.16,2.2)
        for t in g.evaluate('TOQ'):
            k=np.arange(int(.08*SR))/SR;i=int(t*SR);a[i:i+len(k)]+=.4*np.sin(2*np.pi*(560*k+900*k*k))*np.exp(-k/.02)
        for t in g.evaluate('CORTES'):nota(t,84,.05,.5)
        a*=np.clip((D-np.arange(N)/SR)/1.2,0,1);a*=.55/np.abs(a).max();w=wave.open('m.wav','wb');w.setparams((1,2,SR,N,'NONE',''));w.writeframes((a*32767).astype('<i2').tobytes());w.close()
        subprocess.run('ffmpeg -y -loglevel error -i m.tmp.mp4 -i m.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 96k -movflags +faststart m.mp4'.split(),check=True)
    b.close()
