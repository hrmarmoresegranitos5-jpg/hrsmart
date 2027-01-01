# PARA='nome da loja' filma.py prev|cheio [cenas] : grava a padaria de exemplo (mercadinho/?demo&tipo=padaria) dentro do palco.html. Os momentos são frações da fala, então acompanham a voz.
import sys,json,os,subprocess,time,http.server,threading,functools
from playwright.sync_api import sync_playwright
import soundfile as sf
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def handle(s):
        try:super().handle()
        except (ConnectionError,BrokenPipeError):pass
prev=sys.argv[1]=='prev';quais=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2] else None
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=os.getcwd()));threading.Thread(target=srv.serve_forever,daemon=True).start();PO=srv.server_port
TP=json.load(open('tempos.json'));Q=lambda s:f"document.querySelector({json.dumps(s)})";A=lambda a,x='':Q(f'[data-a="{a}"]{x}')
PG=lambda p:f"document.querySelector('[data-pag={p}]').click()"
RAP=lambda n,a='rap':f"[...document.querySelectorAll('[data-{a}]')].find(e=>e.innerText.includes({json.dumps(n)}))"
# o celular gravou na cópia deste aparelho; na loja quem avisa o computador é a nuvem, aqui é esta linha
CHEGA="import(new URL('js/db.js?v=7',location.href).href).then(m=>m.DB._lwrite('comandas',m.DB._lread('comandas')))"
SEMTEL="(w=>{for(let n;n=w.nextNode();)if(/\\(\\d\\d\\) ?\\d{4,5}-/.test(n.data))n.data='(00) 00000-0000'})(document.createTreeWalker(document.body,4))"   # nem o telefone de exemplo aparece
NOVA="document.querySelector('#cmdNova').click();setTimeout(()=>{document.querySelector('#f_nome').value='Mesa 3';document.querySelector('[data-ok]').click()},150)"
C={
'abre':dict(ap='alto',at2=.05,r='n',r2='dono',tit='5 funções que ajudam o dono da padaria'),
'vende':dict(ap='note',cap=0,tit='Tocou na foto, vendeu',r='n',cam=[(.02,1.6,'#rapidos'),(.46,1.5,'.res')],ev=[(.19,'tap',RAP('Bolo de chocolate')),(.33,'tap',RAP('Bolo de milho')),(.43,'js',"document.querySelector('#btFin').click()"),(.56,'tap',"[...document.querySelectorAll('#notas button')].find(e=>/50/.test(e.innerText))"),(.86,'tap',"document.querySelector('#btConf')")],selo=(.63,'Troco calculado',1,1440)),
'comanda':dict(ap='alto',cap=1,tit='Anotou, caiu no caixa',r='n',r2='n',prep=PG('comandas'),prep2=PG('comandas')+';'+NOVA,cam=[(.62,1.3,'.fp-l')],ev=[(.16,'tap2',RAP('Café com leite','cr')),(.32,'tap2',RAP('Coxinha','cr')),(.58,'js',CHEGA)],selo=(.72,'Chegou no caixa!',1,1470,1)),
'producao':dict(ap='note',cap=2,tit='Quanto fazer amanhã',r='n',prep=PG('producao'),cam=[(.1,1.7,'.tl-prd:nth-child(4)>:last-child')],selo=(.5,'Menos pão jogado fora',1,1440)),
'fiado':dict(cap=3,tit='O fiado fora do caderno',r='n',prep=PG('fiado'),ev=[(.1,'rola','210',.6),(.52,'tap',"document.querySelector('#cLista [data-id]')"),(.53,'js',SEMTEL),(.57,'js',SEMTEL),(.82,'tap',"[...document.querySelectorAll('.fundo button')].find(e=>/Cobrar/.test(e.innerText))")],selo=(.3,'Quem deve e quanto',0,1560,1)),
'lucro':dict(cap=4,tit='O lucro no seu celular',r='dono',ev=[(.4,'tap',"[...document.querySelectorAll('button')].find(e=>e.innerText.trim()==='7 dias')")],selo=(.5,'Quanto sobrou',1,1380)),
'fim':dict()}
URL={'n':'hr/mercadinho/index.html?demo&tipo=padaria','dono':'hr/mercadinho/dono/index.html?demo&tipo=padaria'}
SEM="Math.random=(s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296})(11)"
CSS=".ajuda,.dica,.como-f,#vivoChip,#btTour,#status,.toasts,.toast{display:none!important}::-webkit-scrollbar{display:none}html{scrollbar-width:none;scroll-behavior:auto!important}"
PASSO="""async dt=>{for(const a of document.getAnimations()){if(!a.timeline||a.timeline.constructor.name!=='DocumentTimeline')continue;if(!a._m){a._m=1;a.pause();if(a.currentTime==null)a.currentTime=0}else{try{a.currentTime=+a.currentTime+dt;const f=a.effect.getComputedTiming();if(+a.currentTime>=f.endTime&&f.endTime!==Infinity)a.finish()}catch(e){}}}}"""
INI=.06;L=[];g0=0;ucap=None
for k in C:
    c=C[k];c['novo']=1 if c.get('cap')!=ucap else None;ucap=c.get('cap',ucap)
    d=sf.info(f'vz/{k}.wav').duration;dur=round((INI+d+(1.2 if k=='fim' else .1))*30)/30;L.append((k,g0,dur));g0+=dur
    c['ev']=[(round(e[0]*dur,2),)+tuple(e[1:]) for e in c.get('ev',[])]
    if c.get('selo'):c['selo']=(round(c['selo'][0]*dur,2),)+tuple(c['selo'][1:])
json.dump({'selos':{k:c['selo'][0] for k,c in C.items() if c.get('selo')},'L':L,'tot':g0,'ini':INI,'toques':{k:[[e[0],e[1]] for e in C[k]['ev']] for k in C}},open('linha.json','w'));print('total',round(g0,1))
os.makedirs('seg',exist_ok=True);os.makedirs('pv',exist_ok=True)
def pronta(q):
    q.wait_for_selector('[data-pag],[data-aba],#btG',state='attached')
    if q.query_selector('#btG'):q.click('#btG');q.wait_for_selector('[data-aba]',state='attached')
def entra(p):   # cria a padaria de exemplo e deixa o login dos dois apps pronto
    p.goto(f'http://127.0.0.1:{PO}/'+URL['n']);p.click('text=Entrar e testar');p.wait_for_selector('[data-pag]',state='attached');p.wait_for_timeout(900)
with sync_playwright() as P:
    b=P.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--lang=pt-BR','--no-sandbox'])
    for k,g1,dur in L:
        if quais and k not in quais:continue
        o=C[k];c=b.new_context(viewport={'width':1080,'height':1920},color_scheme='light',locale='pt-BR',timezone_id='America/Bahia',service_workers='block');p=c.new_page();er=[];p.on('pageerror',lambda e:er.append(str(e)[:200]))
        c.add_init_script(SEM+";window.open=()=>null;sessionStorage.setItem('mc_convite','1');localStorage.setItem('mc_vivo','0')")
        p.clock.install(time='2027-01-08T17:30:00-03:00');entra(p);p.goto(f'http://127.0.0.1:{PO}/palco.html');app=URL.get(o.get('r'));app2=URL.get(o.get('r2'))
        p.evaluate("([o,p,i])=>{leg(p,i);return monta(o)}",[{'cap':o.get('cap'),'tit':o.get('tit',''),'novo':o['novo'],'app':app,'app2':app2,'ap':o.get('ap'),'at2':o.get('at2'),'selo':o.get('selo'),'k':k,'para':os.environ.get('PARA',''),'n':[x[0] for x in L].index(k),'g0':g1,'tot':g0,'ult':k=='fim'},TP[k],INI])
        f=f2=None;p.wait_for_timeout(300)
        if app:
            f=p.frame(name='um');f2=p.frame(name='dois') if app2 else None;fs=[q for q in(f,f2) if q];[pronta(q) for q in fs];p.clock.pause_at('2027-01-08T17:31:00-03:00');[q.add_style_tag(content=CSS) for q in fs]
            if o.get('prep2'):f2.evaluate(o['prep2']+';0')
            if o.get('prep'):f.evaluate(o['prep']+';0');time.sleep(.3);p.clock.run_for(500);f.evaluate((o['prep'] if 'click()' not in o['prep'] else '0')+';0')
            p.clock.run_for(900);time.sleep(.2);[q.evaluate("document.getAnimations().forEach(a=>{try{a.finish()}catch(e){}})") for q in fs]
        else:time.sleep(.5)
        n=round(dur*30);ev=sorted(o['ev'],key=lambda e:e[0]);tq=[(e[0],e[2],e[1]) for e in ev if e[1] in('tap','tap2')];cams=[(round(q[0]*dur,2),)+tuple(q[1:]) for q in o.get('cam',[])];cf=set();feitos=set();marc=set();rol=None
        alvo=[int(n*x) for x in(.08,.35,.55,.75,.94)]
        if not prev:tmp=f'seg/{k}.tmp.mp4';ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-vf','format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','19','-video_track_timescale','15360',tmp],stdin=subprocess.PIPE)
        t0=time.time()
        for i in range(n):
            t=i/30;p.clock.run_for(33 if i%3 else 34)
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
            for q in p.frames[1:]:q.evaluate(PASSO,dt)
            p.evaluate('([t,d])=>Q(t,d)',[t,dur])
            if prev:
                if i in alvo:p.screenshot(path=f'pv/{k}-{alvo.index(i)}.jpg',type='jpeg',quality=80)
            else:ff.stdin.write(p.screenshot(type='jpeg',quality=92))
        if not prev:ff.stdin.close();assert ff.wait()==0;os.rename(tmp,f'seg/{k}.mp4')
        print(k,n,round(time.time()-t0,1),er or '',flush=True);c.close()
