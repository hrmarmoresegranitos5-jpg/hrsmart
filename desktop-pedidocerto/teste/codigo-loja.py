# Programa da Microsoft Store: abre como Pedido Certo e vira o da loja com o código. Uso: LOJA=todas node preparar.js e python3 teste/codigo-loja.py [pasta]
import subprocess, sys, tempfile, json
from playwright.sync_api import sync_playwright
D=sys.argv[1] if len(sys.argv)>1 else ''; ruim=0
def diz(ok,*a):
    global ruim; ruim+=not ok; print('ok  ' if ok else 'ERRO',*a)
JS="""const path=require('path'),fs=require('fs'),{iniciar}=require('./servidor'),{abrirLicenca}=require('./licenca'),P=process.argv[1],prontas=require('./lojas-prontas.json');let pronta=null;try{pronta=prontas[fs.readFileSync(path.join(P,'loja-codigo.txt'),'utf8').trim()]}catch(e){}
const lic=abrirLicenca(P,{direto:0,busca:()=>Promise.reject(new Error('sem internet'))});iniciar({pastaDados:P,pastaApp:path.resolve('app'),pastaVendor:path.resolve('vendor'),porta:18390,licenca:lic,pronta,prontas}).then(s=>console.log(JSON.stringify({porta:s.porta()})))"""
P=tempfile.mkdtemp()
def liga():
    s=subprocess.Popen(['node','-e',JS,P],stdout=subprocess.PIPE,text=True); return s,f"http://localhost:{json.loads(s.stdout.readline())['porta']}/"
with sync_playwright() as p:
    b=p.chromium.launch(); s,N=liga(); g=b.new_page(viewport={'width':1366,'height':900},color_scheme='dark'); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200])); g.goto(N); g.wait_for_selector('[data-codigo]')
    diz('Pedido Certo' in g.inner_text('main') and 'Peça seu teste grátis' in g.inner_text('h1'),'abre como Pedido Certo'); D and g.screenshot(path=f'{D}/codigo-1.png',full_page=True)
    g.fill('[name=codigo]','constructor'); g.click('[data-codigo] button'); g.wait_for_selector('[data-codigo] .e:not([hidden])'); diz('Não achei' in g.inner_text('[data-codigo]'),'código errado avisa')
    g.fill('[name=codigo]','barão '); g.click('[data-codigo] button'); g.wait_for_selector('[data-exemplo]'); diz('Barão Chopp Bar' in g.inner_text('h1'),'código vira o Barão'); D and g.screenshot(path=f'{D}/codigo-2.png')
    diz(g.evaluate("fetch('/api/codigo',{method:'POST',headers:{'Content-Type':'application/json'},body:'{\"codigo\":\"BARAO\"}'}).then(r=>r.status)")==403,'código só vale uma vez')
    g.click('[data-exemplo]'); g.wait_for_selector('#exQ'); g.wait_for_timeout(5000); diz(g.evaluate("S.exemplo===1&&S.produtos.length===70&&S.loja.nome==='Barão Chopp Bar'"),'noite de exemplo com o cardápio do bar'); g.wait_for_timeout(1500)
    diz(g.evaluate("fetch('manifest.json').then(r=>r.json()).then(m=>m.short_name)")=='Barão' and g.evaluate("fetch('icons/app-192.png').then(async r=>(await r.blob()).size)")==len(open('app/lojas/barao-192.png','rb').read()),'nome e ícone da loja no celular')
    s.kill(); s.wait(); s,N=liga(); g.goto(N); g.wait_for_selector('#exQ'); g.wait_for_timeout(1500); diz(g.evaluate("S.loja.nome")=='Barão Chopp Bar','abrir de novo continua no Barão'); diz(not er,'sem erro',er); s.kill(); b.close()
print('Tudo certo' if not ruim else f'{ruim} erro(s)'); sys.exit(bool(ruim))
