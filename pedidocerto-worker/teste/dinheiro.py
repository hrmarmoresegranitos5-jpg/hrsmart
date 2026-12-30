# Dinheiro certo: noite de contas ao acaso (dividir, pagar por pessoa, juros do cartão, cancelar depois de pagar, devolver, juntar mesas, dois aparelhos recebendo) e, no fim, o fechamento do caixa e as vendas
# têm de bater com o que o teste recebeu e devolveu de verdade. Confere também o comprovante de quem estava com o celular apagado. python3 teste/dinheiro.py [pasta] [semente]
import sys
s=open('teste/dono-gmail.py').read();j=s.index('\nasync def m():\n');exec(s[:j]);cab=s[j:s.index("    x=await ap(K['bom']);await x.goto")]
corpo='''
    import random;R=random.Random(int(sys.argv[2]) if len(sys.argv)>2 else 5);tok=open('.dev.vars').read().split('ADMIN_TOKEN=')[1].split('\\n')[0].strip().strip('"')
    c0=await b.new_context();await c0.request.post(B+'/admin/lojas/barao/apagar',headers={'Authorization':'Bearer '+tok},data={'confirma':'barao'});await c0.close()
    d=await ap(K['ruim'],1366,768);await d.goto(B+'/barao/dono');PO="([u,d])=>fetch(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)}).then(r=>r.status)"
    await d.evaluate(PO,['/barao/api/dono',{'token':K['ruim']}]);await d.evaluate(PO,['/barao/api/dono/pronto',{'pin':'chopp2k7','email':'dono@gmail.com'}]);await d.goto(B+'/barao/');await d.wait_for_timeout(5000);J=d.evaluate
    await J("()=>{S.garcons=[{nome:'Ana'}];S.loja.respeitarHorario=false;S.loja.modulos={...(S.loja.modulos||{}),libcel:false,garrecebe:true};S.loja.cartao={max:6,semJuros:2,margem:0,taxas:{debito:1.5,1:3,2:4,3:6,4:7,5:8,6:9}};S.produtos.forEach(p=>{if(p.estoque!=null){p.estoque=900;p.esgotado=false}});S.caixas=[{id:'cxt',ab:now()-1000,fundo:100,por:'Bia',mov:[]}];save();closeModal();setView('caixa')}");await d.wait_for_timeout(1200);lk=await J("PC.linkEquipe")
    g=await ap(K['bom'],390,844);await g.goto(lk);await g.fill('#n','Ana');await g.click('button');await g.wait_for_timeout(4500);await g.evaluate("()=>{document.querySelector('#hrin .in-x')?.click();SS.setItem('pc_gar','Ana');ui.gar.user='Ana';setView('garcom')}")
    LIB="()=>{for(const k in _tv)delete _tv[k]}";REAL={'Dinheiro':0.0,'Cartão':0.0,'Pix':0.0};MAQ=0.0;TOT=0.0;c=lambda v:round(v+1e-9,2)
    NOVO="([n,l,em])=>{const m=mesaByN(n);if(m.status==='livre')Object.assign(m,{status:'aberta',abertaEm:now(),garcom:'Ana',serv:true});S.pedidos.push({id:novoId(),tipo:'mesa',mesa:n,origem:'garçom Ana',em:now(),itens:l.map(([k,q,quem])=>{const p=S.produtos.filter(p=>!p.grupos.some(g=>g.min))[k];return{pid:p.id,nome:p.nome,preco:pr(p),setor:p.setor,qtd:q,adics:[],tirar:[],obs:'',status:'entregue',...(quem?{quem}:{})}})});save()}"
    async def sel(n): await J("n=>{closeModal();ui.cx.aba='contas';ui.cx.sel='m'+n;ui.cx.div=1;ui.cx.quem='';setView('caixa');render()}",n);await J(LIB);await d.wait_for_timeout(120)
    async def paga(n,v,f,parc=1):
        nonlocal MAQ
        await sel(n);await d.fill('#cxv',f'{v:.2f}');jr=0
        if f=='Pix': await J("([n,v])=>{S.pagamentos.push({id:uid(),mesa:n,valor:v,forma:'Pix',por:'Caixa',em:now()});save()}",[n,v])
        elif f=='Cartão':
            await J("n=>cxReceber('m',n,'Cartão')",n);await d.wait_for_timeout(80)
            if parc>1: await d.click(f'[data-pc="{parc}"]')
            jr=await J("([v,p])=>condCartao(v,p).juros",[v,parc]);await d.click('#ctok')
        else: await J("n=>cxReceber('m',n,'Dinheiro')",n);await d.wait_for_timeout(80);await d.click('#dinok')
        await d.wait_for_timeout(150);REAL[f]=c(REAL[f]+v);MAQ=c(MAQ+(v+jr if f=='Cartão' else 0));return jr
    CT="n=>conta(mesaByN(n))"
    async def livra(n):
        nonlocal TOT
        t=(await J(CT,n))['total'];await J(LIB);await J("n=>fecharMesa(n)",n);await d.wait_for_timeout(250);TOT=c(TOT+t);return await J("n=>mesaByN(n).status",n)
    ruim=[];np=await J("S.produtos.filter(p=>!p.grupos.some(g=>g.min)).length")
    for k in range(14):
        n=1+k%9;await J(NOVO,[n,[[R.randrange(np),R.choice([1,1,2,3]),''] for _ in range(R.randint(1,5))],0]);r=(await J(CT,n))['resta'];partes=R.choice([1,1,2,3])
        for i in range(partes):
            r=(await J(CT,n))['resta'];v=c(r if i==partes-1 else r/(partes-i));await paga(n,v,R.choice(['Dinheiro','Pix','Cartão']),R.choice([1,2,3,6]))
        x=await J(CT,n)
        if x['resta']>.009 or x['devolve']>.009: ruim.append((n,x))
        if await livra(n)!='livre': ruim.append((n,'não liberou'))
    ok('14 contas divididas fecham sem sobrar centavo',not ruim or ruim)
    # cancelar depois de pagar
    await J(NOVO,[3,[[0,2,''],[1,1,'']],0]);x=await J(CT,3);await paga(3,x['total'],'Dinheiro');await J("()=>{const p=S.pedidos.filter(p=>p.mesa===3&&!p.fechado)[0];p.itens[1].status='cancelado';p.itens[1].motivo='Pedido errado';save()}");await sel(3);y=await J(CT,3);t=await d.inner_text('#app');ok('cancelou depois de pagar: o caixa manda devolver',y['devolve']>0 and 'Devolver R$' in t and 'Falta R$' not in t or [y,t[-400:]]);await d.screenshot(path=sys.argv[1]+'/din-caixa.png') if len(sys.argv)>1 else 0
    await g.wait_for_timeout(1200);t=await g.inner_text('#app');ok('e o garçom também vê','devolver R$' in t or t[:500]);await g.evaluate("document.querySelectorAll('#hrin,.toast').forEach(e=>e.remove())");await g.screenshot(path=sys.argv[1]+'/din-gar.png') if len(sys.argv)>1 else 0
    await J(LIB);await J("fecharMesa(3)");await d.wait_for_timeout(300);t=await d.inner_text('#mbox');ok('não libera sem devolver',await J("mesaByN(3).status")!='livre' and 'Devolver' in t);await d.screenshot(path=sys.argv[1]+'/din-dev.png') if len(sys.argv)>1 else 0
    await J(LIB);await d.click('[data-dv=Dinheiro]');await d.wait_for_timeout(400);REAL['Dinheiro']=c(REAL['Dinheiro']-y['devolve']);ok('devolveu: agora libera',await livra(3)=='livre' and await J("S.registro.some(r=>/^Devolveu/.test(r.acao))"))
    v=await J("S.vendas.at(-1)");ok('a venda fica com o valor certo',abs(sum(f['valor'] for f in v['formas'])-v['total'])<.01 or v)
    # conta inteira cancelada depois de paga
    await J(NOVO,[4,[[2,1,'']],0]);x=await J(CT,4);await paga(4,x['total'],'Pix');await J("()=>{S.pedidos.filter(p=>p.mesa===4&&!p.fechado)[0].itens[0].status='cancelado';save()}");await J(LIB);await J("fecharMesa(4)");await d.wait_for_timeout(300);ok('conta toda cancelada: o dinheiro não some',await J("mesaByN(4).status")!='livre');await J(LIB);await d.click('[data-dv=Pix]');await d.wait_for_timeout(300);REAL['Pix']=c(REAL['Pix']-x['total']);nv=await J("S.vendas.length");await livra(4);ok('e não vira venda',await J("S.vendas.length")==nv and await J("mesaByN(4).status")=='livre')
    # dois aparelhos recebem a mesma conta, um deles sem internet
    await J(NOVO,[5,[[3,1,'']],0]);await g.wait_for_timeout(1200);x=await J(CT,5);await g.context.set_offline(True);await g.evaluate("n=>{const r=conta(mesaByN(5)).resta;S.pagamentos.push({id:uid(),mesa:5,valor:r,forma:'Dinheiro',por:'Ana',em:now()});save()}",5);REAL['Dinheiro']=c(REAL['Dinheiro']+x['total']);await paga(5,x['total'],'Cartão');await g.context.set_offline(False);await g.wait_for_timeout(9000);y=await J(CT,5);ok('receberam duas vezes: o sistema acusa a sobra',abs(y['devolve']-x['total'])<.01 or y)
    await J(LIB);await J("PCContas.devolver(5)");await d.wait_for_timeout(250);await d.click('[data-dv=Dinheiro]');REAL['Dinheiro']=c(REAL['Dinheiro']-x['total']);await d.wait_for_timeout(300);await livra(5)
    # juntar mesas
    await J(NOVO,[6,[[4,1,'']],0]);await J(NOVO,[7,[[5,2,'']],0]);a=(await J(CT,6))['total'];await paga(6,c(a/2),'Dinheiro');e=(await J(CT,7))['total'];await J("moverMesa(6,7)");await d.wait_for_timeout(300);y=await J(CT,7);ok('juntar mesas soma contas e pagamentos',abs(y['total']-a-e)<=.011 and abs(y['pago']-c(a/2))<.01 or [a,e,y]);await paga(7,y['resta'],'Pix');await livra(7)
    # comprovante com o celular apagado
    cod=await J("mesaByN(8).codigo");await J("()=>{Object.assign(mesaByN(8),{status:'aberta',abertaEm:now(),garcom:'Ana',serv:true});save()}");z=await ap(K['bom'],390,844);await z.goto(B+'/barao/m/'+cod);await z.wait_for_timeout(3500);await z.evaluate("()=>{document.querySelector('#hrin .in-x')?.click();LS.setItem('pc_quem','Lia');SS.setItem('pc_quem_ok','1');abrirProd('cli','ba-agua',1);addCart();enviarPedido('cli')}");await z.wait_for_timeout(1500);await J("()=>{S.pedidos.filter(p=>esperaAc(p)).forEach(p=>cxAceita(p.id))}");await d.wait_for_timeout(500);x=await J(CT,8);ok('pedido da Lia entrou',x['total']>0 or x)
    await z.context.set_offline(True);await sel(8);await J("()=>PCBar.cobra(8,0)");q=await J("ui.cx.quem");await J("cxReceber('m',8,'Dinheiro')");await d.wait_for_timeout(100);await d.click('#dinok');await d.wait_for_timeout(200);REAL['Dinheiro']=c(REAL['Dinheiro']+x['total']);await livra(8);await d.wait_for_timeout(800);await z.context.set_offline(False);await z.wait_for_timeout(9000);await z.evaluate("()=>{closeModal();render()}");t=await z.inner_text('#app');cd=await J("PCContas.codigo(S.pagamentos.at(-1).id)");ok('celular apagado na hora: o comprovante aparece quando volta',q=='Lia' and cd in t and 'Conta paga' in t or [q,cd,t[:400]]);await z.screenshot(path=sys.argv[1]+'/din-cli.png') if len(sys.argv)>1 else 0
    z2=await ap(K['bom'],390,844);await z2.goto(B+'/barao/m/'+cod);await z2.wait_for_timeout(3500);ok('outro celular na mesma mesa não vê',cd not in await z2.inner_text('#app') and await z2.evaluate("S.pagamentos.length")==0)
    # fechar o caixa
    await J(LIB);await J("closeModal();PCCaixa.fecha()");await d.wait_for_timeout(200);await d.fill('#cxD',f"{100+REAL['Dinheiro']:.2f}".replace('.',','));await d.fill('#cxC',f'{MAQ:.2f}'.replace('.',','));await d.fill('#cxX',f"{REAL['Pix']:.2f}".replace('.',','));await J("PCCaixa.fechaOk()");await d.wait_for_timeout(400);k=await J("S.caixas.at(-1)");t=await d.inner_text('#mbox');ok('fechamento: dinheiro, cartão e Pix batem com o que entrou de verdade',t.count('certo')==3 or [REAL,MAQ,k['esp'],t]);await d.screenshot(path=sys.argv[1]+'/din-fecha.png') if len(sys.argv)>1 else 0
    vt=c(await J("S.vendas.reduce((a,v)=>a+v.total,0)"));vf=c(await J("S.vendas.reduce((a,v)=>a+v.formas.reduce((b,f)=>b+f.valor,0),0)"));ok('vendas, formas de pagamento e caixa dão o mesmo total',abs(vt-TOT)<.011 and abs(vf-vt)<.011 and abs(k['vend']-vt)<.011 or [vt,vf,TOT,k['vend'],sum(REAL.values())])
    ok('sem erro',not er or er[:5]);await b.close()
asyncio.run(m())
'''
exec(cab+corpo.lstrip('\\n'))
