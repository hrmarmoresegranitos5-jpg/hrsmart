# Abrir e fechar o caixa, retirada, conferência, localizar venda, "Me mostrar" em todas as telas e robô em todos os botões. Antes: como em dono-gmail.py. Uso: python3 teste/caixa.py [pasta]
s=open('teste/dono-gmail.py').read();j=s.index('\nasync def m():\n');exec(s[:j]);cab=s[j:s.index("    x=await ap(K['bom']);await x.goto")]
corpo='''
    d=await ap(K['ruim'],1366,768);await d.goto(B+'/barao-treino/dono');await d.click('#g');await d.wait_for_url('**/barao-treino/?instalar*',timeout=20000);await d.wait_for_timeout(5000);await d.evaluate("document.querySelector('#hrin .in-x')?.click()");await d.click('#exQ [data-x=para]');await d.wait_for_timeout(400);await f(d,'cx1')
    ok('tudo cabe, com ajuda e caixa',await d.evaluate("[...document.querySelectorAll('[data-pv=receber],.pv-k')].every(e=>e.getBoundingClientRect().bottom<=innerHeight)&&document.querySelector('.pv-gr').clientHeight>240"))
    await d.click('[data-cx=abre]');await d.fill('#cxF','100');await d.fill('#cxP','Bia');await d.keyboard.press('Enter');await d.wait_for_timeout(500);ok('abriu com troco',await d.evaluate("PCCaixa.aberto().fundo===100&&PCCaixa.aberto().por==='Bia'"))
    async def vende(id,tecla,val=None):
      await d.evaluate(f"document.querySelector('[data-pv=cat][data-k=top]').click()");await d.keyboard.press('F3');await d.keyboard.type(id);await d.keyboard.press('Enter');await d.wait_for_timeout(200);await d.keyboard.press('F2');await d.wait_for_timeout(250)
      if val:await d.fill('#pvV',val)
      await d.keyboard.press(tecla);await d.wait_for_timeout(500);await d.evaluate('closeModal()');await d.wait_for_timeout(1300)
    await vende('agua mineral','F1','20');await vende('agua com gas','F2');v=await d.evaluate("S.vendas.filter(v=>v.tipo==='balcao').map(v=>v.total)")
    await d.click('[data-cx=mov]');await d.fill('#cxV','30');await d.click('[data-cx=retirada]');await d.wait_for_timeout(200);ok('retirada pede motivo',await d.evaluate("!PCCaixa.aberto().mov.length"));await d.fill('#cxM','Gelo');await d.wait_for_timeout(1600);await d.click('[data-cx=retirada]');await d.wait_for_timeout(500);ok('retirada anotada',await d.evaluate("PCCaixa.aberto().mov.length===1"))
    await d.keyboard.press('F10');await d.wait_for_timeout(300);tx=await d.inner_text('#mbox');ok('conferência às cegas',str(int(70+v[0])) not in tx and 'esperado' not in tx);await f(d,'cx2');await d.fill('#cxD',str(70+v[0]-5).replace('.',','));await d.fill('#cxX',str(v[1]).replace('.',','));b_=await d.locator('#mbox [data-segure]').bounding_box();await d.mouse.move(b_['x']+60,b_['y']+20);await d.mouse.down();await d.wait_for_timeout(1700);await d.mouse.up();await d.wait_for_timeout(600);tx=await d.inner_text('#mbox');await f(d,'cx3');ok('diz que faltou 5 e o Pix bateu','faltou R$ 5,00' in tx.replace('\\u00a0',' ') and 'certo' in tx and 'não conferido' in tx or tx)
    await d.evaluate('closeModal()');await d.keyboard.press('F9');await d.wait_for_timeout(300);await d.fill('#pvL','gas');await d.wait_for_timeout(200);ok('localiza por produto',await d.evaluate("[...document.querySelectorAll('#pvLs .pv-u')].every(e=>/gás/.test(e.innerText))&&document.querySelectorAll('#pvLs .pv-u').length>0"));await d.click('[data-k=p][data-v="30"]');await d.wait_for_timeout(200);await f(d,'cx4');ok('muda o período e mantém a busca',await d.input_value('#pvL')=='gas');await d.evaluate('closeModal()')
    await d.click('.aj-cab');await d.wait_for_timeout(200);await d.click('text=Me mostrar');await d.wait_for_timeout(600);cob=[]
    async def anda(k):
      q=0
      while await d.locator('#tour').count() and q<12:
        c=await d.evaluate("(()=>{const t=document.querySelector('#tour').getBoundingClientRect(),e=document.querySelector('.tour-alvo');if(!e)return 'sem alvo';const a=e.getBoundingClientRect(),x=Math.max(0,Math.min(t.right,a.right)-Math.max(t.left,a.left))*Math.max(0,Math.min(t.bottom,a.bottom)-Math.max(t.top,a.top)),v=Math.max(1,Math.min(a.width*a.height,innerWidth*innerHeight));return x/v>.45?'cobre '+Math.round(x/v*100):''})()")
        if c:cob.append((k,q+1,c))
        if q==4 and k=='pdv':await f(d,'cx5')
        q+=1;await d.click('#tour [data-gu=prox]');await d.wait_for_timeout(480)
      return q
    ok('Me mostrar do PDV anda até o fim',await anda('pdv')==8)
    n={}
    for k,js in [('caixa',"ui.cx.aba='contas';ui.cx.sel='m5';setView('caixa')"),('cozinha',"setView('cozinha')"),('garcom',"ui.gar.user='Ana';setView('garcom')")]+[(t,f"ui.pn.tab='{t}';ui.view='painel';SS.setItem('pc_dono','1');render()") for t in 'inicio pedidos relatorios cardapio estoque mesas celular clientes loja registro'.split()]:
      await d.evaluate(js);await d.wait_for_timeout(300);await d.evaluate(f"PCGuia.abre('{k}')");await d.wait_for_timeout(500);n[k]=await anda(k)
    ok('Me mostrar em todas as telas',all(n.values()) or n);ok('não cobre o que explica',not cob or cob);await d.evaluate("ui.pn.tab='relatorios';render()");await d.wait_for_timeout(300);ok('fechamento no relatório do dono',await d.locator('.cxr').count()==1);await d.locator('.cxr').scroll_into_view_if_needed();await f(d,'cx6')
    # robô: clica em cada botão visível de cada tela, em página nova, sem confirmar o que apaga
    await d.evaluate("window.print=()=>{};window.open=()=>null;HTMLAnchorElement.prototype.click=function(){}");tot=0;ne=len(er);mudo=[]
    for k,js in [('venda',"ui.cx.aba='venda';setView('caixa')"),('contas',"ui.cx.aba='contas';ui.cx.sel='m5';setView('caixa')"),('pedidos',"ui.cx.aba='pedidos';setView('caixa')"),('cozinha',"setView('cozinha')"),('garcom',"ui.gar.user='Ana';ui.gar.mesa=null;ui.gar.lancando=false;setView('garcom')")]+[(t,f"ui.pn.tab='{t}';ui.view='painel';SS.setItem('pc_dono','1');render()") for t in 'inicio pedidos relatorios cardapio estoque mesas celular clientes loja registro'.split()]:
      r=await d.evaluate("""async js=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),ir=()=>{closeModal();document.querySelectorAll('.irp').forEach(e=>e.remove());ui.atd.on=false;(0,eval)(js)};ir();await w(60);const n=[...document.querySelectorAll('#app button')].filter(e=>e.offsetParent).length;let c=0;const m=[];
        for(let i=0;i<Math.min(n,70);i++){ir();const b=[...document.querySelectorAll('#app button')].filter(e=>e.offsetParent)[i];if(!b||b.matches('[data-segure],[data-puxa]')||/TV|tela fechada|Avisar|ouvir|Som/i.test(b.textContent))continue;const a=document.querySelector('#app').innerHTML.length+'|'+document.querySelector('#modal').className+'|'+(document.querySelector('#toast')||{}).textContent;b.click();c++;await w(12)}return [c,m]}""",js);tot+=r[0]
    print('robô:',tot,'toques');ok('robô sem erro',len(er)==ne or er[ne:][:6])
    CT=open('../kit/contraste.js').read();await d.evaluate("closeModal();ui.cx.aba='venda';setView('caixa');PCGuia.abre('pdv')");await d.wait_for_timeout(700);ok('menu continua à vista na apresentação',await d.locator('#demo button[data-v=caixa]').is_visible());await d.evaluate("document.querySelector('[data-gu=fim]').click()")
    for T_,w,h in(('light',1366,768),('light',390,844),('dark',390,844)):
      l=await b.new_context(viewport={'width':w,'height':h},color_scheme=T_,locale='pt-BR',timezone_id='America/Bahia',storage_state=await d.context.storage_state(),reduced_motion='reduce',has_touch=w<900,is_mobile=w<900);g=await l.new_page();g.on('pageerror',lambda e:er.append(str(e)[:200]));await g.goto(B+'/barao-treino/#v=caixa');await g.wait_for_timeout(4500);await g.evaluate("document.querySelector('#hrin .in-x')?.click();ui.cx.aba='venda';setView('caixa')");await g.wait_for_timeout(500)
      ok(f'{T_} {w}: cabe na largura e toque de 44 px',await g.evaluate("(()=>{const r=e=>e.getBoundingClientRect(),v=[...document.querySelectorAll('.pdv button,.pdv input')].filter(e=>e.offsetParent);const x=v.filter(e=>r(e).height<43&&e.id!='pdvQ').map(e=>e.textContent.trim().slice(0,20)+' '+Math.round(r(e).height));const y=[...document.querySelectorAll('.pv-cp,.pv-s,.cxf,.aj-smart')].filter(e=>r(e).right>innerWidth+1).map(e=>e.className);return x.length+y.length?[...x,...y].join(' | '):true})()"));await f(g,f'cz-{T_}{w}')
      await g.evaluate("(document.querySelector('.pv-p[data-id=ba-agua]')||document.querySelector('.pv-p')).click()");await g.wait_for_timeout(300);await g.evaluate("closeModal();if(!ui.pdv.cart.length)ui.pdv.cart=[montaItem(S.produtos.find(p=>p.id==='ba-agua'),1)];render();document.querySelector('[data-pv=receber]').click()");await g.wait_for_timeout(500);await f(g,f'cr-{T_}{w}');await l.close()
    ok('sem erro',not er or er[:5]);await b.close()
asyncio.run(m())
'''
exec(cab+corpo.lstrip('\n'))
