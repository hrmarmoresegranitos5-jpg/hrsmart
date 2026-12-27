import asyncio,json,urllib.request
from playwright.async_api import async_playwright as P
B='http://localhost:8787'
T=open('.dev.vars').read().split('ADMIN_TOKEN=')[1].split('\n')[0].strip()
def adm(p,d,t=T):
  r=urllib.request.Request(B+'/admin/'+p,json.dumps(d).encode(),{'Authorization':'Bearer '+t,'Content-Type':'application/json'})
  try: return json.load(urllib.request.urlopen(r))
  except urllib.error.HTTPError as e: return {'cod':e.code,**json.loads(e.read())}
ok=lambda n,v:print('OK ' if v is True else 'FALHOU',n,'' if v is True else v)
async def m():
  ok('admin sem senha',adm('lojas',{'loja':'x'},'errada')['cod']==401)
  import random;L='pizza-'+str(random.randint(1000,9999));r=adm('lojas',{'loja':L,'nome':'Pizzaria Teste','ramo':'pizzaria'});ok('cria loja','linkDono' in r or r);ok('nome repetido recusa',adm('lojas',{'loja':L,'nome':'Y'})['cod']==409)
  async with P() as p:
    b=await p.chromium.launch()
    async def ap(nome,w=390,h=844):
      c=await b.new_context(viewport={'width':w,'height':h},color_scheme='dark');g=await c.new_page();g.on('pageerror',lambda e:print('ERRO',nome,e));g.on('response',lambda x:x.status>=500 and print('HTTP',x.status,nome,x.url));return g
    async def liga(g,link,nome):
      await g.goto(link);await g.fill('#n',nome);await g.click('button');await g.wait_for_timeout(1500)
    cli0=await ap('cedo');await cli0.goto(B+'/'+L+'/');ok('antes de pronto','sendo preparado' in await cli0.inner_text('body'))
    d=await ap('dono',1366,768);await d.goto(r['linkDono']);await d.screenshot(path='N0.png');await liga(d,r['linkDono'],'Notebook da loja')
    ok('dono entrou, loja criada',await d.evaluate("PC.papel==='dono'&&S.loja.nome==='Pizzaria Teste'&&S.loja.ramo==='pizzaria'&&!!S.donoH&&!S.donoPin&&!S.garcons.length&&S.produtos.length>5"))
    ok('PIN do dono confere',await d.evaluate(f"conferePin('{r['pinDono']}',S.donoH)"))
    x=await ap('dono2');await x.goto(r['linkDono']);ok('link do dono vale 1 vez','não vale' in await x.inner_text('body'))
    link=await d.evaluate('PC.linkEquipe')
    await d.evaluate("S.loja.respeitarHorario=false;S.loja.pixChave=pixArruma('74 99921-0000');S.loja.pixNome='Pizzaria Teste';S.loja.pixCidade='Pilao Arcado';S.cupons=[{cod:'NATAL',tipo:'%',valor:10,min:20,ativo:true}];S.garcons.push({nome:'Ana',pinH:S.donoH});S.produtos.find(p=>p.id==='z1').estoque=null;save()");await d.wait_for_timeout(600)
    k=await ap('cozinha',1366,768);await liga(k,link.replace('v=garcom','v=cozinha'),'Tablet da cozinha');ok('cozinha ligada',await k.evaluate("PC.papel==='equipe'&&ui.view==='cozinha'&&!PC.linkEquipe"))
    c=await ap('cliente');await c.goto(B+'/'+L+'/');await c.wait_for_timeout(1200);h=await c.content()
    ok('cliente sem dado da equipe',await c.evaluate("!S.donoH&&!S.cupons.length&&!S.garcons.length&&!S.mesas.filter(m=>!m.teste).length&&ui.view==='cliente'"));await c.screenshot(path='N1.png')
    c2=await ap('cliente2');await c2.goto(B+'/'+L+'/');await c2.wait_for_timeout(800)
    pede="""async(o)=>{ui.cli.cart=[montaItem(S.produtos.find(p=>p.id==='z1'),1,{tam:'G',sab:['Calabresa','Frango com catupiry']})];if(o.mexe)ui.cli.cart[0].preco=1;checkout();$('#dnome').value=o.nome;$('#dtel').value='74999990000';$('#drua').value='Rua Secreta 9';$('#dok').checked=true;$('#dcup').value=o.cup||'';ckTot();await new Promise(r=>setTimeout(r,1300));$('#dpag').value=o.pag||'Dinheiro';const t=$('#dtt').textContent;confirmaDelivery();return t}"""
    ok('total com cupom',(await c.evaluate(pede,{'nome':'Carla','cup':'NATAL','pag':'Pix'})).replace('\xa0',' '));await c.wait_for_timeout(1500);await c.screenshot(path='N2.png')
    ok('Pix copia e cola',await c.evaluate("!!$('#pixcp')&&!S.pedidos.find(p=>p.id===ui.cli.del).pago"))
    ok('espera o caixa aceitar',await k.evaluate("S.pedidos.length===1&&!document.querySelector('.kc')"));await d.evaluate('cxAceita(S.pedidos[0].id)');await k.wait_for_timeout(900);ok('aceito, chega na cozinha sozinho',await k.evaluate("!!document.querySelector('.kc')"));await k.screenshot(path='N3.png')
    ok('outro cliente não vê',await c2.evaluate("!JSON.stringify(S).includes('Carla')&&!JSON.stringify(S).includes('Secreta')&&S.pedidos[0].tipo==='fila'"))
    await c2.evaluate(pede,{'nome':'Golpe','mexe':1});await c2.wait_for_timeout(900);ok('preço mexido não entra',await d.evaluate("S.pedidos.length===1"));await c2.screenshot(path='N4.png')
    await k.evaluate("kds(S.pedidos[0].id,'0','preparo')");await c.wait_for_timeout(900);ok('cliente vê em produção',await c.evaluate("etapaDelivery(S.pedidos.find(p=>p.id===ui.cli.del))==='producao'"))
    await c.evaluate("closeModal();render()");ok('não cancela mais',await c.evaluate("!podeCancelar(S.pedidos.find(p=>p.id===ui.cli.del))"));await c.screenshot(path='N5.png')
    await c.evaluate("(p=>pagarPix(totDel(p),'Pedido #'+p.id,{pedido:p.id}))(S.pedidos.find(p=>p.id===ui.cli.del))");await c.wait_for_timeout(300);ok('Pix fica aguardando',await c.evaluate("!!$('#pixst')&&!$('.px-ok')"))
    await d.evaluate("delPago(S.pedidos[0].id)");await c.wait_for_timeout(700);await c.screenshot(path='N5b.png');ok('a janela do cliente confirma na hora',await c.evaluate("!!$('#mbox .px-ok')&&!$('#mbox .qr')"));await c.evaluate("closeModal()");ok('loja confirma o Pix',await c.evaluate("S.pedidos.find(p=>p.id===ui.cli.del).pago===true"))
    # mesa
    cod=await d.evaluate("(()=>{const m=S.mesas[0];m.status='aberta';m.abertaEm=now();save();return m.codigo})()");await d.wait_for_timeout(500)
    ms=await ap('mesa');await ms.goto(B+'/'+L+'/m/'+cod);await ms.wait_for_timeout(1200);ok('mesa aberta pelo QR',await ms.evaluate("!!document.querySelector('.mbar:not(.off)')&&S.mesas.filter(m=>!m.teste).length===1"))
    await ms.evaluate("ui.cli.cart=[montaItem(S.produtos.find(p=>p.id==='z1'),1,{tam:'M',sab:['Mussarela']})];enviarPedido('cli')");await ms.wait_for_timeout(900);ok('celular novo espera a equipe',await k.evaluate("!S.pedidos.some(p=>p.tipo==='mesa')&&PCLibera.grupos().length===1"));await d.evaluate('PCLibera.sim(PCLibera.grupos()[0].id)');await ms.wait_for_timeout(700);ok('pedido da mesa entra',await k.evaluate("S.pedidos.some(p=>p.tipo==='mesa'&&p.mesa===1)"))
    await ms.evaluate("chamar(1,'garcom')");await ms.wait_for_timeout(600);ok('chamado chega',await d.evaluate("S.chamados.length===1"));
    await d.evaluate("(()=>{const c=S.chamados[0];c.por='Ana';c.indo=c.ini=now();save()})()");await ms.wait_for_timeout(700);ok('cliente vê quem está indo','Ana está indo' in (await ms.evaluate("(document.querySelector('.at-cli.vem')||{}).innerText||''")));
    await ms.evaluate("PCNuvem.pix(12.5,'Mesa 1',{mesa:1})");await ms.wait_for_timeout(300);await ms.click('#pixja');await ms.wait_for_timeout(700);ok('"já paguei" chega ao caixa sem virar pago',await d.evaluate("S.chamados.filter(c=>c.tipo==='pix'&&c.valor===12.5).length===1&&!S.pagamentos.length"));await d.evaluate("(()=>{const c=S.chamados.find(c=>c.tipo==='pix');c.ok=true;save();closeModal()})()");await ms.evaluate("closeModal()");await d.wait_for_timeout(400);await ms.screenshot(path='N6.png')
    xx=await ap('qr velho');await xx.goto(B+'/'+L+'/m/ZZZZ');await xx.wait_for_timeout(900);ok('QR errado','inválido' in await xx.inner_text('#app'))
    # dois aparelhos ao mesmo tempo
    g=await ap('garcom');await liga(g,link,'Celular da Ana')
    await asyncio.gather(*[a.evaluate(f"(()=>{{for(let i=0;i<8;i++){{const n={{id:novoId(),tipo:'mesa',mesa:1,origem:'t{j}',em:now()+i,itens:[{{pid:'z1',nome:'P',preco:1,qtd:1,adics:[],tirar:[],obs:'',setor:'forno',status:'novo'}}]}};S.pedidos.push(n);save();}}}})()") for j,a in enumerate([d,k,g])]);await d.wait_for_timeout(2500)
    n=[await a.evaluate("S.pedidos.length") for a in (d,k,g)];ok('24 pedidos de 3 aparelhos juntos, nenhum perdido',n==[26,26,26] or n)
    ok('todos iguais',len({await a.evaluate("JSON.stringify(S.pedidos.map(p=>p.id).sort())") for a in (d,k,g)})==1)
    # sem internet
    await g.context.set_offline(True);await g.evaluate("S.pedidos.push({id:777777,tipo:'mesa',mesa:1,origem:'offline',em:now(),itens:[{pid:'z1',nome:'P',preco:1,qtd:1,adics:[],tirar:[],obs:'',setor:'forno',status:'novo'}]});save()");await g.wait_for_timeout(900);await g.screenshot(path='N7.png');ok('avisa sem internet',await g.evaluate("$('#pcoff').style.display==='block'"))
    await d.evaluate("S.loja.tempoMesa='9 min';save()");await g.context.set_offline(False);await g.wait_for_timeout(4500);ok('volta e envia sozinho',await d.evaluate("S.pedidos.some(p=>p.id===777777)"));ok('e recebe o que perdeu',await g.evaluate("S.loja.tempoMesa==='9 min'&&$('#pcoff').style.display==='none'"))
    # equipe não troca a chave Pix
    await g.evaluate("S.loja.pixChave='ladrao@x.com';save()");await g.wait_for_timeout(700);ok('equipe não troca o Pix',await d.evaluate("S.loja.pixChave==='+5574999210000'") and await g.evaluate("S.loja.pixChave==='+5574999210000'"))
    # foto
    await d.evaluate("(()=>{const c=document.createElement('canvas');c.width=c.height=300;const x=c.getContext('2d');for(let i=0;i<900;i++){x.fillStyle='hsl('+i*7+',80%,50%)';x.fillRect(i*13%300,i*29%300,20,20)};S.produtos[1].foto=c.toDataURL('image/png');save()})()");await d.wait_for_timeout(900);ok('foto vira arquivo e abre',await c.evaluate("(async()=>{const f=S.produtos[1].foto;return f.startsWith('mimg/')&&(await fetch(f)).ok})()"))
    # aparelhos
    await d.evaluate("PCNuvem.aparelhos()");await d.wait_for_timeout(600);await d.screenshot(path='N8.png');await d.evaluate("[...document.querySelectorAll('[data-tira]')].find(b=>b.parentNode.textContent.includes('Ana')).click()");await g.wait_for_timeout(1800);ok('aparelho desconectado perde o acesso',await g.evaluate("!PC.equipe&&!S.donoH"));await d.evaluate("closeModal();ui.pn.tab='celular';SS.setItem('pc_dono','1');setView('painel')");await d.wait_for_timeout(500);await d.screenshot(path='N9.png');await d.evaluate("ui.pn.tab='loja';render();[...document.querySelectorAll('h3')].find(h=>h.textContent==='Pix da loja').scrollIntoView()");await d.wait_for_timeout(300);await d.screenshot(path='N10.png')
    await d.reload();await d.wait_for_timeout(1200);ok('recarrega com tudo',await d.evaluate("S.pedidos.length===27&&S.registro.length>0"))
    adm(f'lojas/{L}/pausar',{});await c.goto(B+'/'+L+'/');ok('loja pausada','fora do ar' in await c.inner_text('body'));adm(f'lojas/{L}/ativar',{})
    print(L,cod);await b.close()
asyncio.run(m())
