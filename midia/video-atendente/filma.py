# filma.py prev|cheio [cenas] : grava a demonstração provedor/ dentro do palco.html. Os momentos são frações da fala, então acompanham a voz.
import sys,json,os,subprocess,time,http.server,threading,functools
from playwright.sync_api import sync_playwright
import soundfile as sf
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def handle(s):
        try:super().handle()
        except (ConnectionError,BrokenPipeError):pass
prev=sys.argv[1]=='prev';quais=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2] else None
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/cn/bv2'));threading.Thread(target=srv.serve_forever,daemon=True).start();PO=srv.server_port
TP=json.load(open('tempos.json'));Q=lambda s:f"document.querySelector({json.dumps(s)})";A=lambda a,x='':Q(f'[data-a="{a}"]{x}')
TOP=lambda s,k:f"({Q(s)}?.getBoundingClientRect().top??0)+scrollY-{k}"
C={
'abre':dict(),
'noite':dict(cap=0,tit='Responde de madrugada',selo=(.64,'02:13 da manhã',1,820)),
'muitos':dict(ap='note',cap=0,tit='Todos de uma vez',n='muitos',cam=[(.02,1.3,'.gr')],selo=(.78,'Ninguém esperando!',1,1500)),
'preco':dict(cap=0,tit='Preço e catálogo',selo=(.8,'Catálogo enviado',1,570)),
'audio':dict(cap=0,tit='Entende áudio',selo=(.44,'Ouviu tudo!',1,600)),
'picado':dict(cap=0,tit='Uma resposta só',selo=(.76,'Leu as 4!',1,600)),
'agenda':dict(ap='alto',cap=1,tit='Marca sozinha',n='agenda',r2=1,selo=(.84,'Marcado!',1,1240,1)),
'lembra':dict(cap=1,tit='Lembrete na hora certa',selo=(.5,'Sem esquecer!',1,800)),
'desmarca':dict(ap='alto',cap=1,tit='A vaga abre de novo',n='desmarca',r2=1,selo=(.6,'Você já sabe',1,1240,1)),
'pedido':dict(ap='alto',cap=2,tit='Cai direto na cozinha',n='pedido',r2=1,selo=(.68,'Chegou na cozinha!',1,1240,1)),
'orca':dict(cap=2,tit='Orçamento em PDF',selo=(.5,'Na hora!',1,640)),
'pix':dict(cap=2,tit='Manda o Pix',selo=(.84,'Pago!',1,570)),
'sumiu':dict(cap=2,tit='Chama de volta',selo=(.86,'Voltou!',1,570)),
'avalia':dict(cap=2,tit='Pede a avaliação',selo=(.44,'5 estrelas',1,600)),
'equipe':dict(cap=3,tit='Fala com a equipe',selo=(.62,'Serviço do dia',1,640)),
'dono':dict(cap=3,tit='Trabalha para você',selo=(.82,'Anotado!',1,640)),
'passa':dict(ap='note',cap=3,tit='Chama você',n='passa',cam=[(.05,1.4,'.t'),(.46,1.4,'.t')],selo=(.62,'Avisou na hora',1,1500)),
'assume':dict(ap='note',cap=3,tit='Você assume',n='assume',cam=[(.05,1.4,'.t')],selo=(.5,'Ela fica quieta',1,1500)),
'marca':dict(cap=4,tit='Com o nome da sua empresa',selo=(.8,'A sua cara',1,700)),
'resumo':dict(ap='note',cap=4,tit='Tudo no notebook',n='resumo',cam=[(.12,1.3,'.kp'),(.55,1.36,'.rs')],selo=(.72,'Nada se perde',1,1500)),
'ramos':dict(cap=4,tit='Para qualquer negócio'),
'liga':dict(cap=4,tit='Liga e desliga',selo=(.5,'Do seu jeito',1,1510)),
'fim':dict()}
SEMAPP=('abre','fim','ramos')
PASSO="""async dt=>{for(const a of document.getAnimations()){if(!a.timeline||a.timeline.constructor.name!=='DocumentTimeline')continue;if(!a._m){a._m=1;a.pause();if(a.currentTime==null)a.currentTime=0}else{try{a.currentTime=+a.currentTime+dt;const f=a.effect.getComputedTiming();if(+a.currentTime>=f.endTime&&f.endTime!==Infinity)a.finish()}catch(e){}}}}"""
INI=.06;L=[];g0=0;ucap=None
for k in C:
    c=C[k];c['novo']=1 if c.get('cap')!=ucap else None;ucap=c.get('cap',ucap)
    d=sf.info(f'vz/{k}.wav').duration;dur=round((INI+d+(1.2 if k=='fim' else .1))*30)/30;L.append((k,g0,dur));g0+=dur
    c['ev']=[(round(e[0]*dur,2),)+tuple(e[1:]) for e in c.get('ev',[])]
    if c.get('selo'):c['selo']=(round(c['selo'][0]*dur,2),)+tuple(c['selo'][1:])
json.dump({'selos':{k:c['selo'][0] for k,c in C.items() if c.get('selo')},'L':L,'tot':g0,'ini':INI,'toques':{k:[[e[0],e[1]] for e in C[k]['ev']] for k in C}},open('linha.json','w'));print('total',round(g0,1))
os.makedirs('seg',exist_ok=True);os.makedirs('pv',exist_ok=True)
with sync_playwright() as P:
    b=P.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--lang=pt-BR','--no-sandbox'])
    for k,g1,dur in L:
        if quais and k not in quais:continue
        o=C[k];c=b.new_context(viewport={'width':1080,'height':1920},color_scheme='light',locale='pt-BR',timezone_id='America/Bahia',service_workers='block');p=c.new_page();er=[];p.on('pageerror',lambda e:er.append(str(e)[:200]))
        c.add_init_script("Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>Promise.resolve()}});['ini','cob'].forEach(i=>localStorage.setItem('hrt_ok_'+i,'1'));addEventListener('click',e=>{if(e.target.closest('a[target]'))e.preventDefault()},true)")
        p.clock.install(time='2026-12-29T09:30:00-03:00');p.goto(f'http://127.0.0.1:{PO}/palco.html');B_='hr/midia/video-atendente/';cel=B_+'celular.html?k='+k;app=None if k in SEMAPP else B_+'notebook.html?k='+k if o.get('n') else cel;app2=cel if o.get('r2') else None
        p.evaluate("([o,p,i])=>{leg(p,i);return monta(o)}",[{'cap':o.get('cap'),'tit':o.get('tit',''),'novo':o['novo'],'app':app,'app2':app2,'ap':o.get('ap'),'selo':o.get('selo'),'k':k,'n':[x[0] for x in L].index(k),'g0':g1,'tot':g0,'ult':k=='fim'},TP[k],INI])
        f=f2=None;time.sleep(.4);p.clock.pause_at('2026-12-29T09:31:00-03:00')
        if app:
            f=p.frame(name='um');f2=p.frame(name='dois') if app2 else None
            for q in(f,f2):
                if q:q.wait_for_function('window.PRONTO===1',polling=100) if 0 else [time.sleep(.1) for _ in range(40) if not q.evaluate('window.PRONTO===1')];q.evaluate('([t,d])=>T(t,d)',[0,dur])
        else:time.sleep(.6)
        n=round(dur*30);ev=sorted(o['ev'],key=lambda e:e[0]);tq=[(e[0],e[2],e[1]) for e in ev if e[1] in('tap','tap2')];cams=[(round(q[0]*dur,2),)+tuple(q[1:]) for q in o.get('cam',[])];cf=set();feitos=set();marc=set();rol=None
        alvo=[int(n*x) for x in(.08,.35,.55,.75,.94)]
        if not prev:tmp=f'seg/{k}.tmp.mp4';ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-vf','format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','19','-video_track_timescale','15360',tmp],stdin=subprocess.PIPE)
        t0=time.time()
        for i in range(n):
            t=i/30;p.clock.run_for(33 if i%3 else 34)
            for q in(f,f2):
                if q:q.evaluate('([t,d])=>T(t,d)',[t,dur])
            for j,q in enumerate(cams):
                if j not in cf and t>=q[0]:
                    r=f.evaluate("([s,h])=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+(h||r.height/2)]}",[q[2],q[3] if len(q)>3 else 0])
                    if r:cf.add(j);p.evaluate('a=>aproxima(...a)',[t,q[1],r[0],r[1]])
            for j,(te,s,qual) in enumerate(tq):
                if j not in marc and t>=te-.3:
                    r=(f2 if qual=='tap2' else f).evaluate(f"(e=>{{if(!e)return null;const r=e.getBoundingClientRect();return [r.left+Math.min(r.width/2,190),r.top+Math.min(r.height/2,60)]}})({s})")
                    if not r:
                        if t>=te:marc.add(j);print('SEM ALVO',k,te,s[:90])
                        continue
                    marc.add(j);p.evaluate("([x,y,t,d])=>{const l=document.querySelector(d?'#tl2':'#tl'),e=d?ESCALA2():ESCALA();window[d?'toque2':'toque']={x:l.offsetLeft+x*e,y:l.offsetTop+y*e,t}}",[r[0],r[1],te,qual=='tap2'])
            for j,e in enumerate(ev):
                if j not in feitos and t>=e[0]:
                    feitos.add(j)
                    try:
                        if e[1] in('tap','tap2'):(f2 if e[1]=='tap2' else f).evaluate(f"(e=>e.click?e.click():e.dispatchEvent(new MouseEvent('click',{{bubbles:true}})))({e[2]})")
                        elif e[1]=='js':f.evaluate(e[2]+';0')
                        elif e[1]=='folha':rol=(t,0,f.evaluate("(e=>e.scrollHeight-e.clientHeight)(document.querySelector('#folha>div'))"),e[3],1)
                        else:rol=(t,f.evaluate('scrollY'),f.evaluate(e[2]),e[3],0)
                    except Exception as x:print('FALHOU',k,e[0],str(x)[:160])
            if rol:
                x=min(1,(t-rol[0])/rol[3]);x=x*x*(3-2*x);y=rol[1]+(rol[2]-rol[1])*x;f.evaluate(f"document.querySelector('#folha>div').scrollTop={y};0" if rol[4] else f"scrollTo({{top:{y},behavior:'instant'}})")
                if t-rol[0]>rol[3]:rol=None
            if prev and i%5 and i not in alvo:continue
            dt=1000/30*(4 if prev else 1)
            p.evaluate('([t,d])=>Q(t,d)',[t,dur])
            if prev:
                if i in alvo:p.screenshot(path=f'pv/{k}-{alvo.index(i)}.jpg',type='jpeg',quality=80)
            else:ff.stdin.write(p.screenshot(type='jpeg',quality=92))
        if not prev:ff.stdin.close();assert ff.wait()==0;os.rename(tmp,f'seg/{k}.mp4')
        print(k,n,round(time.time()-t0,1),er or '',flush=True);c.close()
