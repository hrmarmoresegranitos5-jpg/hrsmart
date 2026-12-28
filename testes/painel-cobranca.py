# Painel: receber em partes, desfazer, crédito, recibo, mudar o cliente e cobrança avulsa (contas em painel/js/regras.js).
# Uso: python3 -m http.server 8765 e python3 testes/painel-cobranca.py
import sys
from playwright.sync_api import sync_playwright
ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:400])
with sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(viewport={'width': 1366, 'height': 900}, reduced_motion='reduce', locale='pt-BR', timezone_id='America/Bahia', service_workers='block'); c.route('**/fonts.g*/**', lambda r: r.abort()); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e))); g.on('dialog', lambda d: d.accept())
    g.add_init_script("window.ABRIU=[];window.open=u=>{ABRIU.push(String(u));return {}}"); g.goto('http://localhost:8765/painel/?demo'); g.wait_for_function("localStorage.getItem('bb_root_hrsm_cobrancas')||Object.keys(localStorage).some(k=>/hrsm_cobrancas/.test(k))"); g.wait_for_timeout(2500)
    cob = lambda i: g.evaluate("i=>JSON.parse(localStorage[Object.keys(localStorage).find(k=>/hrsm_cobrancas/.test(k))])[i]", i)
    def ac(a, **d): g.evaluate("([a,d])=>{const x=document.createElement('button');x.dataset.act=a;Object.assign(x.dataset,d);document.body.append(x);x.click();x.remove()}", [a, d]); g.wait_for_timeout(500)
    i = g.evaluate("()=>{const o=JSON.parse(localStorage[Object.keys(localStorage).find(k=>/hrsm_cobrancas/.test(k))]);return Object.keys(o).filter(k=>k.startsWith('conect_')&&!o[k].pagoEm).sort()[0]}"); ok('tem cobrança em aberto', i)
    ac('receber', id=i); g.fill('#rVal', '30'); ac('confReceber', id=i); x = cob(i); ok('recebeu uma parte', x['valorPago'] == 30 and not x.get('pagoEm') and x['pagamentos'][0]['forma'] == 'pix', x)
    ac('receber', id=i); g.fill('#rVal', '49'); ac('confReceber', id=i); x = cob(i); ok('quitou', x['valorPago'] == 79 and x.get('pagoEm') and len(x['pagamentos']) == 2, x)
    ac('recibo', id=i); ok('recibo', any('Recibo' in u for u in g.evaluate('ABRIU')), g.evaluate('ABRIU')); ac('desfazer', id=i); x = cob(i); ok('desfez', not x.get('pagoEm') and x['valorPago'] == 0, x)
    ac('cobrar', id=i); ok('cobrança com Pix', any('br.gov.bcb.pix' in u for u in g.evaluate('ABRIU')))
    m = g.evaluate("new Date().toLocaleDateString('sv').slice(0,7)"); ac('usoAdd', id='bitt_' + m); g.fill('#uVal', '25'); g.fill('#uDesc', 'Perfume'); ac('usoSalvar', id='bitt_' + m); ok('uso do crédito', any(u['desc'] == 'Perfume' and u['valor'] == 25 for u in cob('bitt_' + m)['usos']), cob('bitt_' + m))
    ac('editarCli', id='conect') if g.evaluate("1") else 0
    if not g.locator('#fVal').count(): ac('abrirCli', id='conect'); g.locator('[data-act=editCli],[data-act=formCli],[data-act=novoCli][data-id=conect]').first.click(); g.wait_for_timeout(400)
    g.fill('#fVal', '85'); ac('salvarCli', id='conect'); g.wait_for_timeout(500); ok('valor novo vale para a aberta', cob(i)['valor'] == 85, cob(i))
    for v in ('inicio', 'clientes', 'cobrancas', 'vendas', 'cerebro', 'ajustes', 'apps'): ac('ir', v=v)
    ok('sem erro', not er, er); b.close()
print('problemas:', ruim); sys.exit(bool(ruim))
