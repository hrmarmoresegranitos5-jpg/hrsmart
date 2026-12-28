# Fotos da prévia do link (WhatsApp) da barbearia e do estúdio de unhas, sem marca de cliente.
# Uso: python3 -m http.server 8765 na raiz e python3 ferramentas/gerar-previas.py. Ao refazer, mude o número do arquivo: o WhatsApp guarda a foto pelo endereço.
import asyncio, base64, sys
from playwright.async_api import async_playwright
U = 'http://localhost:8765/'
P = [  # arquivo, título, texto, fundo, ícone, notebook?, endereço
    ('barbearia-2', 'Sistema da<br>barbearia', 'Agenda, fila, caixa e WhatsApp.', '#10141a', 'barbearia/icons/icon-512.png', 1, 'barbearia/index.html?demo'),
    ('barbearia-agendar-2', 'Agende<br>seu horário', 'Escolha o serviço, o dia e a hora.', '#10141a', 'barbearia/icons/icon-512.png', 0, 'barbearia/agendar.html?demo'),
    ('unhas-2', 'Sistema<br>do estúdio<br>de unhas', 'Agenda, clientes,<br>caixa e atendente.', '#8a4663', '', 1, 'unhas/index.html?demo&loja=Est%C3%BAdio%20Modelo'),
    ('sah-bellas', 'Sah Bellas<br>Unhas', 'Exemplo de sistema<br>para nail designer.', '#8e3a59', '', 1, 'unhas/index.html?demo&loja=Sah%20Bellas%20Unhas&cor=8e3a59&marca=sahbellas'),
    ('painel-2', 'Painel da<br>HR Smart', 'Clientes, mensalidades<br>e cobranças.', '#0e1016', 'kit/marca/hr-icone-192.png', 1, 'painel/index.html?demo'),
    ('marmoraria', 'Sistema da<br>marmoraria', 'Orçamento, catálogo<br>e produção.', '#1f3f38', 'kit/marca/apps/marmoraria-192.png', 1, 'marmoraria/index.html?demo&quieto'),
    ('marmoraria-catalogo', 'Catálogo<br>de pedras', 'Escolha e peça<br>seu orçamento.', '#1f3f38', 'kit/marca/apps/marmoraria-192.png', 0, 'marmoraria/catalogo.html?demo'),
    ('atelie', 'Sistema<br>do ateliê', 'Encomendas, tecidos,<br>fotos e posts.', '#2a211b', 'kit/marca/apps/atelie-192.png', 1, 'atelie/index.html?demo&quieto'),
    ('fotos', 'Fotos<br>na nuvem', 'Sem encher o celular.<br>Álbum por link.', '#1d2140', 'kit/marca/apps/fotos-192.png', 1, 'fotos/index.html?demo&quieto'),
    ('baixar', 'Baixe os<br>aplicativos', 'Para celular<br>e computador.', '#1d2140', 'kit/marca/hr-icone-192.png', 1, 'site/baixar.html')]
async def tela(b, url, w, h):
    c = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, color_scheme='light', reduced_motion='reduce', locale='pt-BR', timezone_id='America/Bahia', service_workers='block'); await c.add_init_script("try{localStorage.setItem('bb_cena_modelo-barbearia-modelo','1')}catch(e){}"); g = await c.new_page()  # sem a abertura em cenas
    await g.goto(U + url); await g.wait_for_timeout(4500)
    if 'barbearia/index' in url: await g.locator('[data-act=login]').click(); await g.wait_for_timeout(4500)
    await g.evaluate("document.querySelectorAll('.apr,#apr,[role=dialog],.hrap').forEach(e=>e.remove());scrollTo(0,0)")
    s = await g.screenshot(); await c.close(); return 'data:image/png;base64,' + base64.b64encode(s).decode()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for arq, t, s, cor, ic, nb, url in P:
            if len(sys.argv) > 1 and arq not in sys.argv: continue
            cel = await tela(b, url, 390, 844); pc = await tela(b, url, 1366, 768) if nb else ''
            c = await b.new_context(viewport={'width': 1200, 'height': 630}); g = await c.new_page(); await g.goto(U + 'kit/previas/')
            await g.set_content(f'''<base href="{U}"><style>@font-face{{font-family:A;src:url({U}kit/fontes/archivo.woff2);font-weight:100 900}}*{{margin:0;box-sizing:border-box}}body{{width:1200px;height:630px;background:{cor};color:#fff;font-family:A;position:relative;overflow:hidden}}
              .l{{position:absolute;left:64px;top:{64 if ic else 92}px}}.l>img{{width:96px;border-radius:22px;display:block;margin-bottom:34px}}h1{{font-size:66px;line-height:1;letter-spacing:-2px;font-weight:750}}p{{font-size:30px;line-height:1.28;margin-top:24px}}
              .h{{position:absolute;left:64px;bottom:54px;display:flex;align-items:center;gap:15px;font-size:26px;font-weight:650}}.h img{{width:62px;height:44px;object-fit:contain;background:#0e1016;border-radius:11px;padding:4px}}
              .n,.c{{position:absolute;background:#1b1d22;box-shadow:0 24px 60px rgba(0,0,0,.4)}}.n{{left:560px;top:96px;border-radius:16px;padding:9px}}.n img{{width:814px;display:block;border-radius:8px}}.c img{{width:100%;display:block}}
              .c{{{'left:930px;top:206px;width:222px;border-radius:34px;padding:8px' if nb else 'left:700px;top:60px;width:350px;border-radius:44px;padding:8px'}}}.c img{{border-radius:{27 if nb else 37}px}}</style>
              <div class="l">{f'<img src="{ic}">' if ic else ''}<h1>{t}</h1><p>{s}</p></div><div class="h"><img src="kit/marca/hr-marca-192.png">HR Smart</div>{f'<div class="n"><img src="{pc}"></div>' if nb else ''}<div class="c"><img src="{cel}"></div>''')
            await g.wait_for_timeout(1200); await g.screenshot(path=f'kit/previas/{arq}.jpg', type='jpeg', quality=86); await c.close(); print(arq)
        await b.close()
asyncio.run(main())
