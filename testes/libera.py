# Celular novo na mesa: o primeiro pedido espera a equipe. Uso, na raiz: python3 -m http.server 8765 e python3 testes/libera.py [pasta]
import sys
from playwright.sync_api import sync_playwright
U='http://localhost:8765/pedidocerto/index.html?loja=barao&sistema'; D=sys.argv[1] if len(sys.argv)>1 else ''; ruim=0
def diz(ok,*a):
    global ruim; ruim+=not ok; print('ok  ' if ok else 'ERRO',*a)
with sync_playwright() as p:
    b=p.chromium.launch(); er=[]
    for cs in ('dark','light'):
        c=b.new_context(viewport={'width':390,'height':844},service_workers='block',reduced_motion='reduce',color_scheme=cs); c.add_init_script("sessionStorage.setItem('pc_bar_ab','1');sessionStorage.setItem('pc_mostra_ok','1');localStorage.setItem('pc_aviso_ok','1')")
        def pag():
            g=c.new_page(); g.on('pageerror',lambda e:er.append(str(e)[:200])); g.goto(U); g.wait_for_timeout(900); return g
        foto=lambda g,n:D and (g.bring_to_front(),g.wait_for_timeout(700),g.screenshot(path=f'{D}/libera-{cs}-{n}.png'))
        gar=pag(); diz(not gar.evaluate("modOn('libcel')"),cs,'na demonstração vem desligado')
        gar.evaluate("S.loja.respeitarHorario=false;S.loja.modulos={...S.loja.modulos,libcel:true,happy:false};ui.gar.user='Ana';abrirMesa(10);abrirMesa(11);setView('garcom');S.produtos.find(p=>p.id==='b7').estoque=9;save()"); cod=gar.evaluate("mesaByN(10).codigo")
        cli=pag(); esp=lambda ms=350:gar.wait_for_timeout(ms); cli.evaluate(f"localStorage.setItem('pc_quem','Bia');sessionStorage.setItem('pc_quem_ok','1');ui.view='cliente';setMesa('{cod}')")
        ped="q=>{ui.cli.cart=[montaItem(S.produtos.find(p=>p.id==='b7'),q,{})];_tv.envcli=0;enviarPedido('cli')}"
        n0=gar.evaluate("S.pedidos.length"); cli.evaluate(ped,2); esp(700); diz(gar.evaluate("S.pedidos.length")==n0 and gar.evaluate("S.espera.length")==1,cs,'pedido não foi para a cozinha'); diz(gar.evaluate("conta(mesaByN(10)).total")==0,cs,'nem para a conta'); diz(gar.evaluate("S.produtos.find(p=>p.id==='b7').estoque")==7,cs,'estoque reservado')
        diz('Esperando o garçom confirmar' in cli.inner_text('#app'),cs,'cliente sabe que está esperando'); diz(gar.locator('.at-cai .at-vou').inner_text()=='Ver pedido',cs,'aviso cai na tela do garçom'); foto(gar,'aviso'); foto(cli,'cliente')
        gar.click('.at-cai .at-vou'); esp(); foto(gar,'ficha'); gar.click('#mbox .btn.ok'); esp(500); diz(gar.evaluate("S.pedidos.length")==n0+1 and gar.evaluate("S.espera.length")==0,cs,'liberado: vira pedido'); diz('Esperando o garçom' not in cli.inner_text('#app') and 'Seu pedido' in cli.inner_text('#app'),cs,'cliente vê o pedido andando')
        cli.evaluate(ped,1); esp(500); diz(gar.evaluate("S.pedidos.length")==n0+2,cs,'o segundo pedido vai direto')
        x=pag(); x.evaluate(f"sessionStorage.setItem('pc_quem_ok','1');ui.view='cliente';setMesa('{cod}')"); x.evaluate(ped,1); esp(600); foto(gar,'lista'); gar.locator('.at-libera .btn:has-text("Não está")').click(); esp(500); diz(gar.evaluate("S.pedidos.length")==n0+2 and gar.evaluate("S.produtos.find(p=>p.id==='b7').estoque")==6,cs,'outro celular negado: nada na cozinha e estoque de volta',gar.evaluate("S.produtos.find(p=>p.id==='b7').estoque")); diz('não foi liberado' in x.inner_text('#app'),cs,'e ele fica sabendo'); foto(x,'negado'); x.click('.lb-nao .at-nao'); esp(); diz('não foi liberado' not in x.inner_text('#app'),cs,'Entendi tira o aviso')
        x.evaluate(ped,1); esp(500); x.click('.at-cli .at-nao'); esp(); diz(gar.evaluate("S.espera.filter(e=>!e.nao).length")==0 and gar.evaluate("S.produtos.find(p=>p.id==='b7').estoque")==6,cs,'cliente desiste')
        # caixa libera; mesa trocada; mesa fechada; função desligada
        cx=pag(); cx.set_viewport_size({'width':1366,'height':768}); cx.evaluate("setView('caixa')"); x.evaluate(ped,1); esp(700); foto(cx,'caixa'); cx.click('.lb-cx .btn.ok'); esp(600); diz(gar.evaluate("S.espera.filter(e=>!e.nao).length")==0 and gar.evaluate("S.pedidos.length")==n0+3,cs,'caixa também libera')
        gar.evaluate("moverMesa(10,12)"); esp(); c12=gar.evaluate("mesaByN(12).codigo"); cli.evaluate(f"setMesa('{c12}')"); cli.evaluate(ped,1); esp(500); diz(gar.evaluate("S.pedidos.length")==n0+4,cs,'mudou de mesa: quem já era conhecido continua')
        c11=gar.evaluate("mesaByN(11).codigo"); cli.evaluate(f"setMesa('{c11}')"); cli.evaluate(ped,1); esp(500); diz(gar.evaluate("S.espera.filter(e=>!e.nao&&e.mesa===11).length")==1,cs,'conhecido na 12, novo na 11'); gar.evaluate("fecharMesa(11)"); esp(500); diz('não foi liberado' in cli.inner_text('#app'),cs,'fechou a mesa: o cliente fica sabendo')
        gar.evaluate("abrirMesa(11)"); esp(); cli.evaluate(ped,1); esp(500); m=gar.evaluate("S.pedidos.length"); gar.evaluate("S.loja.modulos.libcel=false;save()"); esp(500); diz(gar.evaluate("S.pedidos.length")==m+1,cs,'desligou: quem esperava entra')
        gar.evaluate("closeModal();S.loja.modulos.libcel=true;ui.pn.tab='loja';sessionStorage.setItem('pc_dono','1');setView('painel')"); esp(); f=gar.locator('.fn:has-text("Garçom confirma celular novo")').first
        if f.count(): f.scroll_into_view_if_needed(); foto(gar,'chave')
        else: diz(False,'chave nas configurações')
        for g,w in ((gar,360),(x,360)): g.set_viewport_size({'width':w,'height':760}); esp(200); diz(g.evaluate("document.documentElement.scrollWidth<=innerWidth"),cs,'sem sobra na largura')
        c.close()
    diz(not er,'sem erro',er[:3]); b.close()
print('Tudo certo' if not ruim else f'{ruim} erro(s)'); sys.exit(bool(ruim))
