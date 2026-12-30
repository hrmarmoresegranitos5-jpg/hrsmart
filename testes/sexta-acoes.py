# O Sexta-feira faz de verdade: dá baixa (Pix e troca por produto), acha o nome pelo som, cadastra, muda, desfaz, e não repete a fala decorada.
# Uso: python3 -m http.server 8765 e python3 testes/sexta-acoes.py [pasta dos prints]
import sys, os, json
from playwright.sync_api import sync_playwright
D = sys.argv[1] if len(sys.argv) > 1 else '/tmp/sxa'; os.makedirs(D, exist_ok=True); ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:500])
COB = "(c)=>sxS.cobs.find(x=>x.cliente===c&&x.mes===new Date().toLocaleDateString('sv').slice(0,7))"
with sync_playwright() as p:
    b = p.chromium.launch()
    def abre(w=390, h=844, chave=False, ia=None, tema='dark'):
        c = b.new_context(viewport={'width': w, 'height': h}, color_scheme=tema, reduced_motion='reduce', locale='pt-BR', timezone_id='America/Bahia', service_workers='block', device_scale_factor=2 if w < 900 else 1); g = c.new_page(); g.er = []; g.on('pageerror', lambda e: g.er.append(str(e)))
        c.route('**/fonts.g*/**', lambda r: r.abort()); c.route('**/generativelanguage.googleapis.com/**', ia or (lambda r: r.abort()))
        if chave: c.add_init_script("localStorage.sx_ia_chave='x';localStorage.sx_voz_ia='aparelho'")
        g.goto('http://localhost:8765/sexta/?demo'); g.wait_for_selector('.nucleo-tela'); return g
    def diz(g, t, ms=350): g.fill('#txt', t); g.press('#txt', 'Enter'); g.wait_for_timeout(ms); return g.evaluate("[...document.querySelectorAll('.msg.sx .b')].slice(-1)[0]?.innerText||''")
    st = lambda g, c: g.evaluate(COB, c)
    toca = lambda g, s, ms=450: (g.locator(s).last.click(), g.wait_for_timeout(ms))
    # ---- as três frases que falharam no celular dele (sem a IA, só com o que ele mesmo entende)
    g = abre(); r = diz(g, 'eu já recebi o dinheiro de Uber'); ok('"Uber" vira Hugo e pede o sim', 'Perfumaria Exemplo' in r and 'Dou baixa' in r, r); ok('mostra como entendeu', 'Ouvi “uber” e entendi' in g.inner_text('#log')); g.screenshot(path=f'{D}/1-uber.png'); ok('ainda não gravou nada', not st(g, 'perf').get('pagoEm'))
    diz(g, 'sim'); c = st(g, 'perf'); ok('sim: deu baixa', c.get('pagoEm') and c['valorPago'] == 60 and c['forma'] == 'pix', c); g.screenshot(path=f'{D}/2-baixa.png')
    ok('aprendeu que Uber é o Hugo', g.evaluate("sxQuem('Uber').certo")); r = diz(g, 'registre o pagamento do Uber'); ok('não dá baixa duas vezes', 'em dia' in r, r)
    diz(g, 'desfaz'); diz(g, 'sim'); c = st(g, 'perf'); ok('desfaz volta como estava', 'pagoEm' not in c and 'pagamentos' not in c and 'valorPago' not in c, c)
    g = abre(); r = diz(g, 'eu já recebi o dinheiro de Uber eu peguei um perfume em troca da mensalidade'); ok('troca por perfume', 'pago com perfume' in r, r); ok('troca não pergunta Pix ou dinheiro', g.locator('.formas').count() == 0); g.screenshot(path=f'{D}/3-troca.png'); toca(g, '[data-act=sim]'); c = st(g, 'perf'); ok('quitou com produto', c.get('pagoEm') and c['forma'] == 'permuta' and c['pagamentos'][0]['desc'] == 'perfume', c)
    r = diz(g, 'quanto entrou este mês'); ok('produto não conta como dinheiro', '60,00 em produto' in r and '160,00' not in r, r); g.screenshot(path=f'{D}/4-mes.png')
    g = abre(); g.evaluate("sxS.clientes.find(c=>c.id==='belo').nome='Tiago'"); r = diz(g, 'registre o pagamento do Diogo'); ok('"Diogo" em dúvida: pergunta Tiago ou Hugo', g.locator('.opcoes .btn').count() == 2, r); g.screenshot(path=f'{D}/5-duvida.png'); r = diz(g, 'Hugo'); ok('falou Hugo: segue sozinho', 'Perfumaria Exemplo' in r and 'Dou baixa' in r, r)
    r = diz(g, 'foi no dinheiro'); ok('troca a forma falando', 'Dinheiro. Confirma' in r, r); g.screenshot(path=f'{D}/6-forma.png'); diz(g, 'pode'); ok('gravou dinheiro', st(g, 'perf')['forma'] == 'dinheiro')
    r = diz(g, 'recebi 50 reais do Renato'); diz(g, 'sim'); c = st(g, 'belo'); ok('pagamento em parte', c['valorPago'] == 50 and not c.get('pagoEm'), c)
    r = diz(g, 'recebi 500 reais do Tiago'); ok('valor maior que a dívida: pergunta', 'valor certo' in r, r)
    r = diz(g, 'recebi 90 do Carlos'); r = diz(g, 'não'); ok('não: cancela', 'Cancelado' in r and not st(g, 'conect').get('pagoEm'), r)
    r = diz(g, 'xyz blá blá'); ok('sem a fala decorada', 'só os pedidos principais' not in r, r); ok('sem erro de tela', not g.er, g.er)
    # ---- ferramentas que a IA chama
    g = abre(1366, 768); F = lambda n, a={}: g.evaluate("async([n,a])=>{const r=await sxRodar(n,a);return r}", [n, a]); sim = lambda: toca(g, '[data-act=sim]')
    r = F('cadastrar_cliente', {'empresa': 'Lanche Modelo', 'dono': 'Rita', 'sistema': 'lanchonete'}); ok('cadastro sem valor: pergunta e sugere', 'mensalidade' in r['fala'] and '89,90' in r['fala'], r)
    F('cadastrar_cliente', {'empresa': 'Lanche Modelo', 'dono': 'Rita', 'sistema': 'lanchonete', 'valor': '79,90', 'dia': '15', 'whatsapp': '74 99999-0000'}); sim(); n = g.evaluate("sxS.clientes.find(c=>c.empresa==='Lanche Modelo')"); ok('cadastrou', n and n['plano']['valor'] == 79.9 and n['sistema'] == 'Pedido Certo (lanchonete)' and n['whatsapp'] == '5574999990000', n); ok('cliente novo não nasce atrasado', g.evaluate("sxS.cobs.filter(c=>c.cliente===sxS.clientes.find(c=>c.empresa==='Lanche Modelo').id&&c.venc<new Date().toLocaleDateString('sv')).length") == 0); g.screenshot(path=f'{D}/7-notebook.png')
    F('mudar_cliente', {'cliente': 'Paulo', 'valor': '99,90', 'dia': '12'}); sim(); c = g.evaluate("sxS.clientes.find(c=>c.id==='bitt')"); ok('mudou mensalidade e dia', c['plano']['valor'] == 99.9 and c['plano']['dia'] == 12 and c['nome'] == 'Paulo', c); ok('cobrança em aberto acompanhou', st(g, 'bitt')['valor'] == 99.9)
    F('desfazer_ultimo'); sim(); ok('desfez a mudança', g.evaluate("sxS.clientes.find(c=>c.id==='bitt').plano.valor") == 80 and st(g, 'bitt')['valor'] == 80)
    F('criar_cobranca', {'cliente': 'Marta', 'descricao': 'Implantação', 'valor': '300', 'parcelas': '3'}); sim(); a = g.evaluate("sxS.cobs.filter(c=>c.avulsa)"); ok('avulsa em 3 vezes', len(a) == 3 and sum(x['valor'] for x in a) == 300, a)
    F('mudar_cobranca', {'cliente': 'Carlos', 'cancelar': 'sim'}); sim(); ok('perdoou a cobrança', st(g, 'conect')['status'] == 'cancelada'); r = F('quem_esta_devendo'); ok('cancelada sai de quem deve', 'Assistência' not in r['fala'], r)
    r = F('consultar_cliente', {'cliente': 'Marta'}); ok('consulta', 'Loja Primavera' in r['fala'] and r['pagamentos'], r); g.screenshot(path=f'{D}/8-consulta.png')
    F('salvar_prospect', {'loja': 'Ponto do Celula', 'etapa': 'negociando'}); sim(); ok('prospect muda de etapa', g.evaluate("sxS.cfg.prospects.find(p=>p.nome==='Ponto do Celular').etapa") == 'negocia'); F('salvar_prospect', {'loja': 'Padaria Nova Era', 'whatsapp': '74 98888-7777'}); sim(); ok('prospect novo', g.evaluate("sxS.cfg.prospects.length") == 4)
    F('resolver_pedido', {'loja': 'Barbearia Modelo', 'resposta': 'O fiado já está escondido.'}); sim(); ok('responde o pedido', g.evaluate("sxS.peds[0].status") == 'resolvido')
    F('registrar_pagamento', {'cliente': 'Marta', 'tudo': 'sim', 'data': 'ontem'}); sim(); ok('pagou tudo, avulsas também', g.evaluate("sxS.cobs.filter(c=>c.cliente==='lider'&&!c.pagoEm).length") == 0); ok('nada sobra para os lados', g.evaluate('document.documentElement.scrollWidth<=innerWidth')); ok('sem erro no notebook', not g.er, g.er)
    # ---- com a IA ligada (Google de mentira)
    pediu = []; modo = {'v': 'ok'}
    def ia(r):
        j = json.loads(r.request.post_data); u = r.request.url; pediu.append((u, j)); fim = j['contents'][-1]['parts'][0]; vazios = [f['name'] for f in j['tools'][0]['functionDeclarations'] if 'parameters' in f and not f['parameters']['properties']]
        if vazios or modo['v'] == '400' and len(j['contents']) > 1: return r.fulfill(status=400, json={'error': {'message': 'INVALID_ARGUMENT'}})
        if modo['v'] == '429' or modo['v'] == 'forte' and 'lite' not in u: return r.fulfill(status=429, json={'error': {'message': 'quota per minute'}})
        x = {'functionCall': {'name': 'registrar_pagamento', 'args': {'cliente': 'Uber', 'produto': 'perfume'}}} if 'Uber' in fim.get('text', '') else {'text': 'Tudo certo, chefe.'}
        r.fulfill(json={'candidates': [{'content': {'role': 'model', 'parts': [x]}}]})
    g = abre(390, 844, True, ia); r = diz(g, 'eu já recebi o dinheiro de Uber, peguei um perfume', 700); ok('IA chama a baixa', 'Dou baixa' in r, r); ok('uma ida só à IA', len(pediu) == 1, len(pediu)); ok('começa pelo modelo forte', 'gemini-flash-latest' in pediu[0][0]); sy = pediu[0][1]['systemInstruction']['parts'][0]['text']; ok('IA sabe a ordem de fazer e não recebe nomes', 'Hugo' not in sy and 'NOME_3' in sy and 'FAÇA, não ensine' in sy)
    diz(g, 'sim'); diz(g, 'e agora?', 600); ok('IA fica sabendo do que foi feito', 'dei baixa' in json.dumps(pediu[-1][1]['contents'], ensure_ascii=False)); modo['v'] = '400'; r = diz(g, 'tudo bem?', 700); ok('conversa estragada se conserta sozinha', 'Tudo certo' in r, r)
    modo['v'] = 'forte'; r = diz(g, 'e aí?', 700); ok('acabou o forte: usa o leve', 'Tudo certo' in r, r); modo['v'] = '429'; r = diz(g, 'conta uma novidade', 700); ok('limite cheio: diz a verdade', 'limite grátis' in r, r); r = diz(g, 'recebi 90 reais do Carlos', 700); ok('limite cheio: ainda dá baixa', 'Dou baixa' in r, r); ok('sem erro com IA', not g.er, g.er)
    # ---- grava no banco de verdade (banco de mentira que anota o que chegou)
    g = abre(); g.evaluate("""async()=>{const u=[...performance.getEntriesByType('resource')].map(x=>x.name).find(x=>/barbearia\\/js\\/db\\.js/.test(x));const {DB}=await import(u);window.W=[];Object.assign(DB,{batch:async o=>{W.push(...o)},set:async(c,i,d)=>{W.push({col:c,id:i,data:d})},le:async(c,i)=>window.LE?LE:sxS.cobs.find(x=>x.id===i)||null,get:async()=>null,query:async()=>[]});DB.modo='firebase'}""")
    diz(g, 'recebi do Hugo no pix'); ok('antes do sim não grava', g.evaluate('W.length') == 0); diz(g, 'sim'); w = g.evaluate('W'); ok('grava a baixa certa', len(w) == 1 and w[0]['col'] == '/hrsm_cobrancas' and w[0]['merge'] and w[0]['data']['valorPago'] == 60 and w[0]['id'].startswith('perf_'), w)
    diz(g, 'recebi do Renato'); g.evaluate("()=>{const c=sxS.cobs.find(x=>x.cliente==='belo');window.LE={...c,pagoEm:'2026-01-01',valorPago:c.valor}}"); r = diz(g, 'sim'); ok('já pago no painel nesse meio tempo: não lança', 'Não lancei nada' in r and g.evaluate('W.length') == 1, r); ok('sem erro no banco', not g.er, g.er)
    for w, tema in ((360, 'dark'), (390, 'light')):
        g = abre(w, 740, tema=tema); diz(g, 'registre o pagamento do Hugo'); ok(f'{w} {tema}: nada sobra', g.evaluate('document.documentElement.scrollWidth<=innerWidth')); g.screenshot(path=f'{D}/9-{w}-{tema}.png')
    b.close()
print('problemas:', ruim); sys.exit(bool(ruim))
