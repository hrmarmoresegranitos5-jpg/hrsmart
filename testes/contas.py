# Contas das mesas: garçom sabe quem pagou, ninguém sai sem pagar nem é cobrado duas vezes. Uso, na raiz: python3 -m http.server 8765 e python3 testes/contas.py [pasta]
import sys
from playwright.sync_api import sync_playwright
U='http://localhost:8765/pedidocerto/index.html'; D=sys.argv[1] if len(sys.argv)>1 else ''; ruim=0
def diz(ok,*a):
    global ruim; ruim+=not ok; print('ok  ' if ok else 'ERRO',*a)
with sync_playwright() as p:
    b=p.chromium.launch()
    def ctx(cs='dark',w=390,h=844):
        c=b.new_context(viewport={'width':w,'height':h},service_workers='block',is_mobile=w<900,has_touch=w<900,color_scheme=cs,locale='pt-BR',timezone_id='America/Bahia'); c.add_init_script("sessionStorage.setItem('pc_bar_ab','1');sessionStorage.setItem('pc_mostra_ok','1');localStorage.setItem('pc_aviso_ok','1')"); return c
    er=[]
    def pag(c,q='?loja=barao&sistema'):
        g=c.new_page(); g.clock.install(time=__import__('datetime').datetime(2026,12,29,15,5,tzinfo=__import__('datetime').timezone(__import__('datetime').timedelta(hours=-3)))); g.on('pageerror',lambda e:er.append(str(e)[:200])); g.goto(U+q); g.wait_for_timeout(1500); return g
    foto=lambda g,n:D and g.screenshot(path=f'{D}/ct-{n}.png')
    H="window.it=(id,q,quem,op)=>({...montaItem(S.produtos.find(p=>p.id===id),q,{op}),...(quem?{quem}:{}),status:'entregue'});window.ped=(n,its,min)=>{if(mesaByN(n).status==='livre')abrirMesa(n);S.pedidos.push({id:novoId(),tipo:'mesa',mesa:n,origem:'garçom Ana',em:now()-(min||0)*6e4,itens:its});save()};window.pg=(n,v,quem,forma)=>{S.pagamentos.push({id:uid(),mesa:n,valor:v,forma:forma||'Cartão',tipo:forma?undefined:'Débito',...(quem?{quem}:{}),por:'Caixa',em:now()});save()};window.pp=n=>Object.fromEntries((PCBar.porPessoa(mesaByN(n))||{l:[]}).l.map(x=>[x.quem,x.falta]));0"
    c=ctx(); g=pag(c); g.evaluate("S.loja.respeitarHorario=false;ui.gar.user='Ana'"); g.evaluate(H)
    # 1. Bia paga a parte dela e vai embora; o que vem depois é só do Beto
    g.evaluate("ped(5,[it('b1',2,'Bia',['300 ml']),it('b4',1,'Beto'),it('b9',1)],40)"); a=g.evaluate('pp(5)'); tot=g.evaluate('conta(mesaByN(5)).total'); diz(abs(sum(a.values())-tot)<.011,'as partes fecham o total',a,tot)
    g.evaluate(f"pg(5,{a['Bia']},'Bia')"); diz(g.evaluate('pp(5)')=={'Bia':0,'Beto':a['Beto']},'Bia pagou, Beto continua devendo a parte dele'); diz(g.evaluate("PCContas.sit(mesaByN(5)).k")=='parte','mesa: pagou uma parte')
    g.wait_for_timeout(20); g.evaluate("ped(5,[it('b12',1)])"); x=g.evaluate('pp(5)'); r=g.evaluate('conta(mesaByN(5)).resta'); diz(x['Bia']==0 and abs(x['Beto']-r)<.011,'porção depois que a Bia saiu não é cobrada dela',x,r)
    g.wait_for_timeout(20); g.evaluate("ped(5,[it('b1',1,'Bia',['300 ml'])])"); x=g.evaluate('pp(5)'); diz(abs(x['Bia']-10.89)<.011 and abs(sum(x.values())-g.evaluate('conta(mesaByN(5)).resta'))<.011,'a Bia pediu de novo: deve só o novo',x)
    # 2. mesa paga tudo; garçom vê, e se pedir depois volta a dever
    g.evaluate("ped(2,[it('b1',2,'',['300 ml'])],30);setView('garcom')"); g.evaluate("pg(2,conta(mesaByN(2)).resta,'','Pix')"); g.wait_for_timeout(300)
    t=g.inner_text('.gavisos'); diz('Mesa 2' in t and 'Pagou tudo' in t and 'agradeça' in t,'garçom vê a mesa paga em Fazer agora'); diz(g.locator('.gm.ct-paga .ct-pago').count()==1,'mesa com o selo Pago'); foto(g,'garcom')
    g.click('.ct-fil .chip:has-text("Pagas")'); diz(g.locator('.gm').count()==1,'filtro Pagas mostra só ela'); g.click('.ct-fil .chip:has-text("Falta pagar")'); diz(g.locator('.gm').count()==1 and 'falta' in g.inner_text('.gm'),'filtro Falta pagar'); g.click('.ct-fil .chip:has-text("Todas")')
    g.wait_for_timeout(20); g.evaluate("ui.gar.lancando=true;ui.gar.mesa=2;ui.gar.cart=[montaItem(S.produtos.find(p=>p.id==='b16'),1)];enviarPedido('gar')"); g.wait_for_timeout(300); diz(g.evaluate("mesaByN(2).status")!='paga' and 'Pediu depois de pagar' in g.inner_text('.gavisos'),'pediu depois de pagar: volta a dever na hora'); foto(g,'depois')
    g.evaluate('PCContas.liberar(2)'); diz(not g.locator('#modal.on').count(),'não libera mesa devendo'); g.evaluate("fecharMesa(2)"); diz(g.evaluate("mesaByN(2).status")!='livre','nem pelo outro caminho')
    g.evaluate("pg(2,conta(mesaByN(2)).resta)"); g.wait_for_timeout(200); g.evaluate("ui.gar.mesa=5;render()"); g.wait_for_timeout(300); t=g.inner_text('.gpn .ct-box'); diz('Beto' in t and 'Já pagou' in t and 'código' in t,'dentro da mesa: quem falta e quem pagou'); g.evaluate("document.querySelector('.gpn').scrollIntoView({behavior:'instant'})"); g.wait_for_timeout(300); foto(g,'mesa')
    g.evaluate("closeModal();PCContas.liberar(2)"); g.wait_for_timeout(300); foto(g,'liberar'); diz('Amendoim' in g.inner_text('#mbox .aviso'),'avisa que falta entregar'); cod=g.evaluate("PCContas.codigo(pagsMesa(mesaByN(2))[0].id)"); g.click('#mbox .ct-lib:has-text("Liberar mesa")'); g.wait_for_timeout(300); diz(g.evaluate("mesaByN(2).status")=='livre','liberou a mesa')
    # 3. conferência na saída, mesmo com a mesa já liberada
    g.click('.ct-conf'); g.fill('#ctCod',cod); g.wait_for_timeout(100); diz('pode sair' in g.inner_text('#ctRes'),'código certo: pode sair'); foto(g,'saida'); g.fill('#ctCod','0000'); diz('Não achei' in g.inner_text('#ctRes'),'código inventado não passa'); cb=g.evaluate("PCContas.codigo(pagsMesa(mesaByN(5))[0].id)"); g.fill('#ctCod',cb); diz('Falta' in g.inner_text('#ctRes'),'Bia pagou, mas pediu de novo: acusa o que falta'); g.evaluate('closeModal()')
    # 4. outro aparelho: o caixa recebe, o garçom é avisado; o cliente ganha o comprovante
    g.evaluate("ui.gar.mesa=null;ped(8,[it('b5',1,'Lia'),it('b7',1,'Caio')],20);setView('garcom')"); k=pag(c); k.evaluate("ui.cx.sel='m8';ui.cx.div=1;setView('caixa')"); k.wait_for_timeout(300); k.click('.ct-box li:has-text("Lia") .btn'); k.click('button:text-is("Dinheiro")'); k.wait_for_timeout(200); k.click('#dinok'); k.wait_for_timeout(300)
    g.wait_for_timeout(300); diz('Lia pagou' in g.inner_text('#atQ'),'garçom avisado em outro aparelho'); foto(k,'caixa')
    m=pag(c); m.evaluate("localStorage.setItem('pc_quem','Caio');sessionStorage.setItem('pc_quem_ok','1');ui.view='cliente';setMesa(mesaByN(8).codigo);contaCliente(8)"); m.wait_for_timeout(300); m.click('.at-ok'); m.wait_for_selector('.px-ok',timeout=8000); m.wait_for_timeout(300); cm=m.inner_text('.px-cod b'); foto(m,'pix'); m.click('.px-b'); m.wait_for_timeout(400); diz(cm in m.inner_text('.ct-comp') and 'Conta paga' in m.inner_text('.ct-comp'),'comprovante no celular do cliente',cm); foto(m,'cliente')
    g.wait_for_timeout(300); diz('Pagou tudo' in g.inner_text('#atQ') and cm==g.evaluate("PCContas.codigo(pagsMesa(mesaByN(8)).pop().id)"),'garçom: mesa pagou tudo, mesmo código'); diz(m.evaluate("(()=>{const m=mesaByN(8);return !document.querySelector('.cartbar')&&m.status==='paga'})()"),'mesa paga não recebe pedido pelo celular')
    g.evaluate('fecharMesa(8)'); m.wait_for_timeout(400); diz(cm in m.inner_text('.ct-comp'),'depois de liberar a mesa o comprovante continua')
    # 5. conta pedida e esquecida
    g.evaluate("ped(11,[it('b2',1,'',['300 ml'])],50);chamarContaGar(11);mesaByN(11).contaEm=now()-14*6e4;save()"); g.wait_for_timeout(200); diz('há 14 min' in g.inner_text('.gavisos'),'lembra da conta pedida que não foi paga')
    # 6. Pix avisado pelo cliente (na nuvem): só vira pago quando o caixa confirma
    k.wait_for_timeout(300); k.evaluate("S.chamados.push({id:'px1',mesa:11,tipo:'pix',quem:'Lia',valor:conta(mesaByN(11)).resta,em:now(),ok:false});save()"); k.wait_for_timeout(200); diz('Pix para conferir' in k.inner_text('#app') and k.evaluate("conta(mesaByN(11)).pago")==0,'aviso de Pix não conta como pago'); foto(k,'pixcaixa'); k.click('.ct-pix .btn'); k.click('#ctSim'); k.wait_for_timeout(200); diz(k.evaluate("mesaByN(11).status")=='paga' and not k.locator('.ct-pix').count(),'caixa confirmou: mesa paga')
    diz(not er,'sem erro',er[:3]); c.close()
    # outras lojas, sem comanda por pessoa
    for q in ('?ramo=pizzaria','?ramo=churrascaria',''):
        c=ctx('light',360,740); g=pag(c,q); g.evaluate("S.loja.respeitarHorario=false;ui.gar.user='Ana';abrirMesa(3);S.pedidos.push({id:9,tipo:'mesa',mesa:3,origem:'garçom Ana',em:now(),itens:[{...montaItem(S.produtos.find(p=>!p.sabores&&!p.monte),2),status:'entregue'}]});S.pagamentos.push({id:'q',mesa:3,valor:5,forma:'Dinheiro',por:'Caixa',em:now()});save();ui.gar.mesa=3;setView('garcom')"); g.wait_for_timeout(300); t=g.inner_text('.gpn .ct-box'); diz('Já pagou R$' in t.replace('\xa0',' ') and 'Da mesa' in t and not er,(q or 'lanchonete'),'conta da mesa sem comanda',er[:2]); foto(g,'claro'+q[-4:]); c.close()
    b.close()
print('Tudo certo' if not ruim else f'{ruim} erro(s)'); sys.exit(bool(ruim))
