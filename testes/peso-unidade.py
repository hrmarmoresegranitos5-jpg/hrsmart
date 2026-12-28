# Padaria/mercadinho: produto por unidade, por peso ou dos dois jeitos (chaves "Como vende"); lista da busca com fundo fechado.
# Uso, na raiz: python3 -m http.server 8765 e python3 testes/peso-unidade.py [pasta dos prints]
import sys
from playwright.sync_api import sync_playwright
U='http://localhost:8765/mercadinho/index.html?demo&tipo=padaria&loja=Padaria%20Modelo'; ruim=0; P=sys.argv[1] if len(sys.argv)>1 else ''
def diz(ok,*a):
    global ruim; ruim+=not ok; print('ok  ' if ok else 'ERRO',*a)
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h,cs in ((1366,768,'light'),(390,844,'dark')):
        cel=w<500; n='celular' if cel else 'notebook'
        c=b.new_context(viewport={'width':w,'height':h},service_workers='block',is_mobile=cel,has_touch=cel,color_scheme=cs,timezone_id='America/Bahia'); c.add_init_script("localStorage.setItem('mc_vivo','0')"); g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200]))
        g.route('**/js/app.js*',lambda r:r.fulfill(content_type='text/javascript',body=open('mercadinho/js/app.js').read()+'\n;VIVO._ini=true;window.T={S,caixaRapido,adicionar,adicionarBalanca,editarProduto,somaPorProduto,irPara:x=>{S.pagina=x;montarShell()},fecharTudo,API,DB,renderCarrinho,totalCarrinho};'))
        foto=lambda x:P and g.screenshot(path=f'{P}/{n}-{x}.png')
        g.goto(U); g.wait_for_timeout(2500); g.click('text=Entrar e testar'); g.wait_for_timeout(3500)
        g.evaluate("T.S.tour=null;document.querySelector('#tour')?.remove();T.fecharTudo();T.irPara('vender');0"); g.wait_for_timeout(900)
        J=lambda x:g.evaluate(f"(()=>{{const q=T.S.produtos.find(x=>x.nome==='Pão de queijo');return {x}}})()")
        rap=lambda:g.click('.rap[title="Pão de queijo"]')
        zera=lambda:g.evaluate("T.S.carrinho=[];T.renderCarrinho();0")
        # busca não mistura com o que está atrás
        g.fill('.scan input, #scan','caf') if g.locator('.scan input, #scan').count() else None; g.wait_for_timeout(300)
        bg=g.evaluate("getComputedStyle(document.querySelector('#sugest')).backgroundColor"); diz(g.is_visible('#sugest') and '/' not in bg and 'rgba' not in bg and 'transparent' not in bg,n,'lista da busca com fundo fechado',bg)
        diz(g.evaluate("(()=>{const r=document.querySelector('#sugest button').getBoundingClientRect();return !!document.elementFromPoint(r.x+r.width/2,r.y+r.height/2).closest('#sugest')})()"),n,'lista da busca por cima'); foto('busca')
        g.keyboard.press('Escape'); g.fill('.scan input, #scan',''); g.wait_for_timeout(200); zera()
        # dos dois jeitos
        rap(); g.wait_for_selector('[data-q="10"]'); g.wait_for_timeout(400); foto('caixa'); diz(not g.evaluate("[...document.querySelectorAll('.dz-esc *')].some(e=>e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline'&&e.tagName!=='INPUT')"),n,'janela cabe na tela')
        g.click('[data-q="10"]'); g.wait_for_timeout(200); i=g.evaluate('T.S.carrinho'); diz(len(i)==1 and i[0]['total']==25 and i[0]['unidade']=='un' and i[0]['qtd']==10,n,'10 unidades = R$ 25,00')
        rap(); g.click('[data-pm="peso"]'); g.fill('#psI','350'); diz('13,97' in g.inner_text('#psR'),n,'mostra o valor do peso'); g.click('[data-ps]'); g.wait_for_timeout(200)
        i=g.evaluate('T.S.carrinho'); diz(len(i)==2 and i[1]['total']==13.97 and i[1]['unidade']=='kg',n,'350 g = R$ 13,97, em linha separada')
        rap(); g.click('[data-q="2"]'); g.wait_for_timeout(200); i=g.evaluate('T.S.carrinho'); diz(len(i)==2 and i[0]['qtd']==12,n,'mais 2 somam na linha de unidade')
        diz(abs(list(g.evaluate('T.somaPorProduto(T.S.carrinho,1)').values())[0]-.95)<.0001,n,'estoque baixa 0,950 kg (12 x 50 g + 350 g)'); foto('venda')
        zera(); g.evaluate("(()=>{const q=T.S.produtos.find(x=>x.nome==='Pão de queijo');T.adicionarBalanca({p:q,valor:7.98});T.adicionar(q,3)})()"); g.wait_for_timeout(200); i=g.evaluate('T.S.carrinho'); diz(i[0]['qtd']==.2 and i[0]['total']==7.98 and i[1]['total']==7.5,n,'etiqueta da balança e 3* seguem certos',[(x['qtd'],x['total']) for x in i]); zera()
        # valor da balança: digita só o preço, o sistema acha o peso
        g.evaluate("localStorage.removeItem(Object.keys(localStorage).find(k=>k.includes('jeito_peso')))"); mort=lambda:(g.click('.rap[title="Mortadela fatiada"]'),g.wait_for_selector('#psI'),g.wait_for_timeout(350))
        mort(); diz(g.get_attribute('[data-pm="valor"]','aria-checked')=='true',n,'padaria já abre no valor'); g.fill('#psI','8,72'); diz('0,350 kg' in g.inner_text('#psR'),n,g.inner_text('#psR')); foto('valor'); g.keyboard.press('Enter'); g.wait_for_timeout(250)
        i=g.evaluate('T.S.carrinho'); diz(i[0]['total']==8.72 and i[0]['qtd']==.35 and i[0]['por_valor'],n,'cobra R$ 8,72 e baixa 0,350 kg')
        mort(); g.fill('#psI','10'); g.keyboard.press('Enter'); g.wait_for_timeout(250); i=g.evaluate('T.S.carrinho'); diz(i[1]['total']==10 and i[1]['qtd']==.402,n,'R$ 10,00 cravado, sem mudar centavo')
        mort(); g.fill('#psI','872'); g.keyboard.press('Enter'); diz(len(g.evaluate('T.S.carrinho'))==2 and g.locator('#psR [data-v]').count()==2,n,'esqueceu a vírgula: pergunta'); foto('virgula'); g.click('#psR [data-v="8.72"]'); g.wait_for_timeout(250); diz(g.evaluate('T.S.carrinho[2].total')==8.72,n,'escolheu R$ 8,72')
        g.click('.item >> nth=1'); g.wait_for_timeout(300); g.fill('#f_qtd','12'); g.click('.modal [data-ok]'); g.wait_for_timeout(300); i=g.evaluate('T.S.carrinho'); diz(i[1]['total']==12 and i[1]['qtd']==.482,n,'corrigir o item também é pelo valor')
        mort(); g.click('[data-pm="peso"]'); g.click('.modal .x, .modal>header button'); mort(); diz(g.get_attribute('[data-pm="peso"]','aria-checked')=='true',n,'lembra o último jeito'); g.click('[data-pm="valor"]')
        g.click('#psComo'); g.wait_for_timeout(250); foto('dica'); g.click('#psVer'); g.wait_for_timeout(400); zera(); g.evaluate("T.S.produtos.find(x=>x.nome==='Biscoito caseiro').codigo_balanca=null"); g.click('.modal [data-f]'); g.evaluate("T.caixaRapido();0"); g.wait_for_timeout(300); diz('de 4 produtos' in g.inner_text('#cxR'),n,'passo a passo abre'); diz(not g.evaluate("[...document.querySelectorAll('#cxR .bt')].some(e=>e.scrollWidth>e.clientWidth+2||e.getBoundingClientRect().right>innerWidth)"),n,'botões do passo a passo cabem'); foto('rapido')
        g.evaluate('T.S.fiscalAte=Date.now()+9e6;0'); g.click('#cxNum'); g.wait_for_timeout(900); diz('4 de 4' in g.inner_text('#cxR') and g.evaluate("new Set(T.S.produtos.filter(x=>x.codigo_balanca).map(x=>+x.codigo_balanca)).size")==4,n,'deu número sem repetir')
        g.click('#cxS'); diz('Leu certo' in g.inner_text('#cxTr') and '0,350 kg' in g.inner_text('#cxTr'),n,g.inner_text('#cxTr')); foto('etiqueta'); g.fill('#cxT','789'); g.keyboard.press('Enter'); diz('13 números' in g.inner_text('#cxTr') and not g.evaluate('T.S.carrinho.length'),n,'explica o erro e não entra na venda'); g.evaluate('T.fecharTudo();0')
        abre=lambda nome:(g.evaluate(f"void T.editarProduto(T.S.produtos.find(x=>x.nome==='{nome}'))"),g.wait_for_selector('#mvUn'),g.wait_for_timeout(400))
        salva=lambda:(g.click('.modal [data-ok]'),g.wait_for_timeout(600))
        LIMPO="JSON.stringify(Object.fromEntries(['unidade','preco_venda','preco_custo','estoque','estoque_min','preco_dz','kg_dz','codigo','codigo_balanca'].map(k=>[k,x[k]||null])))"
        for nome in ('Pão francês','Mortadela fatiada','Pão de queijo','Coxinha'):
            f=f"(()=>{{const x=T.S.produtos.find(x=>x.nome==='{nome}');return {LIMPO}+[!!x.dois_modos,x.preco_alt||0,x.kg_un||0]}})()"; a=g.evaluate(f); abre(nome); salva(); d=g.evaluate(f); diz(a==d,n,'abrir e salvar não muda nada:',nome,'' if a==d else (a,d))
        # desliga o peso: tudo passa para unidade
        e0=J('q.estoque'); m0=J('q.estoque_min'); abre('Pão de queijo'); g.locator('.modo-v').scroll_into_view_if_needed(); foto('cadastro')
        g.click('label:has(#mvKg)'); g.wait_for_timeout(200); diz(not g.is_visible('#f_preco_kg') and 'O estoque passa sozinho' in g.inner_text('#mvTx'),n,g.inner_text('#mvTx')); foto('so-unidade')
        g.click('label:has(#mvUn)'); g.wait_for_timeout(200); diz(g.is_checked('#mvKg') and not g.is_checked('#mvUn'),n,'nunca fica sem nenhum jeito'); g.click('label:has(#mvUn)'); g.click('label:has(#mvKg)'); salva()
        diz(J("q.unidade")=='un' and J('q.preco_venda')==2.5 and J('q.estoque')==round(e0/.05) and J('q.estoque_min')==round(m0/.05,3) and J('q.preco_custo')==1.1 and J('q.preco_alt')==39.9,n,'só unidade: estoque',e0,'kg virou',J('q.estoque'),'un, custo e mínimo junto')
        diz(list(g.evaluate("(()=>{const q=T.S.produtos.find(x=>x.nome==='Pão de queijo');return T.somaPorProduto([{produto_id:q.id,unidade:'kg',qtd:.5}],1)})()").values())[0]==10,n,'cancelar venda antiga de 0,500 kg devolve 10 un')
        g.evaluate("T.irPara('vender');0"); g.wait_for_timeout(600); rap(); g.wait_for_timeout(300); diz(g.is_visible('#qOutra') and not g.locator('#psI').count(),n,'caixa pergunta só a quantidade'); g.click('[data-q="5"]'); g.wait_for_timeout(200); diz(g.evaluate('T.totalCarrinho()')==12.5,n,'5 = R$ 12,50'); zera()
        # só peso
        abre('Pão de queijo'); g.click('label:has(#mvKg)'); g.click('label:has(#mvUn)'); g.wait_for_timeout(100); diz(g.input_value('#f_preco_kg')=='39,90',n,'preço do quilo voltou guardado'); salva()
        diz(J('q.unidade')=='kg' and abs(J('q.estoque')-e0)<.03 and J('q.preco_venda')==39.9 and J('q.preco_custo')==22,n,'só peso: volta para',J('q.estoque'),'kg'); g.evaluate("T.irPara('vender');0"); g.wait_for_timeout(600); rap(); g.wait_for_timeout(300); diz(g.is_visible('#psI') and not g.locator('[data-q]').count(),n,'caixa pede só valor ou peso'); g.keyboard.press('Escape'); g.evaluate('T.fecharTudo();0')
        # unidade que passa a vender por peso também: exige quanto pesa
        abre('Pão francês'); g.click('label:has(#mvKg)'); g.fill('#f_preco_kg','16,90'); g.click('.modal [data-ok]'); g.wait_for_timeout(300); diz(g.is_visible('#f_kg_un'),n,'pede quanto pesa 1 unidade'); g.fill('#f_kg_un','50'); salva()
        diz(g.evaluate("(()=>{const q=T.S.produtos.find(x=>x.nome==='Pão francês'),s=T.somaPorProduto([{produto_id:q.id,unidade:'kg',qtd:.5}],1)[q.id];return q.unidade==='un'&&q.dois_modos&&s===10})()"),n,'pão francês: 0,500 kg baixa 10 pães')
        for pg in ('produtos','relatorios','producao','comandas'): g.evaluate(f"T.irPara('{pg}');0"); g.wait_for_timeout(700)
        if not cel:
            g.evaluate("localStorage.setItem('mc_pdv','1');T.irPara('vender');0"); g.wait_for_timeout(900); g.fill('.scan input, #scan','pao'); g.wait_for_timeout(400); foto('pdv')
        diz(not er,n,'sem erro',er[:3]); c.close()
    # caixa em tela cheia no notebook (foto do Hangel, 28/12): a lista da venda nunca some nem corta o item de cima; atalhos numa linha
    for w,h in ((1366,768),(1366,680),(1280,630),(1536,740),(1093,560),(1920,950)):
        c=b.new_context(viewport={'width':w,'height':h},service_workers='block',color_scheme='dark' if w==1536 else 'light',timezone_id='America/Bahia'); c.add_init_script("localStorage.setItem('mc_vivo','0')"); g=c.new_page(); n=f'PDV {w}x{h}'
        g.route('**/js/app.js*',lambda r:r.fulfill(content_type='text/javascript',body=open('mercadinho/js/app.js').read()+'\n;VIVO._ini=true;window.T={S,adicionar,irPara:x=>{S.pagina=x;montarShell()},fecharTudo};'))
        g.goto(U); g.wait_for_timeout(2000); g.click('text=Entrar e testar'); g.wait_for_timeout(3000)
        g.evaluate("T.S.tour=null;document.querySelector('#tour')?.remove();T.fecharTudo();localStorage.setItem('mc_pdv','1');T.irPara('vender');0"); g.wait_for_timeout(700)
        poe=lambda l:(g.evaluate("l=>l.forEach(n=>T.adicionar(T.S.produtos.find(x=>x.nome===n),1))",l),g.wait_for_timeout(700))
        V="""()=>{const L=document.querySelector('#itens'),R=L.getBoundingClientRect(),i=[...L.querySelectorAll('.item')].map(e=>e.getBoundingClientRect()),v=i.filter(r=>r.bottom>R.top+2&&r.top<R.bottom-2);return {inteiros:v.filter(r=>r.top>=R.top-1&&r.bottom<=R.bottom+1).length,cima:Math.round(v[0].top-R.top),ultimo:i.at(-1).bottom<=R.bottom+1,tecla:Math.max(...[...document.querySelectorAll('.pdvk button')].map(e=>e.offsetHeight)),fora:[...document.querySelectorAll('.pdvk button')].some(e=>e.scrollWidth>e.clientWidth+1)||document.documentElement.scrollWidth>innerWidth}}"""
        poe(['Pão francês','Café expresso']); r=g.evaluate(V); diz(r['inteiros']==2 and r['tecla']<=46 and not r['fora'],n,'2 itens inteiros e atalhos finos',r)
        poe(['Coxinha','Pastel de carne','Esfiha de carne','Sonho de creme','Rosca de coco','Pão doce','Bolo de milho inteiro']); r=g.evaluate(V); diz(r['inteiros']>=3 and r['cima']>=0 and r['ultimo'],n,'venda cheia: item de cima inteiro e o último à vista',r); P and g.screenshot(path=f'{P}/pdv-{w}x{h}.png'); c.close()
    # pagamento no Pix: tela virada para o caixa, então sem QR ocupando a tela e com o botão de confirmar sempre à vista
    for w,h,cs in ((1366,680,'light'),(1280,630,'light'),(390,844,'dark')):
        c=b.new_context(viewport={'width':w,'height':h},service_workers='block',color_scheme=cs,is_mobile=w<500,has_touch=w<500,timezone_id='America/Bahia'); c.add_init_script("sessionStorage.setItem('mc_convite','1')"); g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200])); n=f'Pix {w}x{h}'
        g.route('**/js/app.js*',lambda r:r.fulfill(content_type='text/javascript',body=open('mercadinho/js/app.js').read()+'\n;VIVO._ini=true;window.T={S,adicionar,placaPix};'))
        g.goto(U); g.wait_for_timeout(2000); g.click('text=Entrar e testar'); g.wait_for_selector('#scan'); g.wait_for_timeout(1200); g.evaluate("T.adicionar(T.S.produtos.find(x=>x.nome==='Pão francês'),50)"); g.click('#btFin'); g.wait_for_selector('.forma'); g.click('.forma[data-f="pix"]'); g.wait_for_timeout(500)
        diz(bool(g.locator('.pix-img').count())==(w<500) and 'Recebi' in g.inner_text('#btAddPg'),n,'já abre no jeito da loja, sem escolher nada',g.inner_text('.pix-c b >> nth=0'))
        diz(g.evaluate("(()=>{const r=document.querySelector('#btAddPg').getBoundingClientRect();return r.bottom<=innerHeight&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('#btAddPg')!=null})()") or w<500,n,'botão de confirmar à vista'); P and g.screenshot(path=f'{P}/pix-{w}.png')
        g.click('[data-px="muda"]'); g.wait_for_timeout(500); P and g.screenshot(path=f'{P}/pix-jeitos-{w}.png')
        g.evaluate("window.__h='';const o=document.body.appendChild.bind(document.body);document.body.appendChild=x=>{const r=o(x);if(x.tagName==='IFRAME'){x.contentWindow.print=()=>{};setTimeout(()=>{window.__h=x.contentDocument.body.innerText+'|'+!!x.contentDocument.querySelector('svg')},150)}return r};0"); g.click('[data-pl]'); g.wait_for_timeout(500); diz('Pague com Pix' in g.evaluate('__h') and 'Padaria Modelo' in g.evaluate('__h') and '|true' in g.evaluate('__h'),n,'placa do balcão sai com o QR')
        g.click('[data-j="maquina"]'); g.wait_for_timeout(400); diz('maquininha' in g.inner_text('.pix-c') and not g.locator('.pix-img').count(),n,'maquininha:',g.inner_text('.pix-c p'))
        g.click('[data-px="muda"]'); g.click('[data-j="papel"]'); g.wait_for_timeout(400); diz('Imprimir o QR' in g.inner_text('#btAddPg'),n,'papel: primeiro imprime'); g.evaluate("window.print=()=>{window.__imp=(window.__imp||0)+1};0"); g.click('#btAddPg'); g.wait_for_timeout(500); diz('Recebi o Pix' in g.inner_text('#btAddPg') and g.locator('.forma').count()>0,n,'depois pede a confirmação, sem fechar a venda antes')
        g.click('[data-px="muda"]'); g.click('[data-j="placa"]'); g.wait_for_timeout(300); g.keyboard.press('Enter'); g.wait_for_timeout(1500); u=g.evaluate('T.S.ultimaVenda'); diz(bool(u) and u['total']==40 and u['pagamentos'][0]['forma']=='pix' and not g.evaluate('T.S.carrinho.length'),n,'Recebi o Pix fecha a venda num toque')
        g.evaluate("document.querySelectorAll('.fundo').forEach(e=>e.remove())"); g.reload(); g.wait_for_selector('#scan'); g.wait_for_timeout(1200); g.evaluate("T.S.loja={...T.S.loja,pix:''};T.adicionar(T.S.produtos.find(x=>x.nome==='Pão francês'),10)"); g.click('#btFin'); g.wait_for_selector('.forma'); g.click('.forma[data-f="pix"]'); g.wait_for_timeout(300); diz('maquininha' in g.inner_text('.pix-c'),n,'loja sem chave Pix: funciona pela maquininha')
        diz(not er,n,'sem erro',er[:2]); c.close()
    b.close()
print('Tudo certo' if not ruim else f'{ruim} erro(s)'); sys.exit(bool(ruim))
