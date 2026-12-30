# Uma noite de movimento, com botões de verdade: clientes, garçons, cozinha e caixa em aparelhos separados, ao mesmo tempo.
# Antes: .dev.vars com ADMIN_TOKEN e npm run dev. Uso, em pedidocerto-worker: python3 teste/noite.py [pasta das fotos] [semente]
# CHEIA=1: casa lotada (16 mesas, 6 garçons, cerca de 50 clientes). NOTEBOOK=pasta de desktop-pedidocerto já preparada (node preparar.js): a mesma noite no programa do notebook, pelo Wi-Fi.
import asyncio,json,random,sys,time,collections,re,os,subprocess
NB=os.environ.get('NOTEBOOK','');CHEIA=os.environ.get('CHEIA')
if NB:
  from playwright.async_api import async_playwright as P
  ok=lambda n,v:print('OK ' if v is True else 'FALHOU',n,'' if v is True else v)
else: exec(open('teste/aparelhos.py').read().split('async def m():')[0].replace(".split('=')[1].strip()",".split('ADMIN_TOKEN=')[1].split('\\n')[0].strip()"))
D=sys.argv[1] if len(sys.argv)>1 else '';SEM=int(sys.argv[2]) if len(sys.argv)>2 else 7;R=random.Random(SEM);T0=time.time();LOG=[];TO=collections.Counter();ERR=[];FEZ=collections.Counter();ENV=[];PAGOU=[];FIM=set();ACABOU=False
def diga(q,*a): LOG.append((round(time.time()-T0,1),q,' '.join(map(str,a))))
MESAS={1:['Bia','Beto'],2:['Carla'],3:['Duda','Edu','Fabi','Gil'],4:['Hugo','Iara'],5:['Joca','Keila','Lia'],6:['Mauro'],7:['Nina','Otto'],8:['Paula','Quim','Rita']};DEPOIS={2:['Saulo','Tati'],6:['Ugo','Vera'],4:['Wal']}
class Desiste(Exception): pass
JEITO=['Pix','Cartão','Dinheiro'];GAR=['Ana','João','Leo','Mila']
if CHEIA:
  GAR+=['Nanda','Raul'];_n=(x+y for y in ('','a','o') for x in 'Alba Bento Cida Davi Elba Flor Gabi Heitor Igor Jane Kaio Lara Malu Nilo Olga Pablo Queila Rosa Sara Telma'.split())
  for i in range(9,17): MESAS[i]=[next(_n) for _ in range([2,3,1,4][i%4])]
  for i in (1,3,9,11,13): DEPOIS[i]=[next(_n) for _ in range(2)]
async def m():
  global ACABOU
  global B
  if NB: srv=subprocess.Popen(['node','teste/liga.js','18090'],cwd=NB,stdout=subprocess.PIPE,text=True);n_=json.loads(srv.stdout.readline());LAN=f"http://{n_['ip']}:{n_['porta']}/";EQ=LAN+'?equipe='+n_['chave']+'&v=garcom'
  else: L='noite-'+str(random.randint(1000,9999));r=adm('lojas',{'loja':L,'nome':'Bar da Noite','ramo':'bar'})
  async with P() as p:
    b=await p.chromium.launch()
    async def ap(nome,w=390,h=844,equipe=False):
      c=await b.new_context(viewport={'width':w,'height':h},color_scheme='dark',reduced_motion='reduce',service_workers='block',locale='pt-BR',timezone_id='America/Bahia');await c.route('**/*.{mp4,webp,jpg,jpeg,png,woff2}',lambda x:x.abort() if not D or '.mp4' in x.request.url else x.continue_())
      await c.add_init_script("sessionStorage.setItem('pc_bar_ab','1');addEventListener('DOMContentLoaded',()=>{window.__t=[];const e=document.getElementById('toast');e&&new MutationObserver(()=>{const x=e.textContent.trim();if(x&&__t[__t.length-1]!==x)__t.push(x)}).observe(e,{childList:true,characterData:true,subtree:true})})")
      g=await c.new_page();g.nome=nome;g.on('pageerror',lambda e:ERR.append((nome,str(e)[:160])));g.on('response',lambda x:x.status>=400 and 'api' in x.url and ERR.append((nome,f'HTTP {x.status} {x.url.split("/",4)[-1]}')));g.set_default_timeout(6000);return g
    async def liga(g,link,nome):
      await g.goto(link)
      if NB: return await g.wait_for_selector('#app *',state='attached')
      await g.fill('#n',nome);await g.click('button');await g.wait_for_selector('#app *',state='attached')
    foto=lambda g,n:g.screenshot(path=f'{D}/noite-{n}.png') if D else asyncio.sleep(0)
    d=await ap('Caixa',1366,768);await liga(d,f"http://127.0.0.1:{n_['porta']}/" if NB else r['linkDono'],'Caixa');await d.wait_for_timeout(800)
    await d.evaluate("S.loja.respeitarHorario=false;S.loja.minimo=0;S.loja.pixChave=window.pixArruma?pixArruma('74 99921-0000'):'+5574999210000';while(S.mesas.length<21)S.mesas.push({n:S.mesas.length+(S.mesas.length>=12?0:1),codigo:'M'+Math.random().toString(36).slice(2,6).toUpperCase(),status:'livre',abertaEm:0,garcom:'',serv:true});S.loja.pixNome='Bar da Noite';S.loja.pixCidade='Pilao Arcado';S.garcons=[];for(const n of "+json.dumps(GAR)+")S.garcons.push({nome:n,pinH:S.donoH});save()");await d.wait_for_timeout(900)
    link=EQ if NB else await d.evaluate('PC.linkEquipe');await d.evaluate("setView('caixa')");cod=await d.evaluate("Object.fromEntries(S.mesas.map(m=>[m.n,m.codigo]))")
    k=await ap('Cozinha',1366,768);await liga(k,link.replace('v=garcom','v=caixa'),'Comanda');await k.evaluate("ui.cx.aba='pedidos';setView('caixa')");tv=await ap('TV',1920,1080);await liga(tv,link.replace('v=garcom','v=cozinha'),'TV da cozinha');await tv.evaluate('tvAbre()');G=[]
    for n in GAR:
      g=await ap(n);await liga(g,link,'Celular '+n);await g.wait_for_timeout(300);await g.evaluate(f"ui.gar.user='{n}';SS.setItem('pc_gar','{n}');LS.setItem('pc_at_nao','1');render()");G.append(g)
    async def tenta(f):   # a tela muda o tempo todo: um toque que não pega é tentado de novo, como uma pessoa faria
      try: return await f()
      except Exception as e: FEZ['toque repetido']+=1;return None
    dorme=lambda a,z:asyncio.sleep(R.uniform(a,z))
    clica=lambda g,s:g.locator(s).first.click(timeout=2500)
    async def escolhe(g,qtd):
      feito=0
      for _ in range(qtd*4):
        if feito>=qtd: break
        l=g.locator('button.pedir:not([disabled])');n=await l.count()
        if not n: await dorme(.5,1);continue
        antes=await g.evaluate('ui.cli.cart.length')
        if await tenta(lambda:l.nth(R.randrange(n)).click(timeout=2500)) is None and not await g.locator('#modal.on').count(): continue
        for _ in range(7):
          if not await g.locator('#modal.on .qtdrow').count(): break
          falta=await g.evaluate("faltaGrupo()")
          if falta>=0: await tenta(lambda:g.locator(f'#pg{falta} .opc:not([disabled])').nth(0).click(timeout=2000))
          else: await tenta(lambda:clica(g,'#mbox .qtdrow .btn.acc'));break
        await asyncio.sleep(.15);feito+=(await g.evaluate('ui.cli.cart.length'))>antes
        if await g.locator('#modal.on').count(): await g.evaluate('closeModal()')
      return feito
    async def pede(g,q,n,qtd):
      if not await escolhe(g,qtd): return diga(q,'não conseguiu escolher')
      for t in range(30):
        c=await g.evaluate("({n:ui.cli.cart.length,v:ui.cli.cart.reduce((a,i)=>a+itemTotal(i),0),i:ui.cli.cart.map(i=>i.qtd+'x '+i.nome)})")
        if not c['n']: return
        if not await g.locator('#mbox button:has-text("Enviar para a cozinha")').count(): await tenta(lambda:clica(g,'.cartbar .btn'))
        await tenta(lambda:clica(g,'#mbox button:has-text("Enviar para a cozinha")'))
        if await g.locator('#quemIn').count(): await g.fill('#quemIn',q);await tenta(lambda:g.press('#quemIn','Enter'))
        await asyncio.sleep(.5)
        if not await g.evaluate('ui.cli.cart.length'):
          ENV.append((q,n,round(c['v'],2),c['i']));diga(q,f'mesa {n} pediu',c['i'])
          try: await g.wait_for_function(f"!PCLibera.meus(mesaByN({n})).some(x=>!x.nao)",timeout=120000)
          except Exception: ERR.append((q,'ninguém liberou o celular'))
          return True
        FEZ['envio teve que esperar']+=1;await dorme(4,8)
      diga(q,'DESISTIU de pedir');ERR.append((q,'desistiu de pedir'))
    async def cliente(q,n,espera,jeito):
      await asyncio.sleep(espera);g=await ap(q)
      try:
        await g.goto(LAN+('#m/' if n%2 else 'm/')+cod[str(n)] if NB else B+f'/{L}/m/{cod[str(n)]}',timeout=40000,wait_until='domcontentloaded');await g.wait_for_timeout(500)
        if await g.evaluate(f"mesaByN({n}).status==='livre'"):
          
          for _ in range(20):
            await tenta(lambda:clica(g,'button:has-text("Chamar")'));await asyncio.sleep(1)
            if await g.evaluate(f"S.chamados.some(c=>!c.ok&&c.mesa==={n})||mesaByN({n}).status!=='livre'"): break
          diga(q,f'mesa {n} fechada, chamou o garçom',await g.evaluate(f"S.chamados.filter(c=>c.mesa==={n}).map(c=>[c.id,c.ok])"))
          await g.wait_for_function(f"mesaByN({n}).status!=='livre'",timeout=240000);diga(q,'mesa aberta')
        for v in range(R.choice([1,2,2,3])):
          for _ in range(12 if v==0 else 1):
            if await pede(g,q,n,R.choice([1,1,2])): break
            await dorme(2,4)
          await dorme(4,12)
          if R.random()<.35:
            t=time.time();await tenta(lambda:clica(g,'.cli>.mbar .btn:has-text("Chamar")'));await asyncio.sleep(.4)
            if R.random()<.6: await tenta(lambda:clica(g,'.at-mot .btn'))
            diga(q,'chamou o garçom');await dorme(2,5)
          if q=='Keila' and v==0: await g.context.set_offline(True);diga(q,'ficou sem internet');await escolhe(g,1);await tenta(lambda:clica(g,'.cartbar .btn'));c=await g.evaluate("({v:ui.cli.cart.reduce((a,i)=>a+itemTotal(i),0),i:ui.cli.cart.map(i=>i.qtd+'x '+i.nome)})");await tenta(lambda:clica(g,'#mbox button:has-text("Enviar para a cozinha")'));await asyncio.sleep(6);await g.context.set_offline(False);(not await g.evaluate('ui.cli.cart.length')) and c['i'] and ENV.append((q,n,round(c['v'],2),c['i']));diga(q,'voltou a internet')
        # paga a parte dele até não dever mais nada
        if not await g.evaluate('PCBar.eu()'): raise Desiste()   # não pediu nada: não paga a conta dos outros
        for t in range(240):
          e=await g.evaluate(f"(()=>{{const m=mesaByN({n});if(m.status==='livre')return 'livre';const r=PCBar.porPessoa(m),x=r&&r.l.find(i=>i.quem===PCBar.eu());return x?x.falta:conta(m).resta}})()")
          if e=='livre' or e<=.009: break
          pend=await g.evaluate(f"S.chamados.some(c=>!c.ok&&c.mesa==={n}&&['pix','conta'].includes(c.tipo)&&c.quem===PCBar.eu())")
          if pend: await asyncio.sleep(1.5);continue
          if jeito=='Caixa': diga(q,'foi pagar no caixa');(q,n) in NOCAIXA or NOCAIXA.append((q,n));await asyncio.sleep(6);continue
          await g.evaluate('closeModal()');await tenta(lambda:clica(g,'.cli>.mbar .btn:has-text("Pagar")'));await tenta(lambda:clica(g,f'.at-f .ck-b:has-text("{jeito}")'))
          if jeito=='Dinheiro' and await g.locator('.at-tr .chip').count()>1: await tenta(lambda:g.locator('.at-tr .chip').nth(1).click(timeout=2000))
          if t==0 and q in('Bia','Duda'): await foto(g,'cliente-paga')
          ok_=await tenta(lambda:g.locator('.at-ok').dblclick(timeout=2500)) # dedo nervoso: dois toques
          if jeito=='Pix': await tenta(lambda:g.locator('#pixja').click(timeout=4000))
          diga(q,f'pede para pagar em {jeito}',e);await asyncio.sleep(2)
        else: ERR.append((q,'não conseguiu pagar: a equipe da simulação não chegou a tempo'));raise Desiste()   # ainda não pagou: não há comprovante para ver
        await asyncio.sleep(1);cmp=await g.locator('.ct-comp').count();PAGOU.append((q,n,jeito,bool(cmp)));diga(q,'pagou','com comprovante' if cmp else 'SEM comprovante '+str(await g.evaluate(f"[mesaByN({n}).status,pagsMesa(mesaByN({n})).map(p=>[p.quem,p.valor]),LS.getItem('pc_quem'),SS.getItem('pc_meus_pg'),PCContas.comprovante(mesaByN({n})).slice(0,80),$('#app').innerText.length]")))
        if cmp and q=='Bia': await foto(g,'comprovante')
        if cmp and R.random()<.6: v=R.choice([2,4,5,5]);await tenta(lambda:g.locator('.at-nota .stars button').nth(v-1).click(timeout=2000));await asyncio.sleep(.5);await tenta(lambda:clica(g,'.at-nota .at-mot .btn')) if v<4 else None;diga(q,'deu nota',v)
      except Desiste: diga(q,'foi embora sem pedir')
      except Exception as e: ERR.append((q,'cliente parou: '+str(e)[:200]))
      for x in await g.evaluate('window.__t||[]'): TO[x]+=1
      FIM.add(q);await asyncio.sleep(2);await g.context.close()
    NOCAIXA=[];CX=collections.Counter()
    async def garcom(g):
      while not ACABOU:
        await dorme(.5,1.5)
        try:
          if await g.locator('#modal.on').count():
            if await g.locator('#mbox .aviso:has-text("entregue"),#mbox .aviso:has-text("Falta entregar")').count(): await g.evaluate('closeModal()');FEZ['esperou entregar antes de liberar']+=1;t=[x for x in await g.evaluate("PCAtende.tarefas().filter(t=>t.tipo==='pronto'&&!t.por).map(t=>t.id)")];await g.evaluate(f"PCAtende.vou('{t[0]}')") if t else await dorme(1,2);continue
            for s in ('#mbox .btn:has-text("Está na mesa")','#dinok','#ctok','.at-g.acc','#mbox .btn:has-text("Agradeci, liberar")','#mbox .btn:has-text("Agradeci")','#mbox .btn:has-text("Liberar mesa")'):
              l=g.locator('#modal.on '+s)
              if await l.count(): await l.first.click(timeout=1500);FEZ[s]+=1;break
            else: await g.evaluate('closeModal()')
            continue
          x=await g.evaluate("PCAtende.tarefas().map(t=>({id:t.id,tipo:t.tipo,por:t.por,mesa:t.mesa,livre:!!t.mesa&&mesaByN(t.mesa).status==='livre'}))");meu=sorted([t for t in x if t['por']==g.nome],key=lambda t:t['tipo']!='pronto');liv=[t for t in x if not t['por'] and t['tipo']!='pagando']
          if meu:
            t=meu[0]
            if t['tipo']=='garcom' and not t['livre']: await dorme(1,3)
            await g.locator(f'[data-at="{t["id"]}"] .at-bts .btn.ok').click(timeout=1500);continue
          if liv:
            t=liv[0];l=g.locator(f'.at-cai[data-id="{t["id"]}"] .at-vou');l=l if await l.count() else g.locator(f'.gav-it[data-at="{t["id"]}"] .btn.acc,.gav-it[data-at="{t["id"]}"] .at-bts .btn.ok');await l.first.click(timeout=1500)
            if t['tipo']=='libera': FEZ['celular novo']+=1;continue
            await asyncio.sleep(.6)
            q=await g.evaluate(f"(PCAtende.tarefas().find(t=>t.id==='{t['id']}')||{{}}).por||''");FEZ['assumiu' if q==g.nome else 'outro foi antes']+=1;diga(g.nome,'tô indo' if q==g.nome else f'chegou depois de {q}',t['tipo'],t['mesa'] or '');continue
          l=g.locator('.gavisos .ct-paga .btn')
          if await l.count(): await l.first.click(timeout=1500)
        except Exception as e: FEZ['toque repetido']+=1
    async def cozinha():
      f=0
      while not ACABOU:
        await dorme(.6,1.8)
        try:
          # a cozinha é só a TV: quem aceita e dá o pronto é o caixa (k é o segundo aparelho do caixa; ui.cx.aba='pedidos')
          l=k.locator('.cmc')
          if not await l.count(): continue
          if f<1 and await l.count()>=5: f=1;await foto(k,'comanda')
          i=k.locator('.cmc.nv button:has-text("Aceitar")')
          if await i.count(): await i.first.click(timeout=1500);FEZ['caixa: aceitou']+=1
          else: await l.nth(0 if R.random()<.7 else R.randrange(await l.count())).locator('.btn.ok').click(timeout=1500);FEZ['caixa: pronto']+=1
        except Exception: FEZ['toque repetido']+=1
    async def caixa():
      f=0
      while not ACABOU:
        await dorme(.6,1.6)
        try:
          l=d.locator('.ct-pix .btn.acc')
          if await l.count():
            if not f: f=1;await foto(d,'caixa')
            await l.first.click(timeout=1500);await d.locator('#ctSim').dblclick(timeout=1500);FEZ['caixa: Pix conferido']+=1;await asyncio.sleep(.3);await d.evaluate('closeModal()');continue
          if NOCAIXA:
            q,n=NOCAIXA[0];x=await d.evaluate(f"(()=>{{const r=PCBar.porPessoa(mesaByN({n})),x=r&&r.l.find(i=>i.quem==='{q}');return x?x.falta:0}})()")
            if x<=.009: NOCAIXA.pop(0);continue
            await d.evaluate(f"closeModal();ui.cx.sel='m{n}';render()");l=d.locator(f'.cols .ct-box li:has-text("{q}") .btn');await l.first.click(timeout=1500) if await l.count() else None;await d.locator('button:has-text("Dinheiro")').last.click(timeout=1500);await d.locator('#dinok').click(timeout=1500);NOCAIXA.pop(0);FEZ['caixa: dinheiro']+=1;continue
          e=await d.evaluate("(()=>{const p=S.pedidos.find(p=>p.tipo==='delivery'&&!p.fechado&&p.itens.every(i=>['pronto','entregue','cancelado'].includes(i.status)));return p?[p.id,!!p.pago]:0})()")
          if e: await d.evaluate(f"ui.cx.sel='d{e[0]}';render()");await d.locator('button:has-text("Marcar como pago")' if not e[1] else 'button:has-text("Entregue e finalizar")').click(timeout=1500);FEZ['caixa: retirada']+=1
        except Exception as e: FEZ['toque repetido']+=1;CX[str(e)[:90]]+=1;await d.evaluate('closeModal()')
    async def retirada(q,espera):
      await asyncio.sleep(espera);g=await ap(q)
      try:
        await g.goto(LAN if NB else B+f'/{L}/');await g.wait_for_timeout(800);await escolhe(g,2);v=await g.evaluate("ui.cli.cart.reduce((a,i)=>a+itemTotal(i),0)");its=await g.evaluate("ui.cli.cart.map(i=>i.qtd+'x '+i.nome)");await clica(g,'.cartbar .btn');await clica(g,'#mbox .btn.acc')
        l=g.locator('#mbox .ck-b[data-v="retirada"]');await l.click() if await l.count() else None;await g.fill('#dnome',q);await g.fill('#dtel','7499999'+str(R.randint(1000,9999)))
        for c in await g.locator('#mbox .ck input[type=checkbox]').all():
          if await c.get_attribute('id')!='dofertas': await c.evaluate('e=>e.checked||e.click()')
        await clica(g,'.ck-b[data-v="Dinheiro"]');await clica(g,'button:has-text("Confirmar pedido")');await asyncio.sleep(2);ENV.append((q,0,round(v,2),its));diga(q,'pediu para retirar',its);await g.wait_for_function("(()=>{const p=S.pedidos.find(p=>p.id===ui.cli.del);return p&&etapaDelivery(p)==='entregue'})()",timeout=150000);diga(q,'retirou')
      except Exception as e: ERR.append((q,'retirada parou: '+str(e)[:60]+' … '+str(e)[-420:]))
      for x in await g.evaluate('window.__t||[]'): TO[x]+=1
      FIM.add(q);await g.context.close()
    async def segunda(n,l):
      while not all(q in FIM for q in MESAS[n]) or await d.evaluate(f"mesaByN({n}).status!=='livre'"): await asyncio.sleep(1)
      diga('Mesa',n,'virou, chegou grupo novo');await asyncio.gather(*[cliente(q,n,i*1.5,R.choice(JEITO)) for i,q in enumerate(l)])
    tr=[asyncio.create_task(x) for x in [*[garcom(g) for g in G],cozinha(),caixa()]];cl=[];i=0
    for n,l in MESAS.items():
      for q in l: cl.append(cliente(q,n,i*(2 if CHEIA else 1.2),'Caixa' if q in('Otto','Mauro') else JEITO[i%3]));i+=1
    cl+=[segunda(n,l) for n,l in DEPOIS.items()]+[retirada('Xico',10),retirada('Yara',25),retirada('Zeca',40)]
    async def meio():
      await asyncio.sleep(45);await foto(G[0],'garcom');await foto(d,'caixa-cheio')
    cl.append(meio())
    try: await asyncio.wait_for(asyncio.gather(*cl),1100 if CHEIA else 600)
    except asyncio.TimeoutError: ERR.append(('teste','passou do tempo; faltam '+str(sorted({q for l in [*MESAS.values(),*DEPOIS.values()] for q in l}-FIM))))
    for _ in range(150):
      if await d.evaluate("S.mesas.every(m=>m.status==='livre')&&!S.pedidos.some(p=>!p.fechado)"): break
      await asyncio.sleep(1)
    ACABOU=True;await asyncio.gather(*tr);await d.wait_for_timeout(1500);dur=round(time.time()-T0)
    # ---- o dinheiro bate?
    E=await d.evaluate("S");c2=lambda v:round(v*100);V=E['vendas'];pg=E['pagamentos'];pm=[x for x in E['pedidos'] if x['tipo']=='mesa']
    val=lambda it:(it['preco']+sum(a['preco'] for a in it['adics']))*it['qtd'];its=lambda x:sorted(f"{i['qtd']}x {i['nome']}" for i in x)
    print(f'\n{dur} s | {len(ENV)} pedidos enviados, {len(E["pedidos"])} no sistema | {len(V)} vendas | {len(pg)} pagamentos de mesa');print(dict(FEZ))
    ok('todo pedido enviado chegou uma vez só',sorted(map(str,[its_ for *_,its_ in [(0,sorted(x[3])) for x in ENV]]))==sorted(str(its(x['itens'])) for x in E['pedidos']) or (len(ENV),len(E['pedidos'])))
    ok('consumo = pedidos dos clientes',c2(sum(x[2] for x in ENV))==c2(sum(val(i) for x in E['pedidos'] for i in x['itens'])) or (sum(x[2] for x in ENV),sum(val(i) for x in E['pedidos'] for i in x['itens'])))
    vm=[v for v in V if v['tipo']=='mesa'];ok('vendas das mesas = pagamentos',c2(sum(v['total'] for v in vm))==c2(sum(x['valor'] for x in pg)) or (sum(v['total'] for v in vm),sum(x['valor'] for x in pg)))
    ok('cada venda recebeu exatamente o total',[(v['ref'],v['total'],sum(f['valor'] for f in v['formas'])) for v in V if abs(v['total']-sum(f['valor'] for f in v['formas']))>.011] or True)
    ok('nenhuma venda repetida',len({v['id'] for v in vm})==len(vm) and not [m for m in {v['ref'] for v in vm} if sum(v['ref']==m for v in vm)>1+any('Mesa '+str(k)==m for k in DEPOIS)] or [(v['ref'],v['total']) for v in vm]);ok('todas as mesas livres, nada aberto',await d.evaluate("S.mesas.every(m=>m.status==='livre')&&!S.pedidos.some(p=>!p.fechado)&&!S.pagamentos.some(p=>!p.fechado)") or await d.evaluate("[S.mesas.filter(m=>m.status!=='livre').map(m=>[m.n,m.status,conta(m)]),S.pedidos.filter(p=>!p.fechado).map(p=>[p.id,p.mesa,p.itens.map(i=>i.status)])]"))
    ok('nenhum chamado esquecido',[c for c in E['chamados'] if not c.get('ok')]==[] or [c for c in E['chamados'] if not c.get('ok')]);deve=collections.Counter();pago=collections.Counter()
    for x in pm:
      for i in x['itens']: deve[i.get('quem')]+=val(i)*1.1
    for x in pg: pago[x.get('quem')]+=x['valor']
    ok('cada pessoa pagou só o que consumiu (com 10%)',[(q,round(deve[q],2),round(pago[q],2)) for q in deve if abs(deve[q]-pago[q])>.05]==[] or [(q,round(deve[q],2),round(pago[q],2)) for q in deve if abs(deve[q]-pago[q])>.05]);ok('nenhum pagamento registrado em dobro',len({x['id'] for x in pg})==len(pg))
    ok('todo item foi entregue',{i['status'] for x in pm for i in x['itens']}<={'entregue'} or collections.Counter(i['status'] for x in E['pedidos'] for i in x['itens']))
    igual=[json.dumps(await a.evaluate("[S.pedidos.map(p=>p.id+p.itens.map(i=>i.status)).sort(),S.vendas.map(v=>v.id).sort(),S.pagamentos.map(p=>p.id).sort(),S.chamados.map(c=>c.id+c.ok).sort()]")) for a in (d,k,*G)];ok('todos os aparelhos da equipe mostram a mesma coisa',len(set(igual))==1)
    ok('quem pagou viu comprovante',[x for x in PAGOU if not x[3]]==[] or [x for x in PAGOU if not x[3]])
    ch=[c for c in E['chamados'] if c.get('ini')];print('tempo até o garçom assumir (s):',sorted(round((c['ini']-c['em'])/1000) for c in ch));print('por garçom:',dict(collections.Counter(c['por'] for c in ch)))
    print('caixa repetiu:',CX.most_common(4));print('erros:',collections.Counter(ERR).most_common(20) or 'nenhum')
    for a in (d,k,*G):
      for x in await a.evaluate('window.__t||[]'): TO[x]+=1
    print('mensagens:',TO.most_common(45))
    await d.evaluate("sessionStorage.setItem('pc_dono','1');ui.pn.tab='relatorios';setView('painel')");await d.wait_for_timeout(600);await foto(d,'relatorio');ok('relatório do dia bate com as vendas',f"{sum(v['total'] for v in V):,.2f}".replace(',','x').replace('.',',').replace('x','.') in await d.inner_text('#app'))
    json.dump({'log':LOG,'estado':E,'env':ENV},open('/tmp/noite.json','w'),ensure_ascii=False);await b.close();NB and srv.kill()
asyncio.run(m())
