# A conversa do Maicon (29/12/2026): "sim" pro horário não pode virar fila. Servidor na raiz, porta 8765. Uso: python3 testes/bia-fila.py [ia]  (ia = com a IA ligada, sempre respondendo "fila", o pior caso)
import sys, re
from playwright.sync_api import sync_playwright
import json; IA = 'ia' in sys.argv; chamou = [0]; B = 'http://localhost:8765/barbearia/'; mal = 0
def ok(n, c, x=''):
    global mal; mal += not c; print('ok ' if c else 'ERRO', n, '' if c else str(x)[:700])
DESK = """window.__out=[];window.desktop={versao:'1.8.0',zap:{botoes:false,aoEstado(f){},aoMsg(f){window.__msg=f},aoEu(){},estado:async()=>({st:'conectado',numero:'7499'}),pronto:async()=>{},ok:async()=>{},lido:async()=>{},apagar:async()=>{},ligar:async()=>{},desligar:async()=>{},enviar:async d=>{window.__out.push(d);return{ok:true,id:'x'+Math.random()}}}}"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome'); c = b.new_context(viewport={'width': 1366, 'height': 768}, locale='pt-BR', timezone_id='America/Bahia', service_workers='block', reduced_motion='reduce')
    g = c.new_page(); g.er = []; g.on('pageerror', lambda e: g.er.append(str(e)[:300])); g.clock.install(time="2026-12-29T14:30:00-03:00"); g.add_init_script(DESK)
    if IA:
        g.add_init_script("localStorage.setItem('bb_ia_chave','teste')")
        def finge(r): chamou[0] += 1; r.fulfill(json={'candidates': [{'content': {'parts': [{'text': json.dumps({'resposta': 'Certo!', 'acao': 'fila', 'servicoId': 's1'})}]}, 'finishReason': 'STOP'}]}, headers={'access-control-allow-origin': '*'})
        g.route('**generativelanguage.googleapis.com/**', finge)
    g.goto(B + 'index.html?demo'); g.clock.run_for(4000)
    if g.locator('#login').is_visible(): g.locator('#login button').first.click()
    for _ in range(20):
        g.clock.run_for(1000)
        if g.evaluate("!!window.__msg"): break
    bid = g.evaluate("window.DemoMarca.bid"); v = re.search(r"db\.js\?v=\d+", open('barbearia/js/app.js').read()).group(0); n = [0]
    db = lambda js: g.evaluate("async v=>{const {DB}=await import('./js/'+v);" + js + "}", v)
    col = lambda k: g.evaluate("k=>JSON.parse(localStorage.getItem(k)||'{}')", f'bb_{bid}_{k}')
    db("await DB.set('barbeiros','hugo',{nome:'Hugo Bittencourtt'});await DB.set('barbeiros','b2',{nome:'Cassio Bittencourtt'});for(const k of ['agendamentos','slots','fila','ausencias']){const a=await DB.query(k);await DB.batch(a.map(x=>({op:'del',col:k,id:x.id})))}"); g.clock.run_for(3000)
    def diz(t, tel='74988880021', nome='Maicon', mostra=True):
        n[0] += 1; i = g.evaluate('__out.length'); g.evaluate("([t,tel,n,nome])=>__msg({id:'q'+n,jid:tel+'@s.whatsapp.net',tel,nome,t,em:Date.now(),novo:true})", [t, tel, n[0], nome])
        for _ in range(8): g.clock.run_for(1000); g.wait_for_timeout(80)
        r = '\n---\n'.join(x['t'] for x in g.evaluate('i=>__out.slice(i)', i) if (x.get('tel') or '').endswith(tel[-8:]))
        if mostra: print('CLIENTE:', t, '\n   BIA:', r.replace('\n', ' / ')[:330])
        return r
    fila = lambda tel='74988880021': [x for x in col('fila').values() if str(x.get('tel', '')).endswith(tel[-8:]) and x['status'] in ('esperando', 'chamado')]
    ags = lambda tel='74988880021': [(x['data'], x['hora'], x['barbeiroId']) for x in col('agendamentos').values() if str(x.get('clienteTel', '')).endswith(tel[-8:]) and x['status'] == 'confirmado']
    # 1) a conversa do print
    diz('boa tarde'); r = diz('tem vaga agora pra cortar?'); ok('ofereceu a fila', 'coloque na fila?' in r, r)
    r = diz('quero corte e sobrancelha com o Hugo às 16:30'); ok('mostra o resumo', 'confirma?' in r and '16:30' in r, r)
    r = diz('Sim'); ok('SIM marca o horário', 'Confirmado' in r and '16:30' in r and 'Hugo' in r, r); ok('está na agenda, fora da fila', ags() == [('2026-12-29', '16:30', 'hugo')] and not fila(), (ags(), fila()))
    r = diz('Pronto'); ok('"Pronto" encerra em silêncio', r == '', r)
    r = diz('Só confirma o horário pra mim? Por gentileza'); ok('confirma o que está marcado', 'já está marcado' in r and '16:30' in r, r)
    # 2) memória suja que já está gravada no banco de verdade
    T = '74988880022'; diz('quero cortar com o Hugo às 17:30', T, 'Ivanildo'); r = diz('corte', T, 'Ivanildo', False) if 'confirma?' not in str([x['t'] for x in g.evaluate('__out')][-1]) else ''
    k = [i for i, x in col('conversas').items() if str(x.get('tel', '')).endswith(T[-8:])][0]
    db(f"const c=(await DB.query('conversas')).find(x=>x.id==='{k}');await DB.set('conversas','{k}',{{bot:{{...c.bot,d:{{...c.bot.d,ofFila:true}},fila:{{bid:'b2',x:898}}}}}})"); g.clock.run_for(2000)
    r = diz('Sim', T, 'Ivanildo'); ok('memória suja: sim marca mesmo assim', 'Confirmado' in r and not fila(T) and len(ags(T)) == 1, r)
    # 3) marcar "agora à tarde" não é fila
    T = '74988880023'; r = diz('Marcar horário, com Cássio para agora a tarde', T, 'Otoniel'); ok('oferece horário da tarde com o Cassio', 'fila' not in r and 'Cassio' in r and not fila(T), r)
    r = diz('corte às 17h', T, 'Otoniel'); r = diz('Pronto, só confirma que é com Cássio', T, 'Otoniel'); ok('repetiu o resumo: é um sim', 'Confirmado' in r and 'Cassio' in r and 'Hugo' not in r, r); ok('marcou com o Cassio às 17h', ags(T) == [('2026-12-29', '17:00', 'b2')], ags(T))
    # trocou o barbeiro no resumo: mostra de novo, não marca com o errado
    T = '74988880025'; diz('quero corte com o Hugo às 18h', T, 'Rui'); r = diz('Pronto, só confirma que é com Cássio', T, 'Rui'); ok('trocou o barbeiro: novo resumo com o Cassio', 'confirma?' in r and 'Cassio' in r and not ags(T), r); diz('Sim', T, 'Rui'); ok('e o sim marca com o Cassio', ags(T) == [('2026-12-29', '18:00', 'b2')] and not fila(T), ags(T))
    # 4) a fila de verdade continua funcionando, com hora de agora e sem repetir
    T = '74988880024'; r = diz('dá pra cortar agora?', T, 'Lucas'); g.clock.run_for(40 * 60000); r = diz('sim', T, 'Lucas'); r = diz('corte', T, 'Lucas') if 'serviço' in r else r
    m = re.search(r'por volta das \*(\d\d):(\d\d)', r); h = g.evaluate("new Date().getHours()*60+new Date().getMinutes()"); ok('entrou na fila com hora que não passou', len(fila(T)) == 1 and m and int(m[1]) * 60 + int(m[2]) >= h - 1, (r, h))
    r = diz('Pronto', T, 'Lucas'); ok('depois da fila, "Pronto" encerra', r == '', r)
    g.evaluate("document.querySelector('[data-act=nav][data-v=balcao],[data-v=balcao]')?.click()"); g.clock.run_for(2000); g.wait_for_timeout(300); tx = g.inner_text('body'); ok('balcão não diz que ele chegou', 'Pelo WhatsApp' in tx and 'Ainda não chegou' in tx, tx[:900]); import os; os.makedirs('/tmp/s', exist_ok=True); g.evaluate("document.querySelector('.ap-x,[data-act=apFecha]')?.click()"); g.locator('text=Ainda não chegou').first.scroll_into_view_if_needed(); g.add_style_tag(content='#toasts,.toast{display:none!important}'); g.locator('.bc-row', has_text='Ainda não chegou').first.screenshot(path='/tmp/s/balcao-fila.png')
    r = diz('me coloca na fila', T, 'Lucas'); r = diz('corte', T, 'Lucas') if 'serviço' in r else r; ok('não entra duas vezes', len(fila(T)) == 1 and 'já está na fila' in r, r)
    ok('sistema sem erro', not g.er, g.er); b.close()
if IA: ok('a IA foi mesmo consultada', chamou[0] > 0, chamou)
s = open('barbearia/js/db.js').read(); ok('banco de verdade: conversa troca o campo inteiro', "col === 'conversas' ? { mergeFields: Object.keys(limpo) }" in s)
print('ERROS:', mal); sys.exit(1 if mal else 0)
