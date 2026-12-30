# Comanda pelo número: chave liga/desliga, teclado, comanda avulsa do pedido à conta paga. Uso, na raiz: python3 -m http.server 8765 e python3 testes/comanda-numero.py [pasta]
import sys
from playwright.sync_api import sync_playwright
U='http://localhost:8765/pedidocerto/index.html?loja=barao&sistema'; D=sys.argv[1] if len(sys.argv)>1 else ''; ruim=0
def diz(ok,*a):
    global ruim; ruim+=not ok; print('ok  ' if ok else 'ERRO',*a)
with sync_playwright() as p:
    b=p.chromium.launch(); er=[]
    for cs in ('dark','light'):
        c=b.new_context(viewport={'width':390,'height':844},service_workers='block',reduced_motion='reduce',color_scheme=cs); c.add_init_script("sessionStorage.setItem('pc_bar_ab','1');sessionStorage.setItem('pc_mostra_ok','1');localStorage.setItem('pc_at_nao','1')")
        def pag(w=390,h=844):
            g=c.new_page(); g.set_default_timeout(6000); g.set_viewport_size({'width':w,'height':h}); g.on('pageerror',lambda e:er.append(str(e)[:200])); g.goto(U); g.wait_for_timeout(900); return g
        foto=lambda g,n:D and (g.bring_to_front(),g.wait_for_timeout(500),g.screenshot(path=f'{D}/numero-{cs}-{n}.png'))
        g=pag(); W=lambda ms=350:g.wait_for_timeout(ms); vis=lambda x=g:x.locator('button:has-text("Achar pelo número")').count()
        g.evaluate("S.loja.respeitarHorario=false;S.loja.modulos={...S.loja.modulos,happy:false};S.mesas.forEach(m=>{m.status='livre'});S.pedidos=[];S.pagamentos=[];S.chamados=[];ui.gar.user='Ana';setView('garcom');save()"); W()
        nm=g.evaluate("S.mesas.length"); diz(not g.evaluate("modOn('comnum')") and vis()==0,cs,'vem desligada: garçom sem o botão')
        g.evaluate("sessionStorage.setItem('pc_dono','1');ui.pn.tab='loja';setView('painel')"); W(); l=g.locator('.fn:has-text("Comanda pelo número")'); l.scroll_into_view_if_needed(); foto(g,'chave-desligada'); l.click(); W(1200); foto(g,'chave'); diz(g.evaluate("S.loja.modulos.comnum===true"),cs,'a chave liga')
        cx=pag(1366,768); cx.evaluate("setView('caixa')"); cx.wait_for_timeout(300); diz(vis(cx)==1,cs,'ligou num aparelho, apareceu no caixa')
        g.evaluate("setView('garcom')"); W(); foto(g,'garcom'); g.click('.nu-bt'); W(); t=lambda s:[g.click(f'.nu-t .btn:text-is("{k}")') for k in s]
        t('0'); diz(g.inner_text('#nuV')=='Digite o número',cs,'zero na frente não entra'); t('14'); diz('Comanda 14 está livre' in g.inner_text('#nuR'),cs,'14: livre'); g.fill('#nuNome','Marcos'); foto(g,'teclado'); g.click('.nu-go'); W(600)
        diz(g.evaluate("(m=>m.cmd&&m.status==='aberta'&&m.nc==='Marcos'&&m.garcom==='Ana')(mesaByN(1014))") and 'Comanda 14 Marcos' in g.inner_text('.gpn'),cs,'comanda aberta e na tela'); foto(g,'aberta')
        g.click('.ga:has-text("Lançar pedido")'); W(); diz('Comanda 14' in g.inner_text('.glanc') and 'De quem é' not in g.inner_text('#app'),cs,'lança direto na comanda')
        g.evaluate("ui.gar.cart=[montaItem(S.produtos.find(p=>p.id==='b7'),2,{})];enviarPedido('gar')"); W(700); tot=g.evaluate("conta(mesaByN(1014)).total"); diz(tot>0,cs,'pedido entrou na conta',tot)
        cz=pag(1366,768); cz.evaluate("setView('cozinha')"); cz.wait_for_timeout(400); diz('Comanda 14' in cz.inner_text('#app') and 'Mesa 1014' not in cz.inner_text('body'),cs,'cozinha vê Comanda 14'); foto(cz,'cozinha')
        # teclado do notebook no caixa: 14 + Enter
        cx.bring_to_front(); cx.click('button:has-text("Achar pelo número")'); cx.wait_for_timeout(300); diz(cx.locator('.nu-ab .chip').count()==1,cs,'lista as abertas'); cx.keyboard.type('14'); cx.wait_for_timeout(200); foto(cx,'caixa-teclado'); cx.keyboard.press('Enter'); cx.wait_for_timeout(500)
        diz('Comanda 14 Marcos' in cx.inner_text('#app') and cx.evaluate("ui.cx.sel==='m1014'"),cs,'caixa acha pelo teclado'); foto(cx,'caixa')
        diz(not cx.locator('#cxab option:has-text("1014")').count(),cs,'não entra na lista de mesas livres')
        # mesa com o mesmo número; nova mesa e QR sem comanda
        g.click('.nu-bt'); W(); t('5'); diz('Abrir comanda 5' in g.inner_text('#nuR') and 'Abrir a mesa 5' in g.inner_text('#nuR'),cs,'5: mesa ou comanda'); g.click('button:has-text("Abrir a mesa 5")'); W(500); diz(g.evaluate("mesaByN(5).status==='aberta'&&ui.gar.mesa===5"),cs,'abre a mesa 5')
        g.evaluate("ui.pn.tab='mesas';setView('painel')"); W(); diz(g.locator('.qrs .qrc').count()==nm,cs,'comanda não vira QR'); g.click('button:text-is("Adicionar mesa")'); W(); diz(g.evaluate("S.mesas[S.mesas.length-1].n")==nm,cs,'mesa nova segue a sequência',nm)
        # dois garçons abrindo a mesma
        g.evaluate("setView('garcom');PCNumero.abrir()"); t('30'); cx.evaluate("ui.cx.aba='contas';PCNumero.abrir();PCNumero.tecla('3');PCNumero.tecla('0');PCNumero.abre(1030)"); W(600); g.click('.nu-go'); W(500); diz(g.evaluate("S.mesas.filter(m=>m.n===1030).length")==1,cs,'dois abrindo a 30: uma comanda só')
        g.evaluate("moverMesa(1030,7)"); W(500); diz(g.evaluate("mesaByN(7).status==='aberta'&&mesaByN(1030).status==='livre'") and not g.locator('.gm b:text-is("30")').count(),cs,'passa a comanda para a mesa 7')
        # desligar com comanda aberta
        g.evaluate("S.loja.modulos.comnum=false;save()"); W(500); diz(vis()==0 and g.locator('.gm b:text-is("14")').count()==1,cs,'desligada: some o teclado, a aberta continua até pagar')
        cx.evaluate("ui.cx.aba='contas';ui.cx.sel='m1014';render()"); cx.click('button:text-is("Dinheiro")'); cx.wait_for_timeout(300); cx.click('#dinok'); cx.wait_for_timeout(600); cx.evaluate("fecharMesa(1014)"); W(700)
        diz(g.evaluate("(v=>v&&v.ref==='Comanda 14'&&!mesaByN(1014).nc&&mesaByN(1014).status==='livre')(S.vendas[S.vendas.length-1])") and g.evaluate("S.vendas[S.vendas.length-1].total")==tot,cs,'paga e fechada: venda certa, nome apagado, comanda livre'); diz(not g.locator('.gm b:text-is("14")').count(),cs,'some da tela')
        g.evaluate("S.loja.modulos.comnum=true;save();PCNumero.abrir()"); g.set_viewport_size({'width':360,'height':640}); W(); t('14'); W(); foto(g,'360'); diz(g.evaluate("document.documentElement.scrollWidth<=innerWidth&&document.querySelector('#mbox').scrollWidth<=document.querySelector('#mbox').clientWidth"),cs,'360 px sem sobra')
        c.close()
    diz(not er,'sem erro',er[:3]); b.close()
print('Tudo certo' if not ruim else f'{ruim} erro(s)'); sys.exit(bool(ruim))
