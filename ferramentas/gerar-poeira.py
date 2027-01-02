#!/usr/bin/env python3
"""Monta a pasta poeira/ (jogo Sertão Bruto Rally) para instalar pela página de baixar.
Uso, na raiz: python3 ferramentas/gerar-poeira.py <pasta do jogo pronto> <versão>
O jogo é feito no projeto "Jogo" do Claude; aqui entram só a casca do aplicativo (ferramentas/poeira/) e o guardar sem internet."""
import hashlib, json, os, re, shutil, sys
J, V = sys.argv[1], int(sys.argv[2]); D = 'poeira'; F = 'ferramentas/poeira/'
shutil.rmtree(D, ignore_errors=True); shutil.copytree(J, D)
s = open(D + '/index.html').read()
# link antigo de instalar: no celular vai para a página leve, sem abrir o jogo
LEVE = "<script>if(/[?&]instalar/.test(location.search)&&matchMedia('(pointer:coarse)').matches&&!matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches&&!navigator.standalone){location.replace('instalar.html');document.write('<!--')}</script>"
def troca(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b)
s = re.sub(r'<meta name="claude:search"[^>]*>\n?', '', s)
T, X = 'Sertão Bruto Rally · jogo da HR Smart', 'Corra de moto, quadriciclo, UTV ou carro pelo sertão, de São Raimundo Nonato a Barra, passando por Pilão Arcado.'
troca('user-scalable=no">', 'user-scalable=no,viewport-fit=cover">')
cab = f'''<meta property="og:type" content="website"><meta property="og:site_name" content="HR Smart"><meta property="og:title" content="{T}"><meta property="og:description" content="{X}"><meta property="og:url" content="https://hrsmart.app.br/poeira/"><meta property="og:image" content="https://hrsmart.app.br/kit/previas/poeira.jpg?v=3"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:locale" content="pt_BR"><meta name="twitter:card" content="summary_large_image">
<meta name="description" content="{X}"><meta name="robots" content="noindex"><meta name="theme-color" content="#151515">
<link rel="manifest" href="manifest.json"><link rel="icon" href="../kit/marca/apps/poeira-192.png?v=2"><link rel="apple-touch-icon" href="../kit/marca/apps/poeira-180.png?v=2"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Sertão Bruto Rally">
<link rel="stylesheet" href="../kit/instalar/instalar.css"><script src="../kit/instalar/instalar.js"></script>'''
troca('<title>Sertão Bruto Rally</title>', '<title>Sertão Bruto Rally</title>\n' + cab)
troca('<script src="veiculo_chao.js"></script>', '<script src="veiculo_chao.js"></script><script src="casca.js"></script>')
open(D + '/index.html', 'w').write(s.replace('<head>', '<head>' + LEVE, 1) if '<head>' in s else s.replace('<title>', LEVE + '<title>', 1))
open(D + '/instalar.html', 'w').write(open(F + 'instalar.html').read().replace('__CAB__', cab.replace('hrsmart.app.br/poeira/"', 'hrsmart.app.br/poeira/instalar.html"')))
open(D + '/casca.js', 'w').write(open(F + 'casca.js').read().replace('__V__', str(V)))
foto = lambda f, r, t, w: {'src': f'../kit/telas/poeira-{f}.jpg?v=2', 'sizes': r, 'type': 'image/jpeg', 'form_factor': w, 'label': t}
json.dump({'id': './index.html', 'name': 'Sertão Bruto Rally', 'short_name': 'Sertão Bruto Rally', 'description': X, 'start_url': './index.html', 'scope': './', 'display': 'fullscreen', 'display_override': ['fullscreen', 'standalone'], 'orientation': 'landscape', 'lang': 'pt-BR', 'background_color': '#151515', 'theme_color': '#151515', 'categories': ['games'],
    'icons': [{'src': f'../kit/marca/apps/poeira-{n}.png?v=2', 'sizes': f'{n}x{n}', 'type': 'image/png'} for n in (192, 512)] + [{'src': '../kit/marca/apps/poeira-m-512.png?v=2', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}],
    'screenshots': [foto('c1', '1266x585', 'Escolha o piloto', 'narrow'), foto('c2', '1266x585', 'A corrida', 'narrow'), foto('c3', '1266x585', 'A garagem', 'narrow'), foto('n1', '1280x720', 'A corrida', 'wide')]}, open(D + '/manifest.json', 'w'), ensure_ascii=False, indent=1)
L = {}
for r, _, fs in os.walk(D):
    for f in sorted(fs):
        p = os.path.join(r, f); L[os.path.relpath(p, D)] = hashlib.sha256(open(p, 'rb').read()).hexdigest()[:12]
for p in ('kit/instalar/instalar.css', 'kit/instalar/instalar.js', 'kit/marca/apps/poeira-192.png'): L['../' + p] = hashlib.sha256(open(p, 'rb').read()).hexdigest()[:12]
open(D + '/sw.js', 'w').write(open(F + 'sw.js').read().replace('__V__', str(V)).replace('__L__', json.dumps(dict(sorted(L.items())), separators=(',', ':'))))
print(len(L), 'arquivos,', round(sum(os.path.getsize(os.path.join(D, k)) for k in L) / 1048576, 1), 'MB, versão', V)
