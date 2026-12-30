# Estoque certo: caixa, garçom e cliente vendendo as mesmas bebidas ao mesmo tempo, um deles sem internet, cancelando item, pedido e venda. No fim, o que o sistema diz que tem = o que tinha − vendido + devolvido.
# python3 teste/estoque.py [pasta] [semente]
import sys
s=open('teste/dono-gmail.py').read();j=s.index('\nasync def m():\n');exec(s[:j]);cab=s[j:s.index("    x=await ap(K['bom']);await x.goto")]
corpo='''
    import random;R=random.Random(int(sys.argv[2]) if len(sys.argv)>2 else 5);tok=open('.dev.vars').read().split('ADMIN_TOKEN=')[1].split('\\n')[0].strip().strip('"');PA=sys.argv[1] if len(sys.argv)>1 else '/tmp'
    c0=await b.new_context();await c0.request.post(B+'/admin/lojas/barao/apagar',headers={'Authorization':'Bearer '+tok},data={'confirma':'barao'});await c0.close()
    d=await ap(K['ruim'],1366,768);await d.goto(B+'/barao/dono');PO="([u,d])=>fetch(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)}).then(r=>r.status)"
    await d.evaluate(PO,['/barao/api/dono',{'token':K['ruim']}]);await d.evaluate(PO,['/barao/api/dono/pronto',{'pin':'chopp2k7','email':'dono@gmail.com'}]);await d.goto(B+'/barao/');await d.wait_for_timeout(5000);J=d.evaluate
    ID=await J("()=>{S.garcons=[{nome:'Ana'},{nome:'João'}];S.loja.respeitarHorario=false;S.loja.modulos={...(S.loja.modulos||{}),libcel:false};const l=S.produtos.filter(p=>p.setor==='bar'&&!p.grupos.some(g=>g.min)).slice(0,6);l.forEach(p=>{p.estoque=200;p.minimo=5;p.esgotado=false});for(let n=1;n<=6;n++)Object.assign(mesaByN(n),{status:'aberta',abertaEm:now(),garcom:'Ana',serv:true});save();closeModal();return l.map(p=>p.id)}");await d.wait_for_timeout(1200);lk=await J("PC.linkEquipe")
    G=[]
    for q in('Ana','João'):
        g=await ap(K['bom'],390,844);await g.goto(lk);await g.fill('#n',q);await g.click('button');await g.wait_for_timeout(4500);await g.evaluate("q=>{document.querySelector('#hrin .in-x')?.click();SS.setItem('pc_gar',q);ui.gar.user=q;setView('garcom')}",q);G.append(g)
    z=await ap(K['bom'],390,844);await z.goto(B+'/barao/m/'+await J("mesaByN(6).codigo"));await z.wait_for_timeout(3500);await z.evaluate("LS.setItem('pc_quem','');SS.setItem('pc_quem_ok','1')")
    T={i:200 for i in ID};EST="Object.fromEntries(S.produtos.filter(p=>p.estoque!=null).map(p=>[p.id,p.estoque]))";LIB="for(const k in _tv)delete _tv[k];"
    def pega(): return [(R.choice(ID),R.choice([1,1,2,3])) for _ in range(R.randint(1,3))]
    async def lanca(k,l):
        for i,q in l: T[i]-=q
        l=[list(x) for x in l]
        if k<2: await G[k].evaluate("([n,l])=>{"+LIB+"closeModal();ui.gar.mesa=n;ui.gar.lancando=true;ui.gar.cart=[];l.forEach(([i,q])=>{abrirProd('gar',i,1);pm.qtd=q;addCart()});enviarPedido('gar')}",[1+k,l])
        elif k==2: await z.evaluate("l=>{"+LIB+"closeModal();l.forEach(([i,q])=>{abrirProd('cli',i,1);pm.qtd=q;addCart()});enviarPedido('cli')}",l)
        else: await J("l=>{"+LIB+"closeModal();ui.pdv.cart=[];l.forEach(([i,q])=>{abrirProd('pdv',i,1);pm.qtd=q;addCart()});PCPdv.lanca(5)}",l)
    for _ in range(8): await asyncio.gather(*[lanca(k,pega()) for k in range(4)]);await d.wait_for_timeout(500);await J("()=>{S.pedidos.filter(p=>esperaAc(p)).forEach(p=>cxAceita(p.id));S.pedidos.forEach(p=>{if(p.origem==='cliente')p.em-=130000});save()}");await d.wait_for_timeout(250)
    await d.wait_for_timeout(2500);e=await J(EST);ok('quatro aparelhos vendendo ao mesmo tempo: conta certa',all(e[i]==T[i] for i in ID) or [e,T])
    V=await J("ids=>Object.fromEntries(ids.map(i=>[i,200-S.pedidos.flatMap(p=>p.itens).filter(x=>x.pid===i&&x.status!=='cancelado').reduce((a,x)=>a+x.qtd,0)]))",ID);print('pelos pedidos:',V,[await x.evaluate("document.querySelector('#modal.on')?.innerText.slice(0,200)") for x in (G[0],G[1],z)],await z.evaluate('ui.cli.cart.length'),await J('S.pedidos.length'))
    ok('todos veem o mesmo estoque',await G[0].evaluate(EST)==e and await G[1].evaluate(EST)==e)
    await G[1].context.set_offline(True)
    for _ in range(3): await lanca(1,pega());await lanca(3,pega());await d.wait_for_timeout(200)
    await G[1].context.set_offline(False);await G[1].wait_for_timeout(9000);e=await J(EST);ok('garçom sem internet: ao voltar, desconta uma vez só',all(e[i]==T[i] for i in ID) or [e,T])
    # internet cai DEPOIS que o servidor recebeu: o garçom não vê a resposta e o aparelho manda de novo, com outros vendendo no meio. Também fechando o aplicativo antes de voltar
    for fecha in(0,1):
        async def corta(r):
            if r.request.method=='PUT':
                try: await r.fetch()
                except Exception: pass
                await r.abort()
            else: await r.continue_()
        await G[1].route('**/api/estado',corta);await lanca(1,pega());await G[1].wait_for_timeout(700);await lanca(3,pega());await lanca(1,pega());await lanca(0,pega());await G[1].wait_for_timeout(700)
        if fecha: await G[1].evaluate("window.dispatchEvent(new Event('pagehide'))");await G[1].unroute('**/api/estado');await G[1].reload();await G[1].wait_for_timeout(5000);await G[1].evaluate("()=>{ui.gar.user='João';setView('garcom')}")
        else: await G[1].unroute('**/api/estado')
        await G[1].wait_for_timeout(6500);e=await J(EST);v=await J("ids=>Object.fromEntries(ids.map(i=>[i,200-S.pedidos.flatMap(p=>p.itens).filter(x=>x.pid===i&&x.status!=='cancelado').reduce((a,x)=>a+x.qtd,0)]))",ID);ok('resposta perdida'+(' e aplicativo fechado' if fecha else '')+': não desconta duas vezes nem perde pedido',all(e[i]==T[i]==v[i] for i in ID) or [e,T,v])
    # cancelar item
    await lanca(3,[(ID[0],3),(ID[1],2)]);await d.wait_for_timeout(900);pid=await J("S.pedidos.at(-1).id")
    async def canc(ix,mot,nome=''):
        await J("([p,i])=>{"+LIB+"closeModal();cancelarItem(p,i)}",[pid,ix]);await d.wait_for_timeout(250)
        if await d.locator('#pinok').count(): await d.fill('#mbox input','chopp2k7');await d.click('#pinok');await d.wait_for_timeout(1400)
        await d.select_option('#motv',mot);await d.wait_for_timeout(100)
        if nome: await d.screenshot(path=PA+'/'+nome+'.png')
    await canc(0,'Cliente desistiu','es-canc');ok('cancelar: já vem marcado para devolver',await d.is_checked('#cnVolta') and not await d.is_visible('#cnAcab'));await d.click('#cancok');T[ID[0]]+=3;await d.wait_for_timeout(500)
    await canc(1,'Item acabou','es-acabou');ok('item acabou: não devolve e oferece tirar do cardápio',not await d.is_checked('#cnVolta') and await d.is_visible('#cnAcab'));await d.click('#cancok');await d.wait_for_timeout(1200);e=await J(EST);ok('contagem segue certa',all(e[i]==T[i] for i in ID) or [e,T]);ok('o cliente já não consegue pedir o que acabou',await z.evaluate("i=>S.produtos.find(p=>p.id===i).esgotado",ID[1]) is True)
    # cancelar venda inteira do balcão, com um item já devolvido
    await J("i=>{S.produtos.find(p=>p.id===i).esgotado=false;save()}",ID[1]);n0=await J("S.vendas.length");await J("([a,b])=>{"+LIB+"closeModal();ui.pdv.cart=[];[[a,2],[b,1]].forEach(([i,q])=>{abrirProd('pdv',i,1);pm.qtd=q;addCart()});setView('caixa');ui.cx.aba='venda';render()}",[ID[2],ID[3]]);await d.wait_for_timeout(300);await d.keyboard.press('F2');await d.wait_for_timeout(300);await J("()=>{const e=document.querySelector('#pvP');if(!e.checked)e.click()}");await d.keyboard.press('F1');await d.wait_for_timeout(1700);T[ID[2]]-=2;T[ID[3]]-=1;ok('vendeu no balcão',await J("S.vendas.length")==n0+1);pid=await J("S.vendas.at(-1).ped")
    if pid: await canc(0,'Cliente desistiu');await d.click('#cancok');await d.wait_for_timeout(400)
    vid=await J("S.vendas.at(-1).id");await J("()=>{"+LIB+"closeModal();document.body.insertAdjacentHTML('beforeend','<button id=zz data-pv=cancela data-id='+S.vendas.at(-1).id+'>x</button>');document.querySelector('#zz').click()}");await d.wait_for_timeout(300)
    if await d.locator('#pinok').count(): await d.fill('#mbox input','chopp2k7');await d.click('#pinok');await d.wait_for_timeout(1400)
    T[ID[2]]+=2;T[ID[3]]+=1;e=await J(EST);ok('venda cancelada: devolve tudo, sem repetir o que já voltou',await J("S.vendas.length")==n0 and all(e[i]==T[i] for i in ID) or [await J("S.vendas.length"),n0,{i:(e[i],T[i]) for i in ID if e[i]!=T[i]}])
    # última unidade
    await J("i=>{const p=S.produtos.find(p=>p.id===i);p.estoque=1;save()}",ID[4]);await d.wait_for_timeout(1500);n0=await J("S.pedidos.length");await z.evaluate("i=>{"+LIB+"closeModal();ui.cli.cart=[];abrirProd('cli',i,1);pm.qtd=2;addCart();enviarPedido('cli')}",ID[4]);await z.wait_for_timeout(900);ok('pediu 2 e só tem 1: não passa',await J("S.pedidos.length")==n0)
    # começar a contar
    alvo=await J("S.produtos.find(p=>p.estoque==null&&p.setor==='bar').id");await J("()=>{closeModal();SS.setItem('pc_dono','1');ui.pn.tab='estoque';setView('painel')}");await d.wait_for_timeout(400);await J("i=>PCEstoque.conta(i,true)",alvo);await d.wait_for_timeout(200);ok('começar a contar pergunta quantos tem',await d.is_visible('#esQ') and await J("i=>S.produtos.find(p=>p.id===i).estoque==null",alvo));await d.screenshot(path=PA+'/es-conta.png');await d.fill('#esQ','36');await d.keyboard.press('Enter');await d.wait_for_timeout(400);ok('e guarda o número digitado',await J("i=>S.produtos.find(p=>p.id===i).estoque",alvo)==36);await d.wait_for_timeout(2200);await d.screenshot(path=PA+'/es-lista.png')
    ok('sem erro',not er or er[:5]);await b.close()
asyncio.run(m())
'''
exec(cab+corpo.lstrip('\\n'))
