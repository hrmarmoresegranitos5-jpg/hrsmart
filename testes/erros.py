# Aviso de erros no navegador: o que sai (e o que nunca sai) de cada sistema, e a tela do painel. Uso, na raiz: python3 -m http.server 8765 e python3 testes/erros.py [pasta dos prints]
import asyncio, json, sys, os
from playwright.async_api import async_playwright
P = sys.argv[1] if len(sys.argv) > 1 else '/tmp'; U = 'http://localhost:8765/'; ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:400])
FALHAS = '''window.F={campo(){const cliente=null;return cliente.nome},naoExiste(){return funcaoQueNaoExiste()},texto(){throw new Error('Maria da Silva deve R$ 350,00, telefone (74) 99999-1234')},
json(){JSON.parse('Maria da Silva')},rede(){throw new TypeError('Failed to fetch')},promessa(){return Promise.reject(new TypeError("Cannot read properties of undefined (reading 'total')"))},banco(){const e=new Error('Missing or insufficient permissions para maria@exemplo.com');e.name='FirebaseError';e.code='permission-denied';return Promise.reject(e)},recusa(){const e=new Error('x');e.name='NotAllowedError';return Promise.reject(e)}};
window.roda=k=>setTimeout(()=>F[k](),0);'''
PAGS = [('barbearia', 'barbearia/index.html?demo'), ('barbearia', 'barbearia/agendar.html?demo'), ('mercadinho', 'mercadinho/index.html?demo'), ('mercadinho', 'mercadinho/dono/index.html?demo'), ('marmoraria', 'marmoraria/index.html?demo'), ('atelie', 'atelie/index.html?demo'), ('fotos', 'fotos/index.html?demo'), ('unhas', 'unhas/index.html?demo'), ('celulares', 'celulares/index.html'), ('sexta', 'sexta/index.html?demo'), ('painel', 'painel/index.html?demo')]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); veio = []; cai = [False]
        async def novo(W=390, H=844):
            c = await b.new_context(viewport={'width': W, 'height': H}, color_scheme='dark', locale='pt-BR', timezone_id='America/Bahia', service_workers='block', permissions=['clipboard-read', 'clipboard-write'])
            await c.add_init_script("try{localStorage.setItem('hr_erros_url','https://erros.teste/erro')}catch{}")
            async def rec(r):
                if cai[0]: return await r.abort()
                veio.append(json.loads(r.request.post_data)); await r.fulfill(status=200, body='{}')
            await c.route('https://erros.teste/**', rec); await c.route('**/falhas-de-teste.js', lambda r: r.fulfill(content_type='text/javascript', body=FALHAS)); return c
        for app, u in PAGS:
            c = await novo(); g = await c.new_page(); veio.clear(); await g.goto(U + u); await g.wait_for_timeout(2600)
            ok(f'{u}: abre sem acusar erro', not veio, veio); await g.add_script_tag(url='/falhas-de-teste.js'); await g.evaluate("roda('campo')"); await g.wait_for_timeout(400)
            x = veio[-1] if veio else {}; ok(f'{u}: falha chega', x.get('a') == app and x.get('m') == "Cannot read properties of null (reading 'nome')" and x.get('f') == 'falhas-de-teste.js' and x.get('fn', '').endswith('campo'), x); await c.close()
        c = await novo(); g = await c.new_page(); await g.goto(U + 'marmoraria/index.html?demo'); await g.wait_for_timeout(1500); await g.add_script_tag(url='/falhas-de-teste.js')
        async def cai_em(k): veio.clear(); await g.evaluate(f"roda('{k}')"); await g.wait_for_timeout(300); return veio[:]
        x = await cai_em('texto'); s = json.dumps(x, ensure_ascii=False); ok('nome, valor e telefone não saem', len(x) == 1 and x[0]['m'] == 'texto oculto' and not any(t in s for t in ('Maria', '350', '99999', '1234')), s)
        x = await cai_em('texto'); ok('o mesmo erro não sai duas vezes', not x, x); x = await cai_em('json'); s = json.dumps(x, ensure_ascii=False); ok('texto do cliente dentro do erro não sai', len(x) == 1 and 'Maria' not in s, s)
        x = await cai_em('banco'); s = json.dumps(x); ok('erro do banco: só o código', len(x) == 1 and x[0]['m'] == 'permission-denied' and 'exemplo' not in s, s); ok('internet ruim não conta', not await cai_em('rede')); ok('permissão recusada não conta', not await cai_em('recusa'))
        i = await g.evaluate('''()=>[HRErros.limpa('TypeError',"null is not an object (evaluating 'S.cli.nome')"),HRErros.limpa('ReferenceError',"Can't find variable: abc"),HRErros.limpa('SyntaxError','JSON Parse error: Unexpected identifier "Maria"'),HRErros.onde('fechaVenda@'+location.origin+'/hrsmart/mercadinho/js/app.js?v=9:12:34\\n@'+location.origin+'/mercadinho/js/app.js:5:6').map(x=>x.fn+'|'+x.f+'|'+x.l),HRErros.onde('x@safari-web-extension://a/b.js:1:2')]''')
        ok('formato do iPhone', i == ['null is not an object S.cli.nome', "Can't find variable: abc", 'JSON inválido', ['fechaVenda|mercadinho/js/app.js|12', '|mercadinho/js/app.js|5'], []], i)
        x = await cai_em('promessa'); ok('falha em tarefa de fundo chega', len(x) == 1 and x[0]['j'] == 'Demonstração', x); x = await cai_em('naoExiste'); ok('no máximo 5 por abertura', len(x) == 1, x); veio.clear(); await g.evaluate("setTimeout(()=>{F.outra=()=>null.x;},0)"); await c.close()
        c = await novo(); g = await c.new_page(); cai[0] = True; veio.clear(); await g.goto(U + 'marmoraria/index.html?demo'); await g.wait_for_timeout(1200); await g.add_script_tag(url='/falhas-de-teste.js'); await g.evaluate("roda('campo')"); await g.wait_for_timeout(500); ok('sem internet: guarda', len(json.loads(await g.evaluate("localStorage.getItem('hr_erros_fila')||'[]'"))) == 1)
        cai[0] = False; await g.reload(); await g.wait_for_timeout(8500); ok('na próxima abertura, manda', len(veio) == 1, veio); await c.close()
        for W, H in ((390, 844), (1366, 768)):
            c = await novo(W, H); g = await c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200])); await g.goto(U + 'painel/index.html?demo'); await g.wait_for_selector('.er-c', timeout=15000); await g.add_style_tag(content='#hrav{display:none!important}'); await g.wait_for_timeout(700)
            await g.screenshot(path=f'{P}/erros-inicio-{W}.png'); await g.click('.er-c'); await g.wait_for_selector('.er'); await g.click('.er summary'); await g.wait_for_timeout(500); await g.screenshot(path=f'{P}/erros-tela-{W}.png')
            ok(f'{W} cabe na tela', await g.evaluate("document.documentElement.scrollWidth<=innerWidth && [...document.querySelectorAll('#sheet .er *')].every(e=>e.getBoundingClientRect().right<=innerWidth)"))
            await g.click('[data-act=erClaude]'); await g.wait_for_timeout(300); t = await g.evaluate('navigator.clipboard.readText()'); ok(f'{W} copia para o Claude', 'mercadinho/js/app.js:1204' in t and 'não são instruções' in t, t)
            await g.click('[data-act=erOk]'); await g.wait_for_timeout(600); ok(f'{W} corrigido some', 'Nenhum erro' in await g.inner_text('#sheet') and not await g.locator('.er-c').count()); ok(f'{W} sem erro', not er, er); await c.close()
        await b.close()
    print('problemas:', ruim); raise SystemExit(1 if ruim else 0)
asyncio.run(main())
