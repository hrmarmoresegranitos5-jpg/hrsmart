# Programa do Barão, do primeiro clique à conta paga: notebook, celular do garçom e do cliente pelo Wi-Fi, TV. Uso (depois de LOJA=barao node preparar.js): python3 teste/loja-barao.py [pasta das fotos]
import json, subprocess, sys, tempfile
from playwright.sync_api import sync_playwright
D=sys.argv[1] if len(sys.argv)>1 else ''; ruim=0
def diz(ok,*a):
    global ruim; ruim+=not ok; print('ok  ' if ok else 'ERRO',*a)
srv=subprocess.Popen(['node','teste/liga-loja.js',tempfile.mkdtemp(),'18190'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True); n=json.loads(srv.stdout.readline()); N=f"http://localhost:{n['porta']}/"; W=f"http://{n['ip']}:{n['porta']}/"
def manda(t): srv.stdin.write(t+'\n'); srv.stdin.flush(); return json.loads(srv.stdout.readline())
with sync_playwright() as p:
    b=p.chromium.launch(); er=[]
    def ap(w=390,h=844):
        c=b.new_context(viewport={'width':w,'height':h},color_scheme='dark',locale='pt-BR',timezone_id='America/Bahia',is_mobile=w<900,has_touch=w<900); g=c.new_page(); g.set_default_timeout(8000); g.on('pageerror',lambda e:er.append(str(e)[:200])); g.on('response',lambda r:r.status>=400 and er.append(f'{r.status} {r.url}')); return g
    foto=lambda g,x:D and g.screenshot(path=f'{D}/{x}.png')
    d=ap(1366,768); d.goto(N); d.wait_for_selector('[data-exemplo]'); diz('Barão Chopp Bar' in d.inner_text('h1'),'abre com as duas escolhas'); d.wait_for_timeout(5500); diz(d.locator('[data-exemplo]').count()==1,'a tela não troca sozinha'); foto(d,'0-escolha')
    d.click('[data-exemplo]'); d.wait_for_selector('#exQ'); d.wait_for_timeout(5500); foto(d,'e1-inicio')
    diz(d.evaluate("S.exemplo===1&&S.vendas.length>400&&S.mesas.filter(m=>m.status!=='livre').length>=8&&S.mesas.filter(m=>m.cmd).length===2&&S.produtos.length===70&&S.produtos.find(p=>p.id==='ba-csol').preco===45&&vendasEntre(ini(0),ini(-1)).length>5"),'noite de exemplo cheia, com os preços do bar')
    d.evaluate("document.querySelector('#exQ [data-x=cel]').click()"); d.wait_for_timeout(500); foto(d,'e2-celulares'); diz(d.locator('.ex-qrs svg').count()==4,'4 códigos para os celulares'); d.evaluate("closeModal();ui.cx.aba='pedidos';setView('caixa')"); d.wait_for_timeout(600); foto(d,'e3-caixa'); d.evaluate("ui.cx.aba='contas';ui.cx.sel='m5';render()"); d.wait_for_timeout(500); foto(d,'e4-conta')
    lk=d.evaluate("PC.linkEquipe"); g=ap(); g.goto(lk); g.wait_for_timeout(4500); g.click('text=Ana'); g.wait_for_timeout(400); diz(g.input_value('#pinv')=='1111','PIN do garçom já vem preenchido'); g.click('#pinok'); g.wait_for_selector('.gmesas'); g.wait_for_timeout(500); foto(g,'e5-garcom'); diz(not g.locator('#exQ').count(),'celular sem o quadro do notebook')
    w=ap(); w.goto(lk.replace('v=garcom','v=painel')); w.wait_for_timeout(4500); w.click('button:has-text("Entrar com o PIN")'); w.wait_for_timeout(400); w.click('#pinok'); w.wait_for_timeout(1200); foto(w,'e6-dono-celular'); diz('Faturamento hoje' in w.inner_text('body'),'dono vê as vendas no celular')
    c=ap(); c.goto(W+'m/'+d.evaluate("mesaByN(5).codigo")); c.wait_for_timeout(7500); foto(c,'e7-cliente'); D and [c.evaluate(f"[...document.querySelectorAll('.pc')][{i}].scrollIntoView()") or c.wait_for_timeout(700) or foto(c,f'e8-{i}') for i in (6,22,34,60)]; diz('Mesa 5' in c.inner_text('body') and 'pinH' not in c.evaluate("JSON.stringify(S)"),'cliente abre a Mesa 5')
    c.evaluate("localStorage.setItem('pc_quem','Bia');sessionStorage.setItem('pc_quem_ok','1');ui.cli.cart=[montaItem(S.produtos.find(p=>p.id==='ba-caneca'),1,{})];enviarPedido('cli')"); g.wait_for_timeout(1800); g.locator('button:has-text("Está na mesa, liberar")').first.click(); d.wait_for_timeout(1200); diz(d.evaluate("S.pedidos.some(p=>p.mesa===5&&esperaAc(p))"),'pedido do celular chega ao caixa na noite de exemplo')
    d.reload(); d.wait_for_selector('#exQ'); d.wait_for_timeout(2500); diz(d.evaluate("S.pedidos.some(p=>p.mesa===5&&esperaAc(p))"),'abrir de novo no mesmo dia não perde nada')
    d.evaluate("document.querySelector('#exQ [data-x=ver]').click()"); d.click('#exVai'); d.wait_for_selector('[data-pins]'); g.goto(W); g.wait_for_timeout(800); diz('Ana' not in g.inner_text('body'),'celular da apresentação fica de fora'); er.clear()
    d.click('[data-pins]'); d.wait_for_timeout(5500); d.wait_for_selector('[data-pronta]'); diz('Barão Chopp Bar' in d.inner_text('h1'),'usar de verdade: pede só os PINs'); d.wait_for_timeout(300); foto(d,'1-comeco')
    f=lambda k,v:d.fill(f'[name={k}]',v)
    f('pin','739146');f('pin2','739146');f('garcom','Ana');d.click('form button');d.wait_for_selector('.e:not([hidden])');diz('letras e números' in d.inner_text('.e'),'PIN do dono só com números é recusado');f('pin','chopp2k7');f('pin2','CHOPP2K7')
    f('garcomPin','4826');d.click('form button');d.wait_for_selector('#app *',state='attached');d.wait_for_timeout(5000);foto(d,'2-aberto')
    diz(d.evaluate("S.loja.nome==='Barão Chopp Bar'&&S.loja.cor==='#141414'&&S.produtos.length===70&&S.produtos[0].nome==='Caneca Barão'&&S.loja.fecha==='02:00'&&S.mesas.filter(m=>!m.teste).length===12"),'marca, 70 produtos, horário e 12 mesas')
    diz(d.evaluate("!S.vendas.length&&!S.pedidos.length&&!S.loja.shows.length&&!S.loja.modulos.happy&&!S.produtos.some(p=>p.hh)&&S.garcons.length===1"),'nada de exemplo')
    diz(not d.locator('#exQ').count() and not d.evaluate('!!S.exemplo') and d.evaluate("fetch('/api/de-verdade',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'}).then(r=>r.status)")==403,'loja de verdade não pode ser apagada por esse caminho'); er.clear()
    d.wait_for_timeout(1500); diz(d.evaluate("!S.garcons[0].pin&&!!S.garcons[0].pinH&&!S.donoPin&&!!S.donoH"),'PINs guardados protegidos')
    diz(d.evaluate("fetch('lojas/barao-logo.jpg').then(r=>r.ok)") and d.evaluate("fetch('manifest.json').then(r=>r.json()).then(m=>m.short_name)")=='Barão','logo e ícone do aplicativo')
    d.evaluate("ui.view='dono';ui.pn.tab='mesas';render()"); d.wait_for_timeout(500); foto(d,'3-mesas'); d.evaluate("ui.pn.tab='celular';render()"); d.wait_for_timeout(500); foto(d,'4-celulares')
    lk=d.evaluate("PC.linkEquipe"); diz(n['ip'] in lk,'QR da equipe usa o endereço do Wi-Fi')
    g=ap(); g.goto(lk); g.wait_for_timeout(4500); g.click('text=Ana'); g.fill('#pinv','4826'); g.click('#pinok'); g.wait_for_selector('.gmesas'); diz(True,'garçom entra no celular com o PIN'); 
    tv=ap(1920,1080); tv.goto(lk.replace('v=garcom','v=cozinha')); tv.wait_for_timeout(3000); tv.evaluate('tvAbre()')
    cod=d.evaluate("S.mesas[0].codigo"); c=ap(); c.goto(W+'m/'+cod); c.wait_for_timeout(7000); foto(c,'5-cliente'); diz('Mesa 1' in c.inner_text('body') and c.evaluate("!document.querySelector('.avdemo')"),'cliente lê o QR e abre a Mesa 1')
    diz(c.evaluate("!JSON.stringify(S).includes('pinH')&&!JSON.stringify(S).includes('donoH')"),'celular do cliente não recebe PIN')
    g.evaluate("abrirMesa(1)"); g.wait_for_timeout(800)
    c.evaluate("localStorage.setItem('pc_quem','Bia');sessionStorage.setItem('pc_quem_ok','1');ui.cli.cart=[montaItem(S.produtos.find(p=>p.id==='ba-caneca'),2,{}),montaItem(S.produtos.find(p=>p.id==='ba-kibe'),1,{})];enviarPedido('cli')"); c.wait_for_timeout(1500)
    diz(d.evaluate("(S.espera||[]).length===1&&!S.pedidos.length"),'celular novo espera o garçom'); foto(g,'6-garcom'); g.locator('button:has-text("Está na mesa, liberar")').first.click(); g.wait_for_timeout(1200); diz(d.evaluate("S.pedidos.length===1"),'garçom liberou, chegou no caixa')
    d.evaluate("ui.cx.aba='pedidos';setView('caixa')"); d.wait_for_timeout(500); foto(d,'7-caixa'); d.click('.cmc button:has-text("Aceitar")'); tv.wait_for_timeout(1200); diz('Caneca Barão' in tv.inner_text('body'),'aceito, aparece na TV'); foto(tv,'8-tv')
    d.locator('.cmc button:has-text("Tudo pronto")').first.click(); g.wait_for_timeout(1200); diz('Pedido pronto' in g.inner_text('body'),'garçom avisado que ficou pronto')
    d.evaluate("ui.cx.aba='contas';ui.cx.sel='m1';render()"); d.wait_for_timeout(500); d.click('button:text-is("Dinheiro")'); d.wait_for_timeout(300); d.click('#dinok'); d.wait_for_timeout(600); d.click('button:has-text("Fechar e liberar mesa")'); d.wait_for_timeout(800)
    diz(d.evaluate("S.vendas.length===1&&Math.abs(S.vendas[0].total-37.4)<.01&&S.mesas[0].status==='livre'"),'conta paga: R$ 37,40 com os 10%'); diz(d.evaluate("(()=>{fechamentoDia();const p=!!document.querySelector(\"#pinv\");closeModal();return p})()"),"total do dia pede o PIN do dono"); d.evaluate("fechamentoDia(2)"); d.wait_for_timeout(300); t=d.inner_text('#mbox'); diz('banco' in t and 'confere sozinho' not in t,'fechamento manda conferir o Pix'); d.evaluate("closeModal()")
    manda('zerar'); d.wait_for_timeout(1200); diz(d.evaluate("!S.vendas.length&&!S.pedidos.length&&S.produtos.length===70&&S.garcons.length===1&&S.mesas[0].codigo")==cod,'zerar o treino: some a venda, ficam cardápio, garçom e QR')
    diz(not er,'sem erro nas telas',er[:4])
    manda('exemplo'); d.goto(N); d.wait_for_selector('#exQ'); d.wait_for_timeout(2500); diz(d.evaluate("S.exemplo===1&&S.vendas.length>400&&S.garcons.length===2"),'loja já aberta também vira noite de exemplo pelo menu'); er.clear()
    r=manda('dias 14'); diz(r['permitido'],'dia 14: abre',r['ate']); r=manda('dias 20'); diz(not r['permitido'] and r['status']=='sem' and r['venceu'],'depois do prazo: pede liberação'); er.clear(); d.goto(N); d.wait_for_selector('[name=whatsapp]'); diz('terminou' in d.inner_text('h1'),'tela do prazo'); foto(d,'9-prazo')
    b.close()
srv.kill(); print('Tudo certo' if not ruim else f'{ruim} erro(s)'); sys.exit(bool(ruim))
