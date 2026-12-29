# Conferência antes de mandar e tela "Revisar a Bia". Servidor na raiz, porta 8765. Uso: python3 testes/bia-revisao.py [pasta dos prints]
import sys, re, os
from playwright.sync_api import sync_playwright
P = sys.argv[1] if len(sys.argv) > 1 else '/tmp/s'; os.makedirs(P, exist_ok=True); B = 'http://localhost:8765/barbearia/'; mal = 0
def ok(n, c, x=''):
    global mal; mal += not c; print('ok ' if c else 'ERRO', n, '' if c else str(x)[:900])
DESK = """window.__out=[];window.desktop={versao:'1.8.0',programa:{novo:async()=>null,aoNovo(){},atualizar:async()=>({})},zap:{figurinhas:true,botoes:false,aoEstado(f){},aoMsg(f){window.__msg=f},aoEu(){},estado:async()=>({st:'conectado',numero:'7499'}),pronto:async()=>{},ok:async()=>{},lido:async()=>{},apagar:async()=>{},ligar:async()=>{},desligar:async()=>{},enviar:async d=>{window.__out.push(d);return{ok:true,id:'x'+Math.random()}}}}"""
def quebra(r):   # estraga de propósito a parte que entende o "sim": a conferência tem que segurar
    t = r.fetch().text(); a = "  if (W.etapa === 'confirma') {\n"; assert t.count(a) == 1
    r.fulfill(body=t.replace(a, "  if (W.etapa === 'confirma' && /^sim$/i.test(txt.trim()) && !window.__consertou) { window.__consertou = 1; return [{ t: 'Pronto, Fulano! Você é o *1º da fila* com Cassio. Sua vez deve ser por volta das *14:58*.' }]; }\n" + a), content_type='text/javascript')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome'); c = b.new_context(viewport={'width': 1366, 'height': 768}, color_scheme='dark', locale='pt-BR', timezone_id='America/Bahia', service_workers='block', reduced_motion='reduce')
    g = c.new_page(); g.er = []; g.on('pageerror', lambda e: g.er.append(str(e)[:300])); g.clock.install(time="2026-12-29T15:02:00-03:00"); g.add_init_script(DESK); g.route('**/js/app.js?v=*', quebra); g.goto(B + 'index.html?demo'); g.clock.run_for(4000)
    if g.locator('#login').is_visible(): g.locator('#login button').first.click()
    for _ in range(20):
        g.clock.run_for(1000)
        if g.evaluate("!!window.__msg"): break
    bid = g.evaluate("window.DemoMarca.bid"); v = re.search(r"db\.js\?v=\d+", open('barbearia/js/app.js').read()).group(0); n = [0]
    db = lambda js: g.evaluate("async v=>{const {DB}=await import('./js/'+v);" + js + "}", v); col = lambda k: g.evaluate("k=>JSON.parse(localStorage.getItem(k)||'{}')", f'bb_{bid}_{k}')
    db("await DB.set('barbeiros','hugo',{nome:'Hugo Bittencourtt'});await DB.set('barbeiros','b2',{nome:'Cassio Bittencourtt'});for(const k of ['agendamentos','slots','fila','ausencias','conversas']){const a=await DB.query(k);await DB.batch(a.map(x=>({op:'del',col:k,id:x.id})))}"); g.clock.run_for(3000)
    def diz(t, tel, nome):
        n[0] += 1; i = g.evaluate('__out.length'); g.evaluate("([t,tel,n,nome])=>__msg({id:'r'+n,jid:tel+'@s.whatsapp.net',tel,nome,t,em:Date.now(),novo:true})", [t, tel, n[0], nome])
        for _ in range(8): g.clock.run_for(1000); g.wait_for_timeout(80)
        r = '\n---\n'.join(x['t'] for x in g.evaluate('i=>__out.slice(i)', i) if (x.get('tel') or '').endswith(tel[-8:])); print('CLIENTE:', t, '\n   BIA:', r.replace('\n', ' / ')[:260]); return r
    T = '74988880031'; diz('quero corte com o Hugo às 16:30', T, 'Fulano'); r = diz('Sim', T, 'Fulano')
    ok('resposta errada foi segurada e o horário saiu certo', 'Confirmado' in r and '16:30' in r and 'fila' not in r, r); a = [(x['hora'], x['barbeiroId']) for x in col('agendamentos').values()]; ok('marcado uma vez só', a == [('16:30', 'hugo')], a); ok('ninguém na fila', not col('fila'))
    T = '74988880032'; diz('boa tarde', T, 'Ciclano'); diz('zxcv qwer', T, 'Ciclano')
    g.evaluate("document.querySelector('[data-act=nav][data-v=zap],[data-v=zap]')?.click()"); g.clock.run_for(2500); g.wait_for_timeout(300); tx = g.locator('[data-act=biaRev]').first.inner_text(); print(tx); ok('botão mostra quantas faltam', tx.startswith('2 conversas'), tx)
    some = "[...document.querySelectorAll('button')].filter(b=>b.textContent.trim()==='Explorar').forEach(b=>{let e=b;while(e.parentElement&&getComputedStyle(e).position!=='fixed')e=e.parentElement;if(e!==document.documentElement)e.style.display='none'})"; g.evaluate(some); g.clock.run_for(1500); g.wait_for_timeout(300); g.add_style_tag(content='.hrap,.ap-card,#toasts,.zpop{display:none!important}')
    g.locator('[data-act=biaRev]').first.scroll_into_view_if_needed(); g.screenshot(path=f'{P}/rev-botao.png'); g.evaluate("document.querySelector('[data-act=biaRev]').click()"); g.clock.run_for(1000); g.wait_for_timeout(400); g.evaluate(some); g.screenshot(path=f'{P}/rev-note.png')
    ok('lista com o motivo', g.locator('.rev .bs-i').count() == 2 and 'disse sim' in g.inner_text('.rev'), g.inner_text('.rev'))
    g.set_viewport_size({'width': 390, 'height': 844}); g.clock.run_for(600); g.wait_for_timeout(300); g.evaluate(some); g.screenshot(path=f'{P}/rev-cel.png'); ok('largura no celular', g.evaluate('document.documentElement.scrollWidth-innerWidth') <= 0)
    g.evaluate("document.querySelector('.rev [data-act=revErrado]').click()"); g.locator('.rev-n textarea').fill('Ciclano queria saber o preço'); g.locator('.rev-n').scroll_into_view_if_needed(); g.evaluate(some); g.screenshot(path=f'{P}/rev-erro.png'); g.evaluate("document.querySelector('[data-act=revSalva]').click()"); g.clock.run_for(1500); g.wait_for_timeout(400)
    rv = col('conversas')['bia_saber']['rev']; ok('erro guardado sem o nome', len(rv) == 1 and rv[0]['r'] == 'errado' and 'iclano' not in str(rv), rv); ok('saiu da lista', g.locator('.rev .bs-i').count() == 1)
    g.evaluate("document.querySelector('.rev [data-act=revCerto]').click()"); g.clock.run_for(1500); g.wait_for_timeout(400); ok('tudo revisado', 'Nada pra revisar' in g.inner_text('.rev') and '1 certa' in g.inner_text('.rev') and '1 com erro' in g.inner_text('.rev'), g.inner_text('.rev')); ok('uma janela só', g.locator('.sheet-bg').count() == 1)
    ok('sistema sem erro', not g.er, g.er); b.close()
print('ERROS:', mal); sys.exit(1 if mal else 0)
