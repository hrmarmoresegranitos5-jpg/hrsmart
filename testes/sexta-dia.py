# Sexta-feira no dia a dia: o que tenho pra hoje, cobrar todos em sequência, lembretes com hora e atalhos que não gastam a IA.
# Uso: python3 -m http.server 8765 e python3 testes/sexta-dia.py [pasta dos prints]
import sys, os
from datetime import datetime
from playwright.sync_api import sync_playwright
D = sys.argv[1] if len(sys.argv) > 1 else '/tmp/sxd'; os.makedirs(D, exist_ok=True); ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:400])
with sync_playwright() as p:
    b = p.chromium.launch()
    def abre(w=390, h=844, chave=False, tema='dark', hora='2026-12-28T10:00:00-03:00'):
        c = b.new_context(viewport={'width': w, 'height': h}, color_scheme=tema, reduced_motion='reduce', locale='pt-BR', timezone_id='America/Bahia', service_workers='block', device_scale_factor=2 if w < 900 else 1); g = c.new_page(); g.er = []; g.ia = []; g.on('pageerror', lambda e: g.er.append(str(e)))
        g.clock.install(time=datetime.fromisoformat(hora)); c.route('**/fonts.g*/**', lambda r: r.abort()); c.route('**/generativelanguage.googleapis.com/**', lambda r: (g.ia.append(1), r.abort()))
        g.add_init_script("window.ABRIU=[];window.open=u=>{ABRIU.push(String(u));return {}};localStorage.sx_voz_ia='aparelho'" + (";localStorage.sx_ia_chave='x'" if chave else ''))
        g.goto('http://localhost:8765/sexta/?demo'); g.wait_for_selector('.nucleo-tela'); return g
    def diz(g, t):
        g.fill('#txt', t); g.press('#txt', 'Enter'); g.clock.run_for(600); g.wait_for_timeout(250); return g.evaluate("[...document.querySelectorAll('.msg.sx .b')].slice(-1)[0]?.innerText||''")
    g = abre(chave=True); r = diz(g, 'Sexta-feira, o que eu tenho pra hoje?'); ok('fala o dia', 'um lembrete' in r and '3 cobranças' in r and 'uma loja para chamar' in r and 'um pedido' in r, r); ok('responde na hora, sem gastar a IA', not g.ia); ok('nada sobra', g.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    g.locator('.dia').scroll_into_view_if_needed(); g.screenshot(path=f'{D}/1-dia.png')
    r = diz(g, 'sim'); ok('sim começa a cobrar', 'Mando?' in r and '3 cobranças' in r, r); g.screenshot(path=f'{D}/2-fila.png'); ok('não abriu nada antes do sim', not g.evaluate('ABRIU.length'))
    r = diz(g, 'sim'); ok('abriu o primeiro e mostra o próximo', g.evaluate('ABRIU.length') == 1 and 'Mando?' in r and 'Abri a da' in r, r); r = diz(g, 'não'); ok('não pula para o próximo', 'Pulei' in r and 'Mando?' in r, r); r = diz(g, 'sim'); ok('fim da fila', 'Acabou: 2 de 3' in r and g.evaluate('ABRIU.length') == 2, r)
    r = diz(g, 'cobra todo mundo'); ok('quem já foi cobrado hoje não repete', 'Uma cobrança' in r, r); r = diz(g, 'para'); ok('para encerra', 'Parei' in r, r)
    r = diz(g, 'me lembra amanhã às 9 de ligar para o Paulo'); L = g.evaluate("sxS.cfg.lembretes.slice(-1)[0]"); ok('lembrete amanhã às 9', L['quando'] == '2026-12-29T09:00' and L['texto'] == 'ligar para o Paulo', L); ok('fala a hora', 'amanhã às 9h' in r, r); g.screenshot(path=f'{D}/3-lembrete.png')
    for f, q, t in (('me lembra daqui a 20 minutos de tomar café', '2026-12-28T10:2', 'tomar café'), ('lembra de levar a impressora sexta às 3 da tarde', '2027-01-01T15:00', 'levar a impressora'), ('me lembra às 15:30 de mandar o vídeo', '2026-12-28T15:30', 'mandar o vídeo'), ('me lembra às 8 e meia de abrir a loja', '2026-12-29T08:30', 'abrir a loja'), ('me lembra dia 5 ao meio-dia de cobrar a Marta', '2027-01-05T12:00', 'cobrar a Marta')):
        diz(g, f); L = g.evaluate("sxS.cfg.lembretes.slice(-1)[0]"); ok(f, L['quando'].startswith(q) and L['texto'] == t, L)
    g.evaluate("document.querySelectorAll('.msg').forEach(x=>x.remove())"); g.clock.run_for(22 * 60000); g.wait_for_timeout(300); ok('avisa na hora marcada', 'tomar café' in g.inner_text('#log'), g.inner_text('#log')); n = g.locator('.msg').count(); g.clock.run_for(60000); ok('avisa uma vez só', g.locator('.msg').count() == n)
    g.locator('[data-act=lembFeito]').last.click(); g.wait_for_timeout(200); ok('marca feito', g.evaluate("!!sxS.cfg.lembretes.find(x=>x.texto==='tomar café').feito")); r = g.evaluate("sxRodar('concluir_lembrete',{texto:'impressora'})"); ok('conclui falando', 'Feito' in r['fala'], r)
    ia0 = len(g.ia); [diz(g, x) for x in ('quem está devendo?', 'me dá um resumo', 'quanto entrou este mês', 'quais são os pedidos', 'meus lembretes', 'bom dia')]; ok('pedidos comuns não gastam a IA', len(g.ia) == ia0, len(g.ia) - ia0); diz(g, 'quem está devendo mais de cem reais e por quê'); ok('pergunta diferente vai para a IA', len(g.ia) > ia0); ok('sem erro', not g.er, g.er)
    g = abre(1366, 768); diz(g, 'bom dia'); g.screenshot(path=f'{D}/4-notebook.png'); ok('sem erro no notebook', not g.er, g.er); g = abre(360, 740, tema='light'); diz(g, 'bom dia'); ok('360: nada sobra', g.evaluate('document.documentElement.scrollWidth<=innerWidth')); g.screenshot(path=f'{D}/5-claro.png')
    b.close()
print('problemas:', ruim); sys.exit(bool(ruim))
