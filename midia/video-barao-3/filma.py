# filma.py prev|cheio [cenas]: ensina a colocar o Barão no computador. As telas do sistema são capturas verdadeiras (st/*.jpg, feitas com o servidor local); a barra do navegador, a escolha de conta e a confirmação são desenhos simples.
import sys,json,os,subprocess,time,http.server,threading,functools
from playwright.sync_api import sync_playwright
import soundfile as sf
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
prev=sys.argv[1]=='prev';quais=sys.argv[2].split(',') if len(sys.argv)>2 else None
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='.'));threading.Thread(target=srv.serve_forever,daemon=True).start();PO=srv.server_port
TP=json.load(open('tempos.json'));BX=json.load(open('st/bx.json'));px=lambda n,k:(BX[n][k][0],BX[n][k][1]+60)
UT='hrsmart.app.br/barao-treino/dono';UR='hrsmart.app.br/barao/dono';CT=(550,430);SIM=(722,475)
# ev: (fração, 'poe', {...}) | ('tap',x,y) | ('dig',texto,duração em fração) | ('cam',zoom,x,y); pl: placa grande embaixo
C={
'abre':dict(),
'end1':dict(cap=0,tit='Abra o Edge',ini=dict(url='',p=None),ev=[(.05,'cam',1.5,330,40),(.38,'dig',UT,.36)],pl=(.4,'hrsmart.app.br<br>/barao-treino/dono')),
'gmail1':dict(cap=0,tit='Entre com o Gmail',ini=dict(url=UT,p='dt'),ev=[(.05,'cam',1.35,550,260),(.3,'tap',*px('dt','g')),(.36,'poe',dict(v='Gmail da HR Smart')),(.74,'tap',*CT)],pl=(.45,'O mesmo Gmail do<br>Painel HR Smart')),
'inst1':dict(cap=0,tit='Clique em Instalar',ini=dict(url=UT.replace('dono',''),p='inst_t'),ev=[(.05,'cam',1.35,550,420),(.24,'tap',*px('inst_t','b')),(.29,'poe',dict(v='conf')),(.42,'tap',*SIM),(.5,'poe',dict(v=0,d=1)),(.5,'cam',1.2,550,360)]),
'noite':dict(cap=0,tit='Já vem cheio',ini=dict(app=1,p='pt'),ev=[(.36,'poe',dict(p='mt')),(.56,'poe',dict(p='ct')),(.75,'poe',dict(p='pt'))],pl=(.4,'Só para mostrar.<br>Nada é de verdade')),
'cel':dict(cap=0,tit='No celular também',ini=dict(app=1,p='pt'),fone=1,ev=[(.05,'cam',1.5,300,560),(.42,'tap',*px('pt','q')),(.47,'poe',dict(p='qt')),(.5,'cam',1,0,0)]),
'bar':dict(cap=1,tit='Agora é de verdade',ini=dict(app=1,p='cr'),ev=[(.02,'cam',1.15,620,330)]),
'end2':dict(cap=1,tit='No seu computador',ini=dict(url='',p=None),ev=[(.05,'cam',1.5,330,40),(.36,'dig',UR,.34)],pl=(.45,'hrsmart.app.br<br>/barao/dono<small>sem a palavra treino</small>')),
'pin':dict(cap=1,tit='PIN e Gmail do Hugo',ini=dict(url=UR,p='dr'),ev=[(.02,'cam',1.35,550,300),(.18,'tap',*px('dr','g')),(.3,'poe',dict(p='pin0')),(.44,'poe',dict(p='pin1')),(.7,'poe',dict(p='pin2')),(.9,'tap',*px('pin2','b'))],pl=(.45,'Anote o PIN')),
'hugo':dict(cap=1,tit='No computador do Hugo',ini=dict(url=UR,p='dr'),ev=[(.04,'cam',1.3,550,260),(.38,'tap',*px('dr','g')),(.43,'poe',dict(v='Hugo')),(.6,'tap',*CT),(.66,'poe',dict(v=0,p='inst_r')),(.68,'cam',1.35,550,420),(.86,'tap',*px('inst_r','b'))],pl=(.2,'Mesmo endereço:<br>hrsmart.app.br/barao/dono')),
'real':dict(cap=1,tit='Tudo ligado',ini=dict(app=1,p='pr'),ev=[(.22,'poe',dict(p='cr')),(.42,'poe',dict(p='kr')),(.72,'poe',dict(p='pr'))],pl=(.55,'Mexeu num,<br>aparece no outro')),
'teste':dict(cap=1,tit='Antes de abrir o bar',ini=dict(app=1,p='fu'),ev=[(.02,'cam',1.6,980,130),(.32,'poe',dict(p='px')),(.32,'cam',1.5,800,200),(.6,'poe',dict(p='cr')),(.6,'cam',1.15,620,330)],pl=(.62,'Faça um pedido<br>de teste')),
'fim':dict()}
INI=.06;L=[];g0=0;uc=None
for k,c in C.items():
    c['novo']=1 if c.get('cap')!=uc else None;uc=c.get('cap',uc);d=sf.info(f'vz/{k}.wav').duration;dur=round((INI+d+(1.2 if k=='fim' else .12))*30)/30;L.append((k,g0,dur));g0+=dur;c['ev']=[(round(e[0]*dur,2),)+tuple(e[1:]) for e in c.get('ev',[])]
json.dump({'selos':{k:round(c['pl'][0]*dict((a,z) for a,_,z in L)[k],2) for k,c in C.items() if c.get('pl')},'L':L,'tot':g0,'ini':INI,'toques':{k:[[e[0],e[1]] for e in C[k]['ev'] if e[1]=='tap'] for k in C}},open('linha.json','w'));print('total',round(g0,1))
os.makedirs('seg',exist_ok=True);os.makedirs('pv',exist_ok=True)
with sync_playwright() as P:
    b=P.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for k,g1,dur in L:
        if quais and k not in quais:continue
        o=C[k];er=[];p=b.new_page(viewport={'width':1080,'height':1920});p.on('pageerror',lambda e:er.append(str(e)[:200]));p.goto(f'http://127.0.0.1:{PO}/palco.html');U=f'http://127.0.0.1:{PO}/tela.html'
        p.evaluate("([o,q,i])=>{leg(q,i);return monta(o)}",[{'cap':o.get('cap'),'tit':o.get('tit',''),'novo':o['novo'],'app':U if o.get('ini') is not None else None,'app2':U if o.get('fone') else None,'at2':dur*.6 if o.get('fone') else None,'ap':'alto','k':k,'n':[x[0] for x in L].index(k),'g0':g1,'tot':g0,'ult':k=='fim'},TP[k],INI]);p.wait_for_timeout(700)
        f=p.frame(name='um');f2=p.frame(name='dois')
        if f:
            f.evaluate("async()=>{for(const n of %s){const i=new Image();i.src='st/'+n+'.jpg';await i.decode();(window._g=window._g||[]).push(i)}}"%json.dumps([x for x in {o['ini'].get('p'),*[e[2].get('p') for e in o['ev'] if e[1]=='poe']} if x]));f.evaluate('o=>poe(o)',o['ini'])
        if f2:f2.evaluate("()=>{document.body.innerHTML='<img src=st/cel.jpg style=\"width:390px;display:block\">'}")
        if o.get('pl'):p.evaluate("a=>placa(...a)",[o['pl'][1],round(o['pl'][0]*dur,2)])
        p.wait_for_timeout(300);n=round(dur*30);ft=set();mc=set();dg=None;alvo=[int(n*x) for x in(.06,.3,.5,.7,.93)]
        if not prev:tmp=f'seg/{k}.tmp.mp4';ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-vf','format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','19','-video_track_timescale','15360',tmp],stdin=subprocess.PIPE)
        t0=time.time()
        for i in range(n):
            t=i/30
            for j,e in enumerate(o['ev']):
                if e[1]=='tap' and j not in mc and t>=e[0]-.3:mc.add(j);p.evaluate("([x,y,t])=>{const l=document.querySelector('#tl'),e=ESCALA();window.toque={x:l.offsetLeft+x*e,y:l.offsetTop+y*e,t}}",[e[2],e[3],e[0]])
                if j in ft or t<e[0]:continue
                ft.add(j)
                if e[1]=='poe':f.evaluate('o=>poe(o)',e[2])
                if e[1]=='cam':p.evaluate('a=>aproxima(...a)',[t,e[2],e[3],e[4]])
                if e[1]=='dig':dg=(t,e[2],e[3]*dur)
            if dg:f.evaluate('([a,b])=>digita(a,b)',[dg[1],(t-dg[0])/dg[2]])
            if prev and i not in alvo:continue
            p.evaluate('([t,d])=>Q(t,d)',[t,dur])
            if prev:p.screenshot(path=f'pv/{k}-{alvo.index(i)}.jpg',type='jpeg',quality=75)
            else:ff.stdin.write(p.screenshot(type='jpeg',quality=92))
        if not prev:ff.stdin.close();assert ff.wait()==0;os.rename(tmp,f'seg/{k}.mp4')
        print(k,n,round(time.time()-t0,1),er or '',flush=True);p.close()
