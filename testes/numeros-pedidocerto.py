# Quantidades do Pedido Certo para o Cérebro. Antes: login imitado na 8799 (TESTE_HR) e, em pedidocerto-worker, npx wrangler dev --port 8787 --var TESTE_HR:http://localhost:8799
import json, re, time, urllib.request, urllib.error, http.cookiejar
W = 'http://localhost:8787'; T = open('pedidocerto-worker/.dev.vars').read().split('ADMIN_TOKEN=')[1].split('\n')[0].strip().strip('"\''); ruim = 0; jar = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar(policy=http.cookiejar.DefaultCookiePolicy(secure_protocols=('http', 'https')))))
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok ' if c else 'ERRO', n, '' if c else x)
def pede(u, d, h={}, m='POST', op=urllib.request.urlopen):
    try: r = op(urllib.request.Request(W + u, json.dumps(d).encode(), {'content-type': 'application/json', **h}, method=m)); return r.status, json.loads(r.read())
    except urllib.error.HTTPError as e: return e.code, json.loads(e.read() or b'{}')
A = {'Authorization': 'Bearer ' + T}; P = lambda d, t: pede('/admin/painel', {**d, 'idToken': t}); L = 'teste-numeros'
pede(f'/admin/lojas/{L}/apagar', {'confirma': L}, A); c = pede('/admin/lojas', {'loja': L, 'nome': 'Teste Números', 'ramo': 'bar'}, A); ok('criou', c[0] == 201, c)
ok('só a HR Smart lê', [P({'acao': 'numeros'}, t)[0] for t in ('', 'outro')] == [401, 403]); r = P({'acao': 'numeros'}, 'adm'); l = [x for x in r[1].get('lojas', []) if x['loja'] == L]; ok('loja vazia', r[0] == 200 and l and sum(l[0]['d']) == 0, r)
k = c[1]['linkDono'].split('/equipe/')[1]; b = jar.open(urllib.request.Request(f'{W}/{L}/equipe/{k}', b'n=Teste', {'content-type': 'application/x-www-form-urlencoded'})); t0 = int(time.time() * 1000); D = 864e5
S = {'loja': {'nome': 'Teste Números', 'ramo': 'bar'}, 'produtos': [{'id': 1, 'nome': 'X', 'preco': 5}], 'mesas': [], 'pedidos': [], 'chamados': [], 'garcons': [], 'clientes': {'749': {'nome': 'Segredo da Silva', 'tel': '74999'}}, 'vendas': [{'id': i, 'em': t0 - int(d * D), 'total': 777, 'itens': [], **x} for i, (d, x) in enumerate([(0, {}), (0, {}), (1, {}), (13, {}), (20, {}), (0, {'demo': 1})], 1)]}
g = pede(f'/{L}/api/estado', {'ver': 0, 'base': 0, 'estado': S}, m='PUT', op=jar.open); ok('gravou', g[0] == 200, g); r = P({'acao': 'numeros'}, 'adm'); l = [x for x in r[1]['lojas'] if x['loja'] == L][0]
ok('por dia, sem o exemplo e sem o antigo', l['d'][13] == 2 and l['d'][12] == 1 and l['d'][0] == 1 and sum(l['d']) == 4, l); ok('totais', l['total']['vendas'] == 5 and l['total']['clientes'] == 1, l); ok('nada de nome, telefone ou valor', not re.search('Segredo|74999|777', json.dumps(r[1])), r)
pede(f'/admin/lojas/{L}/apagar', {'confirma': L}, A); print('problemas:', ruim)
