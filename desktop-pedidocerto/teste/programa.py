# Abre o programa de verdade (Electron) e faz o caminho inteiro: pedir, liberar, montar a loja, equipe, sem internet, vencer, virar cliente, pausar.
# Uso (Linux com xvfb), numa CÓPIA de desktop-pedidocerto + pedidocerto + kit + pedidocerto-worker/regras.js: npm install, node preparar.js, trocar BASE e AVISO de licenca.js por http://127.0.0.1:9555/p e /aviso,
# e rodar daquela pasta: python3 teste/programa.py
import json, os, shutil, signal, subprocess, threading, time, datetime as dt
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright
B={}; AV=[]; NET=[1]; C='/tmp/pcdados'; shutil.rmtree(C,ignore_errors=True)
class H(BaseHTTPRequestHandler):
    def log_message(s,*a): pass
    def r(s,c,o): s.send_response(c); s.send_header('content-type','application/json'); s.end_headers(); s.wfile.write(json.dumps(o).encode())
    def do_GET(s):
        if not NET[0]: return s.connection.close()
        i=s.path.split('/')[2].split('?')[0]; s.r(200 if i in B else 404,{'fields':B.get(i,{})})
    def do_POST(s):
        d=json.loads(s.rfile.read(int(s.headers['content-length'])))
        if not NET[0]: return s.connection.close()
        if 'aviso' in s.path: AV.append(d['id']); return s.r(200,{})
        i=s.path.split('documentId=')[1].split('&')[0]; B[i]=d['fields']; s.r(200,{})
threading.Thread(target=ThreadingHTTPServer(('127.0.0.1',9555),H).serve_forever,daemon=True).start()
def muda(**k):
    i=next(iter(B)); [B[i].__setitem__(a,{'stringValue':v}) for a,v in k.items()]
dia=lambda n:(dt.date.today()+dt.timedelta(n)).isoformat(); D=(os.environ.get('PRINTS') or '/tmp')+'/'
def sobe():
    e={k:v for k,v in os.environ.items() if 'proxy' not in k.lower()}
    return subprocess.Popen(['xvfb-run','-a','-s','-screen 0 1366x860x24','node_modules/electron/dist/electron','--no-sandbox','--disable-gpu','--remote-debugging-port=9666',f'--user-data-dir={C}','.'],env=e,preexec_fn=os.setsid,stdout=open('/tmp/el.log','a'),stderr=subprocess.STDOUT)
def desce(x): os.killpg(x.pid,signal.SIGTERM); time.sleep(2)
ruim=0
def diz(ok,*a):
    global ruim; ruim+=not ok; print('ok  ' if ok else 'ERRO',*a)
with sync_playwright() as p:
    def liga():
        for _ in range(40):
            try:
                b=p.chromium.connect_over_cdp('http://127.0.0.1:9666'); g=next(x for x in b.contexts[0].pages if '8090' in x.url); g.wait_for_load_state(); return b,g
            except Exception: time.sleep(.5)
        raise SystemExit('não abriu: '+open('/tmp/el.log').read()[-1500:])
    x=sobe(); b,g=liga(); g.wait_for_selector('form'); diz('teste grátis' in g.inner_text('h1'),'programa novo abre na tela de pedir'); g.screenshot(path=D+'el-1.png')
    g.fill('[name=loja]','Lanche da Praça'); g.fill('[name=nome]','Rita'); g.fill('[name=whatsapp]','(74) 99999-0000'); g.fill('[name=cidade]','Remanso')
    NET[0]=0; g.click('form button'); g.wait_for_selector('.e:not([hidden])'); diz(True,'sem internet avisa:',g.inner_text('.e')); NET[0]=1; g.click('form button'); g.wait_for_function("document.querySelector('h1').innerText=='Pedido enviado'"); time.sleep(.5); diz(len(B)==1 and AV==list(B),'pedido chegou e o celular foi avisado')
    muda(status='liberado',ate=dia(6),contato='5574999990000'); t=time.time(); g.wait_for_selector('form[data-comecar]',timeout=40000); diz(True,'liberado: abriu sozinho em %ds'%(time.time()-t)); g.wait_for_timeout(300); g.screenshot(path=D+'el-c.png')
    diz(g.input_value('[name=nome]')=='Lanche da Praça','nome da loja já vem preenchido'); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:150]))
    def ten(a,b): g.fill('[name=pin]',a); g.fill('[name=pin2]',b); g.click('form button'); g.wait_for_timeout(200); return g.inner_text('.e')
    print('    ',ten('12','12'),'|',ten('1234','1234'),'|',ten('7391','7392')); g.select_option('[name=ramo]','pizzaria'); g.fill('[name=pin]','7391'); g.fill('[name=pin2]','7391'); g.click('form button'); g.wait_for_function("window.PC_LOCAL",timeout=20000); g.wait_for_timeout(3500)
    diz(g.evaluate("S.loja.nome")=='Lanche da Praça' and g.evaluate("S.loja.ramo")=='pizzaria','loja nasceu com nome e ramo'); diz(g.evaluate("[S.garcons.length,S.pedidos.length,S.vendas.length].join()")=='0,0,0','sem gente nem venda de exemplo'); diz(g.evaluate("conferePin('7391',S.donoH)") and not g.evaluate("conferePin('1234',S.donoH)") and g.evaluate("S.donoPin===undefined"),'vale o PIN dela; 1234 não abre'); diz(not os.path.exists(C+'/dados/comeco.json') and '7391' not in open(C+'/dados/estado.json').read(),'PIN não fica escrito em arquivo')
    g.screenshot(path=D+'el-2.png'); diz('Zerar' not in g.evaluate("(ui.pn.tab='loja',render(),[...document.querySelectorAll('.card')].filter(e=>e.offsetParent).map(e=>e.innerText).join())"),'sem botão de zerar na loja de verdade')
    g.evaluate("S.garcons.push({nome:'Ana'});save()"); g.evaluate("novoPinGarcom(0,'2580')"); g.wait_for_timeout(1200); g.evaluate("SS.removeItem('pc_dono');ui.view='garcom';render()"); g.click('.gnome'); g.fill('#pinv','2580'); diz('demonstração' not in g.inner_text('#modal').lower(),'sem dica de PIN de exemplo'); g.click('#pinok'); g.wait_for_timeout(1500); diz(g.evaluate("ui.gar.user")=='Ana','garçom entra com o PIN criado'); g.screenshot(path=D+'el-3.png')
    g.evaluate("trocaPinDono()"); g.fill('#pinv','7391'); g.click('#pinok'); g.wait_for_selector('#fPin'); g.fill('#fPin [name=a]','8462'); g.fill('#fPin [name=b]','8462'); g.click('#fPin button'); g.wait_for_timeout(1500); diz(g.evaluate("conferePin('8462',S.donoH)"),'dono trocou o PIN'); diz(not er,'sem erro na tela',er[:2])
    b.close(); desce(x)
    NET[0]=0; x=sobe(); b,g=liga(); g.wait_for_function("window.PC_LOCAL",timeout=20000); g.wait_for_timeout(1500); diz(g.evaluate('S.loja.nome')=='Lanche da Praça','reabriu sem internet com os dados'); b.close(); desce(x)
    NET[0]=1; muda(ate=dia(-3)); x=sobe(); b,g=liga(); g.wait_for_function("document.querySelector('h1')?.innerText=='Seu teste grátis terminou'",timeout=40000); diz(True,'prazo venceu: tela de fim'); 
    muda(ate=''); g.click('[data-ver]'); g.wait_for_function("window.PC_LOCAL",timeout=20000); g.wait_for_timeout(1200); diz(g.evaluate('S.loja.nome')=='Lanche da Praça','virou cliente: voltou com os dados'); b.close(); desce(x)
    muda(status='pausado'); x=sobe(); b,g=liga(); g.wait_for_function("document.querySelector('h1')?.innerText=='O programa está pausado'",timeout=40000); diz(True,'pausado'); b.close(); desce(x)
    os.remove(C+'/dados/licenca.json'); x=sobe(); b,g=liga(); g.wait_for_function("window.PC_LOCAL",timeout=20000); diz(True,'quem já usava antes da trava continua'); b.close(); desce(x)
print('Tudo certo' if not ruim else 'ERROS')
