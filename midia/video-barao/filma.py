import sys,json,os,subprocess,time,re,http.server,threading,functools
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def handle(s):
        try:super().handle()
        except (ConnectionError,BrokenPipeError):pass
prev=sys.argv[1]=='prev';quais=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2] else None
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/bv'));threading.Thread(target=srv.serve_forever,daemon=True).start();PO=srv.server_port
import soundfile as sf
TP=json.load(open('tempos.json'));APP='hr/pedidocerto/index.html?loja=barao&sistema'
B=lambda tx,raiz='body':f"[...document.querySelectorAll('{raiz} button,{raiz} .pc,{raiz} .gvt,{raiz} .mesa,{raiz} .chip,{raiz} .opc')].filter(e=>e.offsetParent&&/{tx}/.test(e.innerText))"
b0=lambda tx,raiz='body':B(tx,raiz)+'[0]'
def ls(sel,k): return f"document.querySelector('{sel}').getBoundingClientRect().top+scrollY-{k}"
C={ # k: cap, aparelho novo?, título, extra, preparo, eventos (t em segundos; 'tap' = dedo)
'abre':dict(cap=None,tit='',x=.5),
'qr':dict(cap=0,novo=1,tit='Cardápio digital na mesa',x=.9,prep="ui.view='cliente';setMesa(mesaByN(5).codigo);scrollTo(0,0)",ev=[(3.55,'js',"sessionStorage.removeItem('pc_bar_ab');PCBar.abertura()"),(6.4,'js',"document.querySelector('.hero video')&&(document.querySelector('.hero video')._t=.3)")]),
'foto':dict(cap=0,tit='Fotos e filmes de cada produto',x=.9,prep="ui.view='cliente';setMesa(mesaByN(5).codigo);scrollTo(0,"+ls('#cat0',12)+")",ev=[(1.0,'tap',b0('Chopp Brahma','#lista')),(4.2,'tap',b0('Caneca','#mbox')),(5.35,'js',"closeModal();abrirProd('cli','b3',1)"),(6.0,'tap',b0('Morango','#mbox')),(6.5,'js',"mbox.style.scrollBehavior='auto';mbox.scrollTop=0"),(6.7,'js',"mbox.scrollTop=0;Object.defineProperty(mbox,'scrollTop',{set(){},get(){return 0},configurable:true});mbox.scrollTo=mbox.scrollBy=()=>{};mbox.style.overflow='hidden';mbox.querySelectorAll('*').forEach(e=>e.scrollIntoView=()=>{})")]),
'pede':dict(cap=0,tit='Cada um pede no seu nome',x=1.0,quem=0,prep="abrirMesa(5);ui.view='cliente';setMesa(mesaByN(5).codigo);ui.cli.cart=['b1','b5'].map(x=>montaItem(S.produtos.find(p=>p.id===x),1));render();PCBar.prepara();verCart('cli')",ev=[(1.0,'tap',b0('Enviar|Confirmar|Fazer pedido','#mbox')),(1.75,'js',"quemIn.value='B'"),(1.9,'js',"quemIn.value='Bi'"),(2.05,'js',"quemIn.value='Bia'"),(2.7,'tap',b0('minha comanda')),(5.4,'js',"scrollTo(0,[...document.querySelectorAll('.cli *')].find(e=>/^Seu pedido/.test(e.innerText||'')).getBoundingClientRect().top+scrollY-150)")]),
'parte':dict(cap=0,tit='Cada um paga a sua parte',x=.9,prep="ui.view='cliente';setMesa(mesaByN(5).codigo);scrollTo(0,190)",ev=[(1.75,'tap',"document.querySelector('.cli>.mbar button')"),(3.1,'js',"contaCliente(5)"),(4.5,'tap',b0('minha parte','.bmp')),(6.0,'js',"(v=>{S.pagamentos.push({id:'v1',valor:v,forma:'Pix',auto:true,em:now(),mesa:5,quem:'Bia'});save();pixPago(v,'Mesa 5 · Bia',{mesa:5},0)})(PCBar.porPessoa(mesaByN(5)).l.find(x=>x.quem==='Bia').falta)")]),
'mesas':dict(cap=1,novo=1,tit='Aplicativo do garçom',x=.7,prep="ui.view='garcom';ui.gar.mesa=null;ui.gar.lancando=false;render();scrollTo(0,0)",ev=[(5.3,'js',"S.chamados.push({id:'v2',mesa:11,tipo:'garcom',em:now(),ok:false});save()"),(6.6,'js',"(p=>kds(p.id,p.itens.map((x,i)=>i).join(','),'pronto'))(S.pedidos.find(p=>p.mesa===2));render()")]),
'lanca':dict(cap=1,tit='Pedido na mesa, sem papel',x=1.4,prep="ui.view='garcom';ui.gar.mesa=5;ui.gar.lancando=true;ui.gar.cart=[];render();scrollTo(0,0)",ev=[(1.2,'tap',b0('^Beto$')),(2.6,'tap',b0('Mojito')),(3.7,'tap',b0('^Adicionar ·','#mbox')),(4.75,'tap',b0('Ver meu pedido')),(5.95,'tap',b0('Enviar','#mbox'))]),
'couvert':dict(cap=1,tit='Couvert e conta por pessoa',x=.9,prep="ui.view='garcom';ui.gar.mesa=5;ui.gar.lancando=false;render();scrollTo(0,"+ls('.bcv',330)+")",ev=[(1.9,'tap',"document.querySelector('.bcv [aria-label=\"Mais uma pessoa\"]')"),(2.8,'tap',"document.querySelector('.bcv [aria-label=\"Mais uma pessoa\"]')")]),
'cozinha':dict(cap=2,novo=1,ap='tab',tit='Pedidos na tela, em ordem',x=.8,prep="ui.view='cozinha';render();scrollTo(0,0)",ev=[(5.0,'tap',b0('^Pronto$'))]),
'caixa':dict(cap=3,novo=1,ap='tab',tit='Conta fechada sem erro',x=.9,couv=1,prep="ui.view='caixa';ui.cx.sel='m5';render();scrollTo(0,"+ls('.bcv',420)+")",ev=[(3.9,'rola',ls('#cxv',420),.7),(5.3,'tap',b0('^Dinheiro$')),(6.6,'tap',b0('R\\$ 130','#mbox'))]),
'dono':dict(cap=4,novo=1,tit='O movimento no seu celular',x=.9,prep="SS.setItem('pc_dono','1');ui.view='painel';ui.pn.tab='inicio';render();document.querySelector('.ntl,.ntcard')&&0;scrollTo(0,0)",ev=[(1.2,'rola','290',.9),(3.6,'rola','620',.9),(5.4,'js',"ui.pn.tab='relatorios';render();scrollTo(0,0)"),(6.2,'rola','330',1.2)]),
'happy':dict(cap=4,tit='Happy hour e shows',x=.9,prep="SS.setItem('pc_dono','1');ui.view='painel';ui.pn.tab='loja';render();scrollTo(0,"+ls('.bdias',170)+")",ev=[(3.2,'tap',b0('^Sex$','.bdias')),(4.7,'js',"ui.view='cliente';setMesa('delivery');scrollTo(0,"+ls('.bhh',90)+")")]),
'muda':dict(cap=4,tit='Muda uma vez, vale para todos',x=.9,prep="SS.setItem('pc_dono','1');ui.view='painel';ui.pn.tab='cardapio';render();window.ip=()=>[...document.querySelectorAll('td input[type=number]')].find(e=>/pEd\\(3,'preco'/.test(e.getAttribute('onchange')));window.apr=()=>{let r=ip();while(r&&r!==document.body){r=r.parentElement;if(/auto|scroll/.test(getComputedStyle(r).overflowX)){r.scrollLeft+=ip().getBoundingClientRect().right-r.getBoundingClientRect().right+10;break}}};apr();scrollTo(0,230)",ev=[(.05,'js',"apr()"),(1.2,'tap',"ip()"),(1.7,'js',"ip().style.outline='4px solid #ffc04d';ip().value='2'"),(1.9,'js',"ip().value='24'"),(2.5,'js',"ip().dispatchEvent(new Event('change'));apr();scrollTo(0,230)"),(3.6,'js',"ui.view='cliente';setMesa('delivery');scrollTo(0,"+ls('#cat1',60)+")"),(6.2,'js',"SS.setItem('pc_dono','1');ui.view='painel';ui.pn.tab='estoque';S.produtos.forEach((p,i)=>{if(i<9){p.estoque=[48,30,null,22,18,15,24,null,9][i];p.minimo=6}});render();scrollTo(0,230)"),(6.24,'js',"scrollTo(0,230)")]),
'mais':dict(cap=4,tit='Ligue só o que usar',x=.9,prep="SS.setItem('pc_dono','1');ui.view='painel';ui.pn.tab='loja';render();scrollTo(0,[...document.querySelectorAll('h3')].find(e=>/Cupons de desconto/.test(e.innerText)).getBoundingClientRect().top+scrollY-200)",ev=[(2.0,'js',"scrollTo(0,[...document.querySelectorAll('.fn')].find(e=>e.offsetParent&&/QR da mesa/.test(e.innerText)).getBoundingClientRect().top+scrollY-120)"),(2.3,'rola',"scrollY+470",2.4),(5.3,'js',"fechamentoDia()"),(6.9,'js',"closeModal()")]),
'fim':dict(cap=None,tit='',x=1.6)}
PASSO="""async dt=>{for(const a of document.getAnimations()){if(!a.timeline||a.timeline.constructor.name!=='DocumentTimeline')continue;if(!a._m){a._m=1;a.pause();if(a.currentTime==null)a.currentTime=0}else{try{a.currentTime=+a.currentTime+dt;const f=a.effect.getComputedTiming();if(+a.currentTime>=f.endTime&&f.endTime!==Infinity)a.finish()}catch(e){}}}
 await Promise.all([...document.querySelectorAll('video')].filter(v=>v.readyState>1&&!v.closest('.cheio[style*="opacity: 0"]')).map(v=>new Promise(ok=>{v.pause();let t=(v._t??0)+dt/1000;const d=v.duration||1;if(t>=d-.02)t=v.loop?t%d:d-.03;v._t=t;setTimeout2(ok,1500);v.onseeked=()=>ok();v.currentTime=t;})));}"""
INI=.3;L=[];g0=0;D={}
for k in C:
    d=sf.info(f'vz/{k}.wav').duration;dur=round((INI+d+C[k]['x']-.3)*30)/30;L.append((k,g0,dur));g0+=dur
json.dump({'L':L,'tot':g0,'ini':INI,'toques':{k:[[e[0],e[1]] for e in C[k].get('ev',[])] for k in C}},open('linha.json','w'));print('total',round(g0,1))
os.makedirs('seg',exist_ok=True);os.makedirs('pv',exist_ok=True)
def rota(r): r.fulfill(path='/home/claude/webk/'+re.search(r'/([a-z0-9-]+)\.mp4',r.request.url).group(1)+'.webm',content_type='video/mp4')
with sync_playwright() as P:
    b=P.chromium.launch(args=['--lang=pt-BR'],env={**os.environ,'LANGUAGE':'pt_BR','LANG':'pt_BR.UTF-8'})
    for k,g1,dur in L:
        if quais and k not in quais:continue
        o=C[k];c=b.new_context(viewport={'width':1080,'height':1920},color_scheme='dark',locale='pt-BR',timezone_id='America/Bahia',service_workers='block');c.route('**/*.mp4',rota);p=c.new_page();er=[];p.on('pageerror',lambda e:er.append(str(e)[:200]))
        c.add_init_script("window.setTimeout2=window.setTimeout.bind(window);HTMLMediaElement.prototype.play=function(){return Promise.resolve()};localStorage.setItem('pc_aviso_ok','1');sessionStorage.setItem('pc_bar_ab','1');sessionStorage.setItem('pc_mostra_ok','1');"+("" if o.get('quem')==0 else "sessionStorage.setItem('pc_quem_ok','1');localStorage.setItem('pc_quem','Bia');"))
        HO='22:4' if k in('dono','mais') else '19:1';c.add_init_script("let sd=%d;Math.random=()=>{sd=sd*16807%%2147483647;return sd/2147483647}"%int(os.environ.get('SEM','5')));p.clock.install(time=f'2026-12-29T{HO}0:00-03:00');p.goto(f'http://127.0.0.1:{PO}/palco.html')
        p.evaluate("([o,p,i])=>{leg(p,i);return monta(o)}",[{**{x:o.get(x) for x in('cap','tit','novo','ap')},'k':k,'app':APP if o.get('prep') else None},TP[k],INI])
        f=None
        if o.get('prep'):
            time.sleep(1.5);f=p.frames[1];f.wait_for_function("typeof S!=='undefined'&&typeof PCBar!=='undefined'&&document.readyState==='complete'");time.sleep(1.2)
            p.clock.pause_at(f'2026-12-29T{HO}2:00-03:00');f.add_style_tag(content='body.pc-sis #demo,#btTour,#btRamo,.aj-smart,.ajq,#natalAv,.hrn-l,.card:has(>.hrn-l),div:has(>.hrn-l){display:none!important}body.pc-sis main#app{padding-top:0!important}::-webkit-scrollbar{display:none}html{scrollbar-width:none;scroll-behavior:auto!important}.ntk{display:none}')
            f.evaluate("S.vendas.forEach(v=>v.nota=0);S.natal=false;ui.gar.user='Ana';window.it=(id,q,quem,op)=>({...montaItem(S.produtos.find(p=>p.id===id),q,{op}),...(quem?{quem}:{})});window.env=(m,l)=>{if(mesaByN(m).status==='livre')abrirMesa(m);ui.gar.mesa=m;ui.gar.cart=l;enviarPedido('gar')};0")
            if k!='pede':
                for m,l in ((2,"it('b1',2),it('b12',1)"),(5,"it('b1',2,'Bia',['Caneca 500 ml']),it('b3',1,'Beto'),it('b9',1)"),(8,"it('b5',2),it('b10',1)"),(11,"it('b2',3),it('b14',2)")):
                    f.evaluate(f"env({m},[{l}])");p.clock.run_for(70000);time.sleep(.15)
                f.evaluate("if(S.pedidos[0])0")
            if o.get('couv'):f.evaluate("mesaByN(5).couv={n:2,v:10};save()")
            f.evaluate("closeModal();document.querySelectorAll('#toast.on,.vitoria').forEach(e=>e.classList.remove('on'))");f.evaluate(o['prep']);p.clock.run_for(4000);time.sleep(.8)
            if 'scrollTo(' in o['prep']:f.evaluate(o['prep'][o['prep'].rindex('scrollTo('):])
            p.clock.run_for(600);time.sleep(.5);f.evaluate("document.querySelectorAll('video').forEach(v=>v._t=.2)")
        n=round(dur*30);ev=sorted(o.get('ev',[]),key=lambda e:e[0]);tq=[(e[0],e[2]) for e in ev if e[1]=='tap'];feitos=set();marc=set();rol=None
        if prev:
            alvo=[int(n*x) for x in(.06,.3,.45,.6,.78,.97)]
        else:
            tmp=f'seg/{k}.tmp.mp4';ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-vf','format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','19','-video_track_timescale','15360',tmp],stdin=subprocess.PIPE)
        t0=time.time()
        for i in range(n):
            t=i/30;p.clock.run_for(33 if i%3 else 34)
            for j,(te,s) in enumerate(tq):
                if j not in marc and t>=te-.4:
                    marc.add(j);r=f.evaluate(f"(e=>{{if(!e)return null;const r=e.getBoundingClientRect();return [r.left+Math.min(r.width/2,190),r.top+Math.min(r.height/2,60)]}})({s})")
                    if not r:print('SEM ALVO',k,te,s[:200]);continue
                    p.evaluate("([x,y,t])=>{const d=document.querySelector('#ap'),l=document.querySelector('#tl'),e=ESCALA();window.toque={x:d.offsetLeft+l.offsetLeft+x*e,y:d.offsetTop+l.offsetTop+y*e,t}}",[r[0],r[1],te])
            for j,e in enumerate(ev):
                if j not in feitos and t>=e[0]:
                    feitos.add(j)
                    try:
                        if e[1]=='tap':f.evaluate(f"({e[2]}).click()")
                        elif e[1]=='js':f.evaluate(e[2]+';0')
                        else:rol=(t,f.evaluate('scrollY'),f.evaluate(e[2]),e[3])
                    except Exception as x:print('FALHOU',k,e[0],str(x)[:160])
            if rol:
                x=min(1,(t-rol[0])/rol[3]);x=x*x*(3-2*x);f.evaluate(f"scrollTo({{top:{rol[1]+(rol[2]-rol[1])*x},behavior:'instant'}})")
                if t-rol[0]>rol[3]:rol=None
            if prev and i%5 and i not in alvo:continue
            dt=1000/30*(5 if prev else 1)
            if f:f.evaluate(PASSO,dt)
            p.evaluate(PASSO,dt);p.evaluate('([t,d])=>Q(t,d)',[t,dur])
            if prev:
                if i in alvo:p.screenshot(path=f'pv/{k}-{alvo.index(i)}.jpg',type='jpeg',quality=80)
            else:ff.stdin.write(p.screenshot(type='jpeg',quality=92))
        if not prev:ff.stdin.close();assert ff.wait()==0;os.rename(tmp,f'seg/{k}.mp4')
        print(k,n,round(time.time()-t0,1),er,flush=True);c.close()
