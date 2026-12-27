# Imprime de verdade pelo programa (Electron) em duas impressoras virtuais do CUPS (Cozinha e Bar). Uso: numa cópia preparada (ver programa.py), com cups e cups-pdf: python3 teste/impressao.py
import json, os, shutil, signal, subprocess, time, glob
from playwright.sync_api import sync_playwright
C='/tmp/pcdados'; shutil.rmtree(C,ignore_errors=True); os.makedirs(C+'/dados'); json.dump({'status':'antigo'},open(C+'/dados/licenca.json','w'))
e={k:v for k,v in os.environ.items() if 'proxy' not in k.lower()}; ruim=0
x=subprocess.Popen(['xvfb-run','-a','-s','-screen 0 1366x860x24','node_modules/electron/dist/electron','--no-sandbox','--disable-gpu','--remote-debugging-port=9666',f'--user-data-dir={C}','.'],env=e,preexec_fn=os.setsid,stdout=open('/tmp/el.log','w'),stderr=subprocess.STDOUT)
def diz(ok,*a):
    global ruim; ruim+=not ok; print('ok  ' if ok else 'ERRO',*a)
jobs=lambda:subprocess.run(['lpstat','-W','completed','-o'],capture_output=True,text=True).stdout.split('\n')
try:
  with sync_playwright() as p:
    for _ in range(40):
        try: b=p.chromium.connect_over_cdp('http://127.0.0.1:9666'); g=next(y for y in b.contexts[0].pages if '8090' in y.url); break
        except Exception: time.sleep(.5)
    g.wait_for_timeout(2500)
    if g.locator('[name=ramo]').count(): g.fill('[name=nome]','Bar de Teste'); g.select_option('[name=ramo]','bar'); g.fill('[name=pin]','7391'); g.fill('[name=pin2]','7391'); g.click('form button'); g.wait_for_timeout(2500)
    print('    ',g.evaluate("[S.loja.nome,S.loja.ramo,typeof PCImp].join()")); er=[]; g.on('pageerror',lambda z:er.append(str(z)[:200]))
    diz(g.evaluate("PCImp.lista().then(l=>l.map(i=>i.nome).sort().join())").count('Cozinha')==1,'programa vê as impressoras')
    n0=len(b.contexts[0].pages); a=len(jobs())
    g.evaluate("""()=>{S.loja.respeitarHorario=false;SS.setItem('pc_dono','1');setView('caixa');impLiga(true);impGrava({sep:true,imp:{coz:'Cozinha',bar:'Bar',cx:'Cozinha'}});abrirMesa(5);
      const a=S.produtos.find(p=>p.setor==='bar'&&!p.grupos.length),k=S.produtos.find(p=>p.setor!=='bar'&&!p.grupos.length);S.pedidos.push({id:41,tipo:'mesa',mesa:5,origem:'cliente',em:now(),itens:[{...montaItem(a,2),obs:'com pouco gelo'},montaItem(k,1)].map(i=>({...i,status:'novo'}))});save();render()}""")
    g.wait_for_timeout(1500); diz(len(jobs())==a,'antes de aceitar não imprime'); g.evaluate("cxAceita(41)"); g.wait_for_timeout(9000)
    j=[l.split()[0] for l in jobs() if l]; diz(any(l.startswith('Bar-') for l in j) and any(l.startswith('Cozinha-') for l in j) and len(jobs())==a+2,'aceitou: um papel em cada impressora, sem janela',j)
    g.evaluate("impConta(5)"); g.wait_for_timeout(4000); diz(len(jobs())==a+3,'conta sai direto')
    g.evaluate("impGrava({w:58});impTeste()"); g.wait_for_timeout(8000); diz(len(jobs())==a+5,'teste em 58 mm')
    g.evaluate("impGrava({imp:{coz:'Sumiu',bar:'Bar'}});S.pedidos.push({...JSON.parse(JSON.stringify(S.pedidos[0])),id:42,aceito:0});S.pedidos[1].itens.forEach(i=>i.status='novo');save();cxAceita(42)"); g.wait_for_timeout(5000)
    diz('não está mais no Windows' in g.inner_text('.aviso[role=alert]'),'impressora sumiu: o caixa vê'); diz(not er,'sem erro',er); b.close()
finally: os.killpg(x.pid,signal.SIGTERM)
print('Tudo certo' if not ruim else f'{ruim} problema(s)')
