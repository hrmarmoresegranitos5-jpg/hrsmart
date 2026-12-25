# Bar e choperia e a marca do Barão: preço do happy hour, comanda por pessoa, couvert, shows, copos, abertura, celular e notebook.
# Uso, na raiz: python3 -m http.server 8765 e python3 testes/bar.py [pasta dos prints]
import sys
from playwright.sync_api import sync_playwright
U = 'http://localhost:8765/pedidocerto/index.html?loja=barao'; D = sys.argv[1] if len(sys.argv) > 1 else ''; ruim = 0
def diz(ok, *a):
    global ruim; ruim += 0 if ok else 1; print('ok  ' if ok else 'ERRO', *a)
with sync_playwright() as p:
    b = p.chromium.launch()
    def abre(q='&sistema', w=390, h=844, cs='dark', quando='2026-12-29T18:30:00', rm='no-preference', ab=False):   # 29/12/2026 é terça: dentro do happy hour do exemplo
        c = b.new_context(viewport={'width': w, 'height': h}, color_scheme=cs, reduced_motion=rm, locale='pt-BR', timezone_id='America/Bahia', service_workers='block', is_mobile=w < 500, has_touch=w < 500, device_scale_factor=2 if w < 500 else 1)
        g = c.new_page(); g.clock.install(time=quando); g.er = []; g.on('pageerror', lambda e: g.er.append(str(e)[:220])); g.on('response', lambda r: r.status >= 400 and 'localhost' in r.url and g.er.append(f'{r.status} {r.url}'))
        if not ab: c.add_init_script("sessionStorage.setItem('pc_bar_ab','1')")
        g.goto(U + q); g.clock.run_for(2600); g.wait_for_timeout(700); return g
    foto = lambda g, n: D and g.screenshot(path=f'{D}/bar-{n}.png')
    anda = lambda g, ms=1500: (g.clock.run_for(ms), g.wait_for_timeout(250))
    g = abre('', ab=True); g.close()
    c = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, color_scheme='dark'); g = c.new_page(); g.goto(U); g.wait_for_selector('#barAb', timeout=4000); g.wait_for_timeout(500); foto(g, 'abre1'); g.wait_for_timeout(900); foto(g, 'abre2'); g.wait_for_timeout(2600); diz(not g.locator('#barAb').count(), 'abertura some sozinha'); g.reload(); g.wait_for_timeout(700); diz(not g.locator('#barAb').count(), 'abertura só uma vez'); c.close()
    g = abre(''); diz(g.evaluate("S.produtos.every(p=>p.foto)&&!!document.querySelector('.hero [data-filme=filme] img').naturalWidth"), 'todo produto com foto e o filme do topo no lugar'); diz('Barão Chopp Bar' in g.inner_text('.lnome') and g.locator('#demo').is_hidden(), 'link do cliente: só o cardápio'); foto(g, 'cardapio'); diz('6,90' in g.inner_text('.bhh') and g.locator('.bhh.on').count() == 1, 'faixa do happy hour ligada'); diz('Voz e violão' in g.inner_text('.bsh') and 'Hoje' in g.inner_text('.bsh') and '10,00' in g.inner_text('.bsh'), 'show e couvert avisados antes'); g.evaluate('scrollTo(0,760)'); anda(g, 600); foto(g, 'cardapio2'); diz(not g.er, 'sem erro', g.er[:3]); g.context.close()
    for w, h in ((360, 740), (1366, 768)):
        for cs in ('light', 'dark'):
            g = abre(w=w, h=h, cs=cs); r = []
            for v, js in (('cardapio', "ui.view='cliente';setMesa('delivery')"), ('garcom', "ui.gar.user='Ana';ui.view='garcom';if(mesaByN(2).status==='livre')abrirMesa(2);ui.gar.mesa=2;ui.gar.lancando=false;render()"), ('lancar', "ui.gar.lancando=true;ui.gar.cart=[];render()"), ('caixa', "ui.gar.lancando=false;ui.view='caixa';ui.cx.sel='m2';render()"), ('config', "SS.setItem('pc_dono','1');ui.view='painel';ui.pn.tab='loja';render()")):
                g.evaluate(js); anda(g, 900)
                if g.evaluate('document.documentElement.scrollWidth>innerWidth+1'): r.append(v + ' larga')
                r += [v + ': ' + x for x in g.evaluate("[...document.querySelectorAll('.btn,.chip,.bhh *,.bsh *,.bcv *,.bpp *,.beu *')].filter(e=>e.offsetParent&&e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline'&&!e.closest('.chips:not(.bdias)')).map(e=>e.className+' '+e.innerText.slice(0,30)).slice(0,3)")]; foto(g, f'{v}-{w}-{cs}')
            if g.locator('#demo [data-v=entregador]:visible').count(): r.append('Entrega aparece desligada')
            diz(not r and not g.er, f'{w} {cs}: tudo cabe, sem erro', r, g.er[:2]); g.context.close()
    # noite no bar: QR da mesa, duas pessoas, garçom, couvert e contas
    g = abre(); g.evaluate("ui.gar.user='Ana';abrirMesa(5);ui.view='cliente';setMesa(mesaByN(5).codigo)"); anda(g)
    g.evaluate("abrirProd('cli','b1',1)"); anda(g); diz(g.locator('.bcena [data-filme=chopp]').count() == 1, 'chopp abre com o filme da torneira'); foto(g, 'chopp1'); g.click('.opc:has-text("300 ml")'); anda(g, 1600); diz('copo300' in g.get_attribute('.bc-n img', 'src'), 'foto muda com o tamanho'); foto(g, 'chopp2'); g.click('.opc:has-text("Caneca")'); anda(g, 1600); foto(g, 'chopp3')
    diz('11,90' in g.inner_text('.qtdrow'), 'caneca no happy hour: 6,90 + 5,00', g.inner_text('.qtdrow').replace('\n', ' ')); g.evaluate('addCart()'); anda(g)
    g.evaluate("abrirProd('cli','b3',1)"); anda(g); g.click('.opc:has-text("Morango")'); anda(g, 1600); foto(g, 'drink'); g.click('.opc:has-text("Vodca")'); g.click('.opc:has-text("Pouco")'); anda(g); g.evaluate('addCart()'); anda(g)
    g.evaluate("verCart('cli')"); anda(g); g.evaluate("enviarPedido('cli')"); anda(g, 400); diz(g.locator('#fQuem').count() == 1, 'pergunta de quem é a comanda'); foto(g, 'quem'); g.fill('#quemIn', 'Bia'); g.click('#fQuem button'); g.clock.run_for(560); g.wait_for_timeout(200); foto(g, 'brinde'); diz(g.locator('.bbr').count() == 1, 'brinde ao enviar'); anda(g, 3000); diz(not g.locator('.bbr').count(), 'brinde some')
    diz(g.evaluate("S.pedidos[0].itens.map(i=>i.quem+' '+itemTotal(i)).join()") == 'Bia 11.9,Bia 20.9', 'pedido na comanda da Bia com o preço certo', g.evaluate("S.pedidos[0].itens.map(i=>i.quem+' '+itemTotal(i)).join()"))
    g.evaluate("ui.view='garcom';ui.gar.mesa=5;ui.gar.lancando=true;ui.gar.cart=[];render();PCBar.novaPessoa()"); anda(g, 300); g.fill('#npIn', 'Beto'); g.click('#fNp button'); anda(g); foto(g, 'lancar'); g.evaluate("ui.gar.cart=[montaItem(S.produtos.find(p=>p.id==='b7'),1)];enviarPedido('gar')"); anda(g)
    g.evaluate("ui.gar.quem='';ui.gar.lancando=true;ui.gar.cart=[montaItem(S.produtos.find(p=>p.id==='b9'),1)];enviarPedido('gar')"); anda(g, 2500)
    g.click('.bcv [aria-label="Mais uma pessoa"]'); anda(g, 300); g.click('.bcv [aria-label="Mais uma pessoa"]'); anda(g, 600); g.evaluate("document.querySelector('.bpp').scrollIntoView({block:'center'})"); anda(g, 500); foto(g, 'garcom')
    ct = g.evaluate("conta(mesaByN(5))"); diz(ct['sub'] == 117.8 and ct['couv'] == 20 and ct['total'] == 149.58, 'conta: consumo + 10% só do consumo + couvert', ct)
    pp = g.evaluate("PCBar.porPessoa(mesaByN(5)).l.map(x=>[x.quem,x.valor])"); diz(abs(sum(x[1] for x in pp) - 149.58) < .001 and pp == [['Bia', 78.53], ['Beto', 71.05]], 'por pessoa soma igual à conta', pp)
    g.evaluate("ui.view='cliente';setMesa(mesaByN(5).codigo);contaCliente(5)"); anda(g); diz('Sua parte' in g.inner_text('#mbox') and '78,53' in g.inner_text('.bmp') and 'Couvert' in g.inner_text('#mbox'), 'cliente vê a própria parte'); foto(g, 'minhaparte'); g.click('.bmp .btn'); anda(g, 5000); diz(g.evaluate("PCBar.porPessoa(mesaByN(5)).l.map(x=>x.falta)") == [0, 71.05], 'Bia pagou só a dela'); g.evaluate('closeModal()')
    g.evaluate("ui.view='caixa';ui.cx.sel='m5';render()"); anda(g); g.click('.bpp .btn'); anda(g, 300); diz(g.input_value('#cxv') == '71.05', 'caixa preenche a parte do Beto'); foto(g, 'caixa'); g.click('button:has-text("Dinheiro") >> nth=-1'); anda(g, 300); g.click('#dinok'); anda(g); g.evaluate('fecharMesa(5)'); anda(g); v = g.evaluate("(v=>[v.total,v.couv,v.formas.length])(S.vendas[S.vendas.length-1])"); diz(v == [149.58, 20, 2] and g.evaluate("mesaByN(5).status==='livre'&&!mesaByN(5).couv"), 'mesa fechada com couvert na venda', v)
    # o preço volta sozinho e a sacola antiga não passa com preço velho
    g.evaluate("abrirMesa(6);ui.view='cliente';setMesa(mesaByN(6).codigo);ui.cli.cart=[montaItem(S.produtos.find(p=>p.id==='b1'),1)];render()"); anda(g, 300); diz(g.evaluate('ui.cli.cart[0].preco') == 6.9, 'atalhos também usam o preço do happy hour'); g.clock.set_fixed_time('2026-12-29T20:01:00'); n = g.evaluate('S.pedidos.length'); g.evaluate("enviarPedido('cli')"); g.wait_for_timeout(300); diz(g.evaluate('S.pedidos.length') == n and g.evaluate('ui.cli.cart[0].preco') == 9.9, 'acabou o happy hour: avisa e corrige o preço antes de enviar'); g.evaluate("closeModal();render()"); diz(not g.locator('.bhh.on').count(), 'faixa volta ao normal')
    g.evaluate("SS.setItem('pc_dono','1');ui.view='painel';ui.pn.tab='loja';render()"); g.wait_for_timeout(400); g.fill('form[onsubmit*=poeShow] [name=nome]', 'Banda Teste'); g.fill('form[onsubmit*=poeShow] [name=d]', '2027-01-08'); g.fill('form[onsubmit*=poeShow] [name=c]', '12'); g.click('form[onsubmit*=poeShow] button'); g.wait_for_timeout(300); diz(g.evaluate("S.loja.shows.some(s=>s.nome==='Banda Teste'&&s.couvert===12)"), 'dono marca show'); g.evaluate('PCBar.dia(5)'); diz(5 in g.evaluate('S.loja.happy.dias'), 'dono muda os dias'); diz(not g.er, 'noite inteira sem erro', g.er[:3]); g.context.close()
    g = abre(rm='reduce', ab=True); diz(not g.locator('#barAb').count() and g.evaluate("document.getAnimations().filter(a=>/^(bc|bf|bb|ba)/.test(a.animationName||'')).length") == 0, 'reduzir movimento: tudo parado'); g.context.close()
    c = b.new_context(viewport={'width': 390, 'height': 844}); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200]))
    for r in ('bar', 'adega', 'pizzaria', 'churrascaria', ''):
        g.goto('http://localhost:8765/pedidocerto/index.html' + (f'?ramo={r}' if r else '')); g.wait_for_timeout(1500); g.evaluate("ui.gar.user='Ana';abrirMesa(1);ui.gar.lancando=true;ui.gar.mesa=1;ui.gar.cart=[montaItem(S.produtos.find(p=>!p.sabores&&!p.monte),1)];enviarPedido('gar')"); g.wait_for_timeout(500); t = g.evaluate("(c=>[c.total,Math.round(c.sub*110)/100])(conta(mesaByN(1)))"); diz(not er and t[0] == t[1] and (r == 'bar') == bool(g.evaluate('PCBar.bar()')), f"ramo {r or 'lanchonete'} intacto", t, er[:2])
    # apresentação inteira
    g.goto(U + '&sistema'); g.wait_for_timeout(2600); g.evaluate('tour(0)'); n = g.evaluate('PASSOS_PC().length')
    for i in range(n): g.evaluate(f'tour({i})'); g.wait_for_timeout(350)
    diz(not er, f'apresentação: {n} passos sem erro', er[:2]); b.close()
print('Tudo certo' if not ruim else f'{ruim} erro(s)'); sys.exit(bool(ruim))
