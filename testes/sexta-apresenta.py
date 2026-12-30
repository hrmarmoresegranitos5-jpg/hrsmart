# Sexta-feira: apresentação narrada, link do cliente, conselheiro, memória, ver a tela e preços iguais aos da tabela oficial.
# Uso: python3 -m http.server 8765 e python3 testes/sexta-apresenta.py [pasta dos prints]
import sys, os, re, json, base64
from playwright.sync_api import sync_playwright
D = sys.argv[1] if len(sys.argv) > 1 else '/tmp/ap1'; os.makedirs(D, exist_ok=True); ruim = 0; U = 'http://localhost:8765/'
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:400])
doc = open('docs/PADRAO-ORCAMENTO-HR.md', encoding='utf-8').read(); NOME = {'barbearia': 'Barbearia', 'mercadinho': 'Mercadinho', 'padaria': 'Padaria', 'estudio': 'Estúdio de unhas', 'marmoraria': 'Marmoraria', 'celulares': 'Loja de celulares', 'atelie': 'Ateliê de costura', 'fotos': 'Fotos na nuvem', 'pedidocerto': 'Pedido Certo (lanchonete)'}
num = lambda t: float(t.replace('.', '').replace(',', '.'))
VOZ = """window.__fala=[];class U{constructor(t){this.text=t}};window.SpeechSynthesisUtterance=U;Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[],cancel(){},speak(u){__fala.push(u.text);if(window.__rapido)setTimeout(()=>u.onend&&u.onend(),60)}}});"""
def gemini(r):
    b = r.request.post_data_json; g.pedidos.append(b); f = any('inlineData' in p for c in b['contents'] for p in c['parts'])
    t = 'Clique em **Tentar de novo**. É só um aviso.\n\n- Depois feche a janela' if f else 'Cobre R$ 99,90 por mês. É o valor da tabela.\n\n1. Mostre a agenda\n2. <img src=x onerror=window.__xss=1> Combine o dia'
    r.fulfill(json={'candidates': [{'content': {'parts': [{'text': t}]}, 'groundingMetadata': {'groundingChunks': [{'web': {'uri': 'https://exemplo.com', 'title': 'exemplo.com'}}, {'web': {'uri': 'javascript:alert(1)', 'title': 'x'}}]}}]})
with sync_playwright() as p:
    b = p.chromium.launch()
    def nova(w, h, tema='dark', antes=''):
        global g
        c = b.new_context(viewport={'width': w, 'height': h}, color_scheme=tema, locale='pt-BR', service_workers='block', device_scale_factor=2 if w < 900 else 1); c.add_init_script(VOZ + antes)
        c.route('**/voz/lista.json', lambda r: r.fulfill(json=[]))   # sem gravação, para andar rápido; a voz gravada é conferida em sexta-voz.py
        c.route('**/fonts.g*/**', lambda r: r.abort()); c.route('**/generativelanguage.googleapis.com/**', gemini)
        c.route('https://raw.githubusercontent.com/**', lambda r: r.fulfill(body=open('docs/' + r.request.url.split('/')[-1], encoding='utf-8').read(), content_type='text/plain', headers={'Access-Control-Allow-Origin': '*'}))
        c.route('http://127.0.0.1:7457/**', lambda r: r.fulfill(json={'ok': True, 'versao': 2, 'pc': 'NOTE', 'programas': [], 'pastas': [], 'imagem': base64.b64encode(b'x').decode(), 'arquivos': [{'id': 'a1', 'nome': 'Orçamento.pdf', 'pasta': 'Documents', 'data': '01/12/2026'}]}, headers={'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*'}))
        g = c.new_page(); g.er = []; g.pedidos = []; g.on('pageerror', lambda e: g.er.append(str(e))); g.on('response', lambda r: r.status == 404 and g.er.append('404 ' + r.url)); return g
    g = nova(390, 844); g.goto(U + 'sexta/apresentar.html?s=barbearia'); sis = g.evaluate("import('./js/apresenta-dados.js?v=1').then(m=>Object.fromEntries(Object.entries(m.SISTEMAS).map(([k,s])=>[k,s.preco])))")
    for k, pr in sis.items():
        if not pr: continue
        l = [x for x in doc.split('\n') if x.startswith(f'| {NOME[k]} |')][0]; ok(f'preço de {k} igual ao da tabela', [num(x) for x in re.findall(r'R\$ ([\d.,]*\d)', l)[:3]] == pr, (l, pr))
    achou = g.evaluate("import('./js/apresenta-dados.js?v=1').then(m=>['sistema da barbearia','pra um bar','estúdio de unhas','loja de iphone','marmoraria','foguete'].map(m.acharSistema))"); ok('entende o nome falado', achou == ['barbearia', 'pedidocerto', 'estudio', 'celulares', 'marmoraria', ''], achou); g.context.close()
    for nome, w, h in (('celular', 390, 844), ('estreito', 360, 640), ('notebook', 1366, 768)):
        g = nova(w, h); g.goto(U + 'sexta/apresentar.html?s=barbearia&preco=1&loja=' + 'Barbearia%20do%20%3Cb%3EZ%C3%A9'); g.wait_for_timeout(400); g.screenshot(path=f'{D}/{nome}-link.png'); g.click('#go'); total = g.locator('.ap-bar i').count(); ok(f'{nome}: {total} cenas', total == 8)
        for i in range(total):
            g.wait_for_timeout(1100 if i != 1 else 3600); g.screenshot(path=f'{D}/{nome}-{i}.png')
            r = g.evaluate("""()=>{const v=document.querySelector('.ap-palco').getBoundingClientRect(),f=document.querySelector('.ap footer').getBoundingClientRect();return{lados:document.querySelector('.ap').scrollWidth<=innerWidth,corta:[...document.querySelectorAll('.ap-palco h2,.ap-palco li,.ap-palco dd,.ap-palco strong,.ap-palco button,.ap-palco figure')].filter(e=>{const r=e.getBoundingClientRect();return r.bottom>v.bottom+2||r.top<v.top-2||r.right>innerWidth+1}).map(e=>e.tagName+e.textContent.slice(0,20)),pe:f.bottom<=innerHeight+1,nuc:document.querySelector('.ap-nuc').getBoundingClientRect().bottom<=innerHeight+1&&document.querySelector('.ap-nuc canvas').clientWidth<innerWidth,img:[...document.querySelectorAll('.ap-palco img')].every(i=>i.naturalWidth>0)}}""")
            ok(f'{nome}: cena {i} inteira na tela', r['lados'] and not r['corta'] and r['pe'] and r['img'] and r['nuc'], r)
            if i < total - 1: g.keyboard.press('ArrowRight')
        ok(f'{nome}: nome da loja é só texto', '<b>Zé' in g.evaluate("document.querySelector('#para').textContent")); g.keyboard.press('Escape'); ok(f'{nome}: Esc fecha', g.locator('.ap').count() == 0); ok(f'{nome}: sem erro', not g.er, g.er); g.context.close()
    for k in sis:
        g = nova(390, 844, antes='window.__rapido=1;'); g.goto(U + f'sexta/apresentar.html?s={k}'); g.click('#go'); g.wait_for_function("document.querySelector('.ap-palco').dataset.tipo==='fim'", timeout=15000); ok(f'{k}: passa sozinha até o fim', not g.er, g.er); g.context.close()
    # dentro do painel, no notebook
    g = nova(1366, 768, antes="localStorage.sx_ia_chave='';localStorage.sx_aj_tok='t';"); g.goto(U + 'painel/index.html?demo'); g.wait_for_selector('#sxBola', timeout=15000); g.click('#sxBola'); f = g.frame_locator('#sxCaixa iframe'); f.locator('#txt').wait_for(timeout=15000)
    def diz(t, q=1500): f.locator('#txt').fill(t); f.locator('#txt').press('Enter'); g.wait_for_timeout(q)
    diz('Apresenta o sistema da padaria para a Padaria Pão Quente'); q = [x for x in g.frames if '/sexta/' in x.url][0]; ok('apresentação ocupa a tela toda do painel', q.evaluate('innerWidth') == 1366, q.evaluate('innerWidth')); ok('com o nome da loja', 'Padaria Pão Quente' in q.evaluate("document.querySelector('.ap-capa p').textContent")); ok('aviso com nome de cliente não aparece na apresentação', g.evaluate("!document.querySelector('#hrav')||getComputedStyle(document.querySelector('#hrav')).visibility==='hidden'")); g.screenshot(path=f'{D}/painel-apresenta.png')
    q.evaluate("document.querySelector('[data-ap=sair]').click()"); g.wait_for_timeout(500); ok('volta ao tamanho normal', q.evaluate('innerWidth') < 500); ok('sobra o cartão com o link', f.locator('[data-act=apCopiar]').count() == 1)
    diz('Quanto custa o sistema de barbearia?', 2500); ok('sem IA, responde com o manual', 'Tabela' in f.locator('.msg.sx .texto').last.inner_text(), f.locator('.msg.sx').last.inner_text())
    diz('Lembra que eu gosto de fechar venda na sexta'); ok('memória', 'fechar venda' in q.evaluate('localStorage.sx_memoria_demo')); diz('Lembra que minha senha é 1234'); ok('não guarda senha', '1234' not in q.evaluate('localStorage.sx_memoria_demo'))
    diz('Desliga o notebook'); ok('desligar pede o sim', f.locator('.conf-b [data-act=sim]').count() == 1); diz('não')
    ok('painel sem erro', not g.er, g.er); g.context.close()
    # com IA (respostas de mentira)
    g = nova(390, 844, antes="localStorage.sx_ia_chave='k';localStorage.sx_aj_tok='t';"); g.goto(U + 'sexta/?demo'); g.wait_for_selector('#txt'); g.wait_for_timeout(800)
    def fer(n, a): return g.evaluate("([n,a])=>window.sxRodar(n,a)", [n, a])
    r = fer('conselheiro', {'pergunta': 'Quanto cobrar pelo sistema de barbearia?'}); b0 = g.pedidos[-1]; ok('conselheiro leva o manual de preços e pesquisa', 'R$ 99,90' in b0['systemInstruction']['parts'][0]['text'] and b0['tools'] == [{'google_search': {}}], b0); ok('fala só o começo', r['fala'].startswith('Cobre R$ 99,90') and 'Mostre' not in r['fala'], r['fala'])
    ok('resposta e fonte são só texto', not g.evaluate('window.__xss') and g.locator('.fontes a').count() == 1); g.screenshot(path=f'{D}/conselheiro.png')
    fer('ver_tela_do_pc', {'duvida': 'Que erro é esse?'}); ok('olhar a tela pede o sim antes', not any('inlineData' in json.dumps(x) for x in g.pedidos)); g.click('[data-act=sim]'); g.wait_for_timeout(1200); ok('depois do sim, olha e explica', any('inlineData' in json.dumps(x) for x in g.pedidos) and 'Tentar de novo' in g.locator('.texto').last.inner_text())
    ok('manda apresentação só com sim', 'aguardando_confirmacao' in fer('enviar_apresentacao', {'sistema': 'barbearia', 'para': 'Mercadinho Boa Compra'})); g.wait_for_timeout(300); g.screenshot(path=f'{D}/enviar.png'); ok('IA sem erro', not g.er, g.er); b.close()
print('problemas:', ruim); sys.exit(bool(ruim))
