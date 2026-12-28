# Comissão fora do lugar público, Gmail do dono fora da página, cópia dos dados e link de privacidade. Servidor na raiz, porta 8765. Uso: python3 testes/barbearia-privacidade.py [pasta dos prints]
import sys, re, json
from playwright.sync_api import sync_playwright
P = sys.argv[1] if len(sys.argv) > 1 else '/tmp/s'; B = 'http://localhost:8765/barbearia/'; mal = 0
def ok(n, c, x=''):
    global mal; mal += not c; print('ok ' if c else 'ERRO', n, '' if c else str(x)[:600])
V = re.search(r'db\.js\?v=\d+', open('barbearia/js/app.js').read()).group(0)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    c = b.new_context(viewport={'width': 390, 'height': 844}, color_scheme='dark', locale='pt-BR', timezone_id='America/Bahia', service_workers='block', reduced_motion='reduce', accept_downloads=True)
    g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:300])); g.clock.install(time='2026-12-28T10:05:00-03:00')
    g.add_init_script("try{sessionStorage.setItem('bb_admin','1')}catch{}")   # entra como dono, não como balcão
    g.goto(B + 'index.html?demo')
    for _ in range(12):
        g.clock.run_for(1000)
        if g.locator('#login button').first.is_visible(): break
    g.locator('#login button').first.click()
    for _ in range(12): g.clock.run_for(1000)
    K = f"bb_{g.evaluate('window.DemoMarca.bid')}_"; col = lambda n: g.evaluate("k=>JSON.parse(localStorage.getItem(k)||sessionStorage.getItem(k)||'{}')", K + n)
    db = lambda js: g.evaluate("async v=>{const {DB}=await import('./js/'+v);" + js + "}", V)
    bs = db("return DB.query('barbeiros')"); cs = db("return DB.query('comissoes')"); ant = {x['id']: x.get('comissao') for x in bs}
    ok('copiou a comissão de cada um para o lugar da equipe', cs and {x['id']: x['pct'] for x in cs} == {k: v or 0 for k, v in ant.items() if v is not None}, (ant, cs))
    ok('ainda não tirou do lugar antigo (aparelhos velhos)', any(v is not None for v in ant.values()), ant)
    alvo = next(k for k, v in ant.items() if v)
    # aparelho que ainda não atualizou muda no lugar antigo: vale a mudança dele
    db(f"await DB.set('barbeiros','{alvo}',{{comissao:37}})"); g.clock.run_for(65000); db("await DB.set('barbeiros','" + alvo + "',{ativo:true})"); g.clock.run_for(8000)
    ok('mudança num aparelho antigo é respeitada', next(x for x in db("return DB.query('comissoes')") if x['id'] == alvo)['pct'] == 37, db("return DB.query('comissoes')"))
    db("const b=await DB.getBar();await DB.saveBar({donoEmail:'dono@x.com',donoUid:'u1'})")
    g.clock.fast_forward(4 * 86400 * 1000); g.clock.run_for(3000); db("await DB.set('barbeiros','" + alvo + "',{ativo:true})"); g.clock.run_for(70000); db("await DB.set('barbeiros','" + alvo + "',{ativo:true})"); g.clock.run_for(8000)
    bs = db("return DB.query('barbeiros')"); bar = db("return DB.getBar()")
    ok('depois de 3 dias a comissão some do lugar público', all('comissao' not in x for x in bs), bs); ok('e continua certa para a equipe', next(x for x in db("return DB.query('comissoes')") if x['id'] == alvo)['pct'] == 37)
    ok('nome e cor continuam públicos', all(x.get('nome') and x.get('cor') for x in bs), bs); ok('Gmail do dono saiu da página', 'donoEmail' not in bar and 'donoUid' not in bar, [k for k in bar if 'dono' in k])
    # editar a comissão agora grava só no lugar novo e aparece na tela
    act = lambda n, d='': g.evaluate("([n,d])=>{const e=document.createElement('button');e.dataset.act=n;if(d)e.dataset.id=d;e.hidden=true;document.body.append(e);e.click();e.remove()}", [n, d])
    act('editBarb', alvo); g.clock.run_for(600); ok('a tela do barbeiro mostra a comissão', g.input_value('#eCom') == '37', g.input_value('#eCom')); g.screenshot(path=P + '/bb-comissao.png')
    g.fill('#eCom', '45'); g.locator('[data-act=salvarBarb]').click(); g.clock.run_for(1500)
    ok('salvou só no lugar da equipe', next(x for x in db("return DB.query('comissoes')") if x['id'] == alvo)['pct'] == 45 and all('comissao' not in x for x in db("return DB.query('barbeiros')")))
    ok('lista de barbeiros mostra 45%', '45%' in g.inner_text('body'), g.inner_text('body')[:300])
    act('editPag', 'b_' + alvo); g.clock.run_for(600); g.fill('#pgPct', '52'); g.locator('[data-act=salvarPag]').click(); g.clock.run_for(1500)
    ok('Equipe e pagamentos também', next(x for x in db("return DB.query('comissoes')") if x['id'] == alvo)['pct'] == 52 and all('comissao' not in x for x in db("return DB.query('barbeiros')")))
    # corte de verdade: a comissão gravada na cobrança usa o lugar novo
    db("const S=await DB.query('servicos'),s=S.find(x=>+x.preco>0);await DB.set('agendamentos','tcom',{data:(d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`)(new Date()),hora:'08:00',duracao:30,barbeiroId:'" + alvo + "',clienteNome:'Teste Comissao',clienteTel:'',servicos:[{id:s.id,nome:s.nome,preco:100,duracao:30}],valor:100,status:'atendendo',origem:'balcao',criadoEm:new Date().toISOString(),slots:[]},false)")
    g.evaluate("document.querySelector('.hrt [aria-label*=Fechar],[data-apr-x]')?.click()"); g.keyboard.press('Escape'); g.clock.run_for(1500); act('fechar'); g.clock.run_for(500)
    act('comanda', 'tcom'); g.clock.run_for(900); g.screenshot(path=P + '/bb-cobrar.png')
    g.evaluate("(document.querySelector('[data-act=cPay][data-p=dinheiro]')||[...document.querySelectorAll('[data-act=cPay]')].find(x=>/dinheiro/i.test(x.innerText)))?.click()"); g.clock.run_for(400); g.evaluate("document.querySelector('[data-act=fecharComanda]')?.click()"); g.clock.run_for(2000)
    t = next(x for x in db("return DB.query('agendamentos')") if x['id'] == 'tcom'); pg = t.get('pagamento') or {}
    ok('cobrou o corte e a comissão saiu com 52%', pg.get('total', 0) > 0 and abs(pg.get('comissao', 0) - pg['total'] * .52) < .02, t)
    g.evaluate("document.querySelector('[data-act=fecharRecibo]')?.click()"); g.clock.run_for(500)
    act('fechar'); g.evaluate("(()=>{const e=document.createElement('button');e.dataset.act='ir';e.dataset.v='mais';document.body.append(e);e.click();e.remove()})()"); g.clock.run_for(1200)
    ok('atendente no balcão não vê a cópia', g.locator('[data-act=baixarCopia]').count() == 0)
    g.evaluate("(()=>{sessionStorage.setItem('bb_admin','1');[...document.querySelectorAll('button')].find(x=>x.innerText.trim()==='✕')?.click();const e=document.createElement('button');e.dataset.act='ir';e.dataset.v='mais';document.body.append(e);e.click();e.remove()})()"); g.clock.run_for(1200)
    bt = g.locator('[data-act=baixarCopia]'); ok('botão da cópia em Ajustes', bt.count() == 1, (bt.count(), g.inner_text('body')[:500]))
    if bt.count():
        bt.scroll_into_view_if_needed(); g.screenshot(path=P + '/bb-copia.png')
        with g.expect_download() as d: bt.click(); g.clock.run_for(3000)
        j = json.load(open(d.value.path(), encoding='utf-8')); ok('a cópia traz tudo', all(isinstance(j.get(k), list) for k in ('clientes', 'agendamentos', 'vendas', 'despesas', 'comissoes')) and len(j['clientes']) > 0 and d.value.suggested_filename.endswith('.json'), d.value.suggested_filename); ok('sem as conversas do WhatsApp', 'conversas' not in j)
    ok('sem erro de código', not er, er)
    # página do cliente
    for w, h, t in ((390, 844, 'dark'), (360, 780, 'light'), (1366, 768, 'dark')):
        q = b.new_context(viewport={'width': w, 'height': h}, color_scheme=t, locale='pt-BR', timezone_id='America/Bahia', service_workers='block', reduced_motion='reduce').new_page(); e2 = []; q.on('pageerror', lambda e: e2.append(str(e)[:200]))
        q.goto(B + 'agendar.html?demo'); q.wait_for_selector('[data-s]'); q.locator('[data-s]').first.click(); q.wait_for_timeout(400); n = q.locator('.dia:not([disabled])')
        for i in range(n.count()):
            n.nth(i).click(); q.wait_for_timeout(500)
            if q.locator('#horas [data-h]').count(): break
        q.locator('#horas [data-h]').last.click(); q.wait_for_timeout(500); q.fill('#nome', 'Ana Lima'); q.fill('#tel', '74999990000'); l = q.locator('a.priv'); l.scroll_into_view_if_needed(); q.wait_for_timeout(300); q.screenshot(path=f'{P}/bb-agendar-{w}.png'); ok(f'{w}: link de privacidade', l.is_visible() and l.get_attribute('href') == 'privacidade.html')
        q.click('#ok'); q.wait_for_timeout(1200); a = [x for x in q.evaluate("async v=>{const {DB}=await import('./js/'+v);return DB.query('agendamentos')}", V) if x.get('clienteNome') == 'Ana Lima' and x.get('origem') == 'online']
        ok(f'{w}: marcou, com o aceite', len(a) == 1 and a[0].get('aceiteEm') and set(a[0]) - {'id'} <= {'data', 'hora', 'duracao', 'barbeiroId', 'clienteNome', 'clienteTel', 'servicos', 'valor', 'status', 'origem', 'criadoEm', 'aceiteEm', 'slots'}, a)
        q.goto(B + 'privacidade.html'); ok(f'{w}: página de privacidade cabe', q.evaluate('document.documentElement.scrollWidth-innerWidth') <= 0 and 'Seus direitos' in q.inner_text('body')); q.screenshot(path=f'{P}/bb-priv-{w}.png'); ok(f'{w}: sem erro', not e2, e2)
    # regras novas ainda não publicadas: o banco recusa /comissoes e tudo continua como antes
    g = b.new_context(viewport={'width': 390, 'height': 844}, locale='pt-BR', timezone_id='America/Bahia', service_workers='block', reduced_motion='reduce').new_page(); e3 = []; g.on('pageerror', lambda e: e3.append(str(e)[:200])); g.add_init_script("try{sessionStorage.setItem('bb_admin','1')}catch{}")
    fonte = open('barbearia/js/db.js', encoding='utf-8').read(); alvo_l = "  listen(col, cb, filtro, falhou) {\n"; assert fonte.count(alvo_l) == 1
    g.route('**/barbearia/js/db.js*', lambda r: r.fulfill(content_type='text/javascript', body=fonte.replace(alvo_l, alvo_l + "    if (col === 'comissoes') { setTimeout(() => falhou?.({ code: 'permission-denied' }), 50); return () => {}; }\n")))
    g.goto(B + 'index.html?demo'); g.locator('#login button').first.click(timeout=15000); g.wait_for_timeout(7000)
    g.evaluate("id=>{const e=document.createElement('button');e.dataset.act='editBarb';e.dataset.id=id;document.body.append(e);e.click();e.remove()}", alvo); g.wait_for_timeout(500); ok('sem as regras novas: abre e mostra a comissão', g.input_value('#eCom') == '50', g.input_value('#eCom')); g.fill('#eCom', '48'); g.locator('[data-act=salvarBarb]').click(); g.wait_for_timeout(800)
    ok('sem as regras novas: salva no lugar de sempre', next(x for x in g.evaluate("async v=>{const {DB}=await import('./js/'+v);return DB.query('barbeiros')}", V) if x['id'] == alvo).get('comissao') == 48 and not g.evaluate("async v=>{const {DB}=await import('./js/'+v);return (await DB.query('comissoes')).length}", V)); ok('sem erro', not e3, e3)
    b.close()
print('problemas:', mal); sys.exit(1 if mal else 0)
