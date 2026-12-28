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
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/cn/bv'));threading.Thread(target=srv.serve_forever,daemon=True).start();PO=srv.server_port
TP=json.load(open('tempos.json'));Q=lambda s:f"document.querySelector({json.dumps(s)})";A=lambda a,x='':Q(f'[data-a="{a}"]{x}')
TOP=lambda s,k:f"({Q(s)}?.getBoundingClientRect().top??0)+scrollY-{k}"
B='DADOS.B.';COB=lambda n:f"[...document.querySelectorAll('[data-cob]')][{n}]"
BAI="TELA.bairro='Farofa';";MAR="DADOS.B.clientes.find(c=>c.eu)";FM=f"DADOS.B.faturas.find(f=>f.c==={MAR}.id&&!f.pago).id"
ENCHE="(f=>{f.nome.value='Rafael Nunes';f.tel.value='74 90000-3000';f.rua.value='Rua Nova, 12';f.ok.checked=true})(document.querySelector('form').elements)"
NOVO="ACOES.novoPedido({nome:'Rafael Nunes',tel:'74 90000-3000',rua:'Rua Nova, 12',bairro:'Farofa',plano:'p5'});DIZ('Novo pedido de instalação','Rafael Nunes, Farofa')"
W=lambda p,s=-21:f"IR('t/101');TELA.w={{id:101,p:{p},ck:[1,1,1],sinal:{s},mat:{{rot:1,onu:1,cabo:80,con:2}},ass:null}};IR('t/101')"
import math
RAB=[(48+i*5.6+13*math.sin(i*.95),88+(30 if i<12 else 17)*math.cos(i*.95)-i*.4) for i in range(40)]
C={
'abre':dict(),
'duas':dict(ap='alto',r='p/inicio',r2='s',cap=0,tit='Notebook e celular juntos',prep2=BAI+"IR('s');document.querySelector('[data-a=pedir][data-v=p5]').click();"+ENCHE,ev=[(.42,'tap2',"document.querySelector('form .b.p')")],selo=(.6,'Chegou na hora!',1,1240,1)),
'site':dict(cap=0,tit='Chega na minha casa?',r='s',ev=[(.36,'tap',A('bairro','[data-v=Farofa]')),(.62,'rola',TOP('#bairros',130),.7)],selo=(.5,'Chega sim!',1)),
'assina':dict(cap=0,tit='Pedido em 1 minuto',r='s',prep=BAI+"IR('s');scrollTo(0,"+TOP('[data-a=pedir][data-v=p5]',420)+")",ev=[(.14,'tap',A('pedir','[data-v=p5]')),(.38,'js',ENCHE),(.66,'tap',"document.querySelector('form .b.p')")],selo=(.76,'Pedido feito!',1)),
'chega':dict(ap='note',cap=0,tit='Cai no seu painel',r='p/inicio',cam=[(.02,1.62,'#precisa'),(.42,1.6,'#folha')],ev=[(.1,'js',NOVO),(.4,'tap',Q('#precisa [data-id]')),(.63,'tap',A('mt','[data-v=Carlos]')),(.84,'tap',A('marcar'))],selo=(.89,'Técnico marcado',1,1490)),
'tecnico':dict(cap=1,tit='O técnico na rua',r='t',ev=[(.12,'tap',A('ir','[data-v="t/101"]')),(.36,'tap',Q('#rota')),(.54,'tap',A('passo')),(.7,'tap',"document.querySelectorAll('.ck')[0]"),(.8,'tap',"document.querySelectorAll('.ck')[1]"),(.9,'tap',"document.querySelectorAll('.ck')[2]")],selo=(.6,'Passo a passo',0)),
'sinal':dict(r='t/101',cap=1,tit='Sinal medido na hora',prep=W(2,-29),ev=[(.24,'tap',A('sinal','[data-v="1"]'))]+[(.28+i*.045,'js',A('sinal','[data-v="1"]')+'.click()') for i in range(8)],selo=(.66,'Sinal bom!',1)),
'assinatura':dict(r='t/101',cap=1,tit='Assina na tela',prep=W(4),ev=[(.03+i*.0125,'js',f"TRACO([[{a:.1f},{b:.1f}]])") for i,(a,b) in enumerate(RAB)]+[(.6,'tap',A('passo'))],selo=(.74,'Estoque baixou',1,1500)),
'fatura':dict(cap=2,tit='Fatura com Pix',r='c',ev=[(.2,'tap',A('pix')),(.52,'tap',Q('#folha [data-a=copia]')),(.76,'tap',A('paguei'))],selo=(.84,'Pago!',1)),
'baixa':dict(ap='alto',cap=2,tit='Baixa automática',r='p/cobrancas',r2='c',prep="TELA.cob='pagas';IR('p/cobrancas')",prep2="document.querySelector('[data-a=pix]').click()",ev=[(.2,'tap2',"document.querySelector('[data-a=paguei]')"),(.34,'js',"DIZ('Pix recebido','Marina Alves, R$ 89,90')")],selo=(.42,'Caiu sozinha!',1,1240,1)),
'cobra':dict(r='p/cobrancas',cap=2,tit='Cobrança pronta',prep="IR('p/cobrancas')",ev=[(.1,'rola',f"{COB(3)}.getBoundingClientRect().top+scrollY-170",.8),(.46,'tap',COB(3)+".querySelector('[data-a=cobrar]')")],selo=(.6,'É só mandar',1,960)),
'quinze':dict(r='p/cobrancas',cap=2,tit='15 dias contados',prep="IR('p/cobrancas');scrollTo(0,"+f"{COB(4)}.getBoundingClientRect().top+scrollY-190)",ev=[(.46,'rola',f"{COB(3)}.getBoundingClientRect().top+scrollY-190",.55),(.78,'tap',COB(3)+".querySelector('[data-a=suspender]')")],selo=(.16,'Conta sozinho',1,300)),
'confia':dict(r='p/cobrancas',cap=2,tit='Liberar na confiança',prep="IR('p/cobrancas');scrollTo(0,"+f"{COB(4)}.getBoundingClientRect().top+scrollY-190);{COB(4)}.querySelector('[data-a=cliente]').click()",ev=[(.05,'folha',"999",.6),(.56,'tap',A('confiar'))],selo=(.68,'Mais 3 dias!',1)),
'caiu':dict(cap=3,tit='Resolve sozinho',r='c',ev=[(.1,'tap',A('parou')),(.36,'tap',A('dg')),(.72,'tap',A('dg'))],selo=(.46,'Passo a passo',0,1500)),
'chamado':dict(r='c/parou',cap=3,tit='Acompanha o técnico',prep="TELA.dg=2;IR('c/parou')",ev=[(.24,'tap',A('dgnao'))],selo=(.5,'Visita marcada',1)),
'queda':dict(ap='alto',at2=1.5,cap=3,tit='Avisa o bairro todo',r='p/rede',r2='c',ev=[(.12,'tap',A('queda')),(.34,'tap',A('qb','[data-v=Farofa]')),(.54,'tap',A('qsim'))],selo=(.68,'Todos avisados!',1,1240,1)),
'rede':dict(ap='note',cap=4,tit='Cada caixa da rede',r='p/rede',cam=[(.02,1.7,'.mp'),(.4,1.6,'#folha')],ev=[(.36,'tap',A('caixa','[data-id="Caixa 06"]'))],selo=(.6,'5 portas livres',1,1500)),
'equip':dict(r='p/rede',cap=4,tit='Onde está o roteador',prep="TELA.rd='equip';IR('p/rede')",ev=[(.12+i*.07,'js',f"(i=>{{i.value='{x}';i.dispatchEvent(new Event('input',{{bubbles:true}}))}})(document.querySelector('[data-busca]'))") for i,x in enumerate(['RT-2','RT-20','RT-208','RT-2087','RT-20872'])],selo=(.5,'Achou na hora',1)),
'plano':dict(cap=5,tit='Mais velocidade',r='c/planos',ev=[(.34,'tap',A('np','[data-v=p5]')),(.7,'tap',A('trocaplano'))],selo=(.8,'500 mega!',1)),
'indica':dict(cap=5,tit='Indicou, ganhou',r='c/indica',ev=[(.4,'rola','260',.7)],selo=(.3,'R$ 20 de desconto',1,1490)),
'lucro':dict(ap='note',cap=5,tit='Quanto sobrou',r='p/resultado',cam=[(.2,1.75,'#lucro',70)],selo=(.62,'Conta fechada',1,1500)),
'saiu':dict(ap='note',cap=5,tit='Quem cancelou',r='p/resultado',cam=[(.02,1.75,'#saiu+.c')],selo=(.4,'Com o motivo',0,1500)),
'liga':dict(cap=5,tit='Do seu jeito',r='p/ajustes',ev=[(.2,'tap',"document.querySelector('[data-cfg=indica]').closest('label')"),(.6,'tap',"document.querySelector('[data-cfg=lembrete]').closest('label')")],selo=(.42,'Liga e desliga',0,1500)),
'fim':dict()}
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
        p.clock.install(time='2026-12-29T09:30:00-03:00');p.goto(f'http://127.0.0.1:{PO}/palco.html');app=None if k in('abre','fim') else 'hr/provedor/#/'+o.get('r','p/inicio');app2='hr/provedor/#/'+o['r2'] if o.get('r2') else None
        p.evaluate("([o,p,i])=>{leg(p,i);return monta(o)}",[{'cap':o.get('cap'),'tit':o.get('tit',''),'novo':o['novo'],'app':app,'app2':app2,'ap':o.get('ap'),'at2':o.get('at2'),'selo':o.get('selo'),'k':k,'n':[x[0] for x in L].index(k),'g0':g1,'tot':g0,'ult':k=='fim'},TP[k],INI])
        f=f2=None;p.wait_for_timeout(300)
        if app:
            f=p.frame(name='um');f2=p.frame(name='dois') if app2 else None;fs=[q for q in(f,f2) if q];[q.wait_for_selector('.tela') for q in fs];p.clock.pause_at('2026-12-29T09:31:00-03:00');[q.add_style_tag(content='.hrt-card{display:none!important}::-webkit-scrollbar{display:none}html{scrollbar-width:none;scroll-behavior:auto!important}.vj .vj-barra::before{display:none!important}.vj .vj-barra{background:#eef3ec!important;isolation:auto!important}#hrav{--av-bg:#fbfcfa!important}.vj .vj-janela{background:#f6f8f5!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}') for q in fs]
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
