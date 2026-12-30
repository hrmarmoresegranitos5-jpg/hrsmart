# Nenhum pedido sai errado (pedido do Hangel, 29/12/2026). Loja de verdade do Barão, aparelhos separados: cada produto e cada opção do cardápio, por celular do cliente, garçom, caixa e balcão,
# comparado letra por letra com o que aparece na cozinha, na TV, no papel (bar e cozinha) e no valor da conta. Depois, os casos que estragam pedido: toque duplo, sem internet, cancelar e mudar de mesa
# depois de impresso, mesa fechada no meio, opção que acabou, programa fechado com papel na fila. python3 teste/pedido-certo.py [pasta] [semente]
import sys
s=open('teste/dono-gmail.py').read();j=s.index('\nasync def m():\n');exec(s[:j]);cab=s[j:s.index("    x=await ap(K['bom']);await x.goto")]
corpo='''
    import random,re,html as H;R=random.Random(int(sys.argv[2]) if len(sys.argv)>2 else 5);tok=open('.dev.vars').read().split('ADMIN_TOKEN=')[1].split('\\n')[0].strip().strip('"')
    c0=await b.new_context();await c0.request.post(B+'/admin/lojas/barao/apagar',headers={'Authorization':'Bearer '+tok},data={'confirma':'barao'});await c0.close()
    d=await ap(K['ruim'],1366,768);await d.goto(B+'/barao/dono');PO="([u,d])=>fetch(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)}).then(r=>r.status)"
    await d.evaluate(PO,['/barao/api/dono',{'token':K['ruim']}]);await d.evaluate(PO,['/barao/api/dono/pronto',{'pin':'chopp2k7','email':'dono@gmail.com'}])
    PAPEL="window.PAP=[];window.PCImp={imprime:async o=>{if(window.TRAVA)return new Promise(()=>{});PAP.push(o.html);return{ok:true}},lista:async()=>[]};window.prompt=window.alert=window.confirm=()=>null;"
    await d.add_init_script(PAPEL);await d.goto(B+'/barao/');await d.wait_for_timeout(5000);J=d.evaluate
    await J("()=>{S.garcons=[{nome:'Ana'},{nome:'João'}];S.loja.respeitarHorario=false;S.loja.modulos={...(S.loja.modulos||{}),libcel:false};S.produtos.forEach(p=>{if(p.estoque!=null){p.estoque=500;p.esgotado=false}});S.produtos.find(p=>p.id==='ba-kibe'||/kibe/i.test(p.nome)).removiveis=['Pimenta','Cebola'];for(let n=1;n<=12;n++){const m=mesaByN(n);if(m&&n<=10)Object.assign(m,{status:'aberta',abertaEm:now(),garcom:'Ana',serv:true})}save();impLiga(true);closeModal()}");await d.wait_for_timeout(1500);lk=await J("PC.linkEquipe")
    async def eq(nome,js,w=390,h=844):
        m=await ap(K['bom'],w,h);await m.goto(lk);await m.fill('#n',nome);await m.click('button');await m.wait_for_timeout(4500);await m.evaluate("document.querySelector('#hrin .in-x')?.click()");await m.evaluate(js);await m.wait_for_timeout(400);return m
    G=[await eq('Ana',"SS.setItem('pc_gar','Ana');ui.gar.user='Ana';setView('garcom')"),await eq('Joao',"SS.setItem('pc_gar','João');ui.gar.user='João';setView('garcom')")];coz=await eq('Cozinha',"ui.coz.setor='todos';setView('cozinha')",1280,720);tv=await eq('TV',"ui.coz.setor='todos';setView('cozinha');tvAbre()",1280,720)
    cod=await J("[7,8,9].map(n=>mesaByN(n).codigo)");C=[]
    for x in cod: z=await ap(K['bom'],390,844);await z.goto(B+'/barao/m/'+x);await z.wait_for_timeout(3500);await z.evaluate("LS.setItem('pc_quem','');SS.setItem('pc_quem_ok','1')");C.append(z)
    PR=await J("S.produtos.map(p=>({id:p.id,nome:p.nomePed||p.nome,setor:p.setor,rem:p.removiveis,nr:!!p.naoRemove,g:p.grupos.map(g=>({n:g.nome,min:g.min,max:g.max||1,o:g.opcoes.map(o=>o.nome)}))}))");print('cardápio:',len(PR),'produtos,',sum(len(g['o']) for p in PR for g in p['g']),'opções')
    # cada opção vira pelo menos um item
    IT=[]
    for p in PR:
        for k in range(max([1]+[len(g['o']) for g in p['g']])): IT.append({'id':p['id'],'sel':[[k%len(g['o'])] if g['min'] or k%2 else [] for g in p['g']],'qtd':R.choice([1,1,2,3]),'tirar':[t for t in p['rem'] if R.random()<.6],'obs':R.choice(['','','bem gelado & rápido']+([] if p['nr'] or p['rem'] else ['sem gelo','ponto: "mal passado" <sem sal>']))})
    R.shuffle(IT)
    POE="""([ctx,l])=>{const v=[];for(const x of l){abrirProd(ctx,x.id,1);pm.sel=x.sel.map(a=>[...a]);pm.tirar=[...x.tirar];pm.obs=x.obs;pm.qtd=x.qtd;const n=ui[ctx].cart.length;drawProd();addCart();if(ui[ctx].cart.length!==n+1)v.push(x.id+': '+document.querySelector('#toast').innerText)}return v}"""
    esp=[];ruim=[];k=0;can=['gar','cli','pdv','gar','cli']
    def desc(x):
        p=next(p for p in PR if p['id']==x['id']);return (x['qtd'],p['nome'],tuple(sorted(p['g'][i]['o'][o] for i,s in enumerate(x['sel']) for o in s)),tuple(sorted(x['tirar'])),x['obs'].strip(),p['setor'])
    while IT:
        l,IT=IT[:3],IT[3:];q=can[k%len(can)];k+=1
        if q=='gar': a=G[k%2];n=1+k%6;await a.evaluate("n=>{closeModal();ui.gar.mesa=n;ui.gar.lancando=true;ui.gar.cart=[];render()}",n);ruim+=await a.evaluate(POE,['gar',l]);await a.evaluate("()=>{for(const k in _tv)delete _tv[k];enviarPedido('gar');enviarPedido('gar')}")
        elif q=='cli': a=C[k%3];n=7+k%3;ruim+=await a.evaluate(POE,['cli',l]);await a.evaluate("()=>{for(const k in _tv)delete _tv[k];const o=Date.now;S.pedidos.forEach(p=>p.em-=0);const n=window.now;enviarPedido('cli');enviarPedido('cli')}")
        else: a=d;n=10;await J("setView('caixa');ui.cx.aba='venda';ui.pdv.cart=[];render()");ruim+=await a.evaluate(POE,['pdv',l]);await J("()=>{for(const k in _tv)delete _tv[k];PCPdv.lanca(10);PCPdv.lanca(10)}")
        esp.append((n,sorted(map(desc,l))));await d.wait_for_timeout(260)
        if q=='cli': await a.wait_for_timeout(250);r=await a.evaluate("document.querySelector('#modal.on')?.innerText||''");(ruim.append('cliente: '+r[:160]) if 'não entrou' in r else 0);await J("S.pedidos.filter(p=>esperaAc(p)).forEach(p=>cxAceita(p.id))");await J("S.pedidos.forEach(p=>{if(p.origem==='cliente')p.em-=130000});save()")
    await d.wait_for_timeout(3500);ok('todo item entra no carrinho',not ruim or ruim[:5])
    VE="S.pedidos.map(p=>[p.mesa,p.itens.map(i=>[i.qtd,i.nome,i.adics.map(a=>a.nome).sort(),[...i.tirar].sort(),i.obs,i.setor]),p.id])"
    def nor(l): return sorted((m,sorted((q,n,tuple(a),tuple(t),o,s) for q,n,a,t,o,s in its)) for m,its,_ in l)
    for nome,a in (('caixa',d),('cozinha',coz),('garçom',G[0])): r=nor(await a.evaluate(VE));e=sorted(esp);ok(f'{len(esp)} pedidos iguais ao que foi pedido, uma vez só ({nome})',r==e or [x for x in r if x not in e][:2]+['faltou']+[x for x in e if x not in r][:2])
    limpa=lambda t:re.sub(r'\\\\s+',' ',H.unescape(re.sub('<[^>]+>',' ',t))).strip()
    pap=[limpa(re.sub('<style.*?</style>','',x,flags=re.S)) for x in await J("PAP")];PD=await d.evaluate(VE);falta=[]
    for m,its,i in PD:
        for via,ss in (('BAR','bar'),('COZINHA','cozinha')):
            v=[x for x in its if (x[5]=='bar')==(ss=='bar')];t=[x for x in pap if f'#{i} ' in x and f' {via} ' in x[:60]]
            if bool(v)!=(len(t)==1): falta.append((i,via,len(v),len(t)));continue
            if not v: continue
            t=t[0];[falta.append((i,via,y)) for q,n,a,ti,o,_ in v for y in [f'{q}x {n}',*a,*['SEM '+z.upper() for z in ti],*([f'OBS: {o}'] if o else [])] if re.sub(' +',' ',y) not in t];(falta.append((i,'mesa')) if f'MESA {m} ' not in t else 0);[falta.append((i,via,'a mais',n)) for q,n,*_ in its if (q,n) not in [(y[0],y[1]) for y in v] and f'{q}x {n} ' in t and not any(n in y[1] for y in v)]
    ok(f'{len(pap)} papéis: cada item na impressora certa, com opção, SEM e observação',not falta or falta[:6])
    TX="[...document.querySelectorAll('.kc')].map(c=>[+c.dataset.pid,c.textContent.replace(/\\\\s+/g,' ')])"
    for nome,a in (('cozinha',coz),('TV',tv)):
        t=dict(map(tuple,await a.evaluate(TX)));f_=[(i,y) for m,its,i in PD for q,n,ad,ti,o,_ in its for y in [n,*ad,*['SEM '+z.upper() for z in ti],*([o] if o else []),mesa_(m)] if re.sub(' +',' ',y) not in t.get(i,'')];ok(f'tudo escrito na {nome}',not f_ or f_[:5])
    await f(coz,'pc-coz');await f(tv,'pc-tv');r=await J("S.mesas.filter(m=>m.status!=='livre').map(m=>[m.n,conta(m).sub,pedidosMesa(m).reduce((a,p)=>a+p.itens.reduce((b,i)=>{const q=S.produtos.find(x=>x.id===i.pid),ad=i.adics.reduce((c,a)=>c+q.grupos.find(g=>g.nome===a.grupo).opcoes.find(o=>o.nome===a.nome).preco,0);return b+(pr(q)+ad)*i.qtd},0),0)]).filter(x=>Math.abs(x[1]-x[2])>.011)");ok('conta de cada mesa bate com o cardápio',r==[] or r)
    # sem internet
    await G[0].context.set_offline(True);n0=await J("S.pedidos.length")
    for _ in range(3): await G[0].evaluate("()=>{for(const k in _tv)delete _tv[k];closeModal();ui.gar.mesa=2;ui.gar.lancando=true;ui.gar.cart=[];abrirProd('gar','ba-agua',1);addCart();enviarPedido('gar')}")
    await G[0].wait_for_timeout(3000);ok('sem internet nada chega pela metade',await J("S.pedidos.length")==n0);await G[0].context.set_offline(False);await G[0].wait_for_timeout(9000);ok('voltou: os 3 pedidos entram uma vez',await J("S.pedidos.length")==n0+3 or await J("S.pedidos.length")-n0)
    open(sys.argv[1]+'/pc-papel.html','w').write('<body style="background:#ddd;display:flex;gap:18px;align-items:flex-start;padding:18px">'+''.join('<div style="background:#fff;padding:12px;width:300px;font:16px monospace"><style>.b{font-weight:800}.l{display:flex;justify-content:space-between}.s{font-size:13px}</style>'+x+'</div>' for x in sorted(await J('PAP'),key=len)[-3:])) if len(sys.argv)>1 else 0
    # cancelar com novidade chegando
    pid=await J("()=>{const p={id:novoId(),tipo:'mesa',mesa:3,origem:'garçom Ana',em:now(),itens:['ba-agua',S.produtos.find(x=>/kibe/i.test(x.nome)).id].map(i=>{const p=S.produtos.find(x=>x.id===i);return{pid:p.id,nome:p.nome,preco:p.preco,setor:p.setor,qtd:2,adics:[],tirar:[],obs:'',status:'novo'}})};S.pedidos.push(p);save();return p.id}");await d.wait_for_timeout(1500);await J("PAP=[]");await J("i=>cancelarItem(i,1)",pid);await d.wait_for_timeout(200)
    if await d.locator('#pinok').count(): await d.fill('#mbox input','chopp2k7');await d.click('#pinok');await d.wait_for_timeout(1500)
    await G[1].evaluate("log('novidade');save()");await d.wait_for_timeout(1500);await d.click('#cancok');await d.wait_for_timeout(2500)
    ok('cancelar vale mesmo com novidade no meio',await coz.evaluate("i=>S.pedidos.find(p=>p.id===i).itens[1].status",pid)=='cancelado');t=await coz.inner_text('#app');ok('cozinha vê para não fazer','Não faça mais' in t and 'Porção de kibe · Mesa 3' in t or t[:300]);r=await J("PAP");ok('sai papel de CANCELADO só na cozinha',len(r)==1 and 'CANCELADO' in r[0] and 'kibe' in r[0].lower() and 'MESA 3' in r[0] and 'gua mineral' not in r[0] or [limpa(x)[-200:] for x in r]);await f(coz,'pc-canc')
    # mudar de mesa
    await J("PAP=[]");await J("moverMesa(3,11)");await d.wait_for_timeout(3500);r=await J("PAP");i3=await J("S.pedidos.filter(p=>p.mesa===11).length");ok('mudou de mesa: papel avisa de onde para onde',len(r)>=i3 and all('MUDOU DE MESA' in x and 'MESA 3 → MESA 11' in x for x in r) or [i3,[limpa(x)[-160:] for x in r]]);ok('e a tela diz de onde veio','Era Mesa 3' in await coz.inner_text('#app') and 'Era Mesa 3' in await tv.evaluate("document.querySelector('#app').textContent"))
    # garçom lançando na mesa que mudou
    await G[1].evaluate("()=>{for(const k in _tv)delete _tv[k];ui.gar.mesa=4;ui.gar.lancando=true;ui.gar.cart=[];render();abrirProd('gar','ba-agua',1);addCart()}");await J("moverMesa(4,12)");await G[1].wait_for_timeout(1500);n0=await J("S.pedidos.length");await G[1].evaluate("enviarPedido('gar')");await G[1].wait_for_timeout(700);t=await G[1].inner_text('#mbox');ok('não manda para mesa que mudou',await J("S.pedidos.length")==n0 and 'Mandar para a Mesa 12' in t or t);await f(G[1],'pc-mesa');await G[1].evaluate("()=>{for(const k in _tv)delete _tv[k]}");await G[1].click('#cfB');await G[1].wait_for_timeout(1500);ok('vai para a mesa certa',await J("S.pedidos.length")==n0+1 and await J("S.pedidos.at(-1).mesa")==12)
    # opção que acabou e preço que mudou com o carrinho aberto
    await G[1].evaluate("()=>{ui.gar.mesa=5;ui.gar.lancando=true;ui.gar.cart=[];render();const p=S.produtos.find(x=>x.id==='ba-caneca');abrirProd('gar',p.id,1);pm.sel=p.grupos.map(g=>g.min?[0]:[]);addCart()}");await J("()=>{S.produtos.find(x=>x.id==='ba-caneca').grupos[0].opcoes[0].esg=true;save()}");await G[1].wait_for_timeout(1500);n0=await J("S.pedidos.length");await G[1].evaluate("()=>{for(const k in _tv)delete _tv[k];enviarPedido('gar')}");await G[1].wait_for_timeout(900);ok('opção que acabou não vai para a cozinha',await J("S.pedidos.length")==n0)
    await J("()=>{const p=S.produtos.find(x=>x.id==='ba-caneca');p.grupos[0].opcoes[0].esg=false;p.preco+=1;save()}");await G[1].wait_for_timeout(1500);await G[1].evaluate("()=>{for(const k in _tv)delete _tv[k];enviarPedido('gar')}");await G[1].wait_for_timeout(700);a1=await J("S.pedidos.length");await G[1].evaluate("()=>{for(const k in _tv)delete _tv[k];enviarPedido('gar')}");await G[1].wait_for_timeout(1500);ok('preço novo: pede para conferir e depois manda certo',a1==n0 and await J("S.pedidos.length")==n0+1 and await J("(()=>{const i=S.pedidos.at(-1).itens[0];return Math.abs(i.preco-pr(S.produtos.find(x=>x.id==='ba-caneca')))<.01})()"))
    # programa fechado com papel na fila
    await J("window.TRAVA=1");await G[1].evaluate("()=>{for(const k in _tv)delete _tv[k];ui.gar.mesa=6;ui.gar.lancando=true;ui.gar.cart=[];render();abrirProd('gar','ba-agua',1);addCart();enviarPedido('gar')}");await d.wait_for_timeout(2000);u=await J("S.pedidos.at(-1).id");await d.reload();await d.wait_for_timeout(6000);r=[limpa(x) for x in await J("PAP")];ok('fechou no meio: a comanda sai ao voltar, marcada',any(f'#{u} ' in x and '2ª VIA' in x for x in r) and len(r)==1 or [x[-200:] for x in r])
    # cliente pede e ninguém aceita
    await C[0].evaluate("()=>{for(const k in _tv)delete _tv[k];closeModal();abrirProd('cli','ba-agua',1);addCart();enviarPedido('cli')}");await d.wait_for_timeout(1500);await J("()=>{S.pedidos.filter(p=>esperaAc(p)).forEach(p=>p.em-=130000);save();ui.cx.aba='venda';setView('caixa')}");await d.wait_for_timeout(6500);t=await d.inner_text('#app');ok('pedido parado chama o caixa em qualquer aba','esperando você aceitar' in t or t[:300]);await f(d,'pc-espera');ok('e a cozinha sabe','Esperando o caixa aceitar' in await coz.inner_text('#app'))
    ok('sem erro',not er or er[:5]);await b.close()
def mesa_(n): return 'Mesa '+str(n)
asyncio.run(m())
'''
exec(cab+corpo.lstrip('\\n'))
