# Noites antigas fora da memória: o relatório do dono tem de dar o mesmo total antes e depois, na tela e na planilha.
# Uso: python3 teste/arquivo.py  (sobe o servidor sozinho, em outra porta e outra pasta de dados; não mexe na loja real)
import json, os, random, re, sqlite3, glob, subprocess, time, urllib.request, urllib.parse, http.client, shutil
from playwright.sync_api import sync_playwright
P = 8797; DIR = '/tmp/arquivo-estado'; shutil.rmtree(DIR, ignore_errors=True); RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); TOK = re.search(r'ADMIN_TOKEN\s*=\s*"?([^"\n]+)', open(RAIZ + '/.dev.vars').read()).group(1); proc = None
def sobe():
    global proc; lg = open('/tmp/arquivo.log', 'w'); proc = subprocess.Popen(['npx', 'wrangler', 'dev', '--port', str(P), '--inspector-port', '9335', '--persist-to', DIR], cwd=RAIZ, stdout=lg, stderr=lg, stdin=subprocess.DEVNULL, start_new_session=True)
    for _ in range(60):
        time.sleep(1)
        if 'Ready on' in open('/tmp/arquivo.log').read(): return
    raise SystemExit('servidor não subiu')
def desce(): os.killpg(proc.pid, 15); proc.wait(); time.sleep(1)
def pede(m, p, corpo=None, ck='', h={}):
    c = http.client.HTTPConnection('localhost', P); b = corpo if isinstance(corpo, str) else json.dumps(corpo) if corpo is not None else None
    c.request(m, p, b.encode() if b else None, {'Content-Type': 'application/json', **({'Cookie': ck} if ck else {}), **h}); r = c.getresponse(); return r.status, r.getheader('Set-Cookie') or '', r.read().decode()
feitos = 0
def ok(c, t):
    global feitos
    if not c: desce(); raise SystemExit('FALHOU: ' + t)
    feitos += 1; print('ok', t)
random.seed(5); DIA = 86400000; hoje = int(time.time() * 1000); ag = hoje - 60000; ped, ven, pag = [], [], []
for d in range(0, 26):
    for k in range(300 if d else 60):
        em = ag - d * DIA - random.randrange(0, 3 * 3600000 if d else 600000); n = 100000 + len(ped); q = random.randint(1, 3); pr = random.choice([7.9, 12.5, 23.0]); tot = round(q * pr, 2); fo = random.choice(['Pix', 'Dinheiro', 'Cartão'])
        ped.append(dict(id=n, tipo='mesa', mesa=1 + n % 20, origem='cliente', cli='c%d' % n, em=em, fechado=True, itens=[dict(pid='p1', nome='Chopp', qtd=q, preco=pr, setor='bar', adics=[], tirar=[], obs='', status='entregue')] + ([dict(pid='p2', nome='Porção', qtd=1, preco=30, setor='cozinha', adics=[], tirar=[], obs='', status='cancelado', motivo='Demorou')] if k % 50 == 0 else [])))
        ven.append(dict(id='v%d' % n, tipo='mesa', ref='Mesa %d' % (1 + n % 20), em=em, sub=tot, serv=0, total=tot, garcom='Ana', itens=[dict(nome='Chopp', qtd=q, valor=tot)], formas=[dict(forma=fo, valor=tot)], **({'nota': random.randint(3, 5)} if k % 7 == 0 else {})))
ven.append(dict(id='bk1', tipo='balcao', cx=1, num=57, ref='Balcão 57', em=ag - 20 * DIA, sub=10, serv=0, total=10, garcom='', itens=[dict(pid='p1', nome='Chopp', qtd=1, valor=10)], formas=[dict(forma='Pix', valor=10)])); ven.append(dict(id='bk2', tipo='balcao', cx=1, num=56, ref='Balcão 56', em=ag - 21 * DIA, sub=11, serv=0, total=11, garcom='', itens=[dict(pid='p1', nome='Chopp', qtd=1, valor=11)], formas=[dict(forma='Pix', valor=11)]))
E = dict(loja=dict(nome='Arquivo', ramo='bar', cor='#222', modulos={}, respeitarHorario=False, taxa=3), setores=['bar', 'cozinha'], produtos=[dict(id='p1', nome='Chopp', cat='Chopp', preco=7.9, setor='bar', grupos=[], removiveis=[]), dict(id='p2', nome='Porção', cat='Porções', preco=30, setor='cozinha', grupos=[], removiveis=[])], mesas=[dict(n=i + 1, codigo='AR%02d' % i, status='livre', abertaEm=0, garcom='', serv=True) for i in range(20)], pedidos=ped, vendas=ven, pagamentos=[], chamados=[], espera=[], fones=[], rascunhos={}, clientes={}, registro=[], garcons=[dict(nome='Ana', pin='1111')], entregadores=[], cupons=[], reservas=[], assin=[], caixas=[], mudancas=[], donoPin='ABCD2345', v2=1, v3=1, monteV=1)
sobe()
try:
    st, _, t = pede('POST', '/admin/lojas', dict(loja='arquivo', nome='Arquivo', ramo='bar'), h={'Authorization': 'Bearer ' + TOK}); ok(st == 201, 'loja de teste criada'); link = urllib.parse.urlparse(json.loads(t)['linkDono']).path
    c = http.client.HTTPConnection('localhost', P); c.request('POST', link, 'n=Dono', {'Content-Type': 'application/x-www-form-urlencoded'}); r = c.getresponse(); ck = r.getheader('Set-Cookie').split(';')[0]
    st, _, t = pede('PUT', '/arquivo/api/estado', dict(estado=E), ck); ok(st == 200, f'{len(ped)} pedidos e {len(ven)} vendas em 26 noites')
    LE = """async p => { ui.view='painel'; ui.pn.tab='relatorios'; ui.pn.rp=p; render(); for (let i=0;i<100 && (faltaNoite('vendas',ini(29))||faltaNoite('pedidos',ini(29)));i++) await new Promise(r=>setTimeout(r,100)); render(); const [a,b]=periodoRel(), l=vendasEntre(a,b), n=notaMedia(); return { n:l.length, cent:l.reduce((s,v)=>s+Math.round(v.total*100),0), canc:pedidosEntre(a,b).flatMap(p=>p.itens.filter(i=>i.status==='cancelado')).length, nota:n&&n.m+'/'+n.q, hot:S.vendas.length, prox:Math.max(...S.vendas.filter(v=>v.tipo==='balcao').map(v=>v.num)), texto:document.querySelector('main,#app,body').innerText.replace(/\\s+/g,' ').slice(0,60000) } }"""
    def olha(pw):
        b = pw.chromium.launch(); x = b.new_context(viewport=dict(width=1366, height=768)); k, v = ck.split('=', 1); x.add_cookies([dict(name=k, value=v, domain='localhost', path='/arquivo/')]); pg = x.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e))); pg.goto(f'http://localhost:{P}/arquivo/', wait_until='load'); pg.evaluate("sessionStorage.setItem('pc_dono','1')"); pg.wait_for_function('typeof S!=="undefined"&&S.vendas'); return b, x, pg, er
    with sync_playwright() as pw:
        b, x, pg, er = olha(pw); antes = {p: pg.evaluate(LE, p) for p in ['hoje', 'ontem', '7', '30']}; b.close()
        desce(); f = [q for q in glob.glob(DIR + '/**/*.sqlite', recursive=True) if 'metadata' not in q]; n = 0
        for q in f:
            d = sqlite3.connect(q)
            try: n += d.execute("UPDATE meta SET v='1' WHERE k='limpaEm'").rowcount; d.commit()
            except sqlite3.OperationalError: pass
            d.close()
        ok(n == 1, 'hora da limpeza adiantada'); sobe()
        cod = json.loads(pede('GET', '/arquivo/api/estado', ck=ck)[2]); pede('PUT', '/arquivo/api/estado', dict(base=cod['ver'], p=2, dif=dict(m=dict(chamados=dict(s=[dict(id='abcd1', mesa=1, tipo='garcom', em=hoje, ok=False)], d=[])), f=[])), ck); time.sleep(4)
        s = json.loads(pede('GET', '/arquivo/api/estado', ck=ck)[2])['estado']; ok(len(s['vendas']) < len(ven) and len(s['pedidos']) < len(ped) and s.get('arq'), f"memória aliviada: {len(s['vendas'])} vendas e {len(s['pedidos'])} pedidos")
        b, x, pg, er = olha(pw); depois = {p: pg.evaluate(LE, p) for p in ['hoje', 'ontem', '7', '30']}
        for p in antes:
            a, z = antes[p], depois[p]; ok((a['n'], a['cent'], a['canc'], a['nota']) == (z['n'], z['cent'], z['canc'], z['nota']), f"{p}: {z['n']} vendas, R$ {z['cent'] / 100:.2f}, {z['canc']} cancelados, nota {z['nota']}")
            ok(re.findall(r'R\$ ?[\d.,]+', a['texto']) == re.findall(r'R\$ ?[\d.,]+', z['texto']), f'{p}: todos os valores da tela iguais')
        ok(antes['30']['prox'] == depois['30']['prox'] == 57, 'número da próxima venda do balcão continua')
        pg.screenshot(path='/tmp/arq-rel.png'); pg.evaluate("S.canceladas=[{...antigas('vendas',0,Infinity).find(v=>v.id==='bk2'),canc:Date.now()}];save()"); time.sleep(1.5); z = pg.evaluate(LE, '30'); ok(z['cent'] == antes['30']['cent'] - 1100, 'venda antiga cancelada sai do total'); b.close()
        b, x, pg, er = olha(pw); z = pg.evaluate(LE, '30'); ok(z['cent'] == antes['30']['cent'] - 1100, 'e continua fora ao abrir de novo')
        pg.evaluate("location.reload()"); pg.wait_for_function('typeof S!=="undefined"&&S.vendas'); x.set_offline(True); t = pg.evaluate("()=>{ui.view='painel';ui.pn.tab='relatorios';ui.pn.rp='30';render();return new Promise(r=>setTimeout(()=>{render();r(document.body.innerText)},900))}"); ok('Sem internet para buscar as noites anteriores' in t, 'sem internet, o relatório avisa que está incompleto'); pg.screenshot(path='/tmp/arq-sem.png'); x.set_offline(False)
        ok(not er, 'sem erro de tela ' + '; '.join(er[:2])); b.close()
    ok(pede('GET', '/arquivo/api/velho?k=vendas&de=0&ate=9e12')[0] == 403, 'cliente não lê o arquivo'); print(f'{feitos} conferências: tudo certo')
finally:
    if proc.poll() is None: desce()
