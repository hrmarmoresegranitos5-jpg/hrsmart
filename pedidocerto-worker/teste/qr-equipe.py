# QR da mesa lido num celular que já está ligado como dono ou equipe: abre só o cardápio, o pedido chega no caixa e dá para voltar. Antes: como em dono-gmail.py. Uso: python3 teste/qr-equipe.py [pasta]
s=open('teste/dono-gmail.py').read();j=s.index('\nasync def m():\n');exec(s[:j]);cab=s[j:s.index("    x=await ap(K['bom']);await x.goto")]
corpo='''
    d=await ap(K['ruim'],390,844);await d.goto(B+'/barao-treino/dono');await d.click('#g');await d.wait_for_url('**/barao-treino/?instalar*',timeout=20000);await d.wait_for_timeout(5000);cod=await d.evaluate("(S.mesas.find(m=>m.n===5)||{}).codigo");n=await d.evaluate("S.pedidos.length")
    ok('dono: o menu da equipe aparece no sistema',await d.locator('#demo').is_visible());q=await d.context.new_page();q.on('pageerror',lambda e:er.append(str(e)[:200]));await q.goto(B+'/barao-treino/m/'+cod);await q.wait_for_timeout(4500);await f(q,'qr1')
    ok('QR da mesa: só o cardápio, sem menu, avisos nem convite',await q.evaluate("ui.view==='cliente'&&SO_CARDAPIO&&!document.querySelector('#exQ')&&!document.querySelector('#hrin')&&getComputedStyle(document.querySelector('#demo')).display==='none'") and 'Mesa 5' in await q.inner_text('body'))
    await q.reload();await q.wait_for_timeout(3000);ok('recarregou: continua como cliente',not await q.locator('#demo').is_visible());await q.evaluate("setView('caixa')");ok('não abre o caixa por aqui',await q.evaluate("ui.view")=='cliente')
    await q.evaluate("ui.cli.cart=[montaItem(S.produtos.find(p=>p.id==='ba-agua'),2)];render()");await q.wait_for_timeout(300);await f(q,'qr2');await q.click('.cartbar button');await q.wait_for_timeout(500);await f(q,'qr3');b1=q.locator('#mbox button:visible').filter(has_text=re.compile('Enviar|Pedir|Confirmar'));await b1.last.click();await q.wait_for_timeout(600);await q.click('#mbox button:has-text("Pedir na conta da mesa")')
    await q.wait_for_timeout(2500);await f(q,'qr5');ok('o pedido do cliente chega no sistema',await d.evaluate("S.pedidos.some(p=>p.mesa===5&&p.origem==='cliente'&&p.itens.some(i=>i.pid==='ba-agua'&&i.qtd===2))"))
    await q.evaluate("closeModal()");b_=q.locator('text=Voltar para a equipe');ok('tem como voltar',await b_.count()==1);await b_.scroll_into_view_if_needed();await f(q,'qr4');await b_.click();await q.wait_for_timeout(3500);ok('voltou para a equipe',await q.locator('#demo').is_visible())
    z=await ap(K['bom'],390,844);await z.goto(B+'/barao-treino/m/'+cod);await z.wait_for_timeout(3500);ok('cliente de verdade: sem menu, sem voltar e sem dados da loja',not await z.locator('#demo').is_visible() and await z.locator('text=Voltar para a equipe').count()==0 and await z.evaluate("!PC.equipe&&!(S.vendas||[]).length&&!(S.garcons||[]).some(g=>g.pin||g.pinH)"))
    ok('sem erro',not er or er[:5]);await b.close()
asyncio.run(m())
'''
import re
exec(cab+corpo.lstrip('\n'))
