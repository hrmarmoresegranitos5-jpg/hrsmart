# Cliente com nome de barbeiro não vira escolha de barbeiro. Servidor na raiz, porta 8765. Uso: python3 testes/bia-barbeiro.py
import sys, re, json
from playwright.sync_api import sync_playwright
mal = 0; B = 'http://localhost:8765/barbearia/'
def ok(n, c, x=''):
    global mal; mal += not c; print('ok ' if c else 'ERRO', n, '' if c else str(x)[:700])
DESK = """window.__out=[];window.desktop={versao:'1.8.0',zap:{botoes:false,aoEstado(f){},aoMsg(f){window.__msg=f},aoEu(){},estado:async()=>({st:'conectado',numero:'7499'}),pronto:async()=>{},ok:async()=>{},lido:async()=>{},apagar:async()=>{},ligar:async()=>{},desligar:async()=>{},enviar:async d=>{window.__out.push(d);return{ok:true,id:'x'+Math.random()}}}};"""
FR = [('aqui é o hugo alencar, quero cortar com o Cassio às 17:00','b2'),('sou o Hugo, quero corte com Cássio','b2'),('aqui é o Hugo, quero cortar amanhã',''),('Hugo aqui, tem vaga hoje?',''),('meu nome é Hugo',''),('no nome de Hugo',''),('é pro meu filho Hugo',''),
      ('Hugo','hugo'),('quero com o Hugo','hugo'),('hugo às 16:30','hugo'),('pode ser com o hugo','hugo'),('não pode ser com o Hugo?','hugo'),('tem horário do Hugo?','hugo'),('boa tarde Hugo, quero com o Cassio','b2'),('o hugo ta ai?','hugo'),('não quero com o Hugo',''),('sem ser o Hugo',''),('com o Cassio, não com o Hugo','b2'),('não, com o Hugo','hugo'),
      ('meu nome é Hugo e quero com o Hugo','hugo'),('tanto faz','qualquer'),('cassio','b2'),('pelo cassio','b2'),('corte com cassio ou hugo','hugo|b2'),('quero cortar às 15h','')]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    def abre(ia):
        c = b.new_context(viewport={'width': 1366, 'height': 768}, locale='pt-BR', timezone_id='America/Bahia', service_workers='block', reduced_motion='reduce'); g = c.new_page(); g.er = []; g.n = 0; g.on('pageerror', lambda e: g.er.append(str(e)[:300])); g.clock.install(time='2026-12-29T14:30:00-03:00'); g.add_init_script(DESK + ("localStorage.setItem('bb_ia_chave','teste')" if ia else ''))
        g.route('**/js/app.js?v=*', lambda r: r.fulfill(body=r.fetch().text() + '\nwindow.__barb = barbDaFrase;', content_type='text/javascript'))
        g.route('**generativelanguage.googleapis.com/**', lambda r: r.fulfill(json={'candidates': [{'content': {'parts': [{'text': json.dumps({'resposta': 'Certo! Posso confirmar?', 'acao': 'nenhuma'})}]}, 'finishReason': 'STOP'}]}, headers={'access-control-allow-origin': '*'}))
        g.goto(B + 'index.html?demo'); g.clock.run_for(4000)
        if g.locator('#login').is_visible(): g.locator('#login button').first.click()
        for _ in range(20):
            g.clock.run_for(1000)
            if g.evaluate('!!window.__msg'): break
        g.bid = g.evaluate('window.DemoMarca.bid'); v = re.search(r'db\.js\?v=\d+', open('barbearia/js/app.js').read()).group(0)
        g.evaluate("async v=>{const {DB}=await import('./js/'+v);await DB.set('barbeiros','hugo',{nome:'Hugo Bittencourtt'});await DB.set('barbeiros','b2',{nome:'Cassio Bittencourtt'});for(const k of ['agendamentos','slots','fila','ausencias','conversas']){const a=await DB.query(k);await DB.batch(a.map(x=>({op:'del',col:k,id:x.id})))}}", v); g.clock.run_for(3000); return g
    def diz(g, t, tel, nome):
        g.n += 1; i = g.evaluate('__out.length'); g.evaluate("([t,tel,n,nome])=>__msg({id:'b'+n,jid:tel+'@s.whatsapp.net',tel,nome,t,em:Date.now(),novo:true})", [t, tel, g.n, nome])
        for _ in range(8): g.clock.run_for(1000); g.wait_for_timeout(80)
        r = '\n'.join(x['t'] for x in g.evaluate('i=>__out.slice(i)', i)); print('   ', nome, '>', t, '\n      BIA >', r.replace('\n', ' / ')[:230]); return r
    ag = lambda g, tel: [(x['clienteNome'], x['hora'], x['barbeiroId']) for x in g.evaluate("k=>Object.values(JSON.parse(localStorage.getItem(k)||'{}'))", f'bb_{g.bid}_agendamentos') if str(x.get('clienteTel', '')).endswith(tel[-8:]) and x['status'] == 'confirmado']
    for ia in (False, True):
        g = abre(ia); print('--- IA', 'ligada' if ia else 'desligada')
        if not ia:
            for t, q in FR: r = g.evaluate('t=>__barb(t)', t); ok(f'"{t}" → {q or "ninguém"}', r in q.split('|') if q else r == '', r)
        T = '74988880051'; diz(g, 'oi', T, 'Hugo Alencar'); r = diz(g, 'aqui é o hugo alencar, quero corte com o Cassio às 17:00', T, 'Hugo Alencar'); ok('resumo com o Cassio', 'Cassio' in r and '17:00' in r, r); diz(g, 'sim', T, 'Hugo Alencar'); ok('marcou com o Cassio', [x[1:] for x in ag(g, T)] == [('17:00', 'b2')], ag(g, T))
        T = '74988880052'; diz(g, 'oi', T, '🔥'); r = diz(g, 'quero corte com o Cassio às 18:00', T, '🔥')
        for _ in range(4):
            if ag(g, T): break
            r = diz(g, 'Hugo Alencar' if re.search(r'nome|chama', r.lower()) else 'sim', T, '🔥')
        ok('respondeu o nome "Hugo": continua com o Cassio', [(x[0], x[2]) for x in ag(g, T)] == [('Hugo Alencar', 'b2')], ag(g, T)); ok('sem erro', not g.er, g.er)
    b.close()
print('ERROS:', mal); sys.exit(1 if mal else 0)
