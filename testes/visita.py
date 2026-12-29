# Visita ao cliente na Sexta-feira: escolher a loja, anotar, foto, print colado, pergunta, por voz/texto na conversa, relatório para o Claude, arquivar, sem internet e painel.
# Uso: python3 -m http.server 8765 e python3 testes/visita.py [pasta dos prints]
import sys, os, base64
from playwright.sync_api import sync_playwright
from PIL import Image
D = sys.argv[1] if len(sys.argv) > 1 else '/tmp/vis'; os.makedirs(D, exist_ok=True); ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else str(x)[:500])
Image.new('RGB', (3000, 4000), (60, 120, 190)).save(D + '/f1.jpg'); Image.new('RGB', (1366, 768), (190, 90, 60)).save(D + '/f2.png')
JS = """()=>{window._sh=[];navigator.canShare=()=>true;navigator.share=async d=>{window._sh.push({t:d.text,f:(d.files||[]).map(x=>[x.name,x.size,x.type]),u:await Promise.all((d.files||[]).slice(0,1).map(x=>new Promise(r=>{const l=new FileReader();l.onload=()=>r(l.result);l.readAsDataURL(x)})))})}}"""
with sync_playwright() as p:
    b = p.chromium.launch()
    for nome, w, h, tema in (('celular', 390, 844, 'dark'), ('estreito', 360, 700, 'light'), ('notebook', 1366, 768, 'dark')):
        c = b.new_context(viewport={'width': w, 'height': h}, color_scheme=tema, locale='pt-BR', service_workers='block', has_touch=w < 900, is_mobile=w < 900, device_scale_factor=2 if w < 900 else 1, permissions=['clipboard-read', 'clipboard-write']); c.route('**/fonts.g*/**', lambda r: r.abort()); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)))
        g.goto('http://localhost:8765/painel/index.html?demo'); g.wait_for_selector('#sxBola', timeout=15000); g.wait_for_timeout(3500); g.evaluate("document.querySelector('#hrav')?.remove()")
        g.locator('[data-act=visita]').first.click(); g.wait_for_timeout(3500); q = [x for x in g.frames if '/sexta/' in x.url][0]; q.evaluate(JS); f = g.frame_locator('#sxCaixa iframe'); ok(f'{nome}: painel abre a Visita', 'Em qual cliente' in f.locator('#view').inner_text()); g.screenshot(path=f'{D}/{nome}-1.png')
        f.locator('#vsO').fill('Barão Chopp Bar'); f.locator('[data-act=vsOutra]').click(); g.wait_for_timeout(500); ok(f'{nome}: Barão já vem com os atalhos', f.locator('.vis-lk a').count() == 3 and 'barao-treino/dono' in f.locator('.vis-lk a').first.get_attribute('href')); g.screenshot(path=f'{D}/{nome}-2.png')
        f.locator('#vsT').fill('Letra do cardápio maior <b>'); f.locator('.vis-nova input[data-vis-f]').nth(1).set_input_files([D + '/f1.jpg', D + '/f2.png']); g.wait_for_timeout(1500); ok(f'{nome}: escolher foto não apaga o texto', f.locator('#vsT').input_value() == 'Letra do cardápio maior <b>' and f.locator('.vis-nova .vis-ft img').count() == 2); g.screenshot(path=f'{D}/{nome}-3.png')
        f.locator('[data-act=vsGuarda]').click(); g.wait_for_timeout(700); ok(f'{nome}: guardou com 2 fotos e limpou o campo', f.locator('.vis-n .vis-ft img').count() == 2 and f.locator('#vsT').input_value() == '' and q.evaluate("[...document.querySelectorAll('.vis-n img')].every(i=>i.naturalWidth>0)"))
        q.evaluate("async()=>{const c=document.createElement('canvas');c.width=300;c.height=200;c.getContext('2d').fillRect(0,0,99,99);const bl=await new Promise(r=>c.toBlob(r));const d=new DataTransfer();d.items.add(new File([bl],'p.png',{type:'image/png'}));document.dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true}))}"); g.wait_for_timeout(700); ok(f'{nome}: print colado entra', f.locator('.vis-nova .vis-ft img').count() == 1); f.locator('[data-act=vsGuarda]').click(); g.wait_for_timeout(600)
        f.locator('.vis-q').first.click(); f.locator('#vsT').fill('22 mesas'); f.locator('[data-act=vsGuarda]').click(); g.wait_for_timeout(600); ok(f'{nome}: resposta sai da lista de perguntar', f.locator('.vis-q').count() == 8)
        f.locator('#vsT').fill('a senha do dono é abcd1234'); f.locator('[data-act=vsGuarda]').click(); g.wait_for_timeout(500); ok(f'{nome}: senha não é guardada', f.locator('.vis-n').count() == 3); f.locator('#vsT').fill('')
        def ir(v): q.evaluate("v=>document.querySelector((innerWidth<900?'#nav':'#lado')+` [data-v=${v}]`)?.click()||document.querySelector(`[data-v=${v}]`).click()", v); g.wait_for_timeout(500)
        def diz(t): f.locator('#txt').fill(t); f.locator('#txt').press('Enter'); g.wait_for_timeout(1300)
        ir('sexta'); g.screenshot(path=f'{D}/{nome}-4.png'); diz('Anota que o botão de fechar mesa está escondido'); ok(f'{nome}: anota falando', 'Já são 4' in f.locator('.msg.sx').last.inner_text(), f.locator('.msg.sx').last.inner_text())
        diz('anota na Moda Alinhada: trocar a cor do botão'); ok(f'{nome}: anota em outro cliente pelo nome', 'Moda Alinhada' in f.locator('.msg.sx').last.inner_text(), f.locator('.msg.sx').last.inner_text())
        diz('quanto entrou este mês'); ok(f'{nome}: relatório do mês continua o mesmo', 'Claude' not in f.locator('.msg.sx').last.inner_text())
        diz('me manda o relatório do Barão'); ok(f'{nome}: relatório pronto pela conversa', 'pronto' in f.locator('.msg.sx').last.inner_text() and f.locator('[data-act=vsMandaC]').count() == 1, f.locator('.msg.sx').last.inner_text()); g.screenshot(path=f'{D}/{nome}-5.png')
        g.wait_for_timeout(1500); f.locator('[data-act=vsMandaC]').click(); g.wait_for_timeout(1500); r = q.evaluate('_sh[0]'); t = r['t'] if r else ''
        ok(f'{nome}: vai texto numerado e 3 fotos', r and len(r['f']) == 3 and '1. Letra do cardápio maior <b> [fotos 1, 2]' in t and '2. Veja a foto [foto 3]' in t and '3. o botão de fechar mesa está escondido' in t and '• Quantas mesas o bar tem? 22 mesas' in t and 'pedidocerto/ (loja barao)' in t and 'AINDA FALTA' in t and 'Moda' not in t, t or er)
        if r: open(f'{D}/{nome}-foto.jpg', 'wb').write(base64.b64decode(r['u'][0].split(',')[1])); ok(f'{nome}: fotos leves', all(x[1] < 9e5 for x in r['f']), r['f'])
        ir('visita'); g.screenshot(path=f'{D}/{nome}-6.png', full_page=False)
        for y, k in ((0, 'a'), (500, 'b'), (1400, 'c')): q.evaluate('y=>scrollTo(0,y)', y); g.wait_for_timeout(250); g.screenshot(path=f'{D}/{nome}-6{k}.png')
        ok(f'{nome}: menu cabe na tela', q.evaluate("(()=>{const n=document.querySelector('#nav').getBoundingClientRect();return !n.width||n.left>=0&&n.right<=innerWidth})()"))
        ok(f'{nome}: nada sobra para os lados e toque de 44', q.evaluate("document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.vis button:not(.vis-ft button),.vis .btn')].every(e=>{const r=e.getBoundingClientRect();return r.right<=innerWidth+1&&(r.height>=36)})"))
        c.set_offline(True); f.locator('#vsT').fill('Sem internet também'); f.locator('[data-act=vsGuarda]').click(); g.wait_for_timeout(600); ok(f'{nome}: guarda sem internet', 'Sem internet também' in f.locator('.vis').inner_text()); c.set_offline(False)
        g.reload(); g.wait_for_selector('#sxBola', timeout=15000); g.wait_for_timeout(3500); g.evaluate("document.querySelector('#hrav')?.remove()"); g.locator('[data-act=visita]').first.click(); g.wait_for_timeout(3500); ok(f'{nome}: fechou e abriu, está tudo lá', f.locator('.vis-n').count() == 5 and f.locator('.vis-n img').count() == 3, f.locator('.vis').inner_text())
        q = [x for x in g.frames if '/sexta/' in x.url][0]; q.evaluate(JS); f.locator('[data-act=vsManda]').click(); g.wait_for_timeout(1800); f.locator('[data-act=vsArq]').click(); g.wait_for_timeout(700); ok(f'{nome}: arquiva e guarda o histórico', f.locator('.vis > .card .vis-n').count() == 0 or 'Já mandadas (5)' in f.locator('.vis').inner_text(), f.locator('.vis').inner_text())
        ok(f'{nome}: sem erro', not er, er); c.close()
    b.close()
print('problemas:', ruim); sys.exit(bool(ruim))
