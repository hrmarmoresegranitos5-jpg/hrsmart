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
TP=json.load(open('tempos.json'));L_='hr/armazem/loja/';P_='hr/armazem/painel/'
Q=lambda s:f"document.querySelector({json.dumps(s)})"
T_=lambda tx,raiz='body':f"[...document.querySelectorAll('{raiz} button,{raiz} a,{raiz} label')].filter(e=>e.offsetParent&&/{tx}/.test(e.innerText))[0]"
ab=lambda t:Q(f'[data-tab="{t}"]')+'.click();scrollTo(0,0)'
ate=lambda s,k:f"({s}?.getBoundingClientRect().top??0)+scrollY-{k}"
SEC=lambda tx:f"[...document.querySelectorAll('.rs-sec')].find(e=>/{tx}/.test(e.innerText))"
MOD="(()=>{let e=document.querySelector('.pdp-title');while(e&&!(e.scrollHeight>e.clientHeight+40&&/auto|scroll/.test(getComputedStyle(e).overflowY)))e=e.parentElement;return e||document.scrollingElement})()"
CH="import('../demo/fb.js?v=2').then(m=>m.addDoc(m.collection(0,'orders'),{customer:{name:'Bia Santos',phone:'74900000099',address:'Retirada na loja'},items:[{productId:'adg04',name:'Polo Tricot Canelada',qty:1,price:159.9,size:'M',color:'Off-white'}],total:159.9,payment:'Pix',status:'Recebido',createdAt:new Date().toISOString(),source:'site',code:'AG-2087'}))"
C={
'abre':dict(cap=None,tit='',x=.5),
'site':dict(app=L_,cap=0,novo=1,tit='A loja aberta o dia inteiro',x=.7,prep="scrollTo(0,0)",ev=[(1.7,'rola',ate(Q('#homeRails'),20),1.1),(4.3,'rola',ate(Q('#products .product'),60),1.6)]),
'peca':dict(app=L_,cap=0,tit='Só vende o que tem',x=1.0,prep="scrollTo(0,"+ate(Q('#products .product'),60)+")",ev=[(.8,'tap',Q('#products .product[data-id=adg01]')),(1.25,'mod',600,.6),(2.05,'tap',T_('^\\s*Vinho\\s*$','#productDetailContent')),(2.75,'tap',T_('^\\s*M\\s*$','#productDetailContent'))]),
'pede':dict(app=L_,cap=1,tit='Pedido pronto no WhatsApp',x=1.0,sacola=1,prep="document.querySelector('#checkout button[type=submit]').scrollIntoView({block:'end'})",ev=[(1.0,'tap',Q('#checkout button[type=submit]')),(3.3,'js',"document.getElementById('checkoutStatus').scrollIntoView({block:'center'})")]),
'chega':dict(app=P_,cap=1,novo=1,tit='Cai no painel na hora',x=1.1,prep=ab('pedidos')+";scrollTo(0,80)",ev=[(.7,'js',CH),(2.9,'tap',Q('#adminOrders [data-venda-pedido]')),(3.75,'tap',"[...document.querySelectorAll('button')].filter(e=>e.offsetParent&&e.innerText.trim()==='Confirmar venda')[0]")]),
'vende':dict(app=P_,cap=2,novo=1,tit='Bipou, vendeu',x=1.2,prep=ab('vender')+";scrollTo(0,150);(o=>{if(o&&o.checked)o.click()})(document.getElementById('vdCupomOn'))",ev=[(1.3,'js',"(i=>{i.value=JSON.parse(localStorage['adg-demo']).d.products.adg01.barcodes['M|Vinho'];i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))})(document.getElementById('vdScan'))"),(2.3,'rola',ate(Q('#vdFormas'),230),.8),(3.3,'tap',Q('#vdFormas [data-f=credito]')),(4.2,'tap',T_('^3x','#tab-vender')),(4.75,'rola',"([...document.querySelectorAll('#tab-vender *')].filter(e=>e.offsetParent&&!e.children.length&&/cai na/i.test(e.textContent)).pop()?.getBoundingClientRect().top??300)+scrollY-440",.7)]),
'carne':dict(app=P_,cap=3,tit='Quem deve e quem atrasou',x=1.0,prep=ab('clientes')+";scrollTo(0,150)",ev=[(1.3,'rola',"330",.7),(2.6,'tap',Q('#clLista .cl-it'))]),
'estoque':dict(app=P_,cap=4,tit='Estoque por tamanho e cor',x=1.0,prep=ab('resultados')+";scrollTo(0,"+ate(SEC('O que repor'),110)+")",ev=[(2.0,'rola','scrollY+190',1.4)]),
'lucro':dict(app=P_,cap=4,tit='Quanto lucrou de verdade',x=.9,prep=ab('resultados')+";scrollTo(0,"+ate(SEC('Lucro do m'),110)+")",ev=[(2.9,'rola',ate(SEC('[Pp]arad'),110),1.1)]),
'fim':dict(cap=None,tit='',x=1.6)}
PASSO="""async dt=>{for(const a of document.getAnimations()){if(!a.timeline||a.timeline.constructor.name!=='DocumentTimeline')continue;if(!a._m){a._m=1;a.pause();if(a.currentTime==null)a.currentTime=0}else{try{a.currentTime=+a.currentTime+dt;const f=a.effect.getComputedTiming();if(+a.currentTime>=f.endTime&&f.endTime!==Infinity)a.finish()}catch(e){}}}
 await Promise.all([...document.querySelectorAll('video')].filter(v=>v.readyState>1&&!v.closest('.cheio[style*="opacity: 0"]')).map(v=>new Promise(ok=>{v.pause();let t=(v._t??0)+dt/1000;const d=v.duration||1;if(t>=d-.02)t=v.loop?t%d:d-.03;v._t=t;setTimeout2(ok,1500);v.onseeked=()=>ok();v.currentTime=t;})));}"""
INI=.3;L=[];g0=0;D={}
for k in C:
    d=sf.info(f'vz/{k}.wav').duration;dur=round((INI+d+C[k]['x']-.3)*30)/30;L.append((k,g0,dur));g0+=dur
json.dump({'L':L,'tot':g0,'ini':INI,'toques':{k:[[e[0],e[1]] for e in C[k].get('ev',[])] for k in C}},open('linha.json','w'));print('total',round(g0,1))
os.makedirs('seg',exist_ok=True);os.makedirs('pv',exist_ok=True)
with sync_playwright() as P:
    b=P.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--lang=pt-BR','--no-sandbox'],env={**os.environ,'LANGUAGE':'pt_BR','LANG':'pt_BR.UTF-8'})
    for k,g1,dur in L:
        if quais and k not in quais:continue
        o=C[k];c=b.new_context(viewport={'width':1080,'height':1920},color_scheme='light',locale='pt-BR',timezone_id='America/Bahia',service_workers='block');p=c.new_page();er=[];p.on('pageerror',lambda e:er.append(str(e)[:200]));c.route(re.compile('fonts\\.g'),lambda r:r.abort())
        c.add_init_script("window.setTimeout2=window.setTimeout.bind(window);sessionStorage.setItem('bc-s','1');localStorage.setItem('bc-aviso-dados','1');localStorage.setItem('bc-sem-instalar','1');sessionStorage.setItem('bc_ola','1');localStorage.setItem('bc-versao-vista','1');")
        p.clock.install(time='2026-12-29T16:30:00-03:00');p.goto(f'http://127.0.0.1:{PO}/palco.html')
        p.evaluate("([o,p,i])=>{leg(p,i);return monta(o)}",[{**{x:o.get(x) for x in('cap','tit','novo','app')},'k':k},TP[k],INI])
        f=None
        if o.get('prep'):
            time.sleep(1.5);f=p.frames[1];f.wait_for_selector('#adminProducts .admin-item' if 'painel' in o['app'] else '#products .product',state='attached',timeout=20000);time.sleep(2.5)
            p.clock.pause_at('2026-12-29T16:31:00-03:00');f.add_style_tag(content='.ag-barra,.install-card,.inst-bar,.snd-btn,.to-top{display:none!important}::-webkit-scrollbar{display:none}html{scrollbar-width:none;scroll-behavior:auto!important}')
            if o.get('sacola'):
                f.evaluate("document.querySelector('#products .product[data-id=adg04]').click()");p.clock.run_for(900);time.sleep(.6)
                f.evaluate("(()=>{const t=x=>[...document.querySelectorAll('#productDetailContent button')].find(b=>b.innerText.trim()===x&&!b.disabled)?.click();t('Off-white');t('M')})()");p.clock.run_for(500)
                f.evaluate("[...document.querySelectorAll('#productDetailContent button')].find(b=>/Adicionar|Sacola/i.test(b.textContent)&&b.offsetParent).click()");p.clock.run_for(1500);time.sleep(.5)
                f.evaluate("(()=>{if(!document.querySelector('#cartModal').classList.contains('open'))document.querySelector('#openCart').click();const s=(i,v)=>{const e=document.getElementById(i);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};s('customerName','Bia Santos');s('customerPhone','74 90000-0099');s('customerAddress','Retirada na loja');document.querySelector('[name=payMethod][value=Pix]').click();document.getElementById('privacyOk').checked=true})()")
                p.clock.run_for(4000);time.sleep(.6)
            f.evaluate(o['prep']+';0');p.clock.run_for(3000);time.sleep(1.2);p.clock.run_for(600);time.sleep(.4);f.evaluate(o['prep']+';0');p.clock.run_for(1200);time.sleep(.3)
        n=round(dur*30);ev=sorted(o.get('ev',[]),key=lambda e:e[0]);tq=[(e[0],e[2]) for e in ev if e[1]=='tap'];feitos=set();marc=set();rol=rom=None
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
                        elif e[1]=='mod':rom=(t,f.evaluate(MOD+'.scrollTop'),e[2],e[3])
                        elif e[1]=='js':f.evaluate(e[2]+';0')
                        else:rol=(t,f.evaluate('scrollY'),f.evaluate(e[2]),e[3])
                    except Exception as x:print('FALHOU',k,e[0],str(x)[:160])
            if rol:
                x=min(1,(t-rol[0])/rol[3]);x=x*x*(3-2*x);f.evaluate(f"scrollTo({{top:{rol[1]+(rol[2]-rol[1])*x},behavior:'instant'}})")
                if t-rol[0]>rol[3]:rol=None
            if rom:
                x=min(1,(t-rom[0])/rom[3]);x=x*x*(3-2*x);f.evaluate(f"{MOD}.scrollTop={rom[1]+(rom[2]-rom[1])*x};0")
                if t-rom[0]>rom[3]:rom=None
            if prev and i%5 and i not in alvo:continue
            dt=1000/30*(5 if prev else 1)
            if f:f.evaluate(PASSO,dt)
            p.evaluate(PASSO,dt);p.evaluate('([t,d])=>Q(t,d)',[t,dur])
            if prev:
                if i in alvo:p.screenshot(path=f'pv/{k}-{alvo.index(i)}.jpg',type='jpeg',quality=80)
            else:ff.stdin.write(p.screenshot(type='jpeg',quality=92))
        if not prev:ff.stdin.close();assert ff.wait()==0;os.rename(tmp,f'seg/{k}.mp4')
        print(k,n,round(time.time()-t0,1),er,flush=True);c.close()
