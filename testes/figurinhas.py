# Figurinhas da Bia, resposta a figurinha e lembrete que não repete a confirmação. Servidor na raiz, porta 8765. Uso: python3 testes/figurinhas.py [pasta dos prints]
import sys, os
from playwright.sync_api import sync_playwright
P = sys.argv[1] if len(sys.argv) > 1 else '/tmp/s'; os.makedirs(P, exist_ok=True); B = 'http://localhost:8765/barbearia/'; mal = 0
def ok(n, c, x=''):
    global mal; mal += not c; print('ok ' if c else 'ERRO', n, '' if c else str(x)[:900])
FIXO = "2026-12-29T14:50:00-03:00"
def desk(fig): return """window.__out=[];window.desktop={versao:'1.8.0',zap:{%sbotoes:false,aoEstado(f){this._e=f},aoMsg(f){window.__msg=f},aoEu(){},estado:async()=>({st:'conectado',numero:'7499'}),pronto:async()=>{},ok:async()=>{},lido:async()=>{},apagar:async()=>{},ligar:async()=>{},desligar:async()=>{},enviar:async d=>{window.__out.push(d);return{ok:true,id:'x'+Math.random(),...(d.fig?{fig:true}:{})}}}}""" % ('figurinhas:true,' if fig else '')
def abre(b, fig=True):
    c = b.new_context(viewport={'width': 1366, 'height': 768}, color_scheme='dark', locale='pt-BR', timezone_id='America/Bahia', service_workers='block', reduced_motion='reduce')
    g = c.new_page(); g.er = []; g.on('pageerror', lambda e: g.er.append(str(e)[:300])); g.clock.install(time=FIXO); g.add_init_script(desk(fig)); g.goto(B + 'index.html?demo'); g.clock.run_for(4000)
    if g.locator('#login').is_visible(): g.locator('#login button').first.click()
    for _ in range(20):
        g.clock.run_for(1000)
        if g.evaluate("!!window.__msg"): break
    return g
def anda(g, n):
    for _ in range(n): g.clock.run_for(1000); g.wait_for_timeout(90)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome'); g = abre(b)
    bid = g.evaluate("window.DemoMarca.bid"); import re
    v = re.search(r"db\.js\?v=\d+", open('barbearia/js/app.js').read()).group(0)
    db = lambda js: g.evaluate("async v=>{const {DB}=await import('./js/'+v);" + js + "}", v)
    col = lambda n: g.evaluate("k=>JSON.parse(localStorage.getItem(k)||'{}')", f'bb_{bid}_{n}')
    n = [0]
    def diz(t, tel, esp=9):
        n[0] += 1; i = g.evaluate('__out.length')
        g.evaluate("([t,tel,n])=>__msg({id:'f'+n,jid:tel+'@s.whatsapp.net',tel,t,em:Date.now(),novo:true})", [t, tel, n[0]]); anda(g, esp)
        return [x for x in g.evaluate('i=>__out.slice(i)', i) if (x.get('tel') or '').endswith(tel[-8:])]
    para = lambda tel: [x for x in g.evaluate('__out') if (x.get('tel') or '').endswith(tel[-8:])]
    ag = lambda id, hora, criado, tel, orig='online', ex='': db(f"await DB.set('agendamentos','{id}',{{data:'2026-12-29',hora:'{hora}',duracao:25,barbeiroId:'b2',clienteNome:'Hangel Teste',clienteTel:'{tel}',servicos:[{{id:'s1',nome:'Corte',preco:25,duracao:25}}],valor:25,status:'confirmado',origem:'{orig}',criadoEm:'{criado}',slots:[]{ex}}})")
    # 1) o caso do print: marcou pelo site às 14:50 para 15:30, com as figurinhas ainda desligadas
    ag('z1', '15:30', '2026-12-29T17:50:00Z', '74988880011'); anda(g, 90); r = para('74988880011'); print([x['t'][:60] for x in r])
    ok('confirma uma vez e não manda lembrete repetido', len(r) == 1 and 'marcado pelo site' in r[0]['t'], r); ok('desligada: sem figurinha', not any(x.get('fig') for x in r))
    r = diz('[figurinha]', '74988880011'); ok('figurinha depois da confirmação: fica quieta', r == [], r)
    # 2) marcado de manhã para 15:40: esse lembrete continua saindo
    ag('z2', '15:40', '2026-12-29T11:00:00Z', '74988880012', ex=",zapConfirmou:'2026-12-29T11:01:00Z'"); anda(g, 90); r = para('74988880012'); ok('lembrete normal continua', len(r) == 1 and 'Lembrete' in r[0]['t'], r)
    # 3) com as figurinhas ligadas
    g.evaluate("document.querySelector('[data-act=nav][data-v=zap],[data-v=zap]')?.click()"); anda(g, 2)
    g.evaluate("(()=>{let e=document.querySelector('[data-act=zapFig]');if(!e)document.querySelectorAll('details').forEach(d=>d.open=true)})()")
    ok('chave na tela', g.locator('[data-act=zapFig]').count() == 1); g.evaluate("(()=>{const e=document.querySelector('[data-act=zapFig]');e.disabled=false;e.click()})()"); anda(g, 2)
    ag('z3', '16:30', '2026-12-29T17:52:00Z', '74988880013'); anda(g, 60); r = para('74988880013'); f = r[0].get('fig', '') if r else ''
    ok('confirmação leva a figurinha', f.startswith('data:image/webp') and len(f) < 137000, [x['t'] for x in r]); 
    r = diz('[figurinha]', '74988880013'); ok('responde figurinha com figurinha, sem texto', len(r) == 1 and r[0]['t'] == '' and r[0].get('fig'), [x['t'] for x in r])
    r = diz('[figurinha]', '74988880013'); ok('não repete a figurinha', r == [], [x['t'] for x in r])
    r = diz('[figurinha]', '74988880014'); print([x['t'] for x in r]); ok('primeira mensagem é figurinha: só se apresenta', len(r) == 1 and 'atendente vai' not in r[0]['t'] and 'Marque' in r[0]['t'], [x['t'] for x in r])
    r = diz('quero cortar amanhã', '74988880016'); print([x['t'][:80] for x in r]); r = diz('[figurinha]', '74988880016'); print([x['t'] for x in r]); ok('no meio da pergunta: pede por escrito', len(r) == 1 and 'por escrito' in r[0]['t'], r)
    r = diz('[figurinha]', '74988880016'); ok('outra figurinha no meio da pergunta: não responde mais', r == [], [x['t'] for x in r])
    r = diz('[figurinha]', '74988880015'); r = diz('[figurinha]', '74988880015'); ok('segunda figurinha depois da apresentação: não responde', r == [], [x['t'] for x in r])
    r = diz('quero cortar amanhã', '74988880015'); ok('se escrever depois, ela atende normal', len(r) >= 1 and 'manhã' in r[0]['t'], r)
    ok('conversa não foi para o atendente', all(x.get('status') == 'bot' for x in col('conversas').values() if str(x.get('tel', '')).endswith(('80011', '80013', '80014'))), '')
    db("await DB.set('agendamentos','z3',{status:'concluido',pagamento:{total:25,em:new Date(Date.now()-5*6e4).toISOString()}})"); anda(g, 60); r = para('74988880013'); ok('agradece com a figurinha', 'obrigada pela sua visita' in r[-1]['t'] and bool(r[-1].get('fig')), [x['t'] for x in r])
    # 4) telas
    g.evaluate("document.querySelector('[data-act=zapFig]').scrollIntoView({block:'center'})"); g.wait_for_timeout(200); g.screenshot(path=f'{P}/fig-chave.png')
    g.evaluate("document.querySelector('[data-act=zapVerFig]').click()"); anda(g, 3); g.wait_for_timeout(400); ok('mostra as 3', g.locator('.fig-ver img').count() == 3); g.screenshot(path=f'{P}/fig-ver.png')
    g.set_viewport_size({'width': 390, 'height': 844}); anda(g, 1); g.wait_for_timeout(300); g.screenshot(path=f'{P}/fig-ver-cel.png'); ok('largura no celular', g.evaluate('document.documentElement.scrollWidth-innerWidth') <= 0)
    ok('sistema sem erro', not g.er, g.er)
    # 5) programa antigo do balcão: nem chave, nem figurinha
    a = abre(b, False); a.evaluate("document.querySelector('[data-act=nav][data-v=zap],[data-v=zap]')?.click()"); anda(a, 2); ok('programa antigo não mostra a chave', a.locator('[data-act=zapFig]').count() == 0); b.close()
print('ERROS:', mal); sys.exit(1 if mal else 0)
