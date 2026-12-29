# Embalagem com a marca no Monte o seu (pedidocerto/embala.js). Rodar da raiz do repositório: python3 testes/embalagem-pc.py [pasta dos prints]
import sys, threading, http.server
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1', 8131), Q).serve_forever, daemon=True).start()
P = sys.argv[1] if len(sys.argv) > 1 else None; ruim = 0; U = 'http://127.0.0.1:8131/pedidocerto/'
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else x)
MONTA = "([tipo, ings, ctx]) => { const p = S.produtos.find(x => x.monte === tipo); PCMonte.abrir(p, ctx || 'cli'); const g = p.grupos.find(g => g.opcoes.some(o => o.ing)); ings.forEach(n => document.querySelector(`[data-mais=\"${g.opcoes.findIndex(o => o.ing === n)}\"]`).click()); }"
VIU = "() => { window._viu = 0; const e = PCEmbala.embala; if (!window._emb) { window._emb = 1; PCEmbala.embala = o => { window._viu++; return e(o); }; } }"
def pronto(g): g.wait_for_selector('.mt.feito .mt-pe [data-mt=ver]', timeout=9000)
with sync_playwright() as p:
    b = p.chromium.launch()
    for nome, vp, tema in [('cel', (390, 844), 'dark'), ('note', (1366, 768), 'light')]:
        x = b.new_context(viewport=dict(width=vp[0], height=vp[1]), color_scheme=tema); g = x.new_page(); erros = []; g.on('pageerror', lambda e: erros.append(str(e)))
        g.goto(U); g.wait_for_timeout(2500); g.evaluate("setView('cliente')"); g.evaluate(VIU)
        for tipo, ings in [('pilha', ['alface', 'tomate', 'queijo', 'bacon']), ('pizza', ['mussarela', 'calabresa', 'azeitona']), ('tigela', ['banana', 'morango'])]:
            n = g.evaluate('ui.cli.cart.length'); g.evaluate(MONTA, [tipo, ings]); g.wait_for_timeout(2300); g.click('[data-mt=por]'); g.wait_for_selector('.cx-camada')
            if P: g.evaluate("t => document.querySelector('.cx-camada').getAnimations({subtree:true}).forEach(a => { a.pause(); a.currentTime = t })", 1230 if tipo == 'pilha' else 900 if tipo == 'pizza' else 700); g.wait_for_timeout(120); g.screenshot(path=f'{P}/{nome}-{tipo}.png'); g.evaluate("() => document.querySelector('.cx-camada').getAnimations({subtree:true}).forEach(a => a.finish())")
            pronto(g); ok(f'{nome} {tipo}: embalou e entrou uma vez', g.evaluate('ui.cli.cart.length') == n + 1 and g.locator('.cx-camada').count() == 0); g.click('[data-mt=voltar]')
        ok(f'{nome}: embalou as três', g.evaluate('_viu') == 3)
        g.evaluate(MONTA, ['pilha', ['queijo']]); g.click('[data-mt=por]'); g.wait_for_selector('.cx-camada'); g.keyboard.press('Escape'); g.wait_for_timeout(300); ok(f'{nome}: fechar no meio não perde nem repete', g.evaluate('ui.cli.cart.length') == 4)
        v = g.evaluate('_viu'); g.evaluate("S.loja.modulos = { ...Object.fromEntries(MODS_PC.map(x => [x[0], modOn(x[0])])), embala: false }"); g.evaluate(MONTA, ['pilha', ['queijo']]); g.click('[data-mt=por]'); pronto(g); ok(f'{nome}: desligado, volta ao jeito antigo', g.evaluate('_viu') == v and g.evaluate('ui.cli.cart.length') == 5); g.click('[data-mt=voltar]')
        g.evaluate("S.loja.modulos.embala = true"); g.evaluate(MONTA, ['pilha', ['queijo'], 'gar']); g.click('[data-mt=por]'); pronto(g); ok(f'{nome}: garçom sem animação longa', g.evaluate('_viu') == v); g.click('[data-mt=voltar]')
        ok(f'{nome}: função na lista e cor na aparência', g.evaluate("MODS_PC.some(m => m[0] === 'embala') && cardMarca().includes('Cor da embalagem')"))
        g.evaluate("pcMarca.emb('preta')"); ok(f'{nome}: cor guardada', g.evaluate("S.loja.embCor") == 'preta')
        ok(f'{nome}: sem erro na página', not erros, erros); ok(f'{nome}: nada passa da largura', g.evaluate('document.documentElement.scrollWidth') <= vp[0])
        if nome == 'cel':
            g.evaluate("async () => { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; }"); g.reload(); g.wait_for_timeout(2500); g.evaluate("() => { S.loja.embCor = 'preta'; save(); }"); g.wait_for_timeout(1000); x.set_offline(True); g.reload(); g.wait_for_timeout(2500); g.evaluate("setView('cliente')"); g.evaluate(VIU); g.evaluate(MONTA, ['pilha', ['queijo']]); g.click('[data-mt=por]'); pronto(g); ok('sem internet: embala igual', g.evaluate('_viu') == 1 and g.evaluate("S.loja.embCor") == 'preta')
        x.close()
    x = b.new_context(reduced_motion='reduce'); g = x.new_page(); g.goto(U); g.wait_for_timeout(2000); g.evaluate("setView('cliente')"); g.evaluate(VIU); g.evaluate(MONTA, ['pilha', ['queijo']]); g.click('[data-mt=por]'); pronto(g); ok('reduzir movimento: sem animação', g.evaluate('_viu') == 0)
    b.close()
print('problemas:', ruim); sys.exit(1 if ruim else 0)
