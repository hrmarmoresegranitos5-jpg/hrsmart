# Vídeo curto da Pizzaria Italiana: grava a demonstração dentro do palco.html. Uso: filma.py prev|cheio [cenas]
import sys,json,os,subprocess,time,http.server,threading,functools,re
from playwright.sync_api import sync_playwright
import soundfile as sf
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def handle(s):
        try:super().handle()
        except (ConnectionError,BrokenPipeError):pass
prev=sys.argv[1]=='prev';quais=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2] else None
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=os.getcwd()));threading.Thread(target=srv.serve_forever,daemon=True).start();PO=srv.server_port
TP=json.load(open('tempos.json'));
for k_,tx in json.load(open('roteiro.json'))['falas']:
    w_=tx.split()
    if len(w_)==len(TP[k_]):
        for a_,b_ in zip(TP[k_],w_):a_[2]=b_
    else:print('palavras diferentes',k_,len(w_),len(TP[k_]))
APP='hr/pedidocerto/index.html?loja=italiana&sistema'
V=lambda t:f"PCMostra.noite();PCMostra.passos.find(p=>p.t.startsWith({json.dumps(t)})).vai();scrollTo(0,0);"
Q=lambda s:f"document.querySelector({json.dumps(s)})"
B=lambda rx,r='#app':f"[...document.querySelectorAll({json.dumps(r+' button')})].find(e=>e.getClientRects().length&&/{rx}/.test(e.innerText.trim()))"
SAB=lambda rx:f"[...document.querySelectorAll('.mt .mt-p')].find(e=>/{rx}/.test(e.innerText.trim()))"
PED="const p=S.pedidos.find(p=>p.id===5100);"
C={
'abre':dict(x=.1),
'monta':dict(app=1,tit='Monta a *pizza no *celular',prep=V('O cardápio abre'),zoom=[(2.25,1.42,540,640)],ev=[(.72,'js',"PCMonte.abrir(S.produtos.find(p=>p.monte==='pizza'),'cli')"),(1.3,'tap',Q('.mt [data-tam="2"]')),(1.8,'tap',SAB('^Calabresa')),(2.35,'tap',SAB('^Frango'))],x=.25),
'borda':dict(app=1,lado=-1,tit='Borda *recheada',prep=V('Borda'),zoom=[(1.15,1.3,540,700)],selo=[(1.35,'+ R$ 8,00',650,900)],ev=[(.55,'tap',B('^Catupiry','.mt .mt-ex'))],x=.2),
'fecha':dict(app=1,tit='Taxa e *troco *certinhos',prep=V('Endereço')+"document.querySelector('#drua').value='Rua de exemplo, 120';document.querySelector('#dnome').value='Marina';document.querySelector('#dtel').value='74 90000-0001';",selo=[(.95,'Taxa: R$ 4,00',60,372)],ev=[(.6,'js',"(e=>{e.value=[...e.options].findIndex(o=>/Centro/.test(o.text));e.dispatchEvent(new Event('change'))})(document.querySelector('#dbairro'))"),(1.15,'sheet',"document.querySelector('#dpag').closest('.ck').getBoundingClientRect().top-170",.42),(1.75,'tap',B('^Dinheiro','#mbox')),(2.35,'tap',B('^R\\$ 100$','#mbox'))],x=.12),
'caixa':dict(app=1,lado=-1,tit='Cai pronto no *caixa',prep=V('O pedido chega')+"scrollTo(0,document.querySelector('.cmc[data-pid=\"5100\"]').getBoundingClientRect().top-120);",selo=[(.35,'Pedido novo!',610,352)],ev=[(1.7,'tap',Q('.cmc[data-pid="5100"] .btn.ok'))],x=.12),
'tv':dict(app=1,ap='tv',tit='O *forno vê tudo na *TV',prep=V('No forno'),zoom=[(1.5,1.55,390,840)],ev=[],x=.12),
'moto':dict(app=1,tit='O *entregador leva',prep=V('O entregador tem')+"scrollTo(0,document.querySelector('.ecard').getBoundingClientRect().top-90);",selo=[(3.0,'Troco: R$ 22,00',560,392)],ev=[(1.45,'tap',B('Pegar esta entrega')),(2.45,'js','closeModal()')],x=.12),
'segue':dict(app=1,lado=-1,tit='O cliente *acompanha',prep=V('O cliente acompanha')+"scrollTo(0,document.querySelector('.steps').getBoundingClientRect().top-230);",ev=[(.75,'js',PED+"p.aceito=now();p.itens.forEach(i=>i.status='preparo');save()"),(1.25,'js',PED+"p.itens.forEach(i=>i.status='pronto');save()"),(1.75,'js',PED+"p.etapa='saiu';p.entregador='Carlos';p.saiuEm=now();p.itens.forEach(i=>i.status='entregue');save()")],selo=[(1.95,'Saiu pra entrega!',330,1320)],x=.12),
'mesa':dict(app=1,tit='Pede na *mesa também',prep=V('Na mesa'),selo=[(1.35,'Código da mesa',110,1080)],ev=[(.9,'rola','330',.7)],x=.1),
'dono':dict(app=1,lado=-1,tit='Você no *controle',prep=V('A pizzaria no')+"scrollTo(0,document.querySelector('.kgrid').getBoundingClientRect().top-110);",ev=[(.95,'rola','scrollY+230',.8)],x=.12),
'treina':dict(tit='A gente *cuida de *tudo',em=[.7,1.95,3.0],x=.25),
'suporte':dict(em=[1.25],x=.2),
'preco':dict(tit='Quanto *custa?',em=[.35,2.55],semleg=1,x=.5),
'fim':dict(tit='Bora *começar?',em=[1.55],semleg=1,x=1.7)}
PASSO="""async dt=>{for(const a of document.getAnimations()){if(!a.timeline||a.timeline.constructor.name!=='DocumentTimeline')continue;if(!a._m){a._m=1;a.pause();if(a.currentTime==null)a.currentTime=0}else{try{a.currentTime=+a.currentTime+dt;const f=a.effect.getComputedTiming();if(+a.currentTime>=f.endTime&&f.endTime!==Infinity)a.finish()}catch(e){}}}}"""
INI=.08;L=[];g0=0
for k in C:
    d=sf.info(f'vz/{k}.wav').duration;dur=round((INI+d+C[k]['x'])*30)/30;L.append((k,g0,dur));g0+=dur
json.dump({'L':L,'tot':g0,'ini':INI,'toques':{k:[[e[0],e[1]] for e in C[k].get('ev',[])] for k in C},'selos':{k:[s[0] for s in C[k].get('selo',[])] for k in C},'em':{k:C[k].get('em',[]) for k in C}},open('linha.json','w'));print('total',round(g0,2))
os.makedirs('seg',exist_ok=True);os.makedirs('pv',exist_ok=True)
SHEET="document.querySelector('#mbox')"
with sync_playwright() as P:
    b=P.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--lang=pt-BR','--no-sandbox'])
    for k,g1,dur in L:
        if quais and k not in quais:continue
        o=C[k];c=b.new_context(viewport={'width':1080,'height':1920},color_scheme='light',locale='pt-BR',timezone_id='America/Bahia',service_workers='block');p=c.new_page();er=[];p.on('pageerror',lambda e:er.append(str(e)[:200]));c.route(re.compile('fonts\\.g|jsdelivr'),lambda r:r.abort())
        c.add_init_script("localStorage.setItem('hr_voz','0');sessionStorage.setItem('pc_mostra_ok','1');sessionStorage.setItem('pc_dono','1');localStorage.setItem('pc_aviso_ok','1');sessionStorage.setItem('pc_bar_ab','1');Math.random=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(77)")
        p.clock.install(time='2026-12-29T20:30:00-03:00');p.goto(f'http://127.0.0.1:{PO}/palco.html')
        p.evaluate("([o,p,i])=>{leg(p,i);return monta(o)}",[{**{x:o.get(x) for x in('tit','ap','lado','zoom','selo','em','semleg')},'app':APP if o.get('app') else None,'k':k},TP[k],INI])
        f=None
        if o.get('app'):
            time.sleep(1);f=p.frames[1];f.wait_for_selector('#app *',state='attached');time.sleep(1.5);p.clock.pause_at('2026-12-29T20:31:00-03:00')
            f.add_style_tag(content='html body #demo#demo#demo,#btTour,#btRamo,.fab,.cookie,#natalAv,.avdemo,.hrn-l,.card:has(>.hrn-l),div:has(>.hrn-l){display:none!important}::-webkit-scrollbar{display:none}html{scrollbar-width:none;scroll-behavior:auto!important}')
            f.evaluate('()=>{'+o['prep']+'}');p.clock.run_for(1500);time.sleep(.8);p.clock.run_for(500)
            if 'getBounding' in o['prep']:f.evaluate('()=>{scrollTo(0,0);'+o['prep'][o['prep'].rindex('scrollTo'):]+'}')
            f.evaluate("document.getAnimations().forEach(a=>{try{a.finish()}catch(e){}})")
        n=round(dur*30);ev=sorted(o.get('ev',[]),key=lambda e:e[0]);feitos=set();marc=set();rol=rom=None
        alvo=[int(n*x) for x in(.1,.35,.55,.75,.92)]
        if not prev:
            tmp=f'seg/{k}.tmp.mp4';ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-vf','format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','18','-video_track_timescale','15360',tmp],stdin=subprocess.PIPE)
        t0=time.time()
        for i in range(n):
            t=i/30;p.clock.run_for(33 if i%3 else 34)
            for j,e in enumerate(ev):
                if e[1]=='tap' and j not in marc and t>=e[0]-.28:
                    r=f.evaluate(f"(e=>{{if(!e)return null;const r=e.getBoundingClientRect();return [r.left+Math.min(r.width/2,190),r.top+Math.min(r.height/2,60)]}})({e[2]})")
                    if not r:
                        if t>=e[0]:marc.add(j);print('SEM ALVO',k,e[0])
                        continue
                    marc.add(j);p.evaluate("([x,y,t])=>{const d=document.querySelector('#ap'),l=document.querySelector('#tl'),e=ESCALA();window.toque={x:d.offsetLeft+l.offsetLeft+x*e,y:d.offsetTop+l.offsetTop+y*e,t}}",[r[0],r[1],e[0]])
                if j not in feitos and t>=e[0]:
                    feitos.add(j)
                    try:
                        if e[1]=='tap':f.evaluate(f"()=>{{({e[2]}).click()}}")
                        elif e[1]=='js':f.evaluate('()=>{'+e[2]+'}')
                        elif e[1]=='sheet':s0=f.evaluate(SHEET+'.scrollTop');rom=(t,s0,s0+f.evaluate(e[2]),e[3])
                        else:rol=(t,f.evaluate('scrollY'),f.evaluate(e[2]),e[3])
                    except Exception as x:print('FALHOU',k,e[0],str(x)[:160])
            for m,alv in((rol,'scrollTo(0,{})'),(rom,SHEET+'.scrollTop={}')):
                if m:x=min(1,(t-m[0])/m[3]);x=x*x*(3-2*x);f.evaluate('()=>{'+alv.format(m[1]+(m[2]-m[1])*x)+'}')
            if rol and t-rol[0]>rol[3]:rol=None
            if rom and t-rom[0]>rom[3]:rom=None
            if prev and i%5 and i not in alvo:continue
            dt=1000/30*(5 if prev else 1)
            if f:f.evaluate(PASSO,dt)
            p.evaluate('([t,d,g])=>Q(t,d,g)',[t,dur,g1+t])
            if prev:
                if i in alvo:p.screenshot(path=f'pv/{k}-{alvo.index(i)}.jpg',type='jpeg',quality=80)
            else:ff.stdin.write(p.screenshot(type='jpeg',quality=92))
        if not prev:ff.stdin.close();assert ff.wait()==0;os.rename(tmp,f'seg/{k}.mp4')
        print(k,n,round(time.time()-t0,1),er,flush=True);c.close()
