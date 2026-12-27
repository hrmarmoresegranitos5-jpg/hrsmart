# Fotos das telas que aparecem na hora de instalar (manifest "screenshots" e kit/instalar). Só demonstração, sem marca de cliente.
# Uso, na raiz: python3 -m http.server 8765 e python3 ferramentas/gerar-telas-apps.py [sistema]
import io, sys, os
from PIL import Image
from playwright.sync_api import sync_playwright
U = os.environ.get('U', 'http://localhost:8765/')
A = {  # sistema: endereço, botão para entrar, telas do celular (texto do botão do menu)
 'mercadinho': ('mercadinho/index.html?demo', 'Entrar e testar o sistema', ['Vender', 'Produtos', 'Caixa']),
 'padaria': ('mercadinho/index.html?demo&tipo=padaria', 'Entrar e testar o sistema', ['Vender', 'Comandas', 'Encomendas']),
 'celulares': ('celulares/index.html?demo&loja=Loja%20Modelo', '', ['Início', 'Estoque', 'Vender']),
 'dono': ('mercadinho/dono/index.html?demo', 'Ver com dados de exemplo', ['Resumo', 'Estoque', 'Gastos']),
 'barbearia': ('barbearia/index.html?demo', 'Entrar e testar o sistema', ['Agenda', 'Caixa', 'Clientes']),
 'estudio': ('unhas/index.html?demo&loja=Est%C3%BAdio%20Modelo', '', ['Agenda', 'Clientes', 'Caixa']),
 'marmoraria': ('marmoraria/index.html?demo&quieto', '', ['Início', 'Orçamentos', 'Catálogo']),
 'atelie': ('atelie/index.html?demo&quieto', '', ['Hoje', 'Encomendas', 'Fotos']),
 'fotos': ('fotos/index.html?demo&quieto', '', ['Fotos', '', 'Ajustes']),
 'pedidocerto': ('pedidocerto/index.html', '', ['Cardápio', '', 'Garçom']),
}
DEPOIS = {('pedidocerto', 'Cardápio'): ['Simular leitura do QR da Mesa Teste'], ('pedidocerto', 'Garçom'): ['Ana', 'PIN:1111', 'Confirmar']}  # toques a mais antes da foto
DESCE = {('pedidocerto', 1): 560, ('fotos', 1): 420}
MARCA = {'atelie': "window.ATL_MARCA={abre:{nome:'Ateliê Modelo',sub:'Costura sob medida',cor:'#33488f'},loja:{cor:'#33488f',amb:'#33488f'}}"}  # cor neutra na foto: a de cada cliente entra depois
SEMPC = ('dono',)
LIMPA = "[...document.querySelectorAll('button')].filter(b=>/^(Explorar|Ok)$/.test(b.innerText.trim())&&b.offsetWidth).forEach(b=>b.click());window.HRTour&&HRTour.fechar&&HRTour.fechar();document.querySelectorAll('#hrt,.hrap,.apr,#apr,#hrin,#hrin-c').forEach(e=>e.remove());"

def tira(b, k, w, h, menu, esc, nome):
    url, entra, _ = A[k]
    c = await_ctx(b, w, h, esc); c.add_init_script(MARCA.get(k, '')); p = c.new_page(); p.clock.install(time='2027-01-14T10:20:00-03:00'); p.goto(U + url); p.wait_for_timeout(4000)
    if entra: p.get_by_text(entra, exact=True).filter(visible=True).first.click(); p.wait_for_timeout(3500)
    p.add_style_tag(content='.faixa,#hrt,#toasts,#toast,.tour-bt,.hrt-alvo::after{display:none!important}.hrt-alvo{outline:0!important;box-shadow:none!important}'); p.evaluate(LIMPA); saiu = []
    for i, m in enumerate(menu):
        p.evaluate('scrollTo(0,0)'); p.wait_for_timeout(300)
        q = p.locator('nav, [class*=nav], #pilula').get_by_text(m or 'x', exact=True).filter(visible=True)
        if not m: pass  # mesma tela, mais embaixo
        elif q.count(): q.last.dispatch_event('click'); p.wait_for_timeout(1800)
        else: print('  sem o botão', k, m)
        for x in DEPOIS.get((k, m), []): p.locator('input').filter(visible=True).first.fill(x[4:]) if x.startswith('PIN:') else p.get_by_text(x, exact=True).filter(visible=True).first.dispatch_event('click'); p.wait_for_timeout(1200)
        p.evaluate(LIMPA); p.evaluate('y=>scrollTo(0,y)', DESCE.get((k, i), 0)); p.wait_for_timeout(900); img = Image.open(io.BytesIO(p.screenshot())).convert('RGB'); arq = f'pedidocerto/icons/tela-{"n" if nome == "n" else i + 1}.jpg' if k == 'pedidocerto' else f'kit/telas/{k}-{nome}{i + 1}.jpg'; img.save(arq, quality=84, optimize=True); saiu.append((arq, img.size))
    c.close(); return saiu
def await_ctx(b, w, h, esc): return b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=esc, color_scheme='light', locale='pt-BR', timezone_id='America/Bahia', service_workers='block', reduced_motion='reduce')
if __name__ == '__main__':
    os.makedirs('kit/telas', exist_ok=True)
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        for k in sys.argv[1:] or A:
            r = tira(b, k, 390, 780, A[k][2], 1.5, 'c')
            if k not in SEMPC: r += tira(b, k, 1280, 720, A[k][2][:1], 1, 'n')
            print(k, [(a.split('/')[-1], s, os.path.getsize(a) // 1024) for a, s in r])
        b.close()
