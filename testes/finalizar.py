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
            g.evaluate("closeModal();ui.view='cliente';S.loja.minimo=0;ui.cli.cart=[montaItem(S.produtos.find(p=>!p.sabores&&!p.monte),1)];render();checkout();0"); g.wait_for_timeout(500)
            if modo: g.click(f'.ck-b:has-text("{modo}")')
            if modo=='Entrega': g.fill('#drua','Rua Um, 10')
            diz(g.is_visible('#dtxl')==(modo=='Entrega') and ('Na entrega' if modo=='Entrega' else 'Na retirada') in g.inner_text('.ck-p'),n,modo or 'só retirada','textos certos')
            diz(not g.evaluate("[...mbox.querySelectorAll('*')].filter(e=>e.offsetParent&&e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline').length"),n,'tudo cabe em 360 px')
            (g.fill('#dnome','Teste'), g.fill('#dtel','74999990000')) if g.is_visible('#dnome') else None; # na 2ª loja o site já lembra (Padrão HR 64)
            g.click('.ck-b:has-text("Dinheiro")'); g.click('.trocos .chip:has-text("R$ 200")'); g.click('.ck-cup:has-text("cupom")'); g.check('#dok')
            if g.locator('#d18').count(): g.check('#d18')
            t=g.evaluate("(d=>d.t+($('#dtipo').value==='entrega'?S.bairros[+$('#dbairro').value].taxa:0))(descDelivery())"); k=g.evaluate('S.pedidos.length'); g.click('.ck-pe .btn'); g.wait_for_timeout(700); r=g.evaluate("(p=>[p.pag,p.trocoPara||p.troco||0,totDel(p)])(S.pedidos[S.pedidos.length-1])"); diz(g.evaluate('S.pedidos.length')==k+1 and r[0]=='Dinheiro' and abs(r[2]-t)<.01,n,modo,'pedido entrou',r); g.clock.run_for(3000)
        g.evaluate("closeModal();scrollTo({top:700,behavior:'instant'});0"); g.wait_for_timeout(900); y=g.evaluate('scrollY'); g.evaluate("abrirProd('cli',S.produtos.find(p=>!p.sabores&&!p.monte).id,1);0"); g.wait_for_timeout(600); g.mouse.move(180,500); g.mouse.wheel(0,500); g.wait_for_timeout(300); diz(g.evaluate('scrollY')==y,n,'página de trás parada',y,g.evaluate('scrollY')); g.evaluate("closeModal();comDesfazer('Um produto de nome bem comprido saiu do pedido',()=>{});0"); g.wait_for_timeout(200)
        diz(g.evaluate("(()=>{const l=c=>c.match(/[\\d.]+/g).slice(0,3).reduce((a,x)=>a+ +x,0),b=getComputedStyle(document.querySelector('.desf')),t=document.querySelector('#toast');return Math.abs(l(b.color)-l(b.backgroundColor))>400&&t.offsetWidth>280&&t.offsetHeight<100})()"),n,'aviso Desfazer legível'); diz(not er,n,'sem erro',er[:2]); c.close()
    # Pix: a janela troca para "Pagamento confirmado" e segue sozinha; na mesa mostra quanto falta; se fechou antes, só avisa
    for q in ('?loja=barao','?loja=gomes','','?ramo=pizzaria'):
        c=b.new_context(viewport={'width':360,'height':740},service_workers='block',is_mobile=True,has_touch=True); c.add_init_script("sessionStorage.setItem('pc_bar_ab','1')"); g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200])); g.goto(U+q); g.wait_for_timeout(2000); n=q or 'lanchonete'
        pede="ui.view='cliente';setMesa('delivery');S.loja.minimo=0;ui.cli.del=0;ui.cli.cart=[montaItem(S.produtos.find(p=>!p.sabores&&!p.monte),1)];render();checkout();0"
        g.evaluate(pede); g.fill('#dnome','Teste'); g.fill('#dtel','74999990000'); g.check('#dok')
        if g.is_visible('#drua'): g.fill('#drua','Rua Um, 10')
        if g.locator('#d18').count(): g.check('#d18')
        g.click('.ck-pe .btn'); g.wait_for_timeout(500); diz(g.is_visible('#pixst') and not g.locator('.px-ok').count(),n,'Pix aguardando'); g.wait_for_selector('.px-ok',timeout=7000); g.wait_for_timeout(500)
        diz(g.evaluate("(()=>{const r=mbox.getBoundingClientRect(),b=document.querySelector('.px-b').getBoundingClientRect();return !mbox.querySelector('.qr')&&r.height>300&&b.bottom<=innerHeight&&b.width>300&&S.pedidos.find(p=>p.id===ui.cli.del).pago===true})()"),n,'confirmado, QR saiu, botão à vista')
        g.wait_for_timeout(6200); diz(not g.locator('#modal.on').count() and 'Andamento' in g.inner_text('#app'),n,'seguiu para o andamento')
        g.reload(); g.wait_for_timeout(2000); g.evaluate(pede); diz(g.is_visible('.hrc') and g.input_value('#dnome')=='Teste',n,'não pede os dados de novo'); g.click('.hrc button'); g.click('text=Apagar meus dados'); g.wait_for_timeout(200); diz(g.input_value('#dnome')=='' and g.input_value('#dtel')=='' and True,n,'apagou os dados do celular')
        g.evaluate("closeModal();pagarPix(5,'Teste',{},0);closeModal();0"); g.wait_for_timeout(4500); diz(not g.locator('.px-ok').count(),n,'janela fechada não volta'); diz(not er,n,'sem erro',er[:2]); c.close()
    # nada transparente: tudo que fica preso na tela tem fundo fechado, nas telas do cliente e da equipe, claro e escuro
    VAZA="""()=>{const al=c=>{const m=c.match(/[\\d.]+/g).map(Number);return /^color\\(/.test(c)?(m.length>3?m[3]:1):m.length>3?m[3]:1};const r=[];for(const e of document.querySelectorAll('#demo,.cookie,.fab,.cli .chips,.tour-bt,#tour,#mbox,.cartbar .btn')){const s=getComputedStyle(e);if(!e.getClientRects().length||s.display=='none'||e.closest('.bqm')||e.matches('.chips')&&s.position!='sticky')continue;if(al(s.backgroundColor)<.97)r.push(e.id||e.className)}const m=document.querySelector('.cli>.mbar');if(m&&m.offsetHeight<44)r.push('faixa da mesa espremida');return r}"""
    for q in ('?loja=barao&sistema','?loja=gomes','?ramo=pizzaria',''):
        for cs in ('dark','light'):
            c=b.new_context(viewport={'width':390,'height':844},service_workers='block',is_mobile=True,has_touch=True,color_scheme=cs); c.add_init_script("sessionStorage.setItem('pc_bar_ab','1');sessionStorage.setItem('pc_mostra_ok','1')"); g=c.new_page(); g.goto(U+q); g.wait_for_timeout(1500); r=[]
            um="[montaItem(S.produtos.find(p=>!p.sabores&&!p.monte),1)]"
            for js in (f"S.loja.respeitarHorario=false;abrirMesa(5);ui.view='cliente';setMesa(mesaByN(5).codigo);ui.cli.cart={um};render();0","verCart('cli');0",*([] if 'gomes' in q else ("closeModal();SS.setItem('pc_dono','1');setView('painel');0",f"ui.gar.user='Ana';ui.gar.mesa=5;ui.gar.lancando=true;ui.gar.cart={um};setView('garcom');0"))): g.evaluate(js); g.wait_for_timeout(500); r+=g.evaluate(VAZA)
            diz(not r,q or 'lanchonete',cs,'nada transparente por cima do texto',sorted(set(r))); c.close()
    # arrasto de dedo com a janela aberta (vídeo do Hangel de 25/12): a página de trás não pode andar
    c=b.new_context(viewport={'width':412,'height':915},service_workers='block',is_mobile=True,has_touch=True); c.add_init_script("sessionStorage.setItem('pc_bar_ab','1')"); g=c.new_page(); g.goto(U+'?loja=barao&exemplo'); g.wait_for_timeout(2500); g.evaluate("scrollTo({top:2000,behavior:'instant'})"); g.wait_for_timeout(900); cd=c.new_cdp_session(g)
    def arrasta(y0,y1):
        cd.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':200,'y':y0}]})
        for i in range(1,16): cd.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':200,'y':y0+(y1-y0)*i/15}]}); g.wait_for_timeout(16)
        cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); g.wait_for_timeout(700)
    arrasta(700,400); y=g.evaluate('scrollY'); diz(y>2100,'sem janela a página rola',y); g.evaluate("abrirProd('cli','b10',1);0"); g.wait_for_timeout(900); arrasta(750,450); arrasta(350,700); diz(g.evaluate('scrollY')==y,'com a janela aberta o dedo não rola a página')
    b.close()
print('Tudo certo' if not ruim else f'{ruim} erro(s)'); sys.exit(bool(ruim))
