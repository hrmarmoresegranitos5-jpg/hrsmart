# Cardápio do Barão: preços das duas folhas impressas, escolhas e pedido. Uso, na raiz: python3 -m http.server 8765 e python3 testes/barao-cardapio.py
import sys
from playwright.sync_api import sync_playwright
ruim=0
def diz(ok,*a):
    global ruim; ruim+=not ok; print('ok  ' if ok else 'ERRO',*a)
PRECO="([id,op])=>{const p=S.produtos.find(x=>x.id==='ba-'+id);return Math.round((p.preco+op.reduce((a,n)=>a+p.grupos.flatMap(g=>g.opcoes).find(o=>o.nome===n).preco,0))*100)/100}"
with sync_playwright() as p:
    b=p.chromium.launch(); er=[]
    c=b.new_context(viewport={'width':390,'height':844},service_workers='block',locale='pt-BR',timezone_id='America/Bahia'); c.add_init_script("localStorage.setItem('pc_aviso_ok','1');sessionStorage.setItem('pc_bar_ab','1')")
    g=c.new_page(); g.on('pageerror',lambda e:er.append(str(e)[:200])); g.goto('http://localhost:8765/pedidocerto/index.html?loja=barao'); g.wait_for_timeout(2000)
    diz(g.evaluate("S.produtos.length")==70,'70 produtos')
    for i,o,v in (('caneca',['350 ml','Normal'],10),('caneca',['350 ml','Sujo'],12),('caneca',['400 ml','Normal'],12),('caneca',['400 ml','Sujo'],14),('batata',['G (400 g)','Cheddar e bacon'],29),('csol',['Grande'],62),('caldo',['Grande'],14),('caip',['Cachaça'],12),('cmar',['Skyy'],14),('coco',['1 L'],18),('caribe',['900 ml'],40),('slar',['500 ml'],12),('sgoi',['500 ml'],10)): diz(g.evaluate(PRECO,[i,o])==v,i,o,v)
    diz(g.evaluate("S.produtos.filter(p=>['ba-azulz','ba-kibe','ba-coca','ba-epic'].includes(p.id)).every(p=>!p.alc)&&['ba-abacalc','ba-negroni','ba-vper','ba-hei330'].every(i=>S.produtos.find(p=>p.id===i).alc)"),'18+ só no que tem álcool')
    diz(g.evaluate("S.produtos.every(p=>(p.setor==='cozinha')===['Porções','Jantinha'].includes(p.cat))"),'comida na cozinha, bebida no bar')
    diz(not g.evaluate("S.loja.modulos.happy||S.loja.shows.length"),'sem happy hour nem show de exemplo'); diz('Cardápio em teste' in g.inner_text('.avdemo'),'aviso de teste')
    g.evaluate("abrirProd('cli','ba-epic',1)"); g.wait_for_timeout(500)
    ac=g.locator('.opcs button'); [ac.nth(i).click() for i in range(4)]; g.wait_for_timeout(200); diz(g.evaluate("pm.sel[0].length")<=3,'no máximo 3 acompanhamentos'); D=sys.argv[1] if len(sys.argv)>1 else ''; D and g.screenshot(path=D+'/espetinho.png'); g.evaluate("closeModal()")
    g.locator('[data-add="ba-spaten"]').click(); g.wait_for_timeout(500); diz(g.evaluate("ui.cli.cart.length===1&&ui.cli.cart[0].preco===12"),'item sem foto entra com um toque')
    diz(g.evaluate("fetch('fotos/bar/carnesol.webp').then(r=>r.ok)") and g.evaluate("Promise.all(S.produtos.filter(p=>p.foto).map(p=>fetch(p.foto).then(r=>r.ok))).then(l=>l.every(Boolean))"),'fotos abrem')
    for w in (360,390,1366): g.set_viewport_size({'width':w,'height':844}); g.wait_for_timeout(200); diz(g.evaluate("document.documentElement.scrollWidth<=innerWidth"),'sem sobra',w)
    diz(not er,'sem erro',er)
print('Tudo certo' if not ruim else f'{ruim} problema(s)'); sys.exit(bool(ruim))
