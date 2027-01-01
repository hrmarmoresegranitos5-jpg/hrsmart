# Data e hora saem do aparelho; modelo lento não segura a resposta. Uso: servidor na 8765 e python3 testes/rapido.py
import sys, time, json, threading
from playwright.sync_api import sync_playwright
ruim = 0; UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/143.0 Mobile Safari/537.36'
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:300])
FETCH = """window.P=[];const F=fetch;window.fetch=async(u,o)=>{u=String(u);if(!u.includes('generativelanguage'))return F(u,o);const m=u.match(/models\\/([^:]+)/)[1];if(/tts/.test(m))return new Response('{}',{status:503});P.push(m);const b=o.body,a=b.includes('inlineData');const espera=window.LENTO&&P.filter(x=>x===m).length===1&&P[0]===m?20000:50;
await new Promise((k,n)=>{const t=setTimeout(k,espera);o.signal?.addEventListener('abort',()=>{clearTimeout(t);window.CORTOU=(window.CORTOU||0)+1;n(new DOMException('x','AbortError'))})});if(window.QUEBRA&&P.length===1)return new Response('{"error":{"message":"cheio"}}',{status:429});
return new Response(JSON.stringify({candidates:[{content:{role:'model',parts:[{text:a?(window.DISSE||'Sexta-feira, que dia é hoje?'):'Certo, chefe.'}]}}]}),{status:200})};"""
with sync_playwright() as p:
    b = p.chromium.launch()
    def abre(ini=''):
        c = b.new_context(viewport={'width': 390, 'height': 844}, user_agent=UA, locale='pt-BR', timezone_id='America/Bahia', service_workers='block'); c.route('**/fonts.g*/**', lambda r: r.abort()); g = c.new_page(); g.er = []; g.on('pageerror', lambda e: g.er.append(str(e))); g.add_init_script("localStorage.sx_ia_chave='x';" + FETCH + ini); g.clock.install(time='2027-01-01T06:04:00Z') if 'FIXO' in ini else None; g.goto('http://localhost:8765/sexta/?demo'); g.wait_for_selector('#orbTx'); g.wait_for_timeout(600); return g
    def ate(g, n=1, lim=15000):
        t = time.time(); g.wait_for_function(f"document.querySelectorAll('.msg.sx').length>={n}", timeout=lim); return time.time() - t
    g = abre('window.FIXO=1;')
    for i, (f, r) in enumerate((('Que dia é hoje?', 'Hoje é sexta-feira, primeiro de janeiro de 2027.'), ('que horas são', 'São 3 horas e '), ('Qual a data de hoje?', 'Hoje é sexta-feira'), ('Que dia é amanhã?', 'Amanhã é sábado, 2 de janeiro de 2027.'), ('que dia da semana é hoje', 'Hoje é sexta-feira'))):
        g.fill('#txt', f); g.press('#txt', 'Enter'); g.wait_for_timeout(700); t = g.locator('.msg.sx').last.inner_text(); ok(f'na hora: {f}', r in t, t)
    ok('sem gastar a IA', g.evaluate('P.length') == 0, g.evaluate('P')); g.fill('#txt', 'Que dia o Paulo paga?'); g.press('#txt', 'Enter'); g.wait_for_timeout(1500); ok('pergunta parecida continua indo para a IA', g.evaluate('P.length') >= 1); ok('sem erro', not g.er, g.er)
    g = abre(); g.evaluate("void sextaAudio('AAAA')"); d = ate(g); ok('por voz: só uma ida à internet', g.evaluate('P.length') == 1 and 'Hoje é' in g.locator('.msg.sx').last.inner_text(), g.evaluate('P')); ok('e responde em menos de 1 s além da ida', d < 1, d)
    g = abre('window.LENTO=1;'); g.evaluate("void sextaAudio('AAAA')"); d = ate(g); ok('primeiro modelo travado: outro responde em uns 3 s', 2 < d < 5 and g.evaluate('CORTOU') >= 1, d)
    g = abre('window.LENTO=1;'); g.fill('#txt', 'Me dá uma ideia de nome'); g.press('#txt', 'Enter'); d = ate(g); ok('pensar também não trava', d < 7.5 and 'Certo' in g.locator('.msg.sx').last.inner_text(), d); ok('uma resposta só', g.locator('.msg.sx').count() == 1)
    g = abre('window.QUEBRA=1;'); g.evaluate("void sextaAudio('AAAA')"); d = ate(g); ok('limite cheio: passa para o próximo na hora', d < 1.5, d); ok('sem erro', not g.er, g.er); b.close()
print('problemas:', ruim); sys.exit(bool(ruim))
