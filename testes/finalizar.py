# Finalizar pedido: entrega e retirada, formas de pagamento, troco, cupom, 18 anos; aviso legível; página de trás parada com a janela aberta.
# Uso, na raiz: python3 -m http.server 8765 e python3 testes/finalizar.py
import sys
from playwright.sync_api import sync_playwright
U='http://localhost:8765/pedidocerto/index.html'; ruim=0
def diz(ok,*a):
    global ruim; ruim+=not ok; print('ok  ' if ok else 'ERRO',*a)
with sync_playwright() as p:
    b=p.chromium.launch()
    for q,cs in (('?loja=barao','dark'),('?loja=gomes','light'),('','dark'),('?ramo=adega','light'),('?ramo=pizzaria','dark')):
        c=b.new_context(viewport={'width':360,'height':740},service_workers='block',is_mobile=True,has_touch=True,color_scheme=cs,timezone_id='America/Bahia'); c.add_init_script("sessionStorage.setItem('pc_bar_ab','1')"); g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200])); g.clock.install(time='2026-12-29T19:30:00-03:00'); g.goto(U+q); g.wait_for_timeout(2300); n=q or 'lanchonete'
        ent=g.evaluate("modOn('entregadores')")
        for modo in (['Entrega','Retirada'] if ent else ['']):
            g.evaluate("closeModal();S.loja.minimo=0;ui.cli.cart=[montaItem(S.produtos.find(p=>!p.sabores&&!p.monte),1)];render();checkout();0"); g.wait_for_timeout(500)
            if modo: g.click(f'.ck-b:has-text("{modo}")')
            if modo=='Entrega': g.fill('#drua','Rua Um, 10')
            diz(g.is_visible('#dtxl')==(modo=='Entrega') and ('Na entrega' if modo=='Entrega' else 'Na retirada') in g.inner_text('.ck-p'),n,modo or 'só retirada','textos certos')
            diz(not g.evaluate("[...mbox.querySelectorAll('*')].filter(e=>e.offsetParent&&e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline').length"),n,'tudo cabe em 360 px')
            (g.fill('#dnome','Teste'), g.fill('#dtel','74999990000')) if g.is_visible('#dnome') else None; # na 2ª loja o site já lembra (Padrão HR 64)
            g.click('.ck-b:has-text("Dinheiro")'); g.click('.trocos .chip:has-text("R$ 200")'); g.click('.ck-cup'); g.check('#dok')
            if g.locator('#d18').count(): g.check('#d18')
            t=g.evaluate("(d=>d.t+($('#dtipo').value==='entrega'?S.bairros[+$('#dbairro').value].taxa:0))(descDelivery())"); k=g.evaluate('S.pedidos.length'); g.click('.ck-pe .btn'); g.wait_for_timeout(700); r=g.evaluate("(p=>[p.pag,p.trocoPara||p.troco||0,totDel(p)])(S.pedidos[S.pedidos.length-1])"); diz(g.evaluate('S.pedidos.length')==k+1 and r[0]=='Dinheiro' and abs(r[2]-t)<.01,n,modo,'pedido entrou',r); g.clock.run_for(3000)
        g.evaluate("closeModal();scrollTo({top:700,behavior:'instant'});0"); g.wait_for_timeout(900); y=g.evaluate('scrollY'); g.evaluate("abrirProd('cli',S.produtos.find(p=>!p.sabores&&!p.monte).id,1);0"); g.wait_for_timeout(600); g.mouse.move(180,500); g.mouse.wheel(0,500); g.wait_for_timeout(300); diz(g.evaluate('scrollY')==y,n,'página de trás parada',y,g.evaluate('scrollY')); g.evaluate("closeModal();comDesfazer('Um produto de nome bem comprido saiu do pedido',()=>{});0"); g.wait_for_timeout(200)
        diz(g.evaluate("(()=>{const l=c=>c.match(/[\\d.]+/g).slice(0,3).reduce((a,x)=>a+ +x,0),b=getComputedStyle(document.querySelector('.desf')),t=document.querySelector('#toast');return Math.abs(l(b.color)-l(b.backgroundColor))>400&&t.offsetWidth>280&&t.offsetHeight<100})()"),n,'aviso Desfazer legível'); diz(not er,n,'sem erro',er[:2]); c.close()
    # arrasto de dedo com a janela aberta (vídeo do Hangel de 25/12): a página de trás não pode andar
    c=b.new_context(viewport={'width':412,'height':915},service_workers='block',is_mobile=True,has_touch=True); c.add_init_script("sessionStorage.setItem('pc_bar_ab','1')"); g=c.new_page(); g.goto(U+'?loja=barao'); g.wait_for_timeout(2500); g.evaluate("scrollTo({top:2000,behavior:'instant'})"); g.wait_for_timeout(900); cd=c.new_cdp_session(g)
    def arrasta(y0,y1):
        cd.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':200,'y':y0}]})
        for i in range(1,16): cd.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':200,'y':y0+(y1-y0)*i/15}]}); g.wait_for_timeout(16)
        cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); g.wait_for_timeout(700)
    arrasta(700,400); y=g.evaluate('scrollY'); diz(y>2100,'sem janela a página rola',y); g.evaluate("abrirProd('cli','b10',1);0"); g.wait_for_timeout(900); arrasta(750,450); arrasta(350,700); diz(g.evaluate('scrollY')==y,'com a janela aberta o dedo não rola a página')
    b.close()
print('Tudo certo' if not ruim else f'{ruim} erro(s)'); sys.exit(bool(ruim))
