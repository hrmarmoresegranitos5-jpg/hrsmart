# filma.py prev|cheio [cenas] : grava o programa do Barão de verdade (desktop-pedidocerto, noite de exemplo) dentro do palco.html.
# Antes: LOJA=barao node preparar.js em desktop-pedidocerto. Cada cena liga um servidor próprio com uma cópia da mesma noite; notebook e celular se falam de verdade.
import sys,json,os,subprocess,time,http.server,threading,functools,shutil,tempfile
from playwright.sync_api import sync_playwright
import soundfile as sf
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def handle(s):
        try:super().handle()
        except (ConnectionError,BrokenPipeError):pass
PORTA=18300+int(os.environ.get('LADO','0'))*40;AQ='/home/claude/bv';PRG='/home/claude/hrsmart/desktop-pedidocerto'
prev=sys.argv[1]=='prev';quais=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2] else None
srv=http.server.ThreadingHTTPServer(('0.0.0.0',0),functools.partial(H,directory=AQ));threading.Thread(target=srv.serve_forever,daemon=True).start();PO=srv.server_port
def liga(pasta,porta):
    s=subprocess.Popen(['node','teste/liga-loja.js',pasta,str(porta)],cwd=PRG,stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True);return s,json.loads(s.stdout.readline())
def noite(b):   # monta uma vez a noite de exemplo e guarda a pasta
    d=tempfile.mkdtemp();s,n=liga(d,PORTA);p=b.new_page();p.goto(f"http://localhost:{n['porta']}/");p.click('[data-exemplo]');p.wait_for_selector('#exQ');p.wait_for_timeout(6000);p.evaluate("(async()=>{const T=(a,b)=>S.vendas.filter(v=>v.em>=a&&v.em<=b),R=l=>l.reduce((s,v)=>s+v.total,0);for(let i=0;i<40;i++){const n=Date.now(),h=T(ini(0),n),o=T(ini(0)-864e5,n-864e5);if(R(h)>R(o)*1.05&&R(h)/h.length>R(o)/o.length)break;PCExemplo.noite();await new Promise(r=>setTimeout(r,150))}})()");p.wait_for_timeout(1500);cod=p.evaluate("Object.fromEntries(S.mesas.map(m=>[m.n,m.codigo]))");lk=p.evaluate("PC.linkEquipe");p.close();time.sleep(1);s.kill();return d,cod,lk.split('equipe=')[1].split('&')[0]
TP=json.load(open('tempos.json'))
bt=lambda re,q='button':f"[...document.querySelectorAll({json.dumps(q)})].find(b=>{re}.test(b.innerText.trim())&&b.offsetParent)"
TOP=lambda e,k:f"(({e})?.getBoundingClientRect().top??0)+scrollY-{k}"
LIMPA="S.chamados.forEach(c=>c.ok=true);S.pedidos.forEach(p=>p.itens.forEach(i=>{if(i.status==='pronto')i.status='entregue'}));"
ACEITA="S.pedidos.filter(esperaAc).forEach(p=>{p.aceito=now();p.itens.forEach(i=>{i.status='preparo'})});"
GAR="ui.gar.user='Ana';sessionStorage.setItem('pc_gar','Ana');Object.assign(ui.gar,{mesa:null,lancando:false,cart:[],quem:''});setView('garcom');"
CX=lambda aba,sel="":f"ui.cx.aba='{aba}';ui.cx.sel={json.dumps(sel) if sel else 'null'};setView('caixa');"
CAT=lambda n:f"[...document.querySelectorAll('#lista *')].find(e=>!e.children.length&&e.textContent.trim()==={json.dumps(n)})"
BIA="localStorage.setItem('pc_quem','Bia');sessionStorage.setItem('pc_quem_ok','1');"
C={
'abre':dict(),
'duas':dict(ap='alto',r='note',r2='gar',cap=0,tit='Notebook e celular juntos',prep=LIMPA+ACEITA+"save();"+CX('pedidos'),prep2=GAR,ev=[(.4,'tap',"[...document.querySelectorAll('.cmc')].find(c=>/Mesa 8/.test(c.innerText)).querySelector('.btn.ok')")],selo=(.52,'Chegou na hora!',1,1240,1)),
'mesas':dict(cap=0,tit='Todas as mesas',r='gar',antes=LIMPA+'save();',prep=GAR+"scrollTo(0,"+TOP("document.querySelector('.ct-fil')",40)+")",ev=[(.42,'tap',bt('/^Falta pagar/','.chip')),(.72,'tap',"[...document.querySelectorAll('.gm')].find(e=>/^\\s*5\\b/.test(e.innerText))"),(.76,'rola',TOP("document.querySelector('.gpn')",24),.5)],selo=(.3,'10 abertas',1,1500)),
'cliente':dict(cap=1,tit='Pede sem levantar',r='cli',m=11,ev=[(.26,'rola',TOP(CAT('Porções'),90),1.0),(.62,'tap',"document.querySelector('[data-add=\"ba-kibe\"]')"),(.84,'tap',"document.querySelector('.cartbar .btn')")],selo=(.48,'Com foto e preço',0,1500)),
'libera':dict(cap=1,tit='Confere antes',r='gar',antes=LIMPA+'save();',pede=5,prep=GAR,ev=[(.24,'tap',"document.querySelector('#atQ .at-vou,#atQ button:not(.at-x)')"),(.62,'tap',"document.querySelector('#mbox .btn.ok')")],selo=(.7,'Liberado!',1,1330)),
'lanca':dict(cap=1,tit='O garçom lança',r='gar',antes=LIMPA+'save();',prep=GAR+"ui.gar.mesa=5;ui.gar.lancando=true;render();scrollTo(0,0)",ev=[(.2,'tap',bt('/^Beto$/')),(.4,'js',bt('/^Porções$/')+'.click()'),(.64,'tap',"[...document.querySelectorAll('button,.pc,.gp')].find(b=>/^Porção de kibe/.test(b.innerText.trim())&&b.offsetParent)"),(.84,'tap',bt('/^Adicionar ·/','#mbox button'))],selo=(.9,'Na conta do Beto!',1,1330)),
'numero':dict(cap=1,tit='Comanda pelo número',r='gar',antes=LIMPA+'save();',prep=GAR+"scrollTo(0,"+TOP("document.querySelector('.nu-bt')",330)+")",ev=[(.2,'tap',"document.querySelector('.nu-bt')"),(.4,'tap',"document.querySelector('.nu-t .btn:nth-child(1)')"),(.52,'tap',"document.querySelector('.nu-t .btn:nth-child(4)')"),(.74,'tap',"document.querySelector('.nu-l')"),(.76,'rola',TOP("document.querySelector('.gpn')",24),.4)],selo=(.82,'Achou!',1,1500)),
'caixa':dict(ap='note',cap=2,tit='Tocou, foi',r='note',antes=LIMPA+'save();',prep=CX('pedidos'),cam=[(.04,1.6,'.cmc.nv')],ev=[(.34,'tap',"document.querySelector('.cmc.nv .btn.ok')"),(.68,'tap',"document.querySelector('.cmc.nv .btn.ok')")],selo=(.42,'Foi pra cozinha!',1,1500)),
'cozinha':dict(ap='note',cap=2,tit='O mais antigo primeiro',r='note',antes=LIMPA+ACEITA+'save();',prep="ui.coz.setor='todos';setView('cozinha');tvAbre();",cam=[(.3,1.5,'.kc')],selo=(.55,'Com o tempo',0,1500)),
'conta':dict(cap=3,tit='Só a sua parte',r='cli',m=5,prep=BIA+"contaCliente(5)",ev=[(.36,'tap',bt('/^Minha parte/','#mbox button')),(.8,'tap',bt('/^(Chamar para pagar|Pagar) R/','#mbox button'))],selo=(.46,'Só o que é dela',1,400)),
'recebe':dict(ap='note',cap=3,tit='Recebeu, liberou',r='note',antes=LIMPA+'save();',prep=CX('contas','m12')+"scrollTo(0,"+TOP("document.querySelector('#cxv')",430)+")",cam=[(.03,1.55,'#cxv'),(.46,1.5,'#mbox'),(.62,1.55,'#cxv'),(.76,1,'body')],ev=[(.3,'tap',bt('/^Dinheiro$/')),(.48,'tap',"document.querySelector('#dinok')"),(.7,'tap',bt('/^Fechar e liberar mesa/'))],selo=(.78,'Mesa liberada!',1,1500)),
'fecha':dict(ap='note',cap=4,tit='Fechou a noite',r='note',antes=LIMPA+'save();',prep=CX('pedidos'),cam=[(.42,1.7,'#mbox')],ev=[(.26,'tap',bt('/^Fechamento do dia/'))],selo=(.62,'Tudo somado!',1,1500)),
'dono':dict(cap=4,tit='O dono acompanha',r='dono',antes=LIMPA+"localStorage.setItem('pc_natal_nao','1');save();",prep="sessionStorage.setItem('pc_dono','1');ui.pn.tab='inicio';setView('painel');scrollTo(0,"+TOP("[...document.querySelectorAll('#app *')].find(e=>!e.children.length&&e.textContent.trim()==='Faturamento hoje')",150)+")",ev=[(.5,'rola',"scrollY+420",.9)],selo=(.3,'Ao vivo',1,1500)),
'passo':dict(),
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
    b=P.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--lang=pt-BR','--no-sandbox']);BASE,COD,CH=noite(b);porta=PORTA+1
    for k,g1,dur in L:
        if quais and k not in quais:continue
        o=C[k];pasta=sv=None;er=[];porta+=1;IP='127.0.0.1'
        c=b.new_context(viewport={'width':1080,'height':1920},color_scheme='dark',locale='pt-BR',timezone_id='America/Bahia',service_workers='block');URL={}
        c.add_init_script("try{sessionStorage.setItem('pc_bar_ab','1');localStorage.setItem('pc_aviso_ok','1');localStorage.setItem('pc_at_nao','1');Element.prototype.scrollIntoView=function(){}}catch(e){}")
        if o.get('r'):
            pasta=tempfile.mkdtemp();shutil.copytree(BASE,pasta,dirs_exist_ok=True);sv,nn=liga(pasta,porta);IP=nn['ip'];W=f"http://{IP}:{nn['porta']}/";N=f"http://localhost:{nn['porta']}/";URL={'note':N,'gar':f'{W}?equipe={CH}&v=garcom','dono':f'{W}?equipe={CH}&v=painel','cli':W+'m/'+COD[str(o.get('m',5))]}
            if o.get('antes'):   # arruma a noite pelo notebook, numa página à parte
                c0=b.new_context();q0=c0.new_page();q0.goto(N);q0.wait_for_selector('#exQ');q0.wait_for_timeout(2500);q0.evaluate(o['antes']+'0');q0.wait_for_timeout(1200);c0.close()
            if o.get('pede'):   # um cliente de verdade manda o pedido de outro celular
                c0=b.new_context(viewport={'width':390,'height':844});q0=c0.new_page();q0.goto(W+'m/'+COD[str(o['pede'])]);q0.wait_for_timeout(5000);q0.evaluate("localStorage.setItem('pc_quem','Bia');sessionStorage.setItem('pc_quem_ok','1');ui.cli.cart=[montaItem(S.produtos.find(p=>p.id==='ba-caneca'),2,{})];enviarPedido('cli')");q0.wait_for_timeout(1500);c0.close()
        p=c.new_page();p.on('pageerror',lambda e:er.append(str(e)[:200]));p.clock.install();p.goto(f'http://{IP}:{PO}/palco.html');app=URL.get(o.get('r'));app2=URL.get(o.get('r2'))
        p.evaluate("([o,p,i])=>{leg(p,i);return monta(o)}",[{'cap':o.get('cap'),'tit':o.get('tit',''),'novo':o['novo'],'app':app,'app2':app2,'ap':o.get('ap'),'at2':o.get('at2'),'selo':o.get('selo'),'k':k,'n':[x[0] for x in L].index(k),'g0':g1,'tot':g0,'ult':k=='fim'},TP[k],INI])
        f=f2=None;p.wait_for_timeout(300)
        if app:
            f=p.frame(name='um');f2=p.frame(name='dois') if app2 else None;fs=[q for q in(f,f2) if q]
            for q in fs:q.wait_for_selector('#app *',state='attached')
            p.wait_for_timeout(6500)
            for q in fs:q.add_style_tag(content='#exQ,.ajuda,.cookie,.avdemo{display:none!important}::-webkit-scrollbar{display:none}html{scrollbar-width:none;scroll-behavior:auto!important}'+('#atQ{display:none!important}' if k in('mesas','lanca','numero') else ''))
            for q in fs:q.evaluate("(()=>{const e=[...document.querySelectorAll('button,a')].find(b=>b.textContent.trim()==='Agora não');e&&e.click()})()")
            for q in fs:q.evaluate("document.querySelectorAll('img').forEach(i=>{i.loading='eager'})")
            if o.get('prep2'):f2.evaluate(o['prep2']+';0')
            if o.get('prep'):f.evaluate(o['prep']+';0')
            if k=='cliente':   # as fotos do cardápio carregam ao passar por elas
                for y in range(0,9000,500):f.evaluate(f'scrollTo(0,{y})');p.wait_for_timeout(120)
                f.evaluate('scrollTo(0,0)')
            if k=='lanca':f.evaluate("Promise.all(S.produtos.filter(p=>/^Por/.test(p.cat)&&p.foto).map(p=>{const i=new Image();i.src=p.foto;(window._gd=window._gd||[]).push(i);return i.decode().catch(()=>0)}))")
            p.wait_for_timeout(1500)
            if o.get('prep') and 'scrollTo' in o['prep']:f.evaluate(o['prep'][o['prep'].index('scrollTo'):]+';0')
            p.clock.pause_at(int(time.time())+2);p.clock.run_for(300);time.sleep(.2);[q.evaluate("document.getAnimations().forEach(a=>{try{a.finish()}catch(e){}})") for q in fs]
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
                        elif e[1]=='folha':rol=None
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
        print(k,n,round(time.time()-t0,1),er or '',flush=True);c.close();sv and sv.kill()
