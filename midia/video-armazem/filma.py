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
CH="import('../demo/fb.js?v=3').then(m=>m.addDoc(m.collection(0,'orders'),{customer:{name:'Bia Santos',phone:'74900000099',address:'Retirada na loja'},items:[{productId:'adg04',name:'Polo Tricot Canelada',qty:1,price:159.9,size:'M',color:'Off-white'}],total:159.9,payment:'Pix',status:'Recebido',createdAt:new Date().toISOString(),source:'site',code:'AG-2087'}))"
C={
'abre':dict(cap=None,tit='',x=.5),
'site':dict(app=L_,cap=0,novo=1,tit='A loja aberta o dia inteiro',x=.7,prep="scrollTo(0,0)",ev=[(1.7,'rola',ate(Q('#homeRails'),20),1.1),(4.3,'rola',ate(Q('#products .product'),60),1.6)]),
'peca':dict(app=L_,cap=0,tit='Só vende o que tem',x=1.0,prep="scrollTo(0,"+ate(Q('#products .product'),60)+")",ev=[(.8,'tap',Q('#products .product[data-id=adg01]')),(1.25,'mod',600,.6),(2.7,'tap',T_('^\\s*Vinho\\s*$','#productDetailContent')),(3.35,'tap',T_('^\\s*M\\s*$','#productDetailContent'))]),
'pede':dict(app=L_,cap=1,tit='Pedido pronto no WhatsApp',x=1.0,sacola=1,prep="document.querySelector('#checkout button[type=submit]').scrollIntoView({block:'end'})",ev=[(1.0,'tap',Q('#checkout button[type=submit]')),(3.3,'js',"document.getElementById('checkoutStatus').scrollIntoView({block:'center'})")]),
'chega':dict(app=P_,cap=1,novo=1,tit='Cai no painel na hora',x=1.1,prep=ab('pedidos')+";scrollTo(0,80)",ev=[(.7,'js',CH),(2.9,'tap',Q('#adminOrders [data-venda-pedido]')),(3.75,'tap',"[...document.querySelectorAll('button')].filter(e=>e.offsetParent&&e.innerText.trim()==='Confirmar venda')[0]")]),
'vende':dict(app=P_,cap=2,novo=1,tit='Bipou, vendeu',x=1.2,prep=ab('vender')+";scrollTo(0,150);(o=>{if(o&&o.checked)o.click()})(document.getElementById('vdCupomOn'))",ev=[(1.3,'js',"(i=>{i.value=JSON.parse(localStorage['adg-demo']).d.products.adg01.barcodes['M|Vinho'];i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))})(document.getElementById('vdScan'))"),(2.3,'rola',ate(Q('#vdFormas'),230),.8),(3.75,'tap',Q('#vdFormas [data-f=credito]')),(4.75,'tap',T_('^3x','#tab-vender')),(5.3,'rola',"([...document.querySelectorAll('#tab-vender *')].filter(e=>e.offsetParent&&!e.children.length&&/cai na/i.test(e.textContent)).pop()?.getBoundingClientRect().top??300)+scrollY-440",.7)]),
'carne':dict(app=P_,cap=3,tit='Quem deve e quem atrasou',x=1.0,prep=ab('clientes')+";scrollTo(0,150)",ev=[(1.3,'rola',"330",.7),(2.6,'tap',Q('#clLista .cl-it'))]),
'estoque':dict(app=P_,cap=4,tit='Estoque por tamanho e cor',x=1.0,prep=ab('resultados')+";scrollTo(0,"+ate(SEC('O que repor'),110)+")",ev=[(2.0,'rola','scrollY+190',1.4)]),
'lucro':dict(app=P_,cap=4,tit='Quanto lucrou de verdade',x=.9,prep=ab('resultados')+";scrollTo(0,"+ate(SEC('Lucro do m'),110)+")",ev=[(2.9,'rola',ate(SEC('[Pp]arad'),110),1.1)]),
'fim':dict(cap=None,tit='',x=1.6)}
BIP=lambda pid,k:"(i=>{i.value=JSON.parse(localStorage['adg-demo']).d.products."+pid+".barcodes['"+k+"'];i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))})(document.getElementById('vdScan'))"
BT=lambda tx:"[...document.querySelectorAll('button,a,summary')].filter(e=>e.offsetParent&&new RegExp("+json.dumps(tx)+").test(e.innerText.trim())).pop()"
SHEET="(()=>{const l=[...document.querySelectorAll('.layer *')].filter(e=>e.scrollHeight>e.clientHeight+30&&/auto|scroll/.test(getComputedStyle(e).overflowY));return l[0]||document.scrollingElement})()"
POE=lambda i,v:"(e=>{e.value='"+v+"';e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))})(document.querySelector('"+i+"'))"
CUPOM="""(()=>{const d=new DOMParser().parseFromString(window.__cupom,'text/html'),w=document.createElement('div');w.id='papel';w.innerHTML='<div></div>';const r=w.firstChild.attachShadow({mode:'open'});r.innerHTML='<style>'+[...d.querySelectorAll('style')].map(x=>x.textContent).join('').replace(/@page[^}]*}/g,'').replace(/html,body/g,'.x').replace(/body\\s*\\{/g,'.y{')+'.y{width:184px!important}</style><div class=y>'+d.body.innerHTML+'</div>';w.style.cssText='position:fixed;z-index:99999;left:50%;top:0;width:210px;margin-left:-118px;background:#fff;padding:12px 13px 26px;zoom:1.28;box-shadow:0 18px 50px #0009;clip-path:polygon(0 0,100% 0,100% 100%,95% 98.8%,90% 100%,85% 98.8%,80% 100%,75% 98.8%,70% 100%,65% 98.8%,60% 100%,55% 98.8%,50% 100%,45% 98.8%,40% 100%,35% 98.8%,30% 100%,25% 98.8%,20% 100%,15% 98.8%,10% 100%,5% 98.8%,0 100%)';document.body.append(w);w.animate([{transform:'translateY(-100%)'},{transform:'translateY(18px)'}],{duration:1500,easing:'steps(26)',fill:'both'})})()"""
FOTO="(()=>{const c=document.createElement('canvas');c.width=600;c.height=800;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,600,800);c.toBlob(b=>{const fl=new File([b],'nota.jpg',{type:'image/jpeg'}),v=HTMLInputElement.prototype.click;HTMLInputElement.prototype.click=function(){if(this.type!=='file')return v.call(this);const d=new DataTransfer();d.items.add(fl);this.files=d.files;this.dispatchEvent(new Event('change'))}},'image/jpeg')})()"
V=ab('vender')+";scrollTo(0,150)"
CART=lambda *l:[BIP(*x) for x in l]
J=lambda s:Q(s)+"&&"
N={
'avise':dict(app=L_,cap=0,tit='Avise-me quando chegar',x=.9,prep="scrollTo(0,"+ate(Q('#products .product.is-out'),160)+")",ev=[(.55,'tap',Q('#products .product.is-out')),(1.75,'tap',"[...document.querySelectorAll('[data-avise]')].filter(e=>e.offsetParent)[0]"),(2.7,'js',"(f=>{const i=[...f.querySelectorAll('input')];i[0].value='Rafael Lima';if(i[1])i[1].value='74 90000-0005'})(document.querySelector('.av-box'))"),(3.5,'tap',"document.querySelector('.av-box [type=submit]')")]),
'avalia':dict(app=P_,cap=0,novo=1,tit='Só entra se você aprovar',x=.8,prep=ab('avaliacoes')+";scrollTo(0,120)",ev=[(4.3,'tap',BT('^Aprovar$'))]),
'divide':dict(app=P_,cap=1,tit='Paga em duas formas',x=.9,cart=[('adg02','M|Preto')],prep="scrollTo(0,"+ate(Q('#vdFormas'),220)+")",ev=[(1.1,'tap',Q('#vdDivTg')),(1.6,'rola',ate(Q('#vdDivTg'),220),.5),(2.5,'js',POE('#vdDivV','54.95'))]),
'cupom':dict(app=P_,cap=1,tit='Cupom na impressora térmica',x=1.2,cart=[('adg02','M|Preto'),('adg06','M|Marrom')],on=1,prep="scrollTo(0,"+ate(Q('#vdFim'),380)+");window.hrDesktop={programa:true,imprime:h=>{window.__cupom=h;return Promise.resolve({ok:true})},impressoras:()=>Promise.resolve([])}",ev=[(.6,'tap',Q('#vdFim')),(1.5,'js',CUPOM)]),
'orca':dict(app=P_,cap=1,tit='Orçamento com foto',x=.9,cart=[('adg02','M|Preto'),('adg06','M|Marrom'),('adg04','M|Off-white')],prep="scrollTo(0,150)",ev=[(.8,'tap',Q('#vdOrcs')),(2.0,'sheet',"(e=>e.getBoundingClientRect().top-160)(document.querySelector('#orPrev'))",.9),(3.8,'js',Q('#orVer')+".click()"),(5.6,'tap',BT('^Virar venda$')),(6.5,'tap',BT('^Trocar$'))]),
'troca':dict(app=P_,cap=1,tit='Troca e devolução',x=.9,prep=V,ev=[(.7,'tap',Q('#vdDev')),(1.7,'js',BIP('adg05','M|Marrom'))]),
'rede':dict(app=P_,cap=1,tit='Vende sem internet',x=1.0,cart=[('adg02','M|Preto')],prep="scrollTo(0,"+ate(Q('#vdFim'),400)+");window.hrDesktop=undefined",ev=[(.5,'js',"Object.defineProperty(navigator,'onLine',{get:()=>false,configurable:true});dispatchEvent(new Event('offline'))"),(1.9,'tap',Q('#vdFim')),(2.7,'rola',"([...document.querySelectorAll('#tab-vender *')].filter(e=>e.offsetParent&&!e.children.length&&/guardando internet/i.test(e.textContent))[0]?.getBoundingClientRect().top??700)+scrollY-260",.9)]),
'nota':dict(app=P_,cap=2,novo=1,tit='Foto da nota, estoque pronto',x=1.0,prep=ab('produtos')+";scrollTo(0,120);"+FOTO,ev=[(1.2,'tap',Q('#plNota')),(4.9,'sheet',"230",1.6)]),
'etiq':dict(app=P_,cap=2,tit='Etiqueta com código de barras',x=.9,prep=ab('produtos')+";scrollTo(0,"+ate("[...document.querySelectorAll('#adminProducts .admin-item')].find(e=>/Quadriculada/.test(e.innerText))",330)+")",ev=[(.7,'tap',"[...[...document.querySelectorAll('#adminProducts .admin-item')].find(e=>/Quadriculada/.test(e.innerText)).querySelectorAll('button')].find(b=>/Etiqueta/.test(b.innerText))"),(1.7,'sheet',"170",.8)]),
'preco':dict(app=P_,cap=2,tit='O preço sai pronto',x=.9,prep=ab('produtos')+";"+Q('#plNova')+".click();setTimeout(()=>scrollTo(0,document.querySelector('#productCusto').getBoundingClientRect().top+scrollY-330),300)",ev=[(1.3,'js',POE('#productCusto','60')),(2.0,'js',POE('#productMarkup','130')),(2.7,'rola',"document.querySelector('#productPrice').getBoundingClientRect().top+scrollY-330",.7)]),
'papel':dict(app=P_,cap=3,tit='Carnê, promissória e boleto',x=.9,prep=ab('clientes')+";document.querySelector('.layer')||document.querySelector('#clLista .cl-it').click()",ev=[(.6,'tap',BT('^Imprimir carnê$')),(3.1,'js',"document.querySelectorAll('.layer').forEach(e=>e.remove());document.documentElement.style.overflow='';document.body.style.overflow='';"+ab('dados')+";(d=>{d.open=true;setTimeout(()=>scrollTo(0,document.querySelector('#asCard').getBoundingClientRect().top+scrollY-120),60)})(document.querySelector('#asCard').closest('details')||{})")]),
'niver':dict(app=P_,cap=3,tit='Aniversário lembrado',x=.9,prep=ab('niver')+";scrollTo(0,110)",ev=[(2.3,'rola',"440",.9)]),
'placa':dict(app='hr/armazem/cartao/',cap=3,novo=1,tit='Cartão digital no balcão',x=.9,prep="scrollTo(0,0)",ev=[(2.8,'rola',"260",1.0)]),
'caixa':dict(app=P_,cap=4,novo=1,tit='Caixa fechado sem susto',x=.9,prep=ab('caixa')+";scrollTo(0,130)",ev=[(3.2,'tap',Q('#cxFechar'))]),
'gente':dict(app=P_,cap=4,tit='Clientes e vendedores',x=.8,prep=ab('resultados')+";scrollTo(0,"+ate(SEC('Melhores clientes'),110)+")",ev=[(2.0,'rola',ate(SEC('Comiss'),200),1.1)]),
'liga':dict(app=P_,cap=4,tit='Ligue só o que usar',x=.9,prep=ab('dados')+";(d=>{d.open=true;scrollTo(0,document.querySelector('[data-vf=orc]').closest('label').getBoundingClientRect().top+scrollY-130)})(document.querySelector('#ljFuncoes'))",ev=[(1.1,'tap',"document.querySelector('[data-vf=niver]').closest('label')"),(1.8,'tap',"document.querySelector('[data-vf=nfc]').closest('label')")]),
}
for k,c in dict(site=0,peca=0,pede=0,chega=0,vende=1,estoque=2,carne=3,lucro=4).items():C[k]['cap']=c
for k in('estoque','carne','lucro'):C[k].pop('novo',None)
C['chega']['ev'][1]=(3.1,)+C['chega']['ev'][1][1:];C['chega']['ev'][2]=(3.95,)+C['chega']['ev'][2][1:]
C.update(N)
C={k:C[k] for k in 'abre site peca avise pede chega avalia vende divide cupom orca troca rede nota etiq preco estoque carne papel niver placa caixa lucro gente liga fim'.split()}
SE={'site':(1.6,'24 horas no ar',0),'peca':(3.8,'Tem 1 no estoque',0),'avise':(3.6,'Contato guardado',1),'pede':(1.6,'Pedido feito!',1),'chega':(4.3,'Estoque −1',1),'avalia':(4.6,'Aprovada!',1),'vende':(5.9,'Cai na conta: R$ 132,49',1),'divide':(2.7,'Pix + dinheiro',0),'cupom':(2.6,'Saiu na hora!',0),'orca':(2.4,'Com foto!',0),'troca':(2.0,'Estoque +1',1),'rede':(2.6,'Venda guardada',1),'nota':(5.0,'12 peças lidas',1),'etiq':(1.7,'Pronta pra colar',0),'preco':(2.9,'Venda: R$ 138,00',1),'estoque':(1.6,'Hora de repor',0),'carne':(3.2,'Cobrar no WhatsApp',1),'papel':(1.5,'Carnê e promissória',0),'niver':(1.6,'10% de presente',1),'placa':(1.4,'Encostou, abriu',0),'caixa':(3.7,'Caixa conferido',1),'lucro':(1.6,'Lucro na tela',1),'gente':(2.6,'Comissão calculada',0),'liga':(1.4,'Do seu jeito',0)}
V1={'abre':153,'site':187,'peca':169,'avise':173,'pede':163,'chega':189,'avalia':182,'vende':217,'divide':141,'cupom':151,'orca':228,'troca':136,'rede':175,'nota':235,'etiq':127,'preco':161,'estoque':145,'carne':195,'papel':189,'niver':146,'placa':166,'caixa':166,'lucro':148,'gente':133,'liga':118,'fim':197}
for k,c in C.items():
    c['x']={'fim':1.1}.get(k,.1)
    if k in SE:c['selo']=SE[k]
PASSO="""async dt=>{for(const a of document.getAnimations()){if(!a.timeline||a.timeline.constructor.name!=='DocumentTimeline')continue;if(!a._m){a._m=1;a.pause();if(a.currentTime==null)a.currentTime=0}else{try{a.currentTime=+a.currentTime+dt;const f=a.effect.getComputedTiming();if(+a.currentTime>=f.endTime&&f.endTime!==Infinity)a.finish()}catch(e){}}}
 await Promise.all([...document.querySelectorAll('video')].filter(v=>v.readyState>1&&!v.closest('.cheio[style*="opacity: 0"]')).map(v=>new Promise(ok=>{v.pause();let t=(v._t??0)+dt/1000;const d=v.duration||1;if(t>=d-.02)t=v.loop?t%d:d-.03;v._t=t;setTimeout2(ok,1500);v.onseeked=()=>ok();v.currentTime=t;})));}"""
INI=.06;L=[];g0=0;D={}
for k in C:
    d=sf.info(f'vz/{k}.wav').duration;dur=round((INI+d+C[k]['x'])*30)/30;L.append((k,g0,dur));g0+=dur
for k,_,d in L:
    q=d/(V1[k]/30);c=C[k];c['ev']=[(round(e[0]*q,2),)+tuple(e[1:-1])+((round(e[-1]*q,2),) if e[1] in('rola','mod','sheet') else (e[-1],)) for e in c.get('ev',[])]
    if c.get('selo'):c['selo']=(round(c['selo'][0]*q,2),)+tuple(c['selo'][1:])
json.dump({'selos':{k:c['selo'][0] for k,c in C.items() if c.get('selo')},'L':L,'tot':g0,'ini':INI,'toques':{k:[[e[0],e[1]] for e in C[k].get('ev',[])] for k in C}},open('linha.json','w'));print('total',round(g0,1))
os.makedirs('seg',exist_ok=True);os.makedirs('pv',exist_ok=True)
with sync_playwright() as P:
    b=P.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--lang=pt-BR','--no-sandbox'],env={**os.environ,'LANGUAGE':'pt_BR','LANG':'pt_BR.UTF-8'})
    for k,g1,dur in L:
        if quais and k not in quais:continue
        o=C[k];c=b.new_context(viewport={'width':1080,'height':1920},color_scheme='light',locale='pt-BR',timezone_id='America/Bahia',service_workers='block');p=c.new_page();er=[];p.on('pageerror',lambda e:er.append(str(e)[:200]));c.route(re.compile('fonts\\.g'),lambda r:r.abort())
        c.add_init_script("window.setTimeout2=window.setTimeout.bind(window);sessionStorage.setItem('bc-s','1');localStorage.setItem('bc-aviso-dados','1');localStorage.setItem('bc-sem-instalar','1');sessionStorage.setItem('bc_ola','1');localStorage.setItem('bc-versao-vista','1');")
        p.clock.install(time='2026-12-29T16:30:00-03:00');p.goto(f'http://127.0.0.1:{PO}/palco.html')
        p.evaluate("([o,p,i])=>{leg(p,i);return monta(o)}",[{**{x:o.get(x) for x in('cap','tit','novo','app','selo')},'k':k,'n':[x[0] for x in L].index(k),'g0':g1,'tot':g0,'ult':k=='fim'},TP[k],INI])
        f=None
        if o.get('prep'):
            time.sleep(1.5);f=p.frames[1];f.wait_for_selector('#adminProducts .admin-item' if 'painel' in o['app'] else '#gr a' if 'cartao' in o['app'] else '#products .product',state='attached',timeout=20000);time.sleep(2.5)
            p.clock.pause_at('2026-12-29T16:31:00-03:00');f.add_style_tag(content='.ag-barra,.install-card,.inst-bar,.snd-btn,.to-top{display:none!important}::-webkit-scrollbar{display:none}html{scrollbar-width:none;scroll-behavior:auto!important}')
            if o.get('sacola'):
                f.evaluate("document.querySelector('#products .product[data-id=adg04]').click()");p.clock.run_for(900);time.sleep(.6)
                f.evaluate("(()=>{const t=x=>[...document.querySelectorAll('#productDetailContent button')].find(b=>b.innerText.trim()===x&&!b.disabled)?.click();t('Off-white');t('M')})()");p.clock.run_for(500)
                f.evaluate("[...document.querySelectorAll('#productDetailContent button')].find(b=>/Adicionar|Sacola/i.test(b.textContent)&&b.offsetParent).click()");p.clock.run_for(1500);time.sleep(.5)
                f.evaluate("(()=>{if(!document.querySelector('#cartModal').classList.contains('open'))document.querySelector('#openCart').click();const s=(i,v)=>{const e=document.getElementById(i);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};s('customerName','Bia Santos');s('customerPhone','74 90000-0099');s('customerAddress','Retirada na loja');document.querySelector('[name=payMethod][value=Pix]').click();document.getElementById('privacyOk').checked=true})()")
                p.clock.run_for(4000);time.sleep(.6)
            if o.get('cart'):
                f.evaluate(ab('vender')+";(e=>{if(e&&e.checked!=="+('true' if o.get('on') else 'false')+")e.click()})(document.getElementById('vdCupomOn'));0");p.clock.run_for(600)
                for x in o['cart']:f.evaluate(BIP(*x)+';0');p.clock.run_for(900);time.sleep(.2)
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
                if j not in marc and t>=te-.34:
                    marc.add(j);r=f.evaluate(f"(e=>{{if(!e)return null;const r=e.getBoundingClientRect();return [r.left+Math.min(r.width/2,190),r.top+Math.min(r.height/2,60)]}})({s})")
                    if not r:print('SEM ALVO',k,te,s[:200]);continue
                    p.evaluate("([x,y,t])=>{const d=document.querySelector('#ap'),l=document.querySelector('#tl'),e=ESCALA();window.toque={x:l.offsetLeft+x*e,y:l.offsetTop+y*e,t}}",[r[0],r[1],te])
            for j,e in enumerate(ev):
                if j not in feitos and t>=e[0]:
                    feitos.add(j)
                    try:
                        if e[1]=='tap':f.evaluate(f"({e[2]}).click()")
                        elif e[1]=='mod':MOV=MOD;rom=(t,f.evaluate(MOD+'.scrollTop'),e[2],e[3])
                        elif e[1]=='sheet':MOV=SHEET;rom=(t,f.evaluate(SHEET+'.scrollTop'),f.evaluate(e[2])+(f.evaluate(SHEET+'.scrollTop') if 'getB' in e[2] else 0),e[3])
                        elif e[1]=='js':f.evaluate(e[2]+';0')
                        else:rol=(t,f.evaluate('scrollY'),f.evaluate(e[2]),e[3])
                    except Exception as x:print('FALHOU',k,e[0],str(x)[:160])
            if rol:
                x=min(1,(t-rol[0])/rol[3]);x=x*x*(3-2*x);f.evaluate(f"scrollTo({{top:{rol[1]+(rol[2]-rol[1])*x},behavior:'instant'}})")
                if t-rol[0]>rol[3]:rol=None
            if rom:
                x=min(1,(t-rom[0])/rom[3]);x=x*x*(3-2*x);f.evaluate(f"{MOV}.scrollTop={rom[1]+(rom[2]-rom[1])*x};0")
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
