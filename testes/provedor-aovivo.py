# Provedor ao vivo: painel, cliente e técnico em aparelhos separados, passando pelo servidor de verdade (provedor-worker rodando aqui).
# Uso: WRANGLER=/caminho/wrangler python3 testes/provedor-aovivo.py [pasta dos prints]
import sys,os,http.server,threading,functools,subprocess,time,re
from playwright.sync_api import sync_playwright
RZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));PR=sys.argv[1] if len(sys.argv)>1 else None
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=RZ));threading.Thread(target=srv.serve_forever,daemon=True).start();O=f'http://127.0.0.1:{srv.server_port}';U=O+'/provedor/';W='http://127.0.0.1:8799'
wr=subprocess.Popen([os.environ.get('WRANGLER','wrangler'),'dev','--port','8799','--persist-to','/tmp/prov-w'+str(os.getpid()),'--var','ORIGENS:'+O],cwd=RZ+'/provedor-worker',stdout=open('/tmp/prov-w.log','w'),stderr=subprocess.STDOUT)
import urllib.request
for _ in range(60):
    try:urllib.request.build_opener(urllib.request.ProxyHandler({})).open(W+'/',timeout=2);break
    except Exception:time.sleep(.5)
er=[]
def ok(c,t):print('ok ' if c else 'ERRO',t,flush=True);er.append(t) if not c else None
try:
  with sync_playwright() as P:
    b=P.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    def ap(w,h,mob=0,**k):
        c=b.new_context(viewport={'width':w,'height':h},locale='pt-BR',timezone_id='America/Bahia',is_mobile=bool(mob),has_touch=bool(mob),**({'user_agent':'Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/143 Mobile Safari/537.36'} if mob else {}),**k)
        c.add_init_script(f"window.PROV_SRV='{W}';window.WSS=[];const W0=WebSocket;window.WebSocket=class extends W0{{constructor(u){{super(u);this.addEventListener('message',e=>{{if(window.CORTA)e.stopImmediatePropagation()}});if(window.CORTA)setTimeout(()=>this.close());WSS.push(this)}}send(d){{if(!window.CORTA)super.send(d)}}}}");p=c.new_page();p.on('pageerror',lambda e:er.append(str(e)[:300]));return p
    T=lambda p,s:p.locator(s).first.click();B=lambda p,s:p.evaluate('DADOS.B.'+s)
    def espera(p,js,t=6000):
        t0=time.time()
        try:p.wait_for_function(js,timeout=t);return round((time.time()-t0)*1000)
        except Exception:return None
    def foto(p,n):
        if PR:p.wait_for_timeout(500);p.screenshot(path=f'{PR}/{n}.png')
    nt=ap(1366,768);nt.goto(U+'#/p/inicio');nt.wait_for_selector('.liga');T(nt,'.liga');nt.wait_for_selector('#qrv svg');nt.wait_for_selector('#gente .li');link=nt.locator('[data-a=copia]').get_attribute('data-t');ok(re.search(r'\?sala=\w{10}#/c$',link),'painel criou a sala e o código');foto(nt,'1-codigo-notebook')
    ce=ap(390,844,1);ce.goto(link);ce.wait_for_selector('[name=n]');foto(ce,'2-entrada');ce.fill('[name=n]','Paulo');T(ce,'[data-f5=nome] .b.p');ce.wait_for_selector('text=Oi, Paulo')
    ok(espera(nt,"DADOS.B.clientes.some(c=>c.nome==='Paulo')") is not None,'Paulo apareceu no painel');ok('sala=' not in ce.url,'o código sai do endereço');cid=ce.evaluate('PROV.eu().id')
    te=ap(390,844,1,geolocation={'latitude':-9.9989,'longitude':-42.504,'accuracy':9},permissions=['geolocation']);te.goto(link.replace('#/c','#/t'));te.wait_for_selector('text=Oi, Carlos');nt.wait_for_timeout(2500);ok(nt.locator('#gente .li').count()==3,'três aparelhos na lista');foto(nt,'3-ligados');nt.evaluate('PROV.fecha()')
    # pagamento
    f=ce.evaluate(f"DADOS.B.faturas.find(f=>f.c==='{cid}'&&!f.pago).id");T(ce,'[data-a=pix]');t0=time.time();T(ce,'[data-a=paguei]');m=espera(nt,f"DADOS.B.faturas.find(f=>f.id==='{f}').pago");ok(m is not None,f'pagou no celular, caiu no notebook ({round((time.time()-t0)*1000)} ms com o clique)');foto(nt,'4-pagou')
    # conversa
    ce.evaluate("IR('c/conversa')");ce.fill('[data-f5=fala] input','Boa noite, a internet fica boa na chuva?');ce.press('[data-f5=fala] input','Enter');ok(espera(nt,"DADOS.B.conv[0].app&&DADOS.B.conv[0].m.length===1") is not None,'mensagem do cliente chegou');i=B(nt,'conv[0].id');nt.evaluate(f"PROV.S.conversa({{id:{i}}})");nt.fill('#folha [name=t]','Fica sim, a fibra não sofre com chuva.');nt.press('#folha [name=t]','Enter');ok(espera(ce,"document.querySelector('#ccli').innerText.includes('fibra não sofre')") is not None,'resposta apareceu no celular sem recarregar');foto(ce,'5-conversa');foto(nt,'5-conversa-note');nt.evaluate('PROV.fecha()')
    # visita
    nt.evaluate(f"PROV.S.visita({{id:'{cid}'}})");T(nt,'[data-a=mt][data-v=Carlos]');T(nt,'[data-a=marcar]');o=B(nt,'os[0].id');ok(o>=1000,f'número do chamado não se repete entre aparelhos ({o})');ok(espera(te,"document.querySelector('main').innerText.includes('Paulo')") is not None,'visita apareceu no celular do técnico')
    te.evaluate("document.querySelector('[data-gps]').click()");te.wait_for_timeout(2600);te.evaluate(f"IR('t/{o}')");te.wait_for_timeout(300);T(te,'[data-a=avisaChego]');ce.evaluate("IR('c/chamado')");ok(espera(ce,"document.querySelector('main').innerText.includes('Carlos está a caminho')&&document.querySelectorAll('.lt.on').length===3") is not None,'cliente vê que o técnico saiu');ok(espera(ce,"!!document.querySelector('a[href*=\"google.com/maps\"]')") is not None,'cliente vê onde o técnico está');foto(ce,'6-a-caminho')
    # contrato
    ce.evaluate("IR('c')");nt.evaluate(f"PROV.S.pedect({{id:'{cid}'}})");ok(espera(ce,"!!document.querySelector('#ctas')") is not None,'contrato abriu sozinho no celular');x=ce.locator('#ctas');x.scroll_into_view_if_needed();T(ce,'[data-a=ctassina]');ok(not ce.evaluate("PROV.eu().contrato"),'sem concordar não assina');ce.evaluate("document.querySelector('#ctok').click()");k=x.bounding_box();ce.mouse.move(k['x']+40,k['y']+90);ce.mouse.down();[ce.mouse.move(k['x']+40+j*14,k['y']+90+(-38 if j%2 else 22)) for j in range(14)];ce.mouse.up();foto(ce,'7-contrato');T(ce,'[data-a=ctassina]');ok(espera(nt,f"DADOS.B.clientes.find(c=>c.id==='{cid}').contrato") is not None,'assinatura chegou no painel: '+(nt.evaluate(f"DADOS.B.clientes.find(c=>c.id==='{cid}').contrato?.cod") or ''));nt.evaluate(f"PROV.S.verct({{id:'{cid}'}})");nt.evaluate("document.querySelector('#fcorpo .rsc').scrollIntoView()");foto(nt,'7-contrato-note');nt.evaluate('PROV.fecha()')
    # velocidade de verdade
    ce.evaluate("IR('c/teste')");T(ce,'[data-a=medir]');ce.wait_for_selector('#vdok',timeout=40000);md=ce.evaluate('PROV.eu().medida');ok(md['d']>5 and md['u']>1 and md['ms']>=0,f'velocidade medida {md}');ok(espera(nt,f"DADOS.B.clientes.find(c=>c.id==='{cid}').medida") is not None,'medição chegou no painel');foto(ce,'8-velocidade')
    # caiu de verdade: o celular para de falar com o servidor
    nt.evaluate("IR('v')");nt.wait_for_timeout(2500);foto(nt,'9-vivo');ce.evaluate("CORTA=1;IR('c/conversa')");t0=time.time();ok(espera(nt,"[...AOVIVO.gente.values()].some(q=>q.caiu)",12000) is not None,f'painel viu o celular cair em {time.time()-t0:.1f} s');ok('ficou sem internet' in nt.inner_text('#vv'),'queda aparece no Ao vivo');foto(nt,'9-vivo-caiu')
    ce.wait_for_selector('#semnet',timeout=9000);ce.fill('[data-f5=fala] input','Escrevi isto sem internet');ce.press('[data-f5=fala] input','Enter');foto(ce,'9-sem-internet');ce.wait_for_timeout(1500);ok(B(nt,'conv[0].m.length')==2,'sem internet, nada sai');nt.evaluate("ACOES.marca(105,'Davi',DADOS.hoje(),'08:00')");ce.evaluate('CORTA=0');m=espera(nt,"DADOS.B.conv[0].m.length===3",15000);ok(m is not None,f'voltou e mandou sozinho ({m} ms)');ok(espera(ce,"DADOS.B.os.find(o=>o.id===105).tec==='Davi'") is not None,'e recebeu o que mudou enquanto estava fora');ok(espera(nt,"![...AOVIVO.gente.values()].some(q=>q.caiu)") is not None,'painel viu voltar');foto(nt,'9-vivo-voltou')
    # os três mexem juntos
    nt.evaluate("IR('p/inicio')");nt.evaluate("(()=>{const e=DADOS.B.est[0];e.q=77;DADOS.salvar()})()");te.evaluate("(()=>{const e=DADOS.B.est[1];e.q=88;DADOS.salvar()})()");ce.evaluate("(()=>{DADOS.B.est[2].q=99;DADOS.salvar()})()");nt.wait_for_timeout(900);ok(all(p.evaluate("DADOS.B.est.slice(0,3).map(e=>e.q).join()")=='77,88,99' for p in(nt,ce,te)),'três aparelhos mexendo juntos, nada se perde')
    f="(()=>{const o={};for(const k of ['clientes','faturas','os','conv','est','quedas','contas'])o[k]=DADOS.B[k].map(q=>JSON.stringify(q)).sort();return JSON.stringify(o)})()";ok(nt.evaluate(f)==ce.evaluate(f)==te.evaluate(f),'os dados ficaram iguais nos três')
    # rompimento num aparelho aparece nos outros
    nt.evaluate("IR('v')");nt.wait_for_timeout(700);k=nt.evaluate("DADOS.B.clientes.find(c=>['Caixa 09','Caixa 10'].includes(c.cx)&&c.st==='ativo').id");ce.evaluate(f"TELA.eu='{k}';IR('c')");T(nt,'[data-a=rompe]');ok(espera(ce,"document.querySelector('main').innerText.includes('Queda no seu bairro')",15000) is not None,'fibra rompida no notebook, aviso no celular');nt.wait_for_selector('[data-a=emenda]',timeout=15000);T(nt,'[data-a=emenda]');ok(espera(ce,"document.querySelector('main').innerText.includes('Internet funcionando')") is not None,'emendou, celular voltou ao normal')
    # recarregar não sai da sala; lista de cliente de verdade não entra
    nt.reload();ok(espera(nt,'window.AOVIVO&&AOVIVO.no') is not None and B(nt,'est[0].q')==77,'recarregou e continua ligado');nt.evaluate("TELA.imp=[{nome:'Pessoa Real'}];PROV.S.trazer()");ok(not B(nt,'imp'),'lista de cliente de verdade não passa pela sala')
    d=ap(390,844,1);d.goto(U+'?sala=ZZZZZZZZZZ#/c');ok(espera(d,"!AOVIVO.ativo&&!location.search") is not None,'código errado não abre nada')
    nt.evaluate("PROV.S.fimsala()");ok(espera(ce,'!AOVIVO.ativo') is not None and espera(nt,'!AOVIVO.ativo') is not None,'desligou todos');e=ap(390,844,1);e.goto(link);ok(espera(e,"!AOVIVO.ativo") is not None,'código antigo não vale mais')
    b.close()
finally:wr.terminate()
print('TUDO CERTO' if not er else er);sys.exit(bool(er))
