# Depois das 21h na Bahia já é "amanhã" em Londres: venda, teste grátis e hora do pedido têm de seguir o dia daqui. Servidor na raiz, porta 8765. Uso: python3 testes/fuso-21h.py [pasta dos prints]
import sys, re
from playwright.sync_api import sync_playwright
P = sys.argv[1] if len(sys.argv) > 1 else '/tmp/s'; U = 'http://localhost:8765/'; mal = 0; le = lambda f: open(f, encoding='utf-8').read()
def ok(n, c, x=''):
    global mal; mal += not c; print('ok ' if c else 'ERRO', n, '' if c else str(x)[:400])
imp = lambda f, m: re.search(re.escape(m) + r'\?v=\d+', le(f)).group(0)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    def pag(hora, w=390, h=844, tema='dark'):
        g = b.new_context(viewport={'width': w, 'height': h}, color_scheme=tema, locale='pt-BR', timezone_id='America/Bahia', service_workers='block', reduced_motion='reduce').new_page(); g.er = []; g.on('pageerror', lambda e: g.er.append(str(e)[:200])); g.clock.install(time=hora); return g
    for nome, hora in (('15h', '2026-12-28T15:00:00-03:00'), ('22h', '2026-12-28T22:00:00-03:00'), ('23h59 no último dia do mês', '2026-12-31T23:59:00-03:00')):
        g = pag(hora); hj = hora[:10]
        g.goto(U + 'celulares/index.html?demo'); g.clock.run_for(3000)
        B = './js/' + imp('celulares/js/cel.js', 'base.js')
        antes = g.evaluate("async f=>{const m=await import(f);const D=m.carregar();const v=D.vendas.find(x=>x.status!=='cancelada');D.vendas.filter(x=>x!==v&&m.diaDe(x.em)===m.hoje()).forEach(x=>x.em=m.addDia(m.hoje(),-3)+'T12:00');v.em=new Date().toISOString();v.total=1234;m.salvarD(D);return [m.diaDe(v.em),m.addMes(v.em,12),m.dias(v.em)]}", B)
        ok(f'celulares {nome}: a venda é de hoje', antes[0] == hj, antes); ok(f'celulares {nome}: garantia conta do dia certo', antes[1][5:] == hj[5:] and antes[2] == 0, antes)
        g.evaluate("window.__fica=1"); g.reload(); g.clock.run_for(3000); t = g.locator('.kpi', has_text='Vendido hoje').inner_text(); ok(f'celulares {nome}: aparece em Vendido hoje', '1.234' in t, t)
        if nome == '22h': g.screenshot(path=P + '/fuso-celulares.png')
        ok(f'celulares {nome}: sem erro', not g.er, g.er)
        for sis, arq in (('marmoraria', 'marmoraria/js/app.js'), ('atelie', 'atelie/js/app.js'), ('unhas', 'unhas/js/crescer.js')):
            mod = 'util.js' if sis != 'unhas' else 'core.js'; g.goto(U + sis + '/privacidade.html')
            r = g.evaluate("async f=>{const m=await import(f),iso=new Date().toISOString();return [7-m.dias(m.diaDe(iso),m.hoje()),m.diaDe('2026-12-20'),m.diaDe('')]}", './js/' + imp(arq, mod)); ok(f'{sis} {nome}: teste começa com 7 dias', r == [7, '2026-12-20', ''], r)
        g.add_script_tag(url=U + 'kit/pedido/pedido.js'); r = g.evaluate("(()=>{const t=HRPedido.teste({plano:'teste',testeDias:7},new Date().toISOString());return [t.falta,t.n]})()"); ok(f'barbearia e mercadinho {nome}: 7 dias', r == [7, 7], r)
        r = g.evaluate("HRPedido.teste({plano:'teste',testeDias:7,testeDe:'2026-12-20'},'').ate"); ok(f'data escrita continua igual ({nome})', r == '2026-12-26', r)
    for w, h in ((390, 844), (1366, 768)):
        g = pag('2026-12-28T22:40:00-03:00', w, h); g.goto(U + 'painel/index.html?demo'); g.clock.run_for(4000)
        g.evaluate("async v=>{const {DB}=await import('../barbearia/js/'+v);await DB.set('/hrsm_pedidos','pfuso',{bid:'x',loja:'Loja das Dez',sistema:'barbearia',tipo:'outro',texto:'Pedido feito agora',nome:'Ana',status:'novo',em:new Date().toISOString()},false)}", imp('painel/js/painel.js', 'db.js'))
        g.clock.run_for(2500); g.evaluate("document.querySelector('.hrav-x')?.click()"); g.clock.run_for(800); c = g.locator('.ped-i', has_text='Loja das Dez').first; t = c.inner_text(); ok(f'painel {w}: pedido das 22:40 mostra 28/12 22:40', '28/12 22:40' in t, t); c.scroll_into_view_if_needed(); g.clock.run_for(500); g.screenshot(path=f'{P}/fuso-painel-{w}.png'); ok(f'painel {w}: sem erro', not g.er, g.er)
        g.evaluate("[...document.querySelectorAll('[data-act=ir]')].find(x=>x.dataset.v==='cerebro')?.click()"); g.clock.run_for(2500); ok(f'painel {w}: Cérebro abre', g.locator('#cerebro').count() == 1 and not g.er, g.er)
    b.close()
print('problemas:', mal); sys.exit(1 if mal else 0)
