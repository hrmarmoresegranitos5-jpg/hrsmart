# O dono avisa a Bia que não abre: agenda, link e aviso aos marcados. Servidor na raiz do repositório, porta 8765. Uso: python3 testes/folga-bia.py [pasta dos prints]
import sys, re
from playwright.sync_api import sync_playwright
P = sys.argv[1] if len(sys.argv) > 1 else '/tmp/s'; B = 'http://localhost:8765/barbearia/'; mal = 0
def ok(n, c, x=''):
    global mal; mal += not c; print('ok ' if c else 'ERRO', n, '' if c else str(x)[:900])
FIXO = "2026-12-28T10:05:00-03:00"  # segunda-feira
DESK = """window.__out=[];window.desktop={versao:'1.7.0',zap:{botoes:false,aoEstado(f){this._e=f},aoMsg(f){window.__msg=f},aoEu(){},estado:async()=>({st:'conectado',numero:'7499'}),pronto:async()=>{},ok:async()=>{},lido:async()=>{},apagar:async()=>{},ligar:async()=>{},desligar:async()=>{},enviar:async d=>{window.__out.push(d);return{ok:true,id:'x'+Math.random()}}}}"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    c = b.new_context(viewport={'width': 1366, 'height': 768}, color_scheme='dark', locale='pt-BR', timezone_id='America/Bahia', service_workers='block', reduced_motion='reduce')
    g = c.new_page(); g.er = []; g.on('pageerror', lambda e: g.er.append(str(e)[:300])); g.clock.install(time=FIXO)
    g.add_init_script("if(!/agendar/.test(location.pathname)){" + DESK + "}")
    g.goto(B + 'index.html?demo'); g.clock.run_for(4000)
    if g.locator('#login').is_visible(): print(g.inner_text('#login')[:300]); g.locator('#login button').first.click()
    for _ in range(20):
        g.clock.run_for(1000)
        if g.evaluate("!!window.__msg"): break
    ok('programa do balcão abriu com a Bia', g.evaluate("!!window.__msg"), g.inner_text('body')[:400])
    bid = g.evaluate("window.DemoMarca.bid"); K = f'bb_{bid}_'
    col = lambda n: g.evaluate("k=>JSON.parse(localStorage.getItem(k)||'{}')", K + n)
    # nomes da equipe de verdade no exemplo; dois clientes marcados na terça 29 (um com cada barbeiro) e um na quarta 30
    v = re.search(r"db\.js\?v=\d+", open('barbearia/js/app.js').read()).group(0)
    g.evaluate("""async v=>{const {DB}=await import('./js/'+v);await DB.set('barbeiros','hugo',{nome:'Hugo Bittencourtt'});await DB.set('barbeiros','b2',{nome:'Cassio Bittencourtt'});
      await DB.set('conversas','bia_saber',{interno:true,donoTel:'5574911117550',sabe:[],duvidas:[],msgs:[],ultimaEm:'2020-01-01'});
      const a=await DB.query('agendamentos');await DB.batch(a.filter(x=>x.data>'2026-12-28').map(x=>({op:'del',col:'agendamentos',id:x.id})));const sl=await DB.query('slots');await DB.batch(sl.filter(x=>x.data>'2026-12-28').map(x=>({op:'del',col:'slots',id:x.id})));
      const m=(id,d,h,b,n,t)=>DB.set('agendamentos',id,{data:d,hora:h,duracao:25,barbeiroId:b,clienteNome:n,clienteTel:t,servicos:[{id:'s1',nome:'Corte',preco:25,duracao:25}],valor:25,status:'confirmado',origem:'whatsapp',criadoEm:'2026-12-27T10:00:00Z',slots:[]});
      await m('t1','2026-12-29','09:00','hugo','Ana Lima','5574988880001');await m('t2','2026-12-29','10:30','b2','Joao Reis','5574988880002');await m('t3','2026-12-30','15:00','b2','Pedro Sa','5574988880003')}""", v)
    g.clock.run_for(2000)
    n = [0]
    def diz(t, tel='74911117550', esp=9):
        n[0] += 1; i = g.evaluate('__out.length')
        g.evaluate("([t,tel,n])=>__msg({id:'m'+n,jid:tel+'@s.whatsapp.net',tel,t,em:Date.now(),novo:true})", [t, tel, n[0]])
        for _ in range(esp): g.clock.run_for(1000); g.wait_for_timeout(120)
        return g.evaluate('i=>__out.slice(i)', i)
    aus = lambda: [x for x in col('ausencias').values() if x.get('tipo') == 'folga' and not x.get('cancelada')]
    txt = lambda r: '\n---\n'.join(x['t'] for x in r)
    def site(url='', w=390, h=844, nome=None, dia=None, estilo=''):
        s = c.new_page(); s.er = []; s.on('pageerror', lambda e: s.er.append(str(e)[:300])); s.set_viewport_size({'width': w, 'height': h}); s.clock.install(time=FIXO)
        s.goto(B + 'agendar.html?demo' + estilo); s.clock.run_for(2500); s.wait_for_selector('[data-s]', timeout=15000); s.clock.run_for(4000)
        if nome: s.screenshot(path=f'{P}/{nome}.png')
        ok('site sem erro', not s.er, s.er); ok('site: largura', s.evaluate('document.documentElement.scrollWidth-innerWidth') <= 0); return s
    # 1) barbearia fechada
    r = diz('Bia, amanhã a barbearia vai estar fechada'); print(txt(r)); ok('confirma e lista os marcados', len(r) == 1 and 'amanhã, 29/12: a barbearia não abre' in txt(r).lower() and '09:00 Ana' in txt(r) and '10:30 Joao' in txt(r) and 'Pedro' not in txt(r), r)
    ok('fechou os dois barbeiros', len(aus()) == 2, aus()); g.clock.run_for(4000)
    pub = col('publico').get('hoje', {}); ok('aviso publicado', pub.get('avisos') == [{'d': '2026-12-29', 'todos': 1}], pub.get('avisos'))
    s = site(nome='site-fechado', estilo='&estilo=antigo'); av = s.inner_text('.fecha-av'); print(av); ok('site: aviso e próximo dia', '29/12' in av and 'Primeiro dia' not in av); ok('site: dia travado', s.locator('.dia[data-d="2026-12-29"]').is_disabled() and 'FECHADO' in s.inner_text('.dia[data-d="2026-12-29"]').upper()); s.locator('.dias').scroll_into_view_if_needed(); s.screenshot(path=f'{P}/site-fechado-dias.png'); s.close()
    s = site(w=1366, h=768, nome='site-fechado-pc', estilo='&estilo=novo'); s.close()
    r = diz('Boa tarde, vocês abrem amanhã?', '74988887777'); print(txt(r)); ok('cliente fica sabendo', 'não abre' in txt(r), r)
    # 2) avisar os marcados
    r = diz('avisa', esp=12); print(txt(r)); ok('avisa só os dois da terça', {x.get('tel') for x in r} >= {'5574988880001', '5574988880002'} and not any(x.get('tel') == '5574988880003' for x in r) and 'Avisei Ana e Joao' in txt(r), r)
    ok('mensagem automática passa pela proteção do número', all(x.get('tipo') == 'aviso' for x in r if x.get('tel') in ('5574988880001', '5574988880002')))
    r = diz('pode ser quarta às 10', '74988880001'); print('CLIENTE >', txt(r)); r2 = diz('sim', '74988880001'); print('CLIENTE >', txt(r2)); a = col('agendamentos'); ana = [(k, x['data'], x['hora'], x['status']) for k, x in a.items() if x['clienteNome'].startswith('Ana Lima') and x['data'] > '2026-12-28']; print(ana)
    ok('cliente remarca pela conversa', ('2026-12-30', '10:00') in [(x[1], x[2]) for x in ana if x[3] == 'confirmado'] and len([x for x in ana if x[3] == 'confirmado']) == 1, ana)
    # 3) desfaz
    r = diz('desfaz'); print(txt(r)); ok('desfaz tudo', not aus() and not [x for x in col('slots').values() if str(x.get('agId', '')).startswith('pausa-') and x['data'] == '2026-12-29'], aus()); g.clock.run_for(4000); ok('aviso saiu do site', col('publico')['hoje']['avisos'] == [], col('publico')['hoje'].get('avisos'))
    # 4) só um barbeiro, com o nome trocado pelo corretor
    r = diz('cassino não vai trabalhar hoje'); print(txt(r)); ok('só o Cassio, só hoje', {x['barbeiroId'] for x in aus()} == {'b2'} and {x['data'] for x in aus()} == {'2026-12-28'}, aus()); g.clock.run_for(4000)
    s = site(nome='site-cassio', estilo='&estilo=antigo'); print(s.inner_text('.fecha-av')); ok('site: Cassio não atende', 'Cassio não atende' in s.inner_text('.fecha-av')); s.locator('[data-s]').first.click(); s.clock.run_for(1500); s.locator('.barbs').scroll_into_view_if_needed(); s.clock.run_for(800); s.screenshot(path=f'{P}/site-cassio-horas.png'); t = s.inner_text('#horas'); print(t[:400]); ok('site: sem horário dele, com horário do Hugo', 'Não atende neste dia' in t and s.locator('[data-hb=b2]').count() == 0 and s.locator('[data-hb=hugo]').count() > 0, t); s.close()
    r = diz('o Cassio tá aí hoje?', '74988886666'); print('CLIENTE >', txt(r)); ok('Bia sabe que ele não atende hoje', 'não atende' in txt(r), r)
    r = diz('quero cortar com o Cassio hoje', '74988885555'); print('CLIENTE >', txt(r)); ok('não oferece hora do Cassio hoje', 'Cassio não atende' in txt(r), r)
    # 5) falta informação, talvez, meio período, resposta não
    r = diz('não vamos abrir'); ok('pergunta o dia', 'Que dia' in txt(r), r); antes = len(aus()); r = diz('quinta'); print(txt(r)); ok('completa com o dia', len(aus()) == antes + 2 and '31/12' in txt(r), txt(r))
    r = diz('acho que sexta não vou abrir'); ok('talvez não fecha', 'Ainda não mudei' in txt(r) and len(aus()) == antes + 2, r)
    r = diz('hoje vamos fechar às 16h'); print(txt(r)); g.clock.run_for(4000); ok('fecha mais cedo', {'d': '2026-12-28', 'todos': 1, 'ini': '16:00'} in col('publico')['hoje']['avisos'] or any(x.get('ini') == '16:00' for x in col('publico')['hoje']['avisos']), col('publico')['hoje']['avisos'])
    r = diz('Cassio não vai trabalhar quarta'); print(txt(r)); ok('pergunta se avisa', '15:00 Pedro' in txt(r)); r = diz('não'); ok('não avisa se ele não quer', 'não aviso' in txt(r) and len(r) == 1, r)
    r = diz('quarta o Cassio vai trabalhar sim'); print(txt(r)); ok('reabre', not [x for x in aus() if x['data'] == '2026-12-30'], r)
    r = diz('amanhã a barbearia não vai abrir', '74977776666'); print('CLIENTE >', txt(r)); ok('cliente não consegue fechar a barbearia', not [x for x in aus() if x['data'] == '2026-12-29'], aus())
    for d in ('hoje não abrimos', 'avisa', 'desfaz', 'desfaz', 'desfaz'):
        r = diz(d, esp=5)
        if d.startswith('hoje'): print(txt(r)); g.clock.run_for(4000); s = site(nome='site-hoje', estilo='&estilo=antigo'); av = s.inner_text('.fecha-av'); print(av); ok('fechada hoje: diz o próximo dia', 'Primeiro dia' in av); s.close()
    r = diz('Cassio não vai trabalhar quarta'); r = diz('sim'); print(txt(r)); r = diz('pode ser com o Hugo mesmo', '74988880003'); print('CLIENTE >', txt(r)); ok('troca de barbeiro', 'Hugo' in txt(r) and '15:00' in txt(r) or 'Hugo' in txt(r), r)
    r = diz('segunda que vem não vamos abrir'); r = diz('dias 29 e 30 o Hugo não trabalha')
    # 6) tela
    g.evaluate("document.querySelector('[data-act=nav][data-v=zap],[data-v=zap]')?.click()"); g.clock.run_for(1500); g.wait_for_timeout(300); g.evaluate("document.querySelector('[data-act=biaSaber]')?.click()"); g.clock.run_for(1200); g.wait_for_timeout(300)
    ok('tela mostra as folgas', g.locator('[data-act=tiraFolga]').count() >= 2, g.inner_text('body')[:500]); g.screenshot(path=f'{P}/tela-folgas.png')
    g.set_viewport_size({'width': 390, 'height': 844}); g.clock.run_for(800); g.screenshot(path=f'{P}/tela-folgas-cel.png')
    ok('sistema sem erro', not g.er, g.er); b.close()
print('ERROS:', mal); sys.exit(1 if mal else 0)
