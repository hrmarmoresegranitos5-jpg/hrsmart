# Caixa: som ao pôr, tirar e fechar a venda, botão de som, notas rápidas, categorias numa linha e impressão sem abrir outra janela (pedido do Hangel, 29/12/2026). python3 teste/pdv-som.py [pasta]
s=open('teste/dono-gmail.py').read();j=s.index('\nasync def m():\n');exec(s[:j]);cab=s[j:s.index("    x=await ap(K['bom']);await x.goto")]
corpo='''
    d=await ap(K['ruim'],1366,650);await d.goto(B+'/barao-treino/dono');await d.click('#g');await d.wait_for_url('**/barao-treino/?instalar*',timeout=20000);await d.wait_for_timeout(5000);J=d.evaluate
    await J("()=>{document.querySelector('#hrin .in-x')?.click();document.querySelector('#exQ [data-x=para]')?.click();setView('caixa')}");await d.wait_for_timeout(900);SO="(window._somPdv||[]).join()"
    ok('abrir não toca',await J(SO)=='');await d.locator('.pv-p[data-id=ba-agua], .pv-p').nth(1).click();await d.wait_for_timeout(300);
    if await d.locator('#mbox .qtdrow').count(): await d.evaluate("closeModal()")
    await d.fill('#pdvQ','agua mineral');await d.press('#pdvQ','Enter');await d.wait_for_timeout(300);r=await J(SO);ok('pôr produto toca',r.endswith('mais') or r);await J("window._somPdv=[]")
    await d.click('[data-pv=soma] >> nth=0');await d.click('[data-pv=menos] >> nth=0');await d.wait_for_timeout(200);r=await J(SO);ok('mais e menos tocam diferente',r=='mais,menos' or r);await J("render();render()");ok('redesenhar não toca',await J(SO)=='mais,menos')
    await d.click('[data-pv=som]');await J("window._somPdv=[]");await d.click('[data-pv=soma] >> nth=0');ok('desligado fica mudo',await J(SO)=='' and await d.get_attribute('[data-pv=som]','aria-pressed')=='false');await d.click('[data-pv=som]');ok('ligou de volta',await J(SO)=='mais')
    ok('categorias numa linha só',await J("(()=>{const y=[...document.querySelectorAll('.pv-c .chip')].map(e=>Math.round(e.getBoundingClientRect().top));return new Set(y).size===1})()"));await d.click('.pv-s1 >> nth=1');await d.wait_for_timeout(700);await d.click('.pv-c .chip:last-child');await d.wait_for_timeout(300);ok('última categoria à vista',await J("(()=>{const a=document.querySelector('.pv-c .on').getBoundingClientRect(),c=document.querySelector('.pv-c').getBoundingClientRect();return a.right<=c.right+1&&a.left>=c.left})()"))
    await d.keyboard.press('F2');await d.wait_for_timeout(400);ok('receber inteiro na tela',await J("(()=>{const m=document.querySelector('#mbox');return m.scrollHeight<=m.clientHeight+1})()"));await d.locator('.pv-nt').last.click();await d.wait_for_timeout(200);r=await d.inner_text('#pvTr');ok('nota rápida mostra o troco','Troco' in r or r);await J("window._somPdv=[]");await d.keyboard.press('F1');await d.wait_for_timeout(800);r=await J(SO);ok('venda fechada toca uma vez',r=='fim' or r)
    n=len(d.context.pages);await J("window._imp=0;const o=HTMLIFrameElement.prototype;0");await d.click('[data-pv=cupom]');await d.wait_for_timeout(500);ok('imprime sem abrir outra janela',len(d.context.pages)==n and await J("/TOTAL/.test(document.querySelector('#impQ').contentDocument.body.innerText)"));ok('sem erro',not er or er[:4]);await b.close()
asyncio.run(m())
'''
exec(cab+corpo.lstrip('\n'))
