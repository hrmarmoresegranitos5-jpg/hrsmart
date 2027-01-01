#!/usr/bin/env python3
"""Troca nomes pintados na lataria das máquinas (Sertão Bruto Rally). Precisa de numpy, opencv-python-headless, pillow e fonttools.
Uso, na raiz: python3 ferramentas/poeira/nomes-pintura.py <pasta de saída>   (não mexe em poeira/modelos; confira e copie)
A pintura é um WEBP dentro de modelos/veiculo_*.json. O nome pode atravessar duas peças da lataria, então cada ponto da imagem
é levado para a posição dele no modelo: o nome antigo é achado num retângulo, medido no 3D, apagado e o novo é pintado no mesmo lugar."""
import base64, gzip, io, json, struct, sys, os, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
R = 'poeira/modelos/veiculo_'; SAI = sys.argv[1]; os.makedirs(SAI, exist_ok=True)
TIPO = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def fonte(a, n):
    t = TTFont(a); t.flavor = None; p = f'{SAI}/{n}.ttf'; t.save(p); return p
ARC, BC = fonte('kit/fontes/archivo.woff2', '_arc'), fonte('poeira/bc800.woff2', '_bc')
def abre(f): d = json.load(open(R + f + '.json')); return gzip.decompress(base64.b64decode(d[1:]))
def acha(b): i = b.find(b'WEBP') - 8; return i, struct.unpack('<I', b[i + 4:i + 8])[0] + 8
def grava(f, b, im, q):
    """troca só a figura (é o último bloco do arquivo) e acerta os tamanhos"""
    i, n = acha(b); s = io.BytesIO(); Image.fromarray(im).save(s, 'WEBP', quality=q, method=6); w = s.getvalue(); w += b'\0' * (-len(w) % 4); fim = b[i + n:]; assert not fim.strip(b'\0'), f
    if b[:4] == b'glTF':
        nj = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + nj]); B = 20 + nj + 8; v = j['bufferViews'][j['images'][0]['bufferView']]; assert B + v['byteOffset'] == i; v['byteLength'] = len(w); corpo = b[B:i] + w; j['buffers'][0]['byteLength'] = len(corpo)
        t = json.dumps(j, separators=(',', ':'), ensure_ascii=False).encode(); t += b' ' * (-len(t) % 4); o = struct.pack('<4sII', b'glTF', 2, 20 + len(t) + 8 + len(corpo)) + struct.pack('<I4s', len(t), b'JSON') + t + struct.pack('<I4s', len(corpo), b'BIN\0') + corpo
    else:
        a, c = struct.unpack('<II', b[4:12]); h = json.loads(b[12:12 + a]); j = json.loads(b[12 + a:12 + a + c]); v = j['bufferViews'][j['images'][0]['bufferView']]; dif = len(w) - v['byteLength']; h['n'] += dif
        for x in h['v']:
            if x[0] == v.get('byteOffset', 0): x[1] += dif
        v['byteLength'] = len(w); j['buffers'][0]['byteLength'] += dif; e = lambda o: (lambda t: t + b' ' * (-len(t) % 4))(json.dumps(o, separators=(',', ':'), ensure_ascii=False).encode()); x, y = e(h), e(j); o = b[:4] + struct.pack('<II', len(x), len(y)) + x + y + b[12 + a + c:i] + w
    json.dump('~' + base64.b64encode(gzip.compress(o, 9, mtime=0)).decode(), open(f'{SAI}/veiculo_{f}.json', 'w')); print(f, 'figura', n, '->', len(w), 'arquivo', os.path.getsize(R + f + '.json'), '->', os.path.getsize(f'{SAI}/veiculo_{f}.json'), flush=True)
def leitura(b, j, B, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = np.dtype(TIPO[a['componentType']]); c = NC[a['type']]; o = B + v.get('byteOffset', 0) + a.get('byteOffset', 0); s = v.get('byteStride') or t.itemsize * c
    r = np.frombuffer(b, np.uint8)[o:o + s * (a['count'] - 1) + t.itemsize * c]; r = np.lib.stride_tricks.as_strided(r, (a['count'], t.itemsize * c), (s, 1)).copy().view(t).reshape(-1, c); return np.maximum(r / np.iinfo(t).max, -1) if a.get('normalized') else r
def mapa(b, L):
    nj = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + nj]); B = 20 + nj + 8; P = np.full((L, L, 3), np.nan, np.float32); N = np.zeros((L, L, 3), np.float32)
    for nd in j['nodes']:
        for p in j['meshes'][nd['mesh']]['primitives'] if 'mesh' in nd else []:
            if 'baseColorTexture' not in j['materials'][p['material']].get('pbrMetallicRoughness', {}): continue
            at = p['attributes']; V = leitura(b, j, B, at['POSITION']) * nd.get('scale', [1, 1, 1]) + nd.get('translation', [0, 0, 0]); U = leitura(b, j, B, at['TEXCOORD_0']) * L
            for t in leitura(b, j, B, p['indices']).reshape(-1, 3).astype(int):
                u, v = U[t], V[t]; x0, y0 = np.maximum(np.floor(u.min(0) - .5).astype(int), 0); x1, y1 = np.minimum(np.ceil(u.max(0) + .5).astype(int), L); d = (u[1, 1] - u[2, 1]) * (u[0, 0] - u[2, 0]) + (u[2, 0] - u[1, 0]) * (u[0, 1] - u[2, 1])
                if x1 <= x0 or y1 <= y0 or abs(d) < 1e-9: continue
                Y, X = np.mgrid[y0:y1, x0:x1] + .5; a = ((u[1, 1] - u[2, 1]) * (X - u[2, 0]) + (u[2, 0] - u[1, 0]) * (Y - u[2, 1])) / d; c = ((u[2, 1] - u[0, 1]) * (X - u[2, 0]) + (u[0, 0] - u[2, 0]) * (Y - u[2, 1])) / d; e = 1 - a - c; m = (a >= -.02) & (c >= -.02) & (e >= -.02); n = np.cross(v[1] - v[0], v[2] - v[0]); l = np.linalg.norm(n)
                if l and m.any(): P[y0:y1, x0:x1][m] = (a[..., None] * v[0] + c[..., None] * v[1] + e[..., None] * v[2])[m]; N[y0:y1, x0:x1][m] = n / l
    return P, N
def letreiro(txt, fam, h=160, inc=.2):
    """máscara do texto, justa, com a inclinação dos outros letreiros"""
    f = ImageFont.truetype(ARC if fam == 'a' else BC, 200)
    if fam == 'a': f.set_variation_by_axes([900] if len(f.get_variation_axes()) == 1 else [900, 100][:len(f.get_variation_axes())])
    i = Image.new('L', (2400, 420)); ImageDraw.Draw(i).text((300, 60), txt, 255, font=f); i = i.transform(i.size, Image.AFFINE, (1, inc, -inc * 210, 0, 1, 0), Image.BICUBIC); i = i.crop(i.getbbox()); til = 'Ã' in txt
    m = np.array(i.resize((round(i.width * h / i.height), h), Image.LANCZOS)); return np.pad(m, 4)
COR = {'branco': lambda c: c.min(-1) > 135, 'laranja': lambda c: (c[..., 0] > 130) & (c[..., 2] < 95) & (c[..., 0] - c[..., 2] > 80), 'preto': lambda c: c.max(-1) < 95, 'azul': lambda c: (c[..., 2] > c[..., 0] + 30), 'verde': lambda c: (c[..., 1] > c[..., 2] + 60) & (c[..., 1] > 90), 'claro': lambda c: c.min(-1) > 100, 'amarelo': lambda c: (c[..., 0] > 150) & (c[..., 2] < 110)}
def apaga(im, m, dentro, k=2):
    m = cv2.dilate(m.astype(np.uint8), np.ones((2 * k + 1,) * 2)) > 0; m |= (~dentro) & (cv2.dilate(m.astype(np.uint8), np.ones((9, 9))) > 0); return cv2.inpaint(im, (m * 255).astype(np.uint8), 4, cv2.INPAINT_TELEA)
def pinta(f, im, P, N, ret, cor, txt, fam, espelho=False, deg=None, letra=None, larg=1.12, cima=1.3, baixo=1.2, sobe=0, letras=None):
    """ret: retângulo (x0,y0,x1,y1) em volta do nome, ou lista deles quando o nome está repartido em peças. espelho: pinta igual do outro lado.
    deg: inclinação; letra: altura em metros; larg, cima, baixo: quanto passar da medida ao apagar (só apaga o que tem a cor do nome)
    sobe: metros para cima; letras: teste de cor do risco vizinho, que fica; com ele só sai pedaço do tamanho de letra e o fundo é preenchido liso"""
    ok = np.isfinite(P[..., 0]); m = np.zeros(ok.shape, bool)
    for x0, y0, x1, y1 in (ret if isinstance(ret, list) else [ret]): m[y0:y1, x0:x1] = COR[cor](im[y0:y1, x0:x1].astype(int))
    m &= ok; p = P[m]; c0 = np.median(p, 0); n = N[m].mean(0); n /= np.linalg.norm(n); tinta = np.median(im[cv2.erode(m.astype(np.uint8), np.ones((3, 3))) > 0] if m.sum() > 400 else im[m], 0)
    hor = np.cross([0, 1, 0], n); hor /= np.linalg.norm(hor); ver = np.cross(n, hor); q = np.stack([(p - c0) @ hor, (p - c0) @ ver], 1)
    (cx, cy), (w, h), an = cv2.minAreaRect(q.astype(np.float32)); 
    if w < h: w, h, an = h, w, an - 90
    an = (an + 90) % 180 - 90; 
    if deg is not None: an = deg
    a = np.radians(an); ex, ey = np.cos(a) * hor + np.sin(a) * ver, -np.sin(a) * hor + np.cos(a) * ver; s, t = (p - c0) @ ex, (p - c0) @ ey; s0, s1 = np.percentile(s, [.3, 99.7]); t0, t1 = np.percentile(t, [.3, 99.7]); c0 = c0 + ex * (s0 + s1) / 2 + ey * (t0 + t1) / 2; w, h = s1 - s0, t1 - t0
    G = letreiro(txt, fam); gh, gw = G.shape; esc = (letra or min(h * 1.18, w * gh / gw)) / gh; print(f, txt, ret, 'ângulo', round(an, 1), 'tamanho', round(w, 3), round(h, 3), 'cor', tinta.astype(int), 'n', n.round(2), 'letra', round(esc * gw, 3), round(esc * gh, 3))
    for lado in ((1, -1) if espelho else (1,)):
        M = np.array([lado, 1, 1]); c, nn, x, y = c0 * M, n * M, ex * M, ey * M
        if lado < 0: x = ex * M * -1
        d = P - c; s, t, z = d @ x, d @ y, d @ nn; perto = ok & (N @ nn > .25) & (abs(z) < .09); caixa = perto & (abs(s) < w / 2 * larg + .003) & (t < h / 2 * cima + .003) & (t > -h / 2 * baixo - .003)
        if letras is None: im = apaga(im, caixa & COR[cor](im.astype(int)), ok)
        else:
            nc, r = cv2.connectedComponents((perto & (abs(s) < .5) & (abs(t) < .25) & COR[cor](im.astype(int))).astype(np.uint8)); velho = np.zeros(ok.shape, bool)
            for q in np.unique(r[caixa & (r > 0)]):
                g = r == q
                if np.ptp(s[g]) < .12 and caixa[g].mean() > .6: velho |= g
            gordo = cv2.dilate(velho.astype(np.uint8), np.ones((7, 7))) > 0; anel = (cv2.dilate(velho.astype(np.uint8), np.ones((15, 15))) > 0) & ~gordo & ok; cru = im.astype(int); fica = (COR[cor](cru) & ~velho) | (COR[letras](cru) if letras else False); fundo = np.median(im[anel & ~fica], 0); fica = cv2.dilate((fica & gordo).astype(np.uint8), np.ones((3, 3))) > 0
            im = im.copy(); im[gordo & ~(fica & ~velho)] = fundo
        gx, gy = s / esc + gw / 2, -(t - sobe) / esc + gh / 2; k = cv2.remap(cv2.GaussianBlur(G, (0, 0), max(.1, .35 * (.0011 / esc))), np.nan_to_num(gx, nan=-9).astype(np.float32), np.nan_to_num(gy, nan=-9).astype(np.float32), cv2.INTER_LINEAR, borderValue=0) / 255. * perto
        im = (im * (1 - k[..., None]) + tinta * k[..., None]).round().astype(np.uint8)
        # a tinta passa um pouco da borda da peça, para não aparecer emenda
        borda = (~ok) & (cv2.dilate((k > .5).astype(np.uint8), np.ones((5, 5))) > 0); im[borda] = tinta
    return im
def plano(im, ret, cor, txt, vira, alt=1.0):
    """pinturas dos adversários: letreiro reto na própria imagem"""
    x0, y0, x1, y1 = ret; r = im[y0:y1, x0:x1]; m = COR[cor](r.astype(int)); ys, xs = np.nonzero(m); tinta = np.median(r[m], 0); cx, cy, h, w = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2, ys.max() - ys.min(), xs.max() - xs.min(); im[y0:y1, x0:x1] = apaga(r.copy(), m, np.ones_like(m), 3); G = letreiro(txt, 'a'); e = min(h * alt * 1.15 / G.shape[0], w / G.shape[1]) if h < 60 else 1; G = cv2.resize(G, None, fx=e, fy=e, interpolation=cv2.INTER_AREA)
    if vira: G = G[:, ::-1]
    a, b = round(x0 + cx - G.shape[1] / 2), round(y0 + cy - G.shape[0] / 2); k = (G / 255.)[..., None]; s = im[b:b + G.shape[0], a:a + G.shape[1]]; s[:] = (s * (1 - k) + tinta * k).round(); print('plano', txt, ret, 'caixa', w, h, 'cor', tinta); return im
S, B = 'SERTÃO', 'BAHIA'
U = lambda risco, sobe=.022: dict(espelho=True, deg=0, letra=.066, larg=1.6, cima=1.5, baixo=1.3, sobe=sobe, letras=risco)
FEITO = {
 'r3': [([(0, 1960, 520, 2048), (900, 1120, 985, 1350)], 'branco', S, 'a'), ((19, 1305, 36, 1845), 'branco', S, 'a')],
 'r4': [((518, 1230, 716, 1285), 'branco', S, 'a'), ((150, 1408, 348, 1468), 'branco', S, 'a')],
 'r5': [((512, 1308, 708, 1350), 'branco', S, 'a'), ((136, 1860, 334, 1900), 'branco', S, 'a'), ((718, 1195, 822, 1216), 'azul', B, 'a'), ((850, 1745, 868, 1912), 'azul', B, 'a')],
 'r6': [((1045, 795, 1215, 890), 'branco', S, 'a'), ((30, 755, 195, 850), 'branco', S, 'a'), ((148, 1518, 216, 1550), 'preto', B, 'a'), ((448, 1610, 472, 1682), 'preto', B, 'a')],
 'r7': [([(396, 1050, 560, 1092), (298, 1218, 378, 1252)], 'branco', S, 'a', dict(letra=.05, sobe=.012)), ((105, 1318, 124, 1745), 'branco', S, 'a')],
 'r373': [((415, 903, 600, 944), 'laranja', S, 'a')],
 'n225': [((396, 1705, 456, 1835), 'laranja', S, 'b', U('branco', .016)), ((1236, 1440, 1256, 1498), 'laranja', B, 'b'), ((1052, 730, 1072, 782), 'laranja', B, 'b')],
 'n201': [((384, 1712, 444, 1840), 'branco', S, 'b', U('')), ((98, 568, 114, 622), 'claro', B, 'b'), ((1392, 814, 1444, 832), 'claro', B, 'b')],
 'n206': [((400, 1712, 460, 1822), 'claro', S, 'b', U('amarelo')), ((1266, 1488, 1286, 1524), 'amarelo', B, 'b'), ((1153, 1092, 1171, 1128), 'amarelo', B, 'b')],
 'n205': [((386, 1715, 446, 1830), 'preto', S, 'b', U('', .018)), ((1112, 1148, 1130, 1192), 'verde', B, 'b'), ((543, 750, 562, 794), 'verde', B, 'b')]}
if __name__ == '__main__':
    so = sys.argv[2:]
    for f, l in FEITO.items():
        if so and f not in so: continue
        b = abre(f); i, n = acha(b); im = np.array(Image.open(io.BytesIO(b[i:i + n])).convert('RGB')); P, N = mapa(b, im.shape[0])
        for x in l: im = pinta(f, im, P, N, *x[:4], **(x[4] if len(x) > 4 else {}))
        grava(f, b, im, 84)
    for f, cor in (('u225', 'preto'), ('u201', 'preto'), ('u206', 'branco'), ('u205', 'branco'), ('u278', 'branco')):
        if so and f not in so: continue
        b = abre(f); i, n = acha(b); im = np.array(Image.open(io.BytesIO(b[i:i + n])).convert('RGB'))
        for r, v in (((505, 200, 705, 262), 1), ((505, 790, 705, 855), 0)): im = plano(im, r, cor, S, v)
        grava(f, b, im, 88)
    if not so or 'moto4' in so:
        b = abre('moto4'); i, n = acha(b); im = np.array(Image.open(io.BytesIO(b[i:i + n])).convert('RGB'))
        for r, v in (((285, 425, 440, 475), 1), ((285, 1018, 440, 1068), 0)): im = plano(im, r, 'preto', B, v)
        grava('moto4', b, im, 88)
