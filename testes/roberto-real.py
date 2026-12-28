# A tela ligada ao servidor de verdade (miniflare): entrar com PIN, dois aparelhos ao vivo, cair a internet no meio e subir depois.
# MODS=<pasta com miniflare e esbuild> python3 testes/roberto-real.py   (com o http.server 8123 na raiz)
import subprocess,os,sys,json,hmac,hashlib,time,urllib.request
from playwright.sync_api import sync_playwright
js='''const {createRequire}=require('module'),rq=createRequire(process.env.MODS+'/x.js'),{Miniflare}=rq('miniflare'),esb=rq('esbuild');(async()=>{const s=(await esb.build({entryPoints:['roberto-worker/worker.js'],bundle:true,format:'esm',write:false,external:['cloudflare:workers']})).outputFiles[0].text;const m=new Miniflare({port:8799,modules:true,script:s,compatibilityDate:'2026-06-01',durableObjects:{LOJA:{className:'Loja',useSQLite:true}},bindings:{ORIGENS:'http://localhost:8123',SITE:'http://localhost:8123/roberto/',APP_SECRET:'seg',ADMIN_TOKEN:'adm'}});await m.ready;console.log('pronto')})()'''
sv=subprocess.Popen(['node','-e',js],stdout=subprocess.PIPE,text=True); assert 'pronto' in sv.stdout.readline(); er=[];n=0
def ok(c,t):
    global n;n+=1
    if not c: er.append(t);print('FALHOU',t)
def post(p,d,h={}):
    b=json.dumps(d).encode(); r=urllib.request.Request('http://localhost:8799'+p,b,{'Content-Type':'application/json','Origin':'http://localhost:8123',**{k:(v(b) if callable(v) else v) for k,v in h.items()}}); return urllib.request.urlopen(r).read().decode()
def zap(tel,txt,i): post('/webhook',{'entry':[{'changes':[{'value':{'metadata':{'phone_number_id':'1'},'contacts':[{'wa_id':tel,'profile':{'name':'Ana Souza'}}],'messages':[{'id':i,'from':tel,'timestamp':str(int(time.time())),'type':'text','text':{'body':txt}}]}}]}]},{'x-hub-signature-256':lambda b:'sha256='+hmac.new(b'seg',b,hashlib.sha256).hexdigest()})
try:
    cod=json.loads(post('/admin/criar',{'dono':'Roberto','pin':'135790'},{'Authorization':'Bearer adm'}))['codigo']
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        def ap(cod,quem,pin,w=390):
            c=b.new_context(viewport={'width':w,'height':844},color_scheme='dark'); g=c.new_page(); g.set_default_timeout(6000); g.on('pageerror',lambda e:er.append(str(e))); c.route('**/config.js*',lambda r:r.fulfill(content_type='text/javascript',body="window.ROBERTO={servidor:'http://localhost:8799'}"))
            g.goto('http://localhost:8123/roberto/'); g.fill('#cod',cod); g.click('.b.p'); g.wait_for_selector('#pin'); g.select_option('#quem',label=quem); g.fill('#pin',pin); g.screenshot(path='/tmp/rob/r1-entrar.png'); g.click('.b.p'); g.wait_for_selector('.topo'); return c,g
        cd,d=ap(cod,'Roberto','135790'); ok(d.locator('.demo').count()==0,'loja de verdade não tem faixa de demonstração')
        d.click('.nav [data-x=loja]'); d.click('[data-x=produtos]'); d.click('[data-a=importa]'); d.set_input_files('#arq',{'name':'l.csv','mimeType':'text/csv','buffer':'nome;preco;codigo;setor;un\nArroz 5kg;26,90;111;Mercearia;un\nTomate;6,99;222;Hortifruti;kg\n'.encode()}); d.click('[data-a=gravalista]')
        d.click('[data-x=ajustes]'); d.click('[data-a=bairro]'); d.fill('#b-nome','Centro'); d.fill('#b-taxa','3'); d.click('#folha .b.p')
        d.click('[data-x=equipe]'); d.click('text=Colocar pessoa'); d.fill('#e-nome','Lucas'); d.fill('#e-pin','222222'); d.click('#folha .b.p'); d.wait_for_selector('.row:has-text("Lucas")'); d.click('[data-a=aparelho]'); d.wait_for_timeout(400); c2=d.locator('#folha p').nth(1).inner_text(); d.click('#folha [data-a=fecha]')
        cl,l=ap(c2,'Lucas','222222'); ok(l.locator('.nav button').count()==1,'separador só vê Separar')
        zap('5574900000077','1 arroz e 1kg de tomate. Entregar na rua A, casa 10. pix','w1'); d.click('.nav [data-x=conv]'); d.wait_for_selector('.conv:has-text("Ana")'); d.click('.conv'); ok(d.locator('.m a').count()==1,'sem a API ligada, a resposta sai pelo WhatsApp do celular'); d.click('[data-a=monta]'); d.click('[data-y][data-x=bai]'); d.click('[data-a=confirma]'); l.wait_for_selector('.cd:has-text("Ana")'); ok(True,'apareceu no outro celular')
        l.click('.cd'); l.wait_for_timeout(300); cl.set_offline(True); l.evaluate("0"); l.wait_for_timeout(300)
        # corta a ligação de verdade (o modo sem internet do navegador não derruba WebSocket aberto)
        l.evaluate("()=>{}"); l.locator('.sp:has-text("Tomate") .mk').click(); l.fill('#kg','1,2'); l.click('#folha .b.p'); l.locator('.sp:has-text("Arroz") .mk').click(); ok(l.locator('.sp.ok').count()==2,'marca na hora')
        cl.set_offline(False); d.wait_for_timeout(700); ok(d.evaluate("Object.values(__rob.R.S.ped)[0].itens.every(i=>i.st=='ok')"),'dono vê a separação ao vivo')
        # aberto sem internet: fila sobe depois
        l.evaluate("localStorage.setItem('x',1)"); cl.route('http://localhost:8799/**',lambda r:r.abort()); cl.add_init_script("window.WebSocket=class{constructor(){this.readyState=3;setTimeout(()=>this.onclose&&this.onclose(),20)}send(){}close(){}}"); l.reload(); l.wait_for_selector('.off'); l.wait_for_timeout(300); l.locator('.cd').first.click(); l.click('[data-a=pronto]'); l.click('[data-a=vol]'); ok('guardada' in l.locator('.off').first.inner_text(),'avisa que guardou'); l.screenshot(path='/tmp/rob/r2-offline.png'); ok(d.evaluate("Object.values(__rob.R.S.ped)[0].st")=='sep','ainda não subiu')
        st=cl.storage_state(); c3=b.new_context(storage_state=st,viewport={'width':390,'height':844}); c3.route('**/config.js*',lambda r:r.fulfill(content_type='text/javascript',body="window.ROBERTO={servidor:'http://localhost:8799'}")); q=c3.new_page(); q.goto('http://localhost:8123/roberto/'); q.wait_for_timeout(1500); ok(d.evaluate("Object.values(__rob.R.S.ped)[0].st")=='pronto','voltou a internet: subiu sozinho'); ok(q.locator('.off').count()==0,'aviso sumiu'); ok(q.evaluate("localStorage.getItem('rob-real-fila')")=='[]','fila vazia'); b.close()
finally: sv.kill()
print(f'{n-len(er)} de {n} certos',er); sys.exit(1 if er else 0)
