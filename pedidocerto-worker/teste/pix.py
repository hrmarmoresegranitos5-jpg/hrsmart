# Pix que confirma sozinho, com um Mercado Pago de mentira: paga, avisa repetido, avisa falso, perde o aviso, cai. Também o vigia (/_saude e erro do servidor).
# Uso: python3 teste/pix.py [pasta das fotos]  (sobe servidor próprio; nunca usa a loja real nem o Mercado Pago de verdade)
import json, os, re, subprocess, sys, time, threading, http.server, http.client, urllib.parse, shutil
from playwright.sync_api import sync_playwright
P = 8796; DIR = '/tmp/pix-estado'; FOTO = sys.argv[1] if len(sys.argv) > 1 else ''; shutil.rmtree(DIR, ignore_errors=True); RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); TOK = re.search(r'ADMIN_TOKEN\s*=\s*"?([^"\n]+)', open(RAIZ + '/.dev.vars').read()).group(1)
BOM = 'APP_USR-' + '1' * 40; PG = {}; ERROS = []; CAI = [0]; CHAMOU = [0]
class MP(http.server.BaseHTTPRequestHandler):
    def r(s, c, d): b = json.dumps(d).encode(); s.send_response(c); s.send_header('Content-Type', 'application/json'); s.send_header('Content-Length', str(len(b))); s.end_headers(); s.wfile.write(b)
    def do_GET(s):
        CHAMOU[0] += 1
        if CAI[0]: return s.r(500, {})
        if s.headers.get('Authorization') != 'Bearer ' + BOM: return s.r(401, {})
        if s.path == '/users/me': return s.r(200, {'id': 1, 'nickname': 'BAR TESTE'})
        d = PG.get(s.path.split('/')[-1]); s.r(200 if d else 404, d or {})
    def do_POST(s):
        t = s.rfile.read(int(s.headers['Content-Length']))
        if s.path == '/erro': ERROS.append((s.headers.get('Origin'), json.loads(t))); return s.r(200, {})
        if CAI[0]: return s.r(500, {})
        d = json.loads(t); i = str(9000000 + len(PG)); assert s.headers['X-Idempotency-Key']; PG[i] = {'id': int(i), 'status': 'pending', 'external_reference': d['external_reference'], 'transaction_amount': d['transaction_amount'], 'currency_id': 'BRL', '_': d}
        s.r(201, {**PG[i], 'point_of_interaction': {'transaction_data': {'qr_code': '00020126PIXTESTE' + i + 'X' * 60}}})
    def log_message(*a): 0
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1', 8795), MP).serve_forever, daemon=True).start()
lg = open('/tmp/pix.log', 'w'); proc = subprocess.Popen(['npx', 'wrangler', 'dev', '--port', str(P), '--inspector-port', '9336', '--persist-to', DIR, '--var', 'MP_TESTE:http://127.0.0.1:8795', '--var', 'AVISOS_URL:http://127.0.0.1:8795'], cwd=RAIZ, stdout=lg, stderr=lg, stdin=subprocess.DEVNULL, start_new_session=True)
for _ in range(90):
    time.sleep(1)
    if 'Ready on' in open('/tmp/pix.log').read(): break
B = f'http://localhost:{P}'; feitos = 0; ruins = []
def ok(c, t):
    global feitos
    feitos += 1; print('OK ' if c else 'FALHOU', t); c or ruins.append(t)
def pede(m, p, corpo=None, ck='', h={}):
    c = http.client.HTTPConnection('localhost', P); b = corpo if isinstance(corpo, str) else json.dumps(corpo) if corpo is not None else None
    c.request(m, p, b, {'Content-Type': 'application/json', **({'Cookie': ck} if ck else {}), **h}); r = c.getresponse(); t = r.read().decode()
    try: j = json.loads(t)
    except Exception: j = t
    return r.status, j, r.getheader('Set-Cookie') or ''
def liga(link, nome): return pede('POST', link, 'n=' + nome, h={'Content-Type': 'application/x-www-form-urlencoded'})[2].split(';')[0]
est = lambda ck: pede('GET', '/pixt/api/estado', ck=ck)[1]['estado']
def aprova(i, **k): PG[i].update({'status': 'approved', **k})
def avisa(i): return pede('POST', f'/pixt/api/pix/aviso?data.id={i}&type=payment', {'data': {'id': i}})
ult = lambda: str(9000000 + len(PG) - 1); t0 = int(time.time() * 1000)
E = dict(loja=dict(nome='Bar Pix', ramo='bar', cor='#222', modulos={'libcel': False}, respeitarHorario=False, taxa=10, pixChave='a@a.com', pixNome='Bar'), setores=['bar', 'cozinha'], produtos=[dict(id='p1', nome='Chopp', cat='Chopp', preco=7.9, setor='bar', grupos=[], removiveis=[])], mesas=[dict(n=i + 1, codigo='PX%02d' % i, status='aberta', abertaEm=t0 - 1000 * i, garcom='Ana', serv=i != 2, **({'couv': {'n': 3, 'v': 12.5}} if i == 1 else {})) for i in range(6)], pedidos=[dict(id=200000 + i, tipo='mesa', mesa=i + 1, origem='garcom', em=t0, itens=[dict(pid='p1', nome='Chopp', qtd=3, preco=7.9, setor='bar', adics=[{'nome': 'x', 'preco': 1.35}] if i == 1 else [], tirar=[], obs='', status='entregue'), dict(pid='p1', nome='Chopp', qtd=1, preco=7.9, setor='bar', adics=[], tirar=[], obs='', status='cancelado')]) for i in range(6)], vendas=[], pagamentos=[], chamados=[], espera=[], fones=[], rascunhos={}, clientes={}, registro=[], garcons=[dict(nome='Ana', pin='1111')], entregadores=[], cupons=[], reservas=[], assin=[], caixas=[], mudancas=[], bairros=[], donoPin='ABCD2345', v2=1, v3=1, monteV=1)
try:
    st, j, _ = pede('POST', '/admin/lojas', dict(loja='pixt', nome='Bar Pix', ramo='bar'), h={'Authorization': 'Bearer ' + TOK}); dono = liga(urllib.parse.urlparse(j['linkDono']).path, 'Dono'); pede('PUT', '/pixt/api/estado', dict(estado=E), dono)
    c = http.client.HTTPConnection('localhost', P); c.request('GET', '/pixt/', headers={'Cookie': dono}); pg = c.getresponse().read().decode(); eq = liga(urllib.parse.urlparse(json.loads(re.search(r'PC_LOCAL=(\{.*?\});window\.HR_LOJA', pg, re.S).group(1))['linkEquipe']).path, 'Ana'); cli = 'pc_cli=' + 'a' * 32 + '; pc_mesa=PX00'; cl2 = 'pc_cli=' + 'b' * 32 + '; pc_mesa=PX01'
    ok(pede('POST', '/pixt/api/pix', {'mesa': 1, 'valor': 5}, cli)[0] == 409, 'desligado: não gera cobrança'); ok(pede('POST', '/pixt/api/pix/conta', {'token': BOM}, eq)[0] == 403 and pede('POST', '/pixt/api/pix/conta', {'token': BOM}, cli)[0] == 403, 'só o dono liga')
    ok(pede('POST', '/pixt/api/pix/conta', {'token': 'abc'}, dono)[0] == 400 and pede('POST', '/pixt/api/pix/conta', {'token': 'APP_USR-' + '2' * 40}, dono)[0] == 400, 'código errado não liga')
    st, j, _ = pede('POST', '/pixt/api/pix/conta', {'token': BOM}, dono); ok(st == 200 and j['nome'] == 'BAR TESTE', 'dono liga'); c.request('GET', '/pixt/', headers={'Cookie': dono}); tudo = c.getresponse().read().decode() + json.dumps(est(dono)) + json.dumps(est(eq)) + json.dumps(est(cli)) + json.dumps(pede('GET', '/pixt/api/pix/conta', ck=dono)[1]); ok(BOM not in tudo, 'o código do dono não aparece em lugar nenhum'); ok(est(cli)['loja'].get('pixAuto') == 1, 'cliente sabe que confirma na hora')
    # mesa 1: 3 x 7,90 + 10% = 26,07
    ok(pede('POST', '/pixt/api/pix', {'mesa': 2, 'valor': 5}, cli)[0] == 400, 'não paga pela mesa dos outros'); st, j, _ = pede('POST', '/pixt/api/pix', {'mesa': 1, 'valor': 9999, 'quem': 'Bia<b>'}, cli); ok(j.get('valor') == 26.07, f'valor nunca passa do que falta ({j})'); a = ult(); pid = j['id']
    ok(pede('POST', '/pixt/api/pix', {'mesa': 1, 'valor': 9999, 'quem': 'Bia<b>'}, cli)[1]['id'] == pid and ult() == a, 'tocar de novo não cria outra cobrança'); ok('Bia' not in json.dumps(PG[a]['_']) and PG[a]['_']['payer'] == {'email': 'cliente@hrsmart.app.br'}, 'nada do cliente vai para o Mercado Pago'); ok(pede('GET', '/pixt/api/pix/ver?id=' + pid, ck=cl2)[0] == 404, 'outro cliente não vê a cobrança')
    avisa(a); ok(not est(dono)['pagamentos'], 'aviso falso, sem pagar: nada muda'); aprova(a, transaction_amount=1.0); avisa(a); ok(not est(dono)['pagamentos'], 'valor diferente: nada muda'); aprova(a, transaction_amount=26.07, external_reference='outra:xyz'); avisa(a); ok(not est(dono)['pagamentos'], 'cobrança de outro lugar: nada muda')
    aprova(a, external_reference='pixt:' + pid); th = [threading.Thread(target=avisa, args=(a,)) for _ in range(8)]; [t.start() for t in th]; [t.join() for t in th]; pede('GET', '/pixt/api/pix/ver?id=' + pid, ck=cli); s = est(dono); ok(len(s['pagamentos']) == 1 and s['pagamentos'][0]['valor'] == 26.07 and s['mesas'][0]['status'] == 'paga', 'pagou: 8 avisos juntos viram 1 pagamento, mesa paga')
    # aviso perdido
    st, j, _ = pede('POST', '/pixt/api/pix', {'mesa': 2, 'valor': 10}, cl2); aprova(ult()); time.sleep(10); ok(pede('GET', '/pixt/api/pix/ver?id=' + j['id'], ck=cl2)[1]['st'] == 'pago' and len(est(dono)['pagamentos']) == 2 and est(dono)['mesas'][1]['status'] == 'aberta', 'aviso perdido: a tela do cliente confere sozinha; pagou parte, mesa segue aberta')
    st, j, _ = pede('POST', '/pixt/api/pix', {'mesa': 4, 'valor': 5}, eq); x4 = ult(); aprova(x4)
    # mesa fechada antes de cair
    st, j5, _ = pede('POST', '/pixt/api/pix', {'mesa': 5, 'valor': 5}, eq); x5 = ult(); v = pede('GET', '/pixt/api/estado', ck=dono)[1]; m5 = [m for m in v['estado']['mesas'] if m['n'] == 5][0]; pede('PUT', '/pixt/api/estado', dict(base=v['ver'], p=2, dif=dict(m=dict(mesas=dict(s=[{**m5, 'status': 'livre', 'abertaEm': 0}], d=[])), f=[])), dono); aprova(x5); avisa(x5); s = est(dono); ok(not any(p['mesa'] == 5 for p in s['pagamentos']) and 'depois que ela foi fechada' in s['registro'][0]['acao'], 'Pix que cai com a mesa fechada: não entra na mesa errada e fica no registro')
    with sync_playwright() as pw:
        b = pw.chromium.launch(); er = []
        def abre(cks, w=390, h=844):
            x = b.new_context(viewport=dict(width=w, height=h), color_scheme='dark', locale='pt-BR', timezone_id='America/Bahia', reduced_motion='reduce'); x.add_cookies([dict(name=k.split('=')[0].strip(), value=k.split('=')[1], domain='localhost', path='/pixt/') for k in cks.split(';')]); x.add_init_script("sessionStorage.setItem('pc_dono','1');sessionStorage.setItem('pc_bar_ab','1');localStorage.getItem('pc_modo_pdv')===null&&localStorage.setItem('pc_modo_pdv','0')"); g = x.new_page(); g.set_default_timeout(9000); g.on('pageerror', lambda e: er.append(str(e)[:200])); return g
        f = lambda g, n: FOTO and g.screenshot(path=f'{FOTO}/{n}.png')
        d = abre(dono, 1366, 768); d.goto(B + '/pixt/'); d.wait_for_function("typeof S!=='undefined'&&S.mesas"); d.wait_for_timeout(1500)
        t = d.evaluate("S.mesas.filter(m=>m.status!=='livre').map(m=>[m.n,conta(m).resta])"); import subprocess as sp
        srv = sp.run(['node', '--input-type=module', '-e', "import {contaMesa} from './regras.js';let t='';for await(const c of process.stdin)t+=c;const S=JSON.parse(t);console.log(JSON.stringify(S.mesas.filter(m=>m.status!=='livre').map(m=>[m.n,contaMesa(S,m).resta])))"], cwd=RAIZ, input=json.dumps(est(dono)), capture_output=True, text=True).stdout; ok(json.loads(srv) == t, f'conta do servidor igual à da tela, com serviço, couvert e adicional: {t}')
        d.evaluate("ui.view='painel';ui.pn.tab='loja';render()"); d.wait_for_timeout(5000); el = d.query_selector('#mpX'); ok(bool(el), 'configurações mostram ligado'); el and el.scroll_into_view_if_needed(); f(d, 'pix-ligado')
        g = abre('pc_cli=' + 'c' * 32 + ';pc_mesa=PX05'); g.goto(B + '/pixt/#m/PX05'); g.wait_for_function("typeof S!=='undefined'&&S.mesas.length"); g.wait_for_timeout(1500); g.evaluate("document.querySelectorAll('.hrn-x,dialog').forEach(e=>e.remove?.());PCAtende.pagar(6)"); g.wait_for_timeout(400); g.click('.at-ok'); g.wait_for_selector('#pixst[data-px]'); g.wait_for_timeout(400); f(g, 'pix-qr'); a = ult(); aprova(a); avisa(a); g.wait_for_selector('.px-ok', timeout=12000); g.wait_for_timeout(300); f(g, 'pix-pago'); ok('Pagamento confirmado' in g.inner_text('#mbox') and 'Conta da mesa paga' in g.inner_text('#mbox'), 'celular do cliente: QR, pagou, confirmou sozinho'); ok([m for m in est(dono)['mesas'] if m['n'] == 6][0]['status'] == 'paga' and not [c for c in est(dono)['chamados'] if not c['ok']], 'mesa paga e o aviso de pagamento some do garçom')
        # balcão
        d.evaluate("closeModal();S.loja.modulos.pdv=true;ui.cx.aba='venda';setView('caixa')"); d.wait_for_timeout(700); d.keyboard.press('F3'); d.keyboard.type('2x chopp'); d.keyboard.press('Enter'); d.wait_for_timeout(400); nv = d.evaluate('S.vendas.length'); d.keyboard.press('F2'); d.wait_for_timeout(400)
        if not d.query_selector('[data-pv=qr]'): d.click('[data-pv=receber]')
        d.click('[data-pv=qr]'); d.wait_for_selector('#pvQr .qr'); d.wait_for_timeout(300); f(d, 'pix-balcao'); a = ult(); ok(PG[a]['transaction_amount'] == 15.8, 'balcão: QR com o valor da venda'); aprova(a); avisa(a); d.wait_for_function(f'S.vendas.length>{nv}', timeout=12000); v = d.evaluate("S.vendas[S.vendas.length-1]"); ok(v['total'] == 15.8 and v['formas'][0]['forma'] == 'Pix' and v['formas'][0]['valor'] == 15.8, 'balcão: a venda termina sozinha quando o Pix cai')
        # retirada: o valor é o do pedido, não o que o celular diz
        ped = dict(id=345678, tipo='delivery', modo='retirada', em=t0, pag='Pix', cliente=dict(nome='Bia', tel='74999990000', consentimento_em=1), itens=[dict(pid='p1', nome='Chopp', qtd=2, preco=7.9, setor='bar', adics=[], tirar=[], obs='', status='novo')]); w = pede('GET', '/pixt/api/estado', ck=cli)[1]; r = pede('PUT', '/pixt/api/estado', dict(base=w['ver'], p=2, dif=dict(m=dict(pedidos=dict(s=[ped], d=[])), f=[])), cli)[1]; j = pede('POST', '/pixt/api/pix', {'pedido': 345678, 'valor': 0.01}, cli)[1]; ok(j.get('valor') == 15.8, f"retirada: cobra {j.get('valor')}, não o que o celular mandou"); ok(pede('POST', '/pixt/api/pix', {'pedido': 345678}, cl2)[0] == 400, 'não paga pedido de outro'); a = ult(); aprova(a); avisa(a); ok([p for p in est(dono)['pedidos'] if p['id'] == 345678][0]['pago'] is True, 'retirada paga')
        # Mercado Pago fora
        CAI[0] = 1; g = abre('pc_cli=' + 'd' * 32 + ';pc_mesa=PX02'); g.goto(B + '/pixt/#m/PX02'); g.wait_for_function("typeof S!=='undefined'&&S.mesas.length"); g.wait_for_timeout(1200); g.evaluate("PCAtende.pagar(3)"); g.wait_for_timeout(400); g.click('.at-ok'); g.wait_for_selector('#pixja', timeout=12000); ok(True, 'Mercado Pago fora do ar: volta para o Pix com a chave da loja'); CAI[0] = 0
        time.sleep(max(0, 66 - (time.time() - 0) % 1)); ok(any(p['mesa'] == 4 for p in est(dono)['pagamentos']), 'aviso perdido e ninguém olhando: a loja confere sozinha em 1 minuto')
        d.evaluate("closeModal();setView('painel');sessionStorage.setItem('pc_dono','1');ui.pn.tab='loja';render()"); d.wait_for_selector('#mpX'); d.click('#mpX'); d.wait_for_selector('#mpT'); d.locator('#mpT').scroll_into_view_if_needed(); d.evaluate("document.querySelectorAll('details').forEach(e=>{if(e.querySelector('ol'))e.open=true})"); d.wait_for_timeout(300); f(d, 'pix-desligado')
        ok(not er, 'sem erro de tela ' + '; '.join(er[:2])); b.close()
    s = pede('GET', '/pixt/_saude')[1]; ok(s['ok'] and s['gravacoes'] >= 20 and s['pedidosRede'] > 30 and 'pixt' not in json.dumps(s), f'vigia: {s}')
    ok(pede('POST', '/pixt/api/pix/conta', {'sair': 1}, dono)[0] == 200 and 'pixAuto' not in est(cli)['loja'] and pede('POST', '/pixt/api/pix', {'mesa': 3, 'valor': 5}, eq)[0] == 409, 'dono desliga')
finally:
    time.sleep(1.5); os.killpg(proc.pid, 15); print('erros do servidor que chegaram ao vigia:', ERROS) if ERROS else 0
print(f'{feitos} conferências, {len(ruins)} falhas' + (': ' + '; '.join(ruins) if ruins else '')); sys.exit(1 if ruins else 0)
