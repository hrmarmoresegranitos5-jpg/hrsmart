"""Monta o vídeo do Pedido Certo: 1080x1920, 30 fps, uma cena por arquivo (mesmos ajustes), depois junta."""
import json, os, sys, subprocess, math, random
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 30
PV = '/tmp/pv'; VOZ = f'{PV}/midia/voz/roteiro-pedidocerto-1'; OUT = f'{PV}/render'; os.makedirs(OUT, exist_ok=True)
FI = '/usr/share/fonts/opentype/inter/'; BEBAS = os.path.expanduser('~/.fonts/bebas-neue-latin-400-normal.ttf')
F = lambda f, s: ImageFont.truetype(f, s)
LARANJA = (255, 138, 31); CREME = (255, 247, 235)
TEMPOS = json.load(open(f'{VOZ}/tempos.json'))
def dur_mp3(k): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{VOZ}/{k}.mp3']))

# ---------- cenas: chave da fala, fonte das imagens, título
LEAD, TAIL = 0.35, 0.45
CENAS = [
    dict(id='abre', falas=['capa'], tipo='abre'),
    dict(id='app1', falas=['cardapio', 'pix'], clips=['c1'], n='1', tit='O CLIENTE PEDE PELO LINK'),
    dict(id='app2', falas=['cozinha'], clips=['c2'], n='2', tit='CAI NA COZINHA NA HORA'),
    dict(id='app3', falas=['entrega'], clips=['c3'], n='3', tit='O ENTREGADOR LEVA'),
    dict(id='app4', falas=['mesa'], clips=['c4a', 'c4b', 'c4c'], n='4', tit='PEDIDO NA MESA'),
    dict(id='app5', falas=['dono'], clips=['c5'], n='5', tit='O DONO VÊ TUDO'),
    dict(id='fim', falas=['fim'], tipo='fim'),
]
t0 = 0.0
for c in CENAS:
    ds = [dur_mp3(k) for k in c['falas']]
    c['vozes'] = []; t = LEAD
    for k, d in zip(c['falas'], ds):
        c['vozes'].append((k, t)); t += d + 0.15
    c['dur'] = t - 0.15 + TAIL; c['ini'] = t0; t0 += c['dur']
TOTAL = t0
json.dump([{k: c[k] for k in ('id', 'ini', 'dur', 'vozes')} for c in CENAS], open(f'{OUT}/linha.json', 'w'))

# ---------- fundo com brasas (desenhado uma vez + faíscas por quadro)
def fundo_base():
    y = np.linspace(0, 1, H)[:, None]
    top = np.array([10, 9, 13], np.float32); bot = np.array([14, 22, 38], np.float32)  # BGR escuro → marrom quente embaixo
    g = (top * (1 - y) + bot * y)[:, None, :].repeat(W, 1).reshape(H, W, 3)
    return g.astype(np.float32)
BASE = fundo_base()
def brilho(cx, cy, r, cor, a):
    yy, xx = np.ogrid[:H // 4, :W // 4]
    d = ((xx - cx / 4) ** 2 + (yy - cy / 4) ** 2) / (r / 4) ** 2
    m = np.exp(-d)[..., None] * a
    return cv2.resize((m * np.array(cor, np.float32)), (W, H))
random.seed(7)
FAISCAS = [dict(x=random.uniform(0, W), y=random.uniform(0, H), v=random.uniform(40, 120), r=random.uniform(1.5, 4.5),
                f=random.uniform(0, 6.28), a=random.uniform(0.35, 0.9)) for _ in range(46)]
SPR = {}
def sprite(r):
    k = round(r * 2) / 2
    if k not in SPR:
        s = int(k * 8) | 1; yy, xx = np.mgrid[:s, :s] - s // 2
        m = np.exp(-(xx ** 2 + yy ** 2) / (2 * (k * 1.6) ** 2))
        SPR[k] = (m[..., None] * np.array([40, 150, 255], np.float32)).astype(np.float32)
    return SPR[k]
GLOW_CACHE = {}
def fundo(t):
    key = int(t * 6)  # brilhos mudam devagar: 6x por segundo basta
    if key not in GLOW_CACHE:
        GLOW_CACHE.clear()
        tt = key / 6
        g = brilho(W * (0.25 + 0.08 * math.sin(tt * 0.4)), H * (0.82 + 0.03 * math.sin(tt * 0.7)), 700, (20, 70, 160), 0.55)
        g += brilho(W * (0.8 + 0.06 * math.cos(tt * 0.5)), H * 0.15, 520, (60, 40, 110), 0.35)
        GLOW_CACHE[key] = np.clip(BASE + g, 0, 255)
    img = GLOW_CACHE[key].copy()
    for p in FAISCAS:
        y = (p['y'] - p['v'] * t) % (H + 80) - 40; x = p['x'] + 18 * math.sin(t * 1.3 + p['f'])
        s = sprite(p['r']); h, w = s.shape[:2]; x0, y0 = int(x - w / 2), int(y - h / 2)
        if 0 <= x0 < W - w and 0 <= y0 < H - h:
            a = p['a'] * (0.6 + 0.4 * math.sin(t * 3 + p['f']))
            img[y0:y0 + h, x0:x0 + w] += s * a
    return np.clip(img, 0, 255).astype(np.uint8)

# ---------- celular
SW, SH = 680, 1472; PX, PY = (W - SW) // 2, 268; BZ, RAD = 16, 64
def ret_arred(w, h, r):
    m = np.zeros((h, w), np.uint8); cv2.rectangle(m, (r, 0), (w - r, h), 255, -1); cv2.rectangle(m, (0, r), (w, h - r), 255, -1)
    for cx, cy in ((r, r), (w - r - 1, r), (r, h - r - 1), (w - r - 1, h - r - 1)): cv2.circle(m, (cx, cy), r, 255, -1, cv2.LINE_AA)
    return m
MASK_TELA = (ret_arred(SW, SH, RAD).astype(np.float32) / 255)[..., None]
CORPO = ret_arred(SW + 2 * BZ, SH + 2 * BZ, RAD + BZ).astype(np.float32) / 255
SOMBRA = cv2.GaussianBlur(np.pad(CORPO, 60), (0, 0), 28)
FR_CACHE = {}
def tela(path):
    if path not in FR_CACHE:
        if len(FR_CACHE) > 40: FR_CACHE.clear()
        im = cv2.imread(path); FR_CACHE[path] = cv2.resize(im, (SW, SH), interpolation=cv2.INTER_AREA)
    return FR_CACHE[path]
def poe_celular(img, scr, dy=0, alpha=1.0):
    y = PY + dy
    # sombra
    sy0 = y - BZ - 60 + 30; sx0 = PX - BZ - 60
    sh = SOMBRA[..., None] * 0.65 * alpha
    hh = min(sh.shape[0], H - sy0); sh = sh[:hh]
    reg = img[sy0:sy0 + hh, sx0:sx0 + sh.shape[1]].astype(np.float32)
    img[sy0:sy0 + hh, sx0:sx0 + sh.shape[1]] = (reg * (1 - sh)).astype(np.uint8)
    # corpo
    cy0, cx0 = y - BZ, PX - BZ; cb = CORPO[..., None] * alpha
    reg = img[cy0:cy0 + CORPO.shape[0], cx0:cx0 + CORPO.shape[1]].astype(np.float32)
    img[cy0:cy0 + CORPO.shape[0], cx0:cx0 + CORPO.shape[1]] = (reg * (1 - cb) + np.array([18, 16, 16], np.float32) * cb).astype(np.uint8)
    cv2.rectangle(img, (cx0 + 2, cy0 + RAD), (cx0 + 2, cy0 + CORPO.shape[0] - RAD), (70, 70, 74), 1)
    # tela
    m = MASK_TELA * alpha; reg = img[y:y + SH, PX:PX + SW].astype(np.float32)
    img[y:y + SH, PX:PX + SW] = (reg * (1 - m) + scr.astype(np.float32) * m).astype(np.uint8)

# ---------- textos (PIL em camada RGBA, colada com cv2)
def camada_texto(desenha, h=None):
    im = Image.new('RGBA', (W, h or H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); desenha(d, im)
    a = np.asarray(im).astype(np.float32); return a
def cola(img, rgba, y=0, alpha=1.0):
    h = rgba.shape[0]; a = rgba[..., 3:4] / 255 * alpha; c = rgba[..., [2, 1, 0]]
    reg = img[y:y + h].astype(np.float32); img[y:y + h] = (reg * (1 - a) + c * a).astype(np.uint8)
def centro(d, txt, fonte, y, cor, x=W // 2):
    w = d.textlength(txt, font=fonte); d.text((x - w / 2, y), txt, font=fonte, fill=cor)

def titulo_rgba(n, tit):
    def des(d, im):
        fp = F(FI + 'Inter-Bold.otf', 30)
        pill = 'PEDIDO CERTO  ·  PRÉVIA'; pw = d.textlength(pill, font=fp) + 48
        d.rounded_rectangle((W / 2 - pw / 2, 52, W / 2 + pw / 2, 100), 24, fill=(255, 255, 255, 26), outline=(255, 255, 255, 60))
        centro(d, pill, fp, 60, (255, 230, 205, 235))
        ft = F(BEBAS, 92); tw = d.textlength(tit, font=ft); bx = W / 2 - (tw + 92) / 2
        d.ellipse((bx, 128, bx + 74, 202), fill=LARANJA + (255,)); centro(d, n, F(BEBAS, 64), 134, (20, 12, 8, 255), bx + 37)
        d.text((bx + 92, 120), tit, font=ft, fill=CREME + (255,))
    return camada_texto(des, 240)

# ---------- legenda: blocos de até ~26 letras, palavra falada em laranja
def troca(p):
    return {'Agá': 'HR', 'Érre': ''}.get(p, p)
def blocos(k, ini):
    ws = [(a + ini, b + ini, troca(w)) for a, b, w in TEMPOS[k]]; ws = [x for x in ws if x[2]]
    out, cur = [], []
    for w in ws:
        if cur and (len(' '.join(x[2] for x in cur + [w])) > 26 or cur[-1][2][-1] in '.?!:,'):
            out.append(cur); cur = []
        cur.append(w)
    if cur: out.append(cur)
    return out
LEG_CACHE = {}
FL = F(FI + 'Inter-ExtraBold.otf', 54)
def legenda_rgba(bloco, ativo):
    key = (id(bloco), ativo)
    if key not in LEG_CACHE:
        def des(d, im):
            palavras = [w[2] for w in bloco]; esp = d.textlength(' ', font=FL)
            larg = sum(d.textlength(p, font=FL) for p in palavras) + esp * (len(palavras) - 1)
            x = W / 2 - larg / 2; y = 34
            d.rounded_rectangle((x - 30, y - 18, x + larg + 30, y + 78), 26, fill=(12, 10, 10, 200))
            for i, p in enumerate(palavras):
                cor = LARANJA + (255,) if i == ativo else (255, 255, 255, 255)
                d.text((x, y), p, font=FL, fill=cor, stroke_width=0); x += d.textlength(p, font=FL) + esp
        LEG_CACHE[key] = camada_texto(des, 130)
    return LEG_CACHE[key]
def legenda_em(c, t):
    for k, ini in c['vozes']:
        for b in c.setdefault('_bl', {}).setdefault(k, blocos(k, ini)):
            if b[0][0] - 0.05 <= t <= b[-1][1] + 0.25:
                at = max([i for i, w in enumerate(b) if w[0] <= t] or [0])
                return b, at
    return None

# ---------- linha do tempo dos quadros gravados
def clip_frames(nomes):
    seq, base = [], 0.0
    for n in nomes:
        q = json.load(open(f'{PV}/cenas/{n}/quadros.json'))
        t00 = q[0][1]
        for f, t in q: seq.append((base + t - t00, f))
        base = seq[-1][0] + (1.6 if len(q) == 1 else 0.6)
    return seq, base
def quadro_em(seq, s):
    lo, hi = 0, len(seq) - 1
    while lo < hi:
        m = (lo + hi + 1) // 2
        if seq[m][0] <= s: lo = m
        else: hi = m - 1
    return seq[lo][1]

def enc(nome):
    tmp = f'{OUT}/{nome}.tmp.mp4'
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', tmp], stdin=subprocess.PIPE)
    return p, tmp

def ease(x): x = min(1, max(0, x)); return 1 - (1 - x) ** 3

def cena_app(c, ate=None):
    seq, src = clip_frames(c['clips'])
    util = c['dur'] - 0.5
    vel = max(0.8, src / util)  # acelera o que foi gravado pra caber na fala (no máximo ~1,7x)
    tit = titulo_rgba(c['n'], c['tit'])
    p, tmp = enc(c['id']); n = int(round(c['dur'] * FPS))
    for i in range(n if ate is None else min(n, ate)):
        t = i / FPS; img = fundo(c['ini'] + t)
        e = ease(t / 0.45); dy = int((1 - e) * 90)
        s = max(0, t - 0.25) * vel
        poe_celular(img, tela(quadro_em(seq, s)), dy, alpha=e)
        cola(img, tit, 0, alpha=ease(t / 0.35))
        lg = legenda_em(c, t)
        if lg: cola(img, legenda_rgba(*lg), H - 150)
        p.stdin.write(img.tobytes())
    p.stdin.close(); p.wait(); return p.returncode, tmp, vel

# ---------- abertura e final
FOTO_ABRE = cv2.imread(f'{PV}/midia/fotos-pedidocerto/s4.jpg')
LOGO_BRASA = np.asarray(Image.open(f'{PV}/logo-brasa.png').convert('RGBA').resize((300, 300), Image.LANCZOS)).astype(np.float32)
LOGO_HR = np.asarray(Image.open(f'{PV}/hr-logo.png').convert('RGBA')).astype(np.float32)
def cola_img(img, rgba, x, y, alpha=1.0, escala=1.0):
    if escala != 1.0:
        rgba = cv2.resize(rgba, (int(rgba.shape[1] * escala), int(rgba.shape[0] * escala)), interpolation=cv2.INTER_AREA)
    h, w = rgba.shape[:2]; x, y = int(x - w / 2), int(y - h / 2)
    a = rgba[..., 3:4] / 255 * alpha; c = rgba[..., [2, 1, 0]]
    reg = img[y:y + h, x:x + w].astype(np.float32); img[y:y + h, x:x + w] = (reg * (1 - a) + c * a).astype(np.uint8)

def kenburns(foto, t, dur):
    z = 1.0 + 0.14 * (t / dur); fh, fw = foto.shape[:2]
    alvo_r = W / H; cw = min(fw, fh * alvo_r) / z; ch = cw / alvo_r
    cx, cy = fw * 0.55, fh * 0.5
    x0 = int(max(0, min(fw - cw, cx - cw / 2))); y0 = int(max(0, min(fh - ch, cy - ch / 2)))
    return cv2.resize(foto[y0:y0 + int(ch), x0:x0 + int(cw)], (W, H), interpolation=cv2.INTER_LINEAR)
ESCURO = (np.linspace(0.25, 0.92, H) ** 1.2)[:, None, None].astype(np.float32)

def abre_rgba():
    def des(d, im):
        centro(d, 'PEDIDO', F(BEBAS, 220), 980, CREME + (255,))
        centro(d, 'CERTO', F(BEBAS, 220), 1170, LARANJA + (255,))
        centro(d, 'Sistema de pedidos para lanchonete', F(FI + 'Inter-SemiBold.otf', 46), 1400, (255, 255, 255, 230))
        fp = F(FI + 'Inter-Bold.otf', 32); pill = 'PRÉVIA  ·  EM DESENVOLVIMENTO'; pw = d.textlength(pill, font=fp) + 56
        d.rounded_rectangle((W / 2 - pw / 2, 1480, W / 2 + pw / 2, 1536), 28, fill=(255, 138, 31, 60), outline=LARANJA + (200,))
        centro(d, pill, fp, 1489, (255, 220, 190, 255))
        centro(d, 'Loja do exemplo: Brasa do Velho Chico (fictícia)', F(FI + 'Inter-Medium.otf', 30), 1600, (255, 255, 255, 170))
    return camada_texto(des)
def cena_abre(c):
    txt = abre_rgba(); p, tmp = enc(c['id']); n = int(round(c['dur'] * FPS))
    for i in range(n):
        t = i / FPS
        bg = kenburns(FOTO_ABRE, t, c['dur']).astype(np.float32)
        img = (bg * (1 - ESCURO * 0.85)).astype(np.uint8)
        img = cv2.addWeighted(img, 1.0, fundo(t), 0.35, 0)
        cola_img(img, LOGO_HR, W / 2, 300, alpha=ease(t / 0.5), escala=0.36)
        cola(img, txt, 0, alpha=ease((t - 0.3) / 0.6))
        cola_img(img, LOGO_BRASA, W / 2, 720, alpha=ease((t - 1.0) / 0.5), escala=0.9 + 0.1 * ease((t - 1.0) / 0.5))
        lg = legenda_em(c, t)
        if lg: cola(img, legenda_rgba(*lg), H - 150)
        if t > c['dur'] - 0.3: img = (img * ((c['dur'] - t) / 0.3)).astype(np.uint8)
        p.stdin.write(img.tobytes())
    p.stdin.close(); p.wait(); return p.returncode, tmp

FOTOS_FIM = [cv2.imread(f'{PV}/midia/fotos-pedidocerto/{k}.jpg') for k in ('b5', 'b8', 'f1', 'd3')]
def fim_rgba():
    def des(d, im):
        centro(d, 'LANÇAMENTO', F(BEBAS, 170), 760, CREME + (255,))
        centro(d, 'EM JANEIRO', F(BEBAS, 170), 920, LARANJA + (255,))
        centro(d, 'Você pode ser o primeiro a usar,', F(FI + 'Inter-SemiBold.otf', 48), 1075, (255, 255, 255, 235))
        centro(d, 'do jeito da sua lanchonete.', F(FI + 'Inter-SemiBold.otf', 48), 1137, (255, 255, 255, 235))
        centro(d, 'HR Smart · feito aqui, por gente daqui', F(FI + 'Inter-Bold.otf', 36), 1470, (255, 230, 205, 230))
        centro(d, '@hrsmart.sistemas', F(FI + 'Inter-Medium.otf', 34), 1525, (255, 255, 255, 170))
    return camada_texto(des)
def foto_card(f, s=300):
    h, w = f.shape[:2]; k = min(h, w); f = f[(h - k) // 2:(h - k) // 2 + k, (w - k) // 2:(w - k) // 2 + k]
    f = cv2.resize(f, (s, s), interpolation=cv2.INTER_AREA); m = ret_arred(s, s, 40)
    return np.dstack([f[..., ::-1], m]).astype(np.float32)
CARDS = [foto_card(f) for f in FOTOS_FIM]
def cena_fim(c):
    txt = fim_rgba(); p, tmp = enc(c['id']); n = int(round(c['dur'] * FPS))
    for i in range(n):
        t = i / FPS; img = fundo(c['ini'] + t)
        cola_img(img, LOGO_HR, W / 2, 330, alpha=ease(t / 0.5), escala=0.42)
        cola(img, txt, 0, alpha=ease((t - 0.2) / 0.6))
        for j, cd in enumerate(CARDS):  # fotos reais desfilando embaixo
            x = (W / 2 - 1.5 * 260) + j * 260 + 30 * math.sin(t * 0.8 + j)
            y = 1335 + 10 * math.sin(t * 1.6 + j * 1.3)
            cola_img(img, cv2.resize(cd, (220, 220)), x, y, alpha=ease((t - 0.6 - 0.15 * j) / 0.4))
        lg = legenda_em(c, t)
        if lg: cola(img, legenda_rgba(*lg), H - 150)
        if t > c['dur'] - 0.5: img = (img * max(0, (c['dur'] - t) / 0.5)).astype(np.uint8)
        p.stdin.write(img.tobytes())
    p.stdin.close(); p.wait(); return p.returncode, tmp

if __name__ == '__main__':
    so = sys.argv[1:]  # ex.: python montar.py app1 (só essa cena)
    for c in CENAS:
        if so and c['id'] not in so: continue
        r = cena_abre(c) if c.get('tipo') == 'abre' else cena_fim(c) if c.get('tipo') == 'fim' else cena_app(c)
        rc, tmp = r[0], r[1]
        if rc == 0: os.replace(tmp, f'{OUT}/{c["id"]}.mp4')
        print(c['id'], 'ok' if rc == 0 else 'ERRO', round(c['dur'], 2), 's', *(r[2:] and [f'vel {r[2]:.2f}'] or []))
    print('total', round(TOTAL, 2))
