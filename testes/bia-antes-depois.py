# A mesma conversa na Bia de antes e na de agora: a resposta tem que sair igual, e o Google não pode receber o nome. IA de mentira.
# Uso: python3 testes/bia-antes-depois.py http://localhost:8766/barbearia/ http://localhost:8765/barbearia/   (antes, agora)
import sys, re, json
from playwright.sync_api import sync_playwright
mal = 0
def ok(n, c, x=''):
    global mal; mal += not c; print('ok ' if c else 'ERRO', n, '' if c else str(x)[:900])
DESK = """window.__out=[];window.desktop={versao:'1.8.0',zap:{botoes:false,aoEstado(f){},aoMsg(f){window.__msg=f},aoEu(){},estado:async()=>({st:'conectado',numero:'7499'}),pronto:async()=>{},ok:async()=>{},lido:async()=>{},apagar:async()=>{},ligar:async()=>{},desligar:async()=>{},enviar:async d=>{window.__out.push(d);return{ok:true,id:'x'+Math.random()}}}};localStorage.setItem('bb_ia_chave','teste')"""
CONV = [('74988880041', 'João Carlos Alencar', ['boa tarde', 'vocês aceitam cartão?', 'meu telefone é (74) 98888-0041, pode anotar?', 'quero corte com o Hugo às 16:30', 'Sim', 'obrigado']),
        ('74988880042', 'Hugo Alencar', ['oi', 'tem wifi aí?', 'aqui é o hugo alencar, quero cortar com o Cassio às 17:00', 'sim']),
        ('74988880043', 'PH 🔥', ['bom dia', 'quero corte com o Hugo às 18:00', 'sim', 'Pedro Alencar', 'vocês fazem luzes?']),
        ('74988880044', 'Raquel Alencar', ['oi', 'quanto custa o corte do meu filho Davi?', 'pode desmarcar tudo?', 'quero falar com uma pessoa'])]
def nomeNoPedido(s):
    m = re.search(r'cadastrado como ([^(]+) \(', s) or re.search(r'Nome no perfil do WhatsApp: "([^"]*)"', s); n = (m.group(1) if m else '').strip(); return n if re.match(r'^[^\W\d_]{3,}', n) else ''
def roda(pw, B):
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome'); c = b.new_context(viewport={'width': 1366, 'height': 768}, locale='pt-BR', timezone_id='America/Bahia', service_workers='block', reduced_motion='reduce'); ped = []
    g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:300])); g.clock.install(time='2026-12-29T14:30:00-03:00'); g.add_init_script(DESK)
    def finge(r):
        d = json.loads(r.request.post_data); ped.append(r.request.post_data); u = d['contents'][-1]['parts'][0]['text']; n = nomeNoPedido(d['systemInstruction']['parts'][0]['text']); p = n.split(' ')[0] if n else ''; v = f', {p}' if p else ''
        j = {'resposta': f'Aceitamos sim{v}.', 'acao': 'nenhuma'}
        if 'telefone' in u: j = {'resposta': f'Anotado{v}: ' + (re.search(r'\(\d.*?\d{4}(?!\d)|\[telefone \d+\]', u) or [''])[0], 'acao': 'nenhuma'}
        elif 'wifi' in u: j = {'resposta': f'Vou ver{v}.', 'acao': 'perguntar_dono', 'motivo': 'Tem wifi?'}
        elif re.search(r'às \d', u): j = {'resposta': f'Posso confirmar{v}?', 'acao': 'nenhuma', 'servicoId': 's1', 'nome': n}
        elif 'pessoa' in u: j = {'resposta': f'Já chamei um atendente{v}.', 'acao': 'humano', 'motivo': f'{n} quer falar com alguém'}
        r.fulfill(json={'candidates': [{'content': {'parts': [{'text': json.dumps(j, ensure_ascii=False)}]}, 'finishReason': 'STOP'}]}, headers={'access-control-allow-origin': '*'})
    g.route('**generativelanguage.googleapis.com/**', finge); g.goto(B + 'index.html?demo'); g.clock.run_for(4000)
    if g.locator('#login').is_visible(): g.locator('#login button').first.click()
    for _ in range(20):
        g.clock.run_for(1000)
        if g.evaluate('!!window.__msg'): break
    bid = g.evaluate('window.DemoMarca.bid'); v = re.search(r'db\.js\?v=\d+', g.evaluate("fetch([...document.querySelectorAll('script[src*=\"app.js\"]')][0].src).then(r=>r.text())")).group(0)
    g.evaluate("async v=>{const {DB}=await import('./js/'+v);await DB.set('barbeiros','hugo',{nome:'Hugo Bittencourtt'});await DB.set('barbeiros','b2',{nome:'Cassio Bittencourtt'});for(const k of ['agendamentos','slots','fila','ausencias','conversas']){const a=await DB.query(k);await DB.batch(a.map(x=>({op:'del',col:k,id:x.id})))}}", v); g.clock.run_for(3000); out = []; n = 0
    for tel, nome, falas in CONV:
        for t in falas:
            n += 1; i = g.evaluate('__out.length'); g.evaluate("([t,tel,n,nome])=>__msg({id:'s'+n,jid:tel+'@s.whatsapp.net',tel,nome,t,em:Date.now(),novo:true})", [t, tel, n, nome])
            for _ in range(8): g.clock.run_for(1000); g.wait_for_timeout(80)
            out.append((nome, t, re.sub(r'localhost:\d+', 'L', '\n'.join(x['t'] for x in g.evaluate('i=>__out.slice(i)', i)))))
    ag = g.evaluate("k=>Object.values(JSON.parse(localStorage.getItem(k)||'{}')).map(x=>[x.clienteNome,x.hora,x.barbeiroId,x.status]).sort()", f'bb_{bid}_agendamentos'); b.close(); return out, ag, ped, er
with sync_playwright() as pw: A = roda(pw, sys.argv[1]); D = roda(pw, sys.argv[2])
for a, d in zip(A[0], D[0]): ok(f'igual · {a[0]}: {a[1]}', a == d, f'\n  ANTES {a[2]}\n  AGORA {d[2]}')
ok('agenda igual', A[1] == D[1] and len(D[1]) >= 2, (A[1], D[1])); print('   agenda:', D[1]); ok('chamou a IA nas duas', len(A[2]) == len(D[2]) > 5, (len(A[2]), len(D[2])))
ok('antes o nome ia (o teste enxerga)', any('Alencar' in x for x in A[2]) and any('98888-0041' in x for x in A[2])); v = [m for x in D[2] for m in re.findall(r'.{30}(?:[Aa]lencar|98888|Raquel|João Carlos).{20}', x)]; ok('agora nome e telefone não vão', not v, v[:4]); ok('sem erro na tela', not A[3] and not D[3], A[3] + D[3])
print('ERROS:', mal); sys.exit(1 if mal else 0)
