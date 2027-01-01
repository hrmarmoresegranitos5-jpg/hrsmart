# O caso dos agentes (01/01/2027): agente é programa, o total do mês não se multiplica, resposta curta e sem repetir. Servidor na raiz, porta 8765. IA de mentira.
# Uso: python3 testes/sexta-time.py [pasta dos prints]
import sys, os, json
from playwright.sync_api import sync_playwright
D = sys.argv[1] if len(sys.argv) > 1 else '/tmp/sxt'; os.makedirs(D, exist_ok=True); ruim = 0; ped = []
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:900])
R = {'agentes': 'Temos sim, chefe: três agentes de IA. Eu cuido da conversa e dos clientes, a oficina faz as mudanças nos sistemas e as atendentes respondem no WhatsApp das lojas.', 'pena': 'Vale, chefe, mas um agente por vez, e só onde você perde tempo hoje.\n\n1. Anote o que mais toma seu tempo na semana.\n2. Crie um agente só para isso.\n3. Teste por 15 dias antes do próximo.'}
def ia(r):
    d = json.loads(r.request.post_data); sis = d['systemInstruction']['parts'][0]['text']; ult = d['contents'][-1]['parts'][0]
    if 'conselheiro da HR Smart' in sis: ped.append(sis); p = [{'text': R['pena' if 'pena' in ult['text'] else 'agentes']}]
    elif 'functionResponse' in ult: p = [{'text': 'Resumo repetido que não deve aparecer.'}]
    elif 'text' in ult: p = [{'functionCall': {'name': 'conselheiro', 'args': {'pergunta': ult['text']}}}]
    r.fulfill(json={'candidates': [{'content': {'role': 'model', 'parts': p}, 'finishReason': 'STOP'}]}, headers={'access-control-allow-origin': '*'})
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for w, h, tema in ((390, 844, 'dark'), (390, 844, 'light'), (1366, 768, 'dark')):
        ped.clear(); c = b.new_context(viewport={'width': w, 'height': h}, color_scheme=tema, reduced_motion='reduce', locale='pt-BR', timezone_id='America/Bahia', service_workers='block'); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)))
        c.route('**/fonts.g*/**', lambda r: r.abort()); c.route('**/generativelanguage.googleapis.com/**', ia); c.add_init_script("localStorage.sx_ia_chave='x';localStorage.sx_voz_ia='aparelho'"); g.goto('http://localhost:8765/sexta/?demo'); g.wait_for_selector('.nucleo-tela'); g.wait_for_timeout(600)
        for t in ('Nós temos um time de agentes trabalhando na HR Smart?', 'Vale a pena montar um time?'): g.fill('#txt', t); g.press('#txt', 'Enter'); g.wait_for_timeout(1800)
        tx = g.inner_text('#log'); ok(f'{w} {tema}: resposta uma vez só', 'não deve aparecer' not in tx and tx.count('Temos sim, chefe') == 1, tx); g.screenshot(path=f'{D}/{w}-{tema}.png'); ok('sem erro', not er, er)
    a = ped[0]; n = g.evaluate("()=>{const a=sxS.clientes.filter(c=>c.status!=='inativo'&&c.status!=='cancelado');return [a.length,a.filter(c=>+c.plano?.valor>0).length,a.reduce((t,c)=>t+(+c.plano?.valor||0),0)]}")
    ok('total explicado', 'somando TODOS os clientes: R$' in a and f'{n[2]:.2f}'.replace('.', ',') in a.replace('.', '') and f'Clientes ativos: {n[0]}. Pagam mensalidade: {n[1]}' in a and 'não multiplique' in a, (n, a[a.find('NÚMEROS'):][:400]))
    fala = lambda: g.evaluate("()=>sxRodar('resumo_clientes',{}).then(r=>r.fala)"); print('    ', fala()); g.evaluate("()=>sxS.clientes.forEach((c,i)=>{c.plano={...c.plano,valor:i?0:99.9}})"); f = fala(); ok('um paga, os outros não', f.startswith('Você tem 1 cliente pagando, R$') and '99,90' in f and f'mais {n[0]-1} que ainda não pagam' in f, f); print('    ', f)
    ok('sabe quem trabalha', 'Agentes de IA que já existem' in a and 'nunca funcionário' in a); ok('a segunda pergunta leva a conversa', 'CONVERSA ATÉ AGORA' in ped[1] and 'time de agentes trabalhando' in ped[1], ped[1][-900:]); ok('sem nome de cliente', not any(x in a[a.find('QUEM TRABALHA'):a.find('MANUAIS')] for x in ('Hugo', 'Bittencourt', 'Janiel'))); b.close()
print('problemas:', ruim); sys.exit(1 if ruim else 0)
