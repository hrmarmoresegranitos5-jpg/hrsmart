# Cozinha só com a TV: o cliente pede, o caixa aceita, a TV mostra, o caixa dá o pronto. Uso, na raiz: python3 -m http.server 8765 e python3 testes/cozinha-tv.py [pasta]
import sys
from playwright.sync_api import sync_playwright
U='http://localhost:8765/pedidocerto/index.html?ramo=hamburgueria'; D=sys.argv[1] if len(sys.argv)>1 else ''; ruim=0
def diz(ok,*a):
    global ruim; ruim+=not ok; print('ok  ' if ok else 'ERRO',*a)
def cli(g,n,l): g.evaluate("([n,l])=>{if(mesaByN(n).status==='livre')abrirMesa(n);ui.view='cliente';ui.cli.mesa=mesaByN(n).codigo;_tv.envcli=0;ui.cli.cart=l.map(([i,q])=>montaItem(S.produtos.find(p=>p.id===i),q));enviarPedido('cli');closeModal();}",[n,l])
with sync_playwright() as p:
    b=p.chromium.launch(); er=[]
    for cs in ('dark','light'):
        c=b.new_context(viewport={'width':1366,'height':768},service_workers='block',color_scheme=cs,locale='pt-BR',timezone_id='America/Bahia')
        c.add_init_script("sessionStorage.setItem('pc_mostra_ok','1');sessionStorage.setItem('pc_dono','1');localStorage.setItem('pc_aviso_ok','1');sessionStorage.setItem('pc_quem_ok','1')")
        def pag(v,w,h):
            g=c.new_page(); g.set_viewport_size({'width':w,'height':h}); g.on('pageerror',lambda e:er.append(str(e)[:200])); g.goto(U+'#v='+v); g.wait_for_timeout(1200); g.evaluate("v=>{setView(v)}",v); return g
        foto=lambda g,n:D and (g.wait_for_timeout(700),g.screenshot(path=f'{D}/{cs}-{n}.png'))
        cx=pag('caixa',1366,768); tv=pag('cozinha',1920,1080); cl=pag('cliente',390,844)
        cl.evaluate("S.pedidos=[];S.loja.respeitarHorario=false;save()"); tv.wait_for_timeout(300)
        foto(tv,'cozinha'); tv.click('text=Abrir na TV'); tv.wait_for_timeout(300)
        diz('Tudo entregue' in tv.inner_text('.tvc'),cs,'TV vazia')
        cli(cl,5,[['h2',1],['h10',2]]); cx.wait_for_timeout(400)
        diz(cx.locator('.cmc.nv').count()==1 and tv.locator('.tvg .kc').count()==0,cs,'pedido do cliente espera o caixa, a TV ainda não mostra')
        diz('Esperando a loja aceitar' in cl.inner_text('#app'),cs,'cliente vê que está esperando'); foto(cl,'cliente'); foto(cx,'caixa-aceitar')
        cx.click('.cmc.nv >> text=Aceitar'); tv.wait_for_timeout(400)
        diz(tv.locator('.tvg .kc').count()==1 and cx.locator('.cmc.nv').count()==0,cs,'aceitou: foi para a TV')
        diz(cl.evaluate("!podeCancelar(S.pedidos[0])"),cs,'aceito não cancela mais sozinho')
        cx.evaluate("ui.gar.user='Ana';abrirMesa(8);ui.gar.mesa=8;ui.gar.cart=[montaItem(S.produtos.find(p=>p.id==='h4'),2)];_tv.envgar=0;enviarPedido('gar');setView('caixa')"); tv.wait_for_timeout(400)
        diz(tv.locator('.tvg .kc').count()==2,cs,'pedido do garçom vai direto para a TV')
        cx.locator('.cmd').nth(1).locator('.cmc').first.locator('.cmi .btn').first.click(); tv.wait_for_timeout(1800)
        diz(cx.evaluate("S.pedidos[0].itens.map(i=>i.status).join()")=='pronto,preparo',cs,'um item pronto')
        cx.locator('.cmd').nth(1).locator('.cmc').first.locator('.btn.ok').click(); tv.wait_for_timeout(400)
        diz(tv.locator('.tvg .kc').count()==1,cs,'pronto sai da TV'); diz('Pronto' in cl.inner_text('#app'),cs,'cliente vê pronto')
        cli(cl,5,[['h1',1]]); cx.wait_for_timeout(400); cx.click('.cmc.nv >> text=Recusar'); foto(cx,'recusar'); cx.click('#recok'); cl.wait_for_timeout(400)
        diz('A loja não conseguiu aceitar' in cl.inner_text('#app') and cx.locator('.cmc.nv').count()==0,cs,'recusado, cliente vê o motivo')
        # casa cheia
        cl.evaluate("""()=>{const t=now();[[1,3,'h2,h7,h10'],[2,7,'h1,h7'],[3,11,'h3,h4,h7,h10'],[4,2,'h5'],[6,22,'h2,h3'],[7,5,'h1,h1,h7'],[9,1,'h4,h10'],[10,13,'h6,h7'],[1,3,'h2,h7,h10'],[2,7,'h1,h7'],[3,4,'h3,h4'],[4,2,'h5'],[6,2,'h2,h3'],[7,5,'h1,h7']].forEach(([m,min,l],k)=>{if(mesaByN(m).status==='livre')abrirMesa(m);S.pedidos.push({id:7001+k,tipo:'mesa',mesa:m,origem:k%3?'garçom Ana':'cliente',aceito:k%3?0:t-min*6e4,em:t-min*6e4,prometido:t+(18-min)*6e4,prevMin:9,itens:l.split(',').map(i=>({...montaItem(S.produtos.find(p=>p.id===i),1),status:'preparo'}))})});
          S.pedidos.push({id:7100,tipo:'delivery',modo:'entrega',origem:'cardápio online',em:t-6e4,taxa:5,pag:'Pix',pago:true,etapa:'recebido',cliente:{nome:'Marina',tel:'74999998888',bairro:S.bairros[0].nome,rua:'Rua A',ref:''},itens:[{...montaItem(S.produtos.find(p=>p.id==='h2'),2),status:'novo'}]});save()}"""); tv.wait_for_timeout(600)
        t1=tv.inner_text('#tvp'); foto(tv,'tv-cheia'); foto(cx,'caixa-cheio')
        diz(t1.startswith('Tela 1 de'),cs,'não coube: páginas',t1)
        diz(tv.evaluate("[...document.querySelectorAll('.tvg .kc:not([hidden])')].every(e=>e.getBoundingClientRect().bottom<=innerHeight)"),cs,'nenhum cartão cortado')
        tv.wait_for_timeout(9200); diz(tv.inner_text('#tvp')!=t1,cs,'vira a página sozinha',tv.inner_text('#tvp'))
        for w in (360,390,820,1366):
            cx.set_viewport_size({'width':w,'height':844}); cx.wait_for_timeout(300); diz(cx.evaluate("document.documentElement.scrollWidth<=innerWidth"),cs,'caixa sem sobra',w)
            if w==390: foto(cx,'caixa-390')
        tv.click('.tvx'); tv.wait_for_timeout(300); diz(tv.locator('.tvc').count()==0 and tv.locator('.kc .btn').count()==0,cs,'saiu da TV, sem botões na cozinha')
        # desligado volta ao jeito antigo
        cx.click('.cxab >> text=Contas'); cx.wait_for_timeout(200); diz(cx.locator('text=Mesas ocupadas').count()==1 and cx.locator('.cmd').count()==0,cs,'aba Contas'); foto(cx,'contas')
        cx.evaluate("S.loja.modulos={...(S.loja.modulos||{}),cozcaixa:false};save();render()"); tv.wait_for_timeout(400)
        diz(tv.locator('.kc >> text=Iniciar').count()+tv.locator('.kc >> text=Pronto').count()>0 and cx.locator('.cmd').count()==0,cs,'desligado: cozinha toca, como antes')
        c.close()
    diz(not er,'sem erro',er)
print('Tudo certo' if not ruim else f'{ruim} problema(s)'); sys.exit(bool(ruim))
