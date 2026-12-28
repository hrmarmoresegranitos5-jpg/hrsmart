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
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/vr/bv'));threading.Thread(target=srv.serve_forever,daemon=True).start();PO=srv.server_port
TP=json.load(open('tempos.json'));Q=lambda q:f"document.querySelector({json.dumps(q)})";A=lambda a,x='':Q(f'[data-a="{a}"]{x}')
G={'josefa':('5574900000041','Josefa Ramos','Josefa'),'carlos':('5574900000042','Carlos Souza','Carlos'),'marina':('5574900000043','Marina Alves','Marina'),'ze':('5574900000044','Zé Pereira','Seu Zé')}
J=lambda x:json.dumps(x,ensure_ascii=False)
def cl(q,*falas): # deixa a conversa pronta até um ponto
    r=f"quem('{G[q][0]}','{'Seu Zé' if q=='ze' else G[q][1]}');"
    for f in falas:r+=(f"fala({J(f)});" if isinstance(f,str) else f"fala({J(f[0])},{J(f[1])});")+"ela();"
    return r+"pronto();"
LOC=['Localização atual',{'loc':{'lat':-10.0031,'lng':-42.5012}}];AU={'tipo':'audio'}
J1='Bom dia! Quero 1 arroz de 5kg e 6 tomates';Z1='Bom dia, minha filha. Me mande um arroz Fazenda de cinco quilos.'
def pn(q,*falas): # o mesmo, visto do painel
    t,n=G[q][0],'Seu Zé' if q=='ze' else G[q][1];r=''
    for f in falas:
        x,o=(f,{}) if isinstance(f,str) else f;r+=f"demo.cliente('{t}',{J(x)},'{n}',{J(o)});demo.para('{t}');demo.vez('{t}');demo.para('{t}');"
    return r
aba=lambda x:f"document.querySelector('.nav [data-x={x}]').click();"
sub=lambda x:aba('loja')+f"document.querySelector('[data-a=sub][data-x={x}]').click();"
conv=lambda q:f"document.querySelector('[data-a=abreconv][data-x=\"{G[q][0]}\"]').click();"
SP=lambda n,c='.mk':f"[...document.querySelectorAll('.sp')].find(e=>/{n}/.test(e.innerText)).querySelector('{c}')"
PG="demo.sou('e3');"+aba('sep')+"document.querySelector('.cd').click();"
MK=lambda l:''.join(SP(n)+".click();"+("document.querySelector('#folha .b.p').click();" if kg else '') for n,kg in l)
VAL=lambda i,v:f"(i=>{{i.value='{v}';i.dispatchEvent(new Event('input',{{bubbles:true}}))}})({Q(i)})"
DIA="(d=>{d.nsug=9;d.sug=8430;d.faltas={'Carvão 3kg':3,'Leite em pó 400g':2};d.marcas={'Arroz Camil':5,'Café Pilão':2}})(Object.values(__rob.R.S.dia).sort((a,b)=>a.id<b.id?1:-1)[0]);__rob.pinta();"
RO=lambda q,k:f"{Q(q)}.getBoundingClientRect().top+scrollY-{k}"
H2=lambda t:f"[...document.querySelectorAll('h3,h2')].find(e=>/{t}/.test(e.innerText))"
CK="[...document.querySelectorAll('.hr-chave-l')].find(e=>/%s/.test(e.innerText))"
E1="exE1b2c3d4e5f6g7h8";D1="exD1b2c3d4e5f6g7h8"
cli=lambda q,**k:dict(ap='cli',r='C',quem=(q,G[q][2]),**k)
PJ="Object.values(__rob.R.S.ped).find(p=>p.nome==='Josefa Ramos')"
PEDJ=pn('josefa',J1,'O Fazenda','Quero sim','só isso',LOC,'centro, casa azul, pix','pode mandar')+f"window.OK=(async()=>{{const m=await import('/hr/roberto/rede.js'),p=()=>{PJ};m.faz('ped.pega',{{p:p().id}});for(const i of p().itens)m.faz('item.ok',{{p:p().id,item:i.id}});m.faz('ped.pronto',{{p:p().id,vol:2}});demo.conf=p().st}})();"
RO0=H2('O que faltou')+'.getBoundingClientRect().top+scrollY-330'
C={
'abre':dict(),
'numero':cli('josefa',cap=0,tit='Sem baixar aplicativo',prep=cl('josefa')+"lista(1)",ev=[(.56,'tap',Q('#abre')),(.58,'js',"sai()")],selo=(.72,'Só o WhatsApp',1,1590)),
'duas':dict(ap='alto',r='',r2='C',cap=0,tit='A mensagem chega no painel',quem=('josefa','Josefa'),prep2=cl('josefa'),ev=[(.05,'js2',f"escreve({J(J1)})"),(.24,'js2',f"fala({J(J1)})"),(.36,'js2',"dig()"),(.56,'js2',"ela()"),(.68,'tap',f"document.querySelector('[data-a=abreconv][data-x=\"{G['josefa'][0]}\"]')")]),
'josefa':cli('josefa',cap=0,tit='Qual marca de arroz?',prep=cl('josefa'),ev=[(.02,'js',f"escreve({J(J1)})"),(.12,'js',f"fala({J(J1)})"),(.24,'js',"dig()"),(.42,'js',"ela()")],selo=(.72,'Pergunta a marca',1,1590)),
'marca':cli('josefa',cap=0,tit='E o feijão?',prep=cl('josefa',J1),ev=[(.04,'js',"escreve('O Fazenda')"),(.18,'js',"fala('O Fazenda')"),(.3,'js',"dig()"),(.46,'js',"ela()")],selo=(.72,'Ofereceu feijão!',1,1590)),
'sim':cli('josefa',cap=0,tit='Vendeu mais um item',prep=cl('josefa',J1,'O Fazenda'),ev=[(.05,'js',"escreve('Quero sim')"),(.2,'js',"fala('Quero sim')"),(.32,'js',"dig()"),(.5,'js',"ela()")],selo=(.6,'+ 1 feijão',1,1590)),
'churras':cli('carlos',cap=0,tit='Churrasco pra 10',prep=cl('carlos'),ev=[(.02,'js',"escreve('Oi! Quero fazer um churrasco pra 10 pessoas')"),(.16,'js',"fala('Oi! Quero fazer um churrasco pra 10 pessoas')"),(.3,'js',"dig()"),(.5,'js',"ela()")],selo=(.76,'Lista pronta!',1,1590)),
'preco':cli('marina',cap=0,tit='Preço na hora',prep=cl('marina'),ev=[(.02,'js',"escreve('Quanto tá o café Maratá?')"),(.13,'js',"fala('Quanto tá o café Maratá?')"),(.25,'js',"dig()"),(.42,'js',"ela()")],selo=(.6,'Respondeu na hora',1,1590)),
'semmarca':cli('carlos',cap=0,tit='Não tem essa marca?',prep=cl('carlos'),ev=[(.02,'js',"escreve('Bom dia! Quero 1 café Pilão')"),(.16,'js',"fala('Bom dia! Quero 1 café Pilão')"),(.28,'js',"dig()"),(.46,'js',"ela()")],selo=(.7,'Mostra as que tem',1,1590)),
'assume':dict(ap='note',cap=0,tit='A conversa é sua',r='',prep=pn('josefa',J1)+conv('josefa'),cam=[(.03,1.65,'.chat')],ev=[(.42,'tap',A('assume'))],selo=(.62,'Você no comando',1,1490)),
'ze':cli('ze',cap=1,tit='Pedido por áudio',prep=cl('ze'),ev=[(.0,'js',"grava()"),(.86,'js',f"fala({J(Z1)},{J(AU)})")]),
'zer':cli('ze',cap=1,tit='Ela responde falando',prep=cl('ze')+f"fala({J(Z1)},{J(AU)});pronto()",ev=[(.0,'js',"ela();ouve(1.6)")]),
'audio':dict(ap='note',cap=1,tit='O áudio vira texto',r='',prep=pn('ze',[Z1,AU])+conv('ze'),cam=[(.1,1.65,'.chat')],selo=(.55,'Você lê e ouve',1,1490)),
'local':cli('josefa',cap=2,tit='Localização atual',prep=cl('josefa',J1,'O Fazenda','Quero sim','só isso'),ev=[(.34,'tap',Q('#pede')),(.46,'js',f"fala({J(LOC[0])},{J(LOC[1])})"),(.6,'js',"dig()"),(.8,'js',"ela()")],selo=(.6,'Um toque só',1,1590)),
'ensina':cli('marina',cap=2,tit='Ensina com vídeo',prep=cl('marina','Quero 2 leite e 1 café Maratá de 250g','não, só isso'),ev=[(.02,'js',"escreve('não sei mandar')"),(.13,'js',"fala('não sei mandar')"),(.22,'js',"dig()"),(.36,'js',"ela()"),(.56,'js',"cheio()")],selo=(.66,'Vídeo com voz',1,1590)),
'digita':cli('marina',cap=2,tit='Ou escreve o endereço',prep=cl('marina','Quero 2 leite e 1 café Maratá de 250g','não, só isso','não sei mandar'),ev=[(.04+i*.03,'js',f"escreve({J('Rua da escola, casa 32, centro. Pix'[:n])})") for i,n in enumerate(range(3,38,3))]+[(.46,'js',"fala('Rua da escola, casa 32, centro. Pix')"),(.56,'js',"dig()"),(.74,'js',"ela()")]),
'resumo':cli('josefa',cap=2,tit='Confere tudo antes',prep=cl('josefa',J1,'O Fazenda','Quero sim','só isso',LOC),ev=[(.0,'js',"escreve('centro, casa azul, pix')"),(.08,'js',"fala('centro, casa azul, pix')"),(.14,'js',"dig()"),(.26,'js',"ela()"),(.86,'js',"fala('pode mandar')")],selo=(.6,'Total: R$ 42,84',1,1590)),
'fila':dict(ap='note',cap=3,tit='Direto na separação',r='',prep=pn('josefa',J1,'O Fazenda','Quero sim','só isso',LOC,'centro, casa azul, pix')+aba('ped'),cam=[(.03,1.65,'.cd')],ev=[(.42,'js',pn('josefa','pode mandar'))],selo=(.6,'Chegou na fila!',1,1490,0)),
'separa':dict(cap=3,tit='Marca item por item',r='',prep="demo.sou('e3');"+aba('sep'),ev=[(.14,'tap',Q('.cd')),(.34,'tap',SP('Alface')),(.44,'rola',SP('Arroz')+".getBoundingClientRect().top+scrollY-280",.35),(.7,'tap',SP('Arroz')),(.85,'tap',SP('Guaraná'))]),
'peso':dict(cap=3,tit='Peso certo, valor certo',r='',prep=PG,ev=[(.12,'tap',SP('Peito')),(.36,'js',VAL('#kg','1')),(.42,'js',VAL('#kg','1,3')),(.48,'js',VAL('#kg','1,310')),(.68,'tap',Q('#folha .b.p'))],selo=(.78,'Valor acertado!',1,1425,1)),
'falta':dict(cap=3,tit='Faltou? Troca na hora',r='',prep=PG+f"scrollTo(0,{SP('Arroz')}.getBoundingClientRect().top+scrollY-330)",ev=[(.12,'tap',SP('Arroz','.nt')),(.42,'tap',"document.querySelectorAll('#folha .row')[1]"),(.76,'js',"demo.cliente('5574900000016','pode ser')")],selo=(.8,'O cliente aceitou!',1,1240)),
'pronto':dict(cap=3,tit='Compra pronta',r='',prep=PG+MK([('Tomate',1),('Alface',0),('Peito',1),('mussarela',1),('Arroz',0),('Guaraná',0)]),ev=[(.22,'tap',A('pronto')),(.58,'tap',A('vol','[data-x="2"]'))],selo=(.72,'Pode entregar!',1,1240)),
'entrega':dict(cap=4,tit='O entregador na rua',r='',prep="demo.sou('e4');"+aba('ent')+f"scrollTo(0,{H2('Prontas')}.getBoundingClientRect().top+scrollY-150)",ev=[(.5,'tap',A('sai'))],selo=(.66,'Saiu pra entrega',1,1480)),
'segue':dict(ap='alto',cap=4,tit='Aviso no WhatsApp',r='',r2='C',quem=('josefa','Josefa'),prep=PEDJ+aba('ped'),prep3=cl('josefa'),ev=[(.36,'js',f"(async()=>{{const m=await import('/hr/roberto/rede.js'),p={PJ};m.faz('ped.sai',{{p:p.id,ent:'e4'}})}})()")],selo=(.5,'Saiu pra entrega!',1,1540,1)),
'troco':dict(cap=4,tit='Troco sem erro',r='',prep="demo.sou('e4');"+aba('ent')+A('recebe')+".click()",ev=[(.3,'js',VAL('#rec-v','1')),(.36,'js',VAL('#rec-v','10')),(.42,'js',VAL('#rec-v','100')),(.82,'tap',A('fim'))]),
'dia':dict(ap='note',cap=5,tit='Quanto vendeu hoje',r='',prep=sub('resumo')+DIA,cam=[(.12,1.6,'[data-a=irped]'),(.52,1.7,'@Vendido por')],selo=(.72,'+ R$ 84,30 no dia',1,1490)),
'acerto':dict(cap=5,tit='Nada passa batido',r='',prep=sub('resumo')+DIA+f"scrollTo(0,{RO0})",ev=[(.62,'js',aba('ent')+"scrollTo(0,1e6)")],selo=(.74,'Quanto cobrar dele',1,1440)),
'precos':dict(cap=5,tit='Preço novo na hora',r='',prep=sub('produtos')+VAL('#bp','arroz')+";",ev=[(.14,'tap',"[...document.querySelectorAll('.row')].find(e=>/Fazenda 5kg/.test(e.innerText))"),(.38,'js',"window.PRE('25,90')"),(.52,'js',"document.querySelector('#folha form .b.p').scrollIntoView({block:'end'})"),(.66,'tap',Q('#folha form .b.p'))],selo=(.76,'Já está valendo!',1,1240)),
'equipe':dict(ap='note',cap=5,tit='Cada um no seu lugar',r='',prep=sub('equipe'),cam=[(.03,1.55,'.row b',200)],selo=(.55,'Acesso separado',1,1490)),
'liga':dict(cap=5,tit='Do seu jeito',r='',prep=sub('atendente'),ev=[(.22,'tap',CK%'combina'),(.62,'tap',CK%'udio')]),
'mercado':dict(ap='note',cap=5,tit='E no mercado todo',r='X',cam=[(.16,1.5,'.tela')],selo=(.68,'Projeto até 7 caixas',1,1490)),
'etapas':dict(cap=5,tit='Um caixa de cada vez'),
'fim':dict()}
PASSO="""async dt=>{for(const a of document.getAnimations()){if(!a.timeline||a.timeline.constructor.name!=='DocumentTimeline')continue;if(!a._m){a._m=1;a.pause();if(a.currentTime==null)a.currentTime=0}else{try{a.currentTime=+a.currentTime+dt;const f=a.effect.getComputedTiming();if(+a.currentTime>=f.endTime&&f.endTime!==Infinity)a.finish()}catch(e){}}}}"""
RESTO=float(os.environ.get('RESTO',0)) # refilmar só o final: total antigo, para a barra de cima continuar de onde parou
INI=.25;L=[];g0=0;ucap=None
for k in C:
    c=C[k];c['novo']=1 if c.get('cap')!=ucap else None;ucap=c.get('cap',ucap)
    d=sf.info(f'vz/{k}.wav').duration;dur=round((INI+d+(1.8 if k=='fim' else .5))*30)/30;L.append((k,g0,dur));g0+=dur
    c['ev']=[(round(e[0]*dur,2),)+tuple(e[1:]) for e in c.get('ev',[])]
    if c.get('selo'):c['selo']=(round(c['selo'][0]*dur,2),)+tuple(c['selo'][1:])
json.dump({'selos':{k:c['selo'][0] for k,c in C.items() if c.get('selo')},'L':L,'tot':g0,'ini':INI,'toques':{k:[[e[0],'msg' if e[1] in('js','js2') and ('fala(' in e[2] or 'ela()' in e[2] or 'demo.cliente' in e[2]) else e[1]] for e in C[k]['ev']] for k in C}},open('linha.json','w'));print('total',round(g0,1))
os.makedirs('seg',exist_ok=True);os.makedirs('pv',exist_ok=True)
with sync_playwright() as P:
    b=P.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--lang=pt-BR','--no-sandbox'])
    for k,g1,dur in L:
        if quais and k not in quais:continue
        o=C[k];c=b.new_context(viewport={'width':1080,'height':1920},color_scheme='light',locale='pt-BR',timezone_id='America/Bahia',service_workers='block');p=c.new_page();er=[];p.on('pageerror',lambda e:er.append(str(e)[:200]))
        c.add_init_script("Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>Promise.resolve()}});addEventListener('click',e=>{if(e.target.closest('a[target]'))e.preventDefault()},true)")
        p.clock.install(time='2026-12-29T09:30:00-03:00');p.goto(f'http://127.0.0.1:{PO}/palco.html');AP=lambda x:'cliente.html' if x=='C' else 'pdv.html' if x=='X' else 'hr/roberto/?quieto'+x;app=None if k in('abre','etapas','fim') else AP(o['r']);app2=AP(o['r2']) if o.get('r2') else None
        p.evaluate("([o,p,i])=>{leg(p,i);return monta(o)}",[{'cap':o.get('cap'),'tit':o.get('tit',''),'novo':o['novo'],'app':app,'app2':app2,'ap':o.get('ap'),'at2':o.get('at2'),'selo':o.get('selo'),'quem':o.get('quem'),'k':k,'n':[x[0] for x in L].index(k),'g0':g1,'tot':g0,'ult':k=='fim','dur':dur,'resto':RESTO and [dict((a,b) for a,b,_ in L)['mercado']/RESTO,dict((a,b) for a,b,_ in L)['mercado']]},TP[k],INI])
        f=f2=None;p.wait_for_timeout(300)
        if app:
            f=p.frame(name='um');f2=p.frame(name='dois') if app2 else None;fs=[q for q in(f,f2) if q];[q.wait_for_selector('.tela,.topo,.pas') for q in fs];[q.evaluate("import('/hr/roberto/rede.js').then(m=>{window.demo=m.demo;return 1})") for q in fs];p.clock.pause_at('2026-12-29T09:31:00-03:00');[q.add_style_tag(content='.demo,.hrt-cc,#recX{display:none!important}::-webkit-scrollbar{display:none}html{scrollbar-width:none;scroll-behavior:auto!important}.vj .vj-barra::before{display:none!important}.vj .vj-barra{background:#eef3ec!important;isolation:auto!important}#hrav{--av-bg:#fbfcfa!important}.vj .vj-janela{background:#f6f8f5!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}') for q in fs]
            if o.get('prep2'):f2.evaluate(o['prep2']+';0')
            f.evaluate("window.PRE=v=>{const i=[...document.querySelectorAll('#folha input')].find(i=>/26,90/.test(i.value));if(i){i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}))}}")
            if o.get('prep'):f.evaluate(o['prep']+';0');time.sleep(.3);p.clock.run_for(500);0
            if o.get('prep3'):time.sleep(.3);print('st',f.evaluate('window.OK.then(()=>demo.conf)'));f2.evaluate(o['prep3'])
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
                    r=f.evaluate("([s,h])=>{const e=s[0]==='@'?[...document.querySelectorAll('h2,h3')].find(e=>e.innerText.includes(s.slice(1)))?.closest('.vj-cartao,.c'):document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+(h||r.height/2)]}",[q[2],q[3] if len(q)>3 else 0])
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
                        elif e[1]=='js2':f2.evaluate(e[2]+';0')
                        elif e[1]=='folha':rol=(t,0,f.evaluate("(e=>e.scrollHeight-e.clientHeight)(document.querySelector('#folha>div'))"),e[3],1)
                        else:rol=(t,f.evaluate('scrollY'),f.evaluate(e[2]),e[3],0)
                    except Exception as x:print('FALHOU',k,e[0],str(x)[:160])
            if rol:
                x=min(1,(t-rol[0])/rol[3]);x=x*x*(3-2*x);y=rol[1]+(rol[2]-rol[1])*x;f.evaluate(f"document.querySelector('#folha>div').scrollTop={y};0" if rol[4] else f"scrollTo({{top:{y},behavior:'instant'}})")
                if t-rol[0]>rol[3]:rol=None
            if prev and i%5 and i not in alvo:continue
            dt=1000/30*(4 if prev else 1)
            for q in p.frames[1:]:q.evaluate(PASSO,dt);q.evaluate('t=>{window.passo&&passo(t)}',t)
            p.evaluate('([t,d])=>Q(t,d)',[t,dur])
            if prev:
                if i in alvo:p.screenshot(path=f'pv/{k}-{alvo.index(i)}.jpg',type='jpeg',quality=80)
            else:ff.stdin.write(p.screenshot(type='jpeg',quality=92))
        if not prev:ff.stdin.close();assert ff.wait()==0;os.rename(tmp,f'seg/{k}.mp4')
        print(k,n,round(time.time()-t0,1),er or '',flush=True);c.close()
