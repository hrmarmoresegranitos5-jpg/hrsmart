"""Vídeo 2 do Pedido Certo: cada pessoa no seu aparelho (celular, TV da cozinha, tablet do garçom),
plaquinha da mesa com NFC/QR, notificação do entregador e WhatsApp. 1080x1920, 30 fps, uma cena por arquivo."""
import json, os, sys, subprocess, math, random
import numpy as np, cv2, qrcode
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 30
PV = '/tmp/pv'; VOZ = f'{PV}/midia/voz/roteiro-pedidocerto-2'; OUT = f'{PV}/render2'; os.makedirs(OUT, exist_ok=True)
FOT = f'{PV}/midia/fotos-pedidocerto'
FI = '/usr/share/fonts/opentype/inter/'; BEBAS = os.path.expanduser('~/.fonts/bebas-neue-latin-400-normal.ttf')
F = lambda f, s: ImageFont.truetype(f, s)
LARANJA = (255, 138, 31); CREME = (255, 247, 235)
TEMPOS = json.load(open(f'{VOZ}/tempos.json'))
def dur_mp3(k): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{VOZ}/{k}.mp3']))
def ease(x): x = min(1, max(0, x)); return 1 - (1 - x) ** 3
def easeio(x): x = min(1, max(0, x)); return x * x * (3 - 2 * x)

LEAD, TAIL = 0.35, 0.45
CENAS = [
    dict(id='abre', falas=['capa'], tipo='abre'),
    dict(id='placa', falas=['placa'], tipo='placa', n='1', tit='ENCOSTOU, ABRIU O CARDÁPIO'),
    dict(id='monta', falas=['monta'], clips=[('mesa', 0, 12.9)], ap='cel', n='2', tit='O CLIENTE MONTA O PEDIDO'),
    dict(id='tv', falas=['tv'], clips=[('tv', 0, None)], ap='tv', n='3', tit='CHEGA NA TV DA COZINHA'),
    dict(id='garcom', falas=['garcom'], clips=[('tablet', 3.4, None)], ap='tab', n='4', tit='GARÇOM COM TABLET'),
    dict(id='delivery', falas=['delivery'], clips=[('delivery', 0, 12.8)], ap='cel', n='5', tit='DELIVERY COM PIX'),
    dict(id='entregador', falas=['entregador'], clips=[('entregador', 0, None)], ap='cel', n='6', tit='O ENTREGADOR AVISA', tipo='ent'),
    dict(id='dono', falas=['dono'], clips=[('dono', 0, None)], ap='cel', n='7', tit='O DONO VÊ TUDO'),
    dict(id='marca', falas=['marca'], tipo='marca', n='8', tit='COM A CARA DA SUA LANCHONETE'),
    dict(id='fim', falas=['fim'], tipo='fim'),
]
t0 = 0.0
for c in CENAS:
    c['vozes'] = []; t = LEAD
    for k in c['falas']:
        c['vozes'].append((k, t)); t += dur_mp3(k) + 0.15
    c['dur'] = t - 0.15 + TAIL; c['ini'] = t0; t0 += c['dur']
TOTAL = t0
json.dump([{k: c[k] for k in ('id', 'ini', 'dur', 'vozes')} for c in CENAS], open(f'{OUT}/linha.json', 'w'))

# ---------- fundo com brasas
y_ = np.linspace(0, 1, H)[:, None]
BASE = ((np.array([10, 9, 13], np.float32) * (1 - y_) + np.array([14, 22, 38], np.float32) * y_)[:, None, :].repeat(W, 1).reshape(H, W, 3))
def brilho(cx, cy, r, cor, a):
    yy, xx = np.ogrid[:H // 4, :W // 4]
    m = np.exp(-(((xx - cx / 4) ** 2 + (yy - cy / 4) ** 2) / (r / 4) ** 2))[..., None] * a
    return cv2.resize((m * np.array(cor, np.float32)), (W, H))
random.seed(7)
FAISCAS = [dict(x=random.uniform(0, W), y=random.uniform(0, H), v=random.uniform(40, 120), r=random.uniform(1.5, 4.5),
                f=random.uniform(0, 6.28), a=random.uniform(0.35, 0.9)) for _ in range(46)]
SPR = {}
def sprite(r):
    k = round(r * 2) / 2
    if k not in SPR:
        s = int(k * 8) | 1; yy, xx = np.mgrid[:s, :s] - s // 2
        SPR[k] = (np.exp(-(xx ** 2 + yy ** 2) / (2 * (k * 1.6) ** 2))[..., None] * np.array([40, 150, 255], np.float32)).astype(np.float32)
    return SPR[k]
GLOW = {}
def faiscas(img, t, forca=1.0):
    for p in FAISCAS:
        y = (p['y'] - p['v'] * t) % (H + 80) - 40; x = p['x'] + 18 * math.sin(t * 1.3 + p['f'])
        s = sprite(p['r']); h, w = s.shape[:2]; x0, y0 = int(x - w / 2), int(y - h / 2)
        if 0 <= x0 < W - w and 0 <= y0 < H - h:
            img[y0:y0 + h, x0:x0 + w] += s * p['a'] * forca * (0.6 + 0.4 * math.sin(t * 3 + p['f']))
def fundo(t):
    key = int(t * 6)
    if key not in GLOW:
        GLOW.clear(); tt = key / 6
        g = brilho(W * (0.25 + 0.08 * math.sin(tt * 0.4)), H * (0.82 + 0.03 * math.sin(tt * 0.7)), 700, (20, 70, 160), 0.55)
        g += brilho(W * (0.8 + 0.06 * math.cos(tt * 0.5)), H * 0.15, 520, (60, 40, 110), 0.35)
        GLOW[key] = np.clip(BASE + g, 0, 255)
    img = GLOW[key].copy(); faiscas(img, t); return np.clip(img, 0, 255).astype(np.uint8)
def foto_fundo(nome, borra=18, escuro=0.55):
    f = cv2.imread(f'{FOT}/{nome}.jpg'); fh, fw = f.shape[:2]; r = max(W / fw, H / fh)
    f = cv2.resize(f, (int(fw * r) + 2, int(fh * r) + 2)); y0 = (f.shape[0] - H) // 2; x0 = (f.shape[1] - W) // 2; f = f[y0:y0 + H, x0:x0 + W]
    if borra: f = cv2.resize(cv2.GaussianBlur(cv2.resize(f, (W // 4, H // 4)), (0, 0), borra / 4), (W, H))
    return (f.astype(np.float32) * escuro)
FUNDOS = {}
def fundo_foto(nome, t, borra=18, escuro=0.45):
    if nome not in FUNDOS: FUNDOS[nome] = foto_fundo(nome, borra, escuro)
    img = FUNDOS[nome].copy(); faiscas(img, t, 0.7); return np.clip(img, 0, 255).astype(np.uint8)

# ---------- aparelhos (celular, tablet, TV), desenhados em tamanho cheio e escalados
def ret_arred(w, h, r):
    m = np.zeros((h, w), np.uint8); cv2.rectangle(m, (r, 0), (w - r, h), 255, -1); cv2.rectangle(m, (0, r), (w, h - r), 255, -1)
    for cx, cy in ((r, r), (w - r - 1, r), (r, h - r - 1), (w - r - 1, h - r - 1)): cv2.circle(m, (cx, cy), r, 255, -1, cv2.LINE_AA)
    return m
AP = {
    'cel': dict(sw=680, sh=1472, bz=16, rad=64, cx=W / 2, cy=268 + 736),
    'tab': dict(sw=880, sh=1266, bz=26, rad=44, cx=W / 2, cy=300 + 633),
    'tv': dict(sw=1000, sh=562, bz=14, rad=10, cx=W / 2, cy=600),
}
for k, a in AP.items():
    a['tela'] = (ret_arred(a['sw'], a['sh'], a['rad']).astype(np.float32) / 255)[..., None]
    a['corpo'] = ret_arred(a['sw'] + 2 * a['bz'], a['sh'] + 2 * a['bz'], a['rad'] + a['bz']).astype(np.float32) / 255
    a['sombra'] = cv2.GaussianBlur(np.pad(a['corpo'], 60), (0, 0), 28)
FRC = {}
def tela(path, k):
    key = (path, k)
    if key not in FRC:
        if len(FRC) > 60: FRC.clear()
        im = cv2.imread(path)
        if k == 'tv':  # TV: aproxima nos pedidos (canto de cima)
            h, w = im.shape[:2]; cw = int(w * 0.66); ch = int(cw * 9 / 16); im = im[:ch, :cw]
        FRC[key] = cv2.resize(im, (AP[k]['sw'], AP[k]['sh']), interpolation=cv2.INTER_AREA)
    return FRC[key]
def blend(img, cor, alfa, x0, y0):
    h, w = alfa.shape[:2]; xa, ya = max(0, x0), max(0, y0); xb, yb = min(W, x0 + w), min(H, y0 + h)
    if xb <= xa or yb <= ya: return
    a = alfa[ya - y0:yb - y0, xa - x0:xb - x0]
    if a.ndim == 2: a = a[..., None]
    c = cor if np.ndim(cor) == 1 else cor[ya - y0:yb - y0, xa - x0:xb - x0]
    reg = img[ya:yb, xa:xb].astype(np.float32); img[ya:yb, xa:xb] = (reg * (1 - a) + np.asarray(c, np.float32) * a).astype(np.uint8)
def aparelho(img, scr, k, cx=None, cy=None, esc=1.0, alpha=1.0, sombra=True):
    a = AP[k]; cx = a['cx'] if cx is None else cx; cy = a['cy'] if cy is None else cy
    cw, ch = a['corpo'].shape[1], a['corpo'].shape[0]
    # monta o aparelho inteiro (corpo + tela) e escala
    corpo_c = np.empty((ch, cw, 3), np.float32); corpo_c[:] = (18, 16, 16)
    bz = a['bz']; t = a['tela']
    corpo_c[bz:bz + a['sh'], bz:bz + a['sw']] = corpo_c[bz:bz + a['sh'], bz:bz + a['sw']] * (1 - t) + scr.astype(np.float32) * t
    alfa = a['corpo'] * alpha
    if k == 'tv':  # pé da TV
        pass
    if esc != 1.0:
        nw, nh = max(2, int(cw * esc)), max(2, int(ch * esc))
        corpo_c = cv2.resize(corpo_c, (nw, nh), interpolation=cv2.INTER_AREA); alfa = cv2.resize(alfa, (nw, nh), interpolation=cv2.INTER_AREA)
    h, w = alfa.shape[:2]; x0, y0 = int(cx - w / 2), int(cy - h / 2)
    if sombra:
        s = a['sombra'] * 0.6 * alpha
        if esc != 1.0: s = cv2.resize(s, (int(s.shape[1] * esc), int(s.shape[0] * esc)))
        blend(img, np.zeros(3), s, int(cx - s.shape[1] / 2), int(cy - s.shape[0] / 2 + 30 * esc))
    blend(img, corpo_c, alfa, x0, y0)

# ---------- textos
def camada(desenha, h=None, w=None):
    im = Image.new('RGBA', (w or W, h or H), (0, 0, 0, 0)); desenha(ImageDraw.Draw(im), im); return np.asarray(im).astype(np.float32)
def cola(img, rgba, y=0, alpha=1.0, x=0):
    blend(img, rgba[..., [2, 1, 0]], rgba[..., 3] / 255 * alpha, x, y)
def cola_c(img, rgba, cx, cy, alpha=1.0, esc=1.0):
    if esc != 1.0: rgba = cv2.resize(rgba, (max(1, int(rgba.shape[1] * esc)), max(1, int(rgba.shape[0] * esc))), interpolation=cv2.INTER_AREA)
    cola(img, rgba, int(cy - rgba.shape[0] / 2), alpha, int(cx - rgba.shape[1] / 2))
def centro(d, txt, fonte, y, cor, x=W // 2):
    d.text((x - d.textlength(txt, font=fonte) / 2, y), txt, font=fonte, fill=cor)
def titulo_rgba(n, tit):
    def des(d, im):
        fp = F(FI + 'Inter-Bold.otf', 30); pill = 'PEDIDO CERTO  ·  PRÉVIA'; pw = d.textlength(pill, font=fp) + 48
        d.rounded_rectangle((W / 2 - pw / 2, 52, W / 2 + pw / 2, 100), 24, fill=(255, 255, 255, 26), outline=(255, 255, 255, 60))
        centro(d, pill, fp, 60, (255, 230, 205, 235))
        ft = F(BEBAS, 84); tw = d.textlength(tit, font=ft); bx = W / 2 - (tw + 88) / 2
        d.ellipse((bx, 130, bx + 70, 200), fill=LARANJA + (255,)); centro(d, n, F(BEBAS, 60), 136, (20, 12, 8, 255), bx + 35)
        d.text((bx + 88, 124), tit, font=ft, fill=CREME + (255,))
    return camada(des, 240)

# ---------- legenda palavra por palavra
TROCA = {'Agá': 'HR', 'Érre': '', 'Kiú': 'QR', 'Ár': '', 'Côudi': 'Code'}
def blocos(k, ini):
    ws = [(a + ini, b + ini, TROCA.get(w, w)) for a, b, w in TEMPOS[k]]; ws = [x for x in ws if x[2]]
    out, cur = [], []
    for w in ws:
        if cur and (len(' '.join(x[2] for x in cur + [w])) > 26 or cur[-1][2][-1] in '.?!:,'): out.append(cur); cur = []
        cur.append(w)
    if cur: out.append(cur)
    return out
LEG = {}; FL = F(FI + 'Inter-ExtraBold.otf', 54)
def legenda_rgba(b, at):
    key = (id(b), at)
    if key not in LEG:
        def des(d, im):
            ps = [w[2] for w in b]; esp = d.textlength(' ', font=FL); larg = sum(d.textlength(p, font=FL) for p in ps) + esp * (len(ps) - 1)
            x = W / 2 - larg / 2; y = 34
            d.rounded_rectangle((x - 30, y - 18, x + larg + 30, y + 78), 26, fill=(12, 10, 10, 205))
            for i, p in enumerate(ps):
                d.text((x, y), p, font=FL, fill=(LARANJA + (255,)) if i == at else (255, 255, 255, 255)); x += d.textlength(p, font=FL) + esp
        LEG[key] = camada(des, 130)
    return LEG[key]
def legenda(img, c, t):
    for k, ini in c['vozes']:
        for b in c.setdefault('_bl', {}).setdefault(k, blocos(k, ini)):
            if b[0][0] - 0.05 <= t <= b[-1][1] + 0.25:
                cola(img, legenda_rgba(b, max([i for i, w in enumerate(b) if w[0] <= t] or [0])), H - 150); return

# ---------- quadros gravados
def clip_frames(clips):
    seq, base = [], 0.0
    for n, a, b in clips:
        q = json.load(open(f'{PV}/cenas2/{n}/quadros.json')); qq = q['quadros']; t00 = qq[0][1]
        fim = (q['fim'] - t00) if b is None else b
        ult = None
        for f, t in qq:
            r = t - t00
            if r < a: ult = f; continue
            if r > fim: break
            if ult and not seq: seq.append((base, ult))
            seq.append((base + r - a, f))
        base = base + fim - a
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

# ---------- extras: notificação e WhatsApp (desenhados na resolução da tela do celular)
LOGO_BR = Image.open(f'{PV}/logo-brasa.png').convert('RGBA')
def notif_rgba():
    w, h = 640, 150
    def des(d, im):
        d.rounded_rectangle((0, 0, w - 1, h - 1), 36, fill=(40, 40, 46, 238))
        im.paste(LOGO_BR.resize((92, 92)), (24, 29), LOGO_BR.resize((92, 92)))
        d.text((134, 24), 'PEDIDO CERTO  ·  agora', font=F(FI + 'Inter-SemiBold.otf', 22), fill=(200, 200, 210, 255))
        d.text((134, 56), 'Nova entrega pronta!', font=F(FI + 'Inter-Bold.otf', 32), fill=(255, 255, 255, 255))
        d.text((134, 98), 'Dom Tomás · R$ 42,00 · já pago', font=F(FI + 'Inter-Medium.otf', 25), fill=(220, 220, 228, 255))
    return camada(des, h, w)
NOTIF = notif_rgba()
def zap_tela(prog):
    """Conversa no WhatsApp do entregador com o cliente (desenho próprio, sem marca). prog 0→1: mensagem aparece."""
    sw, sh = AP['cel']['sw'], AP['cel']['sh']
    im = Image.new('RGB', (sw, sh), (11, 20, 26)); d = ImageDraw.Draw(im)
    for yy in range(0, sh, 40):
        for xx in range((yy // 40 % 2) * 20, sw, 40): d.ellipse((xx, yy, xx + 3, yy + 3), fill=(18, 30, 38))
    d.rectangle((0, 0, sw, 118), fill=(31, 44, 52))
    d.text((24, 34), '‹', font=F(FI + 'Inter-Bold.otf', 46), fill=(220, 230, 235))
    d.ellipse((62, 30, 122, 90), fill=(255, 138, 31)); d.text((78, 40), 'J', font=F(FI + 'Inter-Bold.otf', 34), fill=(20, 12, 8))
    d.text((136, 30), 'João Pedro', font=F(FI + 'Inter-Bold.otf', 30), fill=(233, 237, 239))
    d.text((136, 68), 'online', font=F(FI + 'Inter-Medium.otf', 22), fill=(140, 160, 170))
    msg = ['Olá João! Seu pedido do', 'Brasa do Velho Chico acabou', 'de sair para entrega com', 'Carlos. Total: R$ 42,00', '(já pago).']
    fm = F(FI + 'Inter-Medium.otf', 28)
    if prog > 0:
        e = ease(prog); bw = 470; bh = 40 * len(msg) + 64; x1 = sw - 24; x0 = x1 - bw; y0 = 980 - int(60 * (1 - e))
        d.rounded_rectangle((x0, y0, x1, y0 + bh), 22, fill=(0, 92, 75))
        for i, l in enumerate(msg): d.text((x0 + 22, y0 + 18 + 40 * i), l, font=fm, fill=(233, 237, 239))
        d.text((x1 - 120, y0 + bh - 36), '21:31', font=F(FI + 'Inter-Medium.otf', 20), fill=(170, 210, 200))
        d.text((x1 - 52, y0 + bh - 40), '✓✓', font=F('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 24), fill=(83, 189, 235) if prog > 0.8 else (170, 210, 200))
    d.rounded_rectangle((16, sh - 100, sw - 110, sh - 30), 35, fill=(31, 44, 52)); d.text((46, sh - 82), 'Mensagem', font=F(FI + 'Inter-Medium.otf', 28), fill=(130, 150, 160))
    d.ellipse((sw - 96, sh - 104, sw - 18, sh - 26), fill=(0, 168, 132))
    return cv2.cvtColor(np.asarray(im), cv2.COLOR_RGB2BGR)

# ---------- cenas com aparelho
def cena_app(c):
    seq, src = clip_frames(c['clips']); k = c['ap']
    extra_ini = 1.9 if c.get('tipo') == 'ent' else 0.0; extra_fim = 2.6 if c.get('tipo') == 'ent' else 0.0
    util = c['dur'] - 0.5 - extra_ini - extra_fim
    vel = max(0.8, src / util)
    tit = titulo_rgba(c['n'], c['tit'])
    p, tmp = enc(c['id']); n = int(round(c['dur'] * FPS))
    zap_c = {}
    for i in range(n):
        t = i / FPS
        img = fundo_foto('s4', c['ini'] + t) if k == 'tv' else fundo_foto('s2', c['ini'] + t, 22, 0.32) if k == 'tab' else fundo(c['ini'] + t)
        e = ease(t / 0.45)
        s = max(0, t - 0.25 - extra_ini) * vel
        scr = tela(quadro_em(seq, s), k).copy()
        if c.get('tipo') == 'ent':
            tn = t - 0.3  # notificação desce do topo e o celular vibra
            if 0 <= tn <= extra_ini + 0.4:
                dyn = int(-170 + 200 * ease(tn / 0.35)) if tn < extra_ini else int(30 - 200 * ease((tn - extra_ini) / 0.4))
                ov = scr.copy(); cola(ov, NOTIF, dyn, 1.0, 20); scr = ov
            tz = t - (c['dur'] - 0.5 - extra_fim)  # WhatsApp entra deslizando
            if tz > 0:
                pr = min(1, tz / 1.4); key = round(pr, 2)
                if key not in zap_c: zap_c[key] = zap_tela(max(0, (tz - 0.45) / 0.9))
                z = zap_c[key]; off = int(AP['cel']['sw'] * (1 - ease(tz / 0.4)))
                if off > 0: scr[:, :AP['cel']['sw'] - off] = scr[:, off:]; scr[:, AP['cel']['sw'] - off:] = z[:, :off]
                else: scr = z.copy()
        dx = int(6 * math.sin(t * 70)) if c.get('tipo') == 'ent' and 0.3 < t < 1.0 else 0
        aparelho(img, scr, k, AP[k]['cx'] + dx, AP[k]['cy'] + int((1 - e) * 90), alpha=e)
        if k == 'tv':
            a = AP['tv']; y = int(a['cy'] + a['sh'] / 2 + a['bz'])
            cv2.rectangle(img, (int(W / 2 - 10), y), (int(W / 2 + 10), y + 70), (30, 28, 28), -1)
            cv2.rectangle(img, (int(W / 2 - 150), y + 66), (int(W / 2 + 150), y + 80), (30, 28, 28), -1)
            # celular da mesa que acabou de mandar o pedido
            if 'MESA_SEQ' not in globals(): globals()['MESA_SEQ'] = clip_frames([('mesa', 10.2, None)])[0]
            ms = quadro_em(MESA_SEQ, max(0, t - 0.2))
            aparelho(img, tela(ms, 'cel'), 'cel', W / 2, 1385, 0.44, alpha=ease((t - 0.2) / 0.4))
        cola(img, tit, 0, alpha=ease(t / 0.35))
        legenda(img, c, t)
        p.stdin.write(img.tobytes())
    p.stdin.close(); p.wait(); return p.returncode, tmp, vel

# ---------- plaquinha da mesa: NFC ou QR Code
def placa_rgba():
    w, h = 470, 660
    def des(d, im):
        d.rounded_rectangle((0, 0, w - 1, h - 1), 34, fill=(250, 246, 240, 255), outline=(220, 210, 200, 255), width=3)
        d.rounded_rectangle((0, 0, w - 1, 190), 34, fill=(22, 16, 14, 255)); d.rectangle((0, 150, w - 1, 190), fill=(22, 16, 14, 255))
        lg = LOGO_BR.resize((150, 150)); im.paste(lg, (24, 20), lg)
        d.text((190, 38), 'MESA', font=F(BEBAS, 46), fill=(255, 200, 150, 255)); d.text((190, 72), '7', font=F(BEBAS, 104), fill=(255, 247, 235, 255))
        q = qrcode.QRCode(border=1, box_size=8); q.add_data('https://hrsmart.app.br/pedidocerto/#m/BRASA7'); q.make(fit=True)
        qi = q.make_image(fill_color='black', back_color='white').convert('RGBA').resize((250, 250), Image.NEAREST); im.paste(qi, (30, 220))
        # NFC: ondas
        cx, cy = 375, 345
        for r in (26, 46, 66): d.arc((cx - r, cy - r, cx + r, cy + r), -55, 55, fill=(255, 120, 20, 255), width=9)
        d.text((318, 430), 'NFC', font=F(FI + 'Inter-ExtraBold.otf', 34), fill=(40, 30, 26, 255))
        centro(d, 'Aproxime o celular', F(FI + 'Inter-ExtraBold.otf', 34), 506, (30, 22, 18, 255), w // 2)
        centro(d, 'ou leia o QR Code', F(FI + 'Inter-SemiBold.otf', 30), 552, (90, 70, 60, 255), w // 2)
        centro(d, 'e peça pelo celular', F(FI + 'Inter-SemiBold.otf', 30), 592, (90, 70, 60, 255), w // 2)
    return camada(des, h, w)
def camera_tela():
    sw, sh = AP['cel']['sw'], AP['cel']['sh']; im = np.zeros((sh, sw, 3), np.uint8); im[:] = (24, 22, 22)
    pl = cv2.resize(PLACA[..., [2, 1, 0]].astype(np.uint8), (470, 660)); y0, x0 = (sh - 660) // 2, (sw - 470) // 2
    im[y0:y0 + 660, x0:x0 + 470] = (pl * 0.9).astype(np.uint8)
    im = cv2.GaussianBlur(im, (0, 0), 3)
    for (x, y, dx, dy) in ((120, 430, 1, 1), (560, 430, -1, 1), (120, 1040, 1, -1), (560, 1040, -1, -1)):
        cv2.line(im, (x, y), (x + 70 * dx, y), (255, 255, 255), 8); cv2.line(im, (x, y), (x, y + 70 * dy), (255, 255, 255), 8)
    cv2.putText(im, '', (0, 0), 0, 1, (0, 0, 0))
    return im
PLACA = placa_rgba(); CAM = None
def cena_placa(c):
    global CAM
    CAM = camera_tela(); tit = titulo_rgba(c['n'], c['tit'])
    seq, _ = clip_frames([('mesa', 0, 2.0)]); menu = tela(seq[0][1], 'cel')
    p, tmp = enc(c['id']); n = int(round(c['dur'] * FPS))
    PX, PY = W * 0.44, 960  # plaquinha
    T_TOQUE = 3.0
    for i in range(n):
        t = i / FPS; img = fundo_foto('s1', c['ini'] + t, 14, 0.5)
        fl = 8 * math.sin(t * 1.4)
        esc_pl = 1.0 if t < T_TOQUE + 0.4 else 1.0 - 0.25 * easeio((t - T_TOQUE - 0.4) / 0.8)
        cola_c(img, PLACA, PX, PY + fl, ease(t / 0.4), esc_pl * 1.3)
        # ondas NFC ao encostar
        if T_TOQUE - 0.1 < t < T_TOQUE + 1.4:
            for j in range(3):
                r = (t - T_TOQUE + 0.1 - j * 0.25) * 520
                if r > 0:
                    a = max(0, 1 - r / 560); ov = img.copy()
                    cv2.circle(ov, (int(PX + 185), int(PY - 80)), int(r), (31, 138, 255), 12, cv2.LINE_AA)
                    img[:] = cv2.addWeighted(ov, a * 0.9, img, 1 - a * 0.9, 0)
        # celular: entra pela direita, encosta, depois vai pro centro já com o cardápio
        if t < T_TOQUE:
            u = ease((t - 1.3) / 1.6); cx = W + 300 - (W + 300 - (PX + 300)) * u; cy = PY + 520 - 420 * u; esc = 0.42; ang = 0
            scr = CAM
        else:
            u = easeio((t - T_TOQUE - 0.6) / 1.1); cx = (PX + 300) + (W / 2 - PX - 300) * u; cy = (PY + 100) + (AP['cel']['cy'] - PY - 100) * u
            esc = 0.42 + 0.58 * u; scr = menu.copy()
            if t < T_TOQUE + 0.25:  # clarão do toque
                a = 1 - (t - T_TOQUE) / 0.25; scr = cv2.addWeighted(np.full_like(menu, 255), a, menu, 1 - a, 0)
        if t > 1.3: aparelho(img, scr, 'cel', cx, cy, esc, alpha=ease((t - 1.3) / 0.3))
        cola(img, tit, 0, alpha=ease(t / 0.35))
        legenda(img, c, t)
        p.stdin.write(img.tobytes())
    p.stdin.close(); p.wait(); return p.returncode, tmp

# ---------- abertura e final (mesmo visual do vídeo 1)
FOTO_ABRE = cv2.imread(f'{FOT}/s4.jpg')
LOGO_BRASA = np.asarray(LOGO_BR.resize((300, 300), Image.LANCZOS)).astype(np.float32)
LOGO_HR = np.asarray(Image.open(f'{PV}/hr-logo.png').convert('RGBA')).astype(np.float32)
def kenburns(foto, t, dur):
    z = 1.0 + 0.14 * (t / dur); fh, fw = foto.shape[:2]; cw = min(fw, fh * W / H) / z; ch = cw * H / W
    x0 = int(max(0, min(fw - cw, fw * 0.55 - cw / 2))); y0 = int(max(0, min(fh - ch, fh * 0.5 - ch / 2)))
    return cv2.resize(foto[y0:y0 + int(ch), x0:x0 + int(cw)], (W, H))
ESCURO = (np.linspace(0.25, 0.92, H) ** 1.2)[:, None, None].astype(np.float32)
def abre_rgba():
    def des(d, im):
        centro(d, 'PEDIDO', F(BEBAS, 220), 980, CREME + (255,)); centro(d, 'CERTO', F(BEBAS, 220), 1170, LARANJA + (255,))
        centro(d, 'Sistema de pedidos para lanchonete', F(FI + 'Inter-SemiBold.otf', 46), 1400, (255, 255, 255, 230))
        fp = F(FI + 'Inter-Bold.otf', 32); pill = 'PRÉVIA  ·  EM DESENVOLVIMENTO'; pw = d.textlength(pill, font=fp) + 56
        d.rounded_rectangle((W / 2 - pw / 2, 1480, W / 2 + pw / 2, 1536), 28, fill=(255, 138, 31, 60), outline=LARANJA + (200,))
        centro(d, pill, fp, 1489, (255, 220, 190, 255))
        centro(d, 'Loja do exemplo: Brasa do Velho Chico (fictícia)', F(FI + 'Inter-Medium.otf', 30), 1600, (255, 255, 255, 170))
    return camada(des)
def cena_abre(c):
    txt = abre_rgba(); p, tmp = enc(c['id']); n = int(round(c['dur'] * FPS))
    for i in range(n):
        t = i / FPS
        img = (kenburns(FOTO_ABRE, t, c['dur']).astype(np.float32) * (1 - ESCURO * 0.85)).astype(np.uint8)
        img = cv2.addWeighted(img, 1.0, fundo(t), 0.35, 0)
        cola_c(img, LOGO_HR, W / 2, 300, ease(t / 0.5), 0.36)
        cola(img, txt, 0, alpha=ease((t - 0.3) / 0.6))
        cola_c(img, LOGO_BRASA, W / 2, 720, ease((t - 1.0) / 0.5), 0.9 + 0.1 * ease((t - 1.0) / 0.5))
        legenda(img, c, t)
        if t > c['dur'] - 0.3: img = (img * ((c['dur'] - t) / 0.3)).astype(np.uint8)
        p.stdin.write(img.tobytes())
    p.stdin.close(); p.wait(); return p.returncode, tmp
def foto_card(k, s=220):
    f = cv2.imread(f'{FOT}/{k}.jpg'); h, w = f.shape[:2]; q = min(h, w); f = f[(h - q) // 2:(h - q) // 2 + q, (w - q) // 2:(w - q) // 2 + q]
    return np.dstack([cv2.resize(f, (s, s))[..., ::-1], ret_arred(s, s, 34)]).astype(np.float32)
CARDS = [foto_card(k) for k in ('b5', 'b8', 'f1', 'd3')]
def momento(c, palavra, padrao):
    """Hora (na cena) em que a narração fala a palavra, pra sincronizar a animação."""
    k, ini = c['vozes'][0]
    for a, b, w in TEMPOS[k]:
        if w.lower().strip('.,:') == palavra: return ini + a
    return padrao
def fim_lanc():
    def des(d, im):
        centro(d, 'LANÇAMENTO', F(BEBAS, 170), 700, CREME + (255,)); centro(d, 'EM JANEIRO', F(BEBAS, 170), 860, LARANJA + (255,))
    return camada(des)
def oferta_topo():
    def des(d, im):
        fp = F(FI + 'Inter-ExtraBold.otf', 34); t = 'CONDIÇÃO DO PRIMEIRO CLIENTE'; pw = d.textlength(t, font=fp) + 70
        d.rounded_rectangle((W / 2 - pw / 2, 520, W / 2 + pw / 2, 590), 35, fill=LARANJA + (255,))
        centro(d, t, fp, 535, (24, 14, 8, 255))
        centro(d, 'Feito do jeito da sua lanchonete', F(FI + 'Inter-SemiBold.otf', 42), 650, (255, 255, 255, 235))
    return camada(des)
def oferta_card(grande, peq, destaque):
    w, h = 920, 250
    def des(d, im):
        d.rounded_rectangle((0, 0, w - 1, h - 1), 40, fill=(30, 24, 22, 235), outline=LARANJA + (230,), width=4)
        d.text((44, 36), peq, font=F(FI + 'Inter-Bold.otf', 38), fill=(255, 225, 200, 255))
        d.text((44, 92), grande, font=F(BEBAS, 128), fill=(LARANJA if destaque else CREME) + (255,))
    return camada(des, h, w)
def selo_rgba():
    s = 230
    def des(d, im):
        d.ellipse((0, 0, s - 1, s - 1), fill=(46, 204, 113, 255))
        d.line((62, 120, 102, 160), fill=(255, 255, 255, 255), width=22); d.line((98, 160, 170, 78), fill=(255, 255, 255, 255), width=22)
    return camada(des, s, s)
def passo_rgba(n, txt):
    w, h = 860, 120
    def des(d, im):
        d.rounded_rectangle((0, 0, w - 1, h - 1), 60, fill=(255, 255, 255, 22), outline=(255, 255, 255, 70), width=2)
        d.ellipse((20, 20, 100, 100), fill=LARANJA + (255,)); centro(d, n, F(BEBAS, 64), 28, (24, 14, 8, 255), 60)
        d.text((128, 34), txt, font=F(FI + 'Inter-Bold.otf', 44), fill=(255, 247, 235, 255))
    return camada(des, h, w)
def fim_rodape():
    def des(d, im):
        centro(d, 'HR Smart · feito aqui, por gente daqui', F(FI + 'Inter-Bold.otf', 40), 1520, (255, 230, 205, 235))
        centro(d, '@hrsmart.sistemas', F(FI + 'Inter-Medium.otf', 34), 1578, (255, 255, 255, 170))
    return camada(des)
def cena_fim(c):
    L1, TOP, ROD = fim_lanc(), oferta_topo(), fim_rodape()
    C1 = oferta_card('GRÁTIS', 'Instalação e treinamento', True); C2 = oferta_card('50% OFF', 'Na assinatura', True)
    t_of = momento(c, 'primeiro', 3.0) - 0.2; t_c1 = momento(c, 'instalação', 9.0) - 0.15; t_c2 = momento(c, 'assinatura', 11.5) - 0.15
    t_rod = momento(c, 'smart', c['dur'] - 3.2) - 0.6
    PASSOS = [(passo_rgba('1', 'Estuda o seu sistema atual'), momento(c, 'estuda', 5.0) - 0.1),
              (passo_rgba('2', 'Escuta o que você precisa'), momento(c, 'escuta', 6.5) - 0.1),
              (passo_rgba('3', 'Coloca tudo no Pedido Certo'), momento(c, 'coloca', 8.0) - 0.1)]
    p, tmp = enc(c['id']); n = int(round(c['dur'] * FPS))
    for i in range(n):
        t = i / FPS; img = fundo(c['ini'] + t)
        cola_c(img, LOGO_HR, W / 2, 330, ease(t / 0.5), 0.42)
        # 1) lançamento em janeiro, com fotos reais
        a1 = ease((t - 0.2) / 0.6) * (1 - ease((t - t_of) / 0.4))
        if a1 > 0.01:
            cola(img, L1, 0, a1)
            for j, cd in enumerate(CARDS):
                cola_c(img, cd, (W / 2 - 1.5 * 260) + j * 260 + 30 * math.sin(t * 0.8 + j), 1210 + 10 * math.sin(t * 1.6 + j * 1.3), a1 * ease((t - 0.6 - 0.15 * j) / 0.4))
        # 2) oferta do primeiro cliente
        if t > t_of:
            cola(img, TOP, int(40 * (1 - ease((t - t_of) / 0.5))), ease((t - t_of) / 0.5))
            sai = 1 - ease((t - t_c1 + 0.1) / 0.35)
            for j, (pr, tp) in enumerate(PASSOS):
                if t > tp and sai > 0.01:
                    u = ease((t - tp) / 0.4); cola_c(img, pr, W / 2 + 60 * (1 - u), 900 + j * 160, u * sai)
            for k_, (cd, tt, y) in enumerate(((C1, t_c1, 870), (C2, t_c2, 1160))):
                if t > tt:
                    u = (t - tt) / 0.45; esc = 0.7 + 0.3 * ease(u) + 0.05 * math.sin(min(1, u) * math.pi)
                    cola_c(img, cd, W / 2, y + 125, ease(u), esc)
                    if t > tt + 0.3:
                        v = (t - tt - 0.3) / 0.35
                        cola_c(img, SELO, W / 2 + 330, y + 125, ease(v), 0.45 * (0.6 + 0.4 * ease(v)) + 0.06 * math.sin(min(1, v) * math.pi))
        if t > t_rod: cola(img, ROD, 0, ease((t - t_rod) / 0.5))
        legenda(img, c, t)
        if t > c['dur'] - 0.5: img = (img * max(0, (c['dur'] - t) / 0.5)).astype(np.uint8)
        p.stdin.write(img.tobytes())
    p.stdin.close(); p.wait(); return p.returncode, tmp
SELO = None

# ---------- com a cara da lanchonete: genérico → marca, ícone no celular, marca HR Smart discreta
def tela_img(path):
    return cv2.resize(cv2.imread(path), (AP['cel']['sw'], AP['cel']['sh']), interpolation=cv2.INTER_AREA)
def home_tela(pop):
    sw, sh = AP['cel']['sw'], AP['cel']['sh']
    yy = np.linspace(0, 1, sh)[:, None]
    bg = (np.array([60, 30, 40]) * (1 - yy) + np.array([30, 60, 120]) * yy)[:, None, :].repeat(sw, 1).astype(np.uint8)
    im = Image.fromarray(bg[..., ::-1].copy()); d = ImageDraw.Draw(im)
    d.text((40, 30), '21:40', font=F(FI + 'Inter-Bold.otf', 30), fill=(255, 255, 255))
    cores = [(80, 160, 255), (255, 170, 60), (90, 200, 120), (230, 80, 90), (150, 110, 230), (60, 190, 200), (240, 200, 70), (120, 130, 150)]
    nomes = ['Câmera', 'Fotos', 'Mapas', 'Agenda', 'Música', 'Banco', 'Clima', 'Notas', 'Relógio', 'Contatos', 'Loja', 'Ajustes']
    fs = F(FI + 'Inter-Medium.otf', 22); s_ = 112; gx = (sw - 4 * s_) / 5
    pos = []
    for i in range(16):
        r, c_ = divmod(i, 4); x = int(gx + c_ * (s_ + gx)); y = 160 + r * 190
        pos.append((x, y))
        if i == 9: continue  # lugar do app da lanchonete
        if i >= 12: break
        k = i if i < 9 else i - 1
        d.rounded_rectangle((x, y, x + s_, y + s_), 28, fill=cores[k % 8])
        g = [lambda: d.ellipse((x + 34, y + 34, x + 78, y + 78), outline=(255, 255, 255), width=8),
             lambda: d.rectangle((x + 34, y + 34, x + 78, y + 78), outline=(255, 255, 255), width=8),
             lambda: d.polygon([(x + 56, y + 30), (x + 82, y + 80), (x + 30, y + 80)], outline=(255, 255, 255), width=8)][k % 3]; g()
        centro(d, nomes[k], fs, y + s_ + 10, (255, 255, 255), x + s_ // 2)
    x, y = pos[9]
    return im, (x, y, s_)
def icone_app(s_):
    im = Image.new('RGBA', (s_, s_), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, s_ - 1, s_ - 1), int(s_ * 0.25), fill=(22, 16, 14, 255))
    lg = LOGO_BR.resize((int(s_ * 0.92), int(s_ * 0.92)), Image.LANCZOS); im.paste(lg, (int(s_ * 0.04), int(s_ * 0.04)), lg)
    return im
def rodape_tela():
    base = tela_img(f'{PV}/m-brasa-rodape.jpg')
    sw, sh = AP['cel']['sw'], AP['cel']['sh']; im = Image.fromarray(base[..., ::-1].copy()); d = ImageDraw.Draw(im)
    d.rectangle((0, sh - 220, sw, sh), fill=(18, 19, 24))
    centro(d, 'Privacidade e termos · Meus dados', F(FI + 'Inter-Medium.otf', 22), sh - 170, (150, 150, 160), sw // 2)
    centro(d, 'Sistema Pedido Certo · HR Smart', F(FI + 'Inter-Medium.otf', 22), sh - 135, (110, 110, 120), sw // 2)
    return cv2.cvtColor(np.asarray(im), cv2.COLOR_RGB2BGR), (sw // 2, sh - 122)
def chip_rgba(txt):
    fp = F(FI + 'Inter-ExtraBold.otf', 40)
    w = int(ImageDraw.Draw(Image.new('RGB', (1, 1))).textlength(txt, font=fp)) + 80; h = 84
    def des(d, im):
        d.rounded_rectangle((0, 0, w - 1, h - 1), 42, fill=LARANJA + (255,)); d.text((40, 16), txt, font=fp, fill=(24, 14, 8, 255))
    return camada(des, h, w)
def cena_marca(c):
    tit = titulo_rgba(c['n'], c['tit'])
    GEN, BRA = tela_img(f'{PV}/m-gen-topo.jpg'), tela_img(f'{PV}/m-brasa-topo.jpg')
    HOME, (ix, iy, isz) = home_tela(0); ICO_ = icone_app(isz); ROD, (rx, ry) = rodape_tela()
    t_logo = momento(c, 'logo', 2.5) - 0.3; t_ico = momento(c, 'ícone', 4.8) - 0.4; t_card = momento(c, 'cardápio', 7.0) - 0.3
    t_hr = momento(c, 'marca', 9.0) - 0.2
    chips = [(chip_rgba('Sua logo'), t_logo, -1, 520), (chip_rgba('Seu nome'), momento(c, 'nome', 3.4) - 0.2, 1, 700)]
    p, tmp = enc(c['id']); n = int(round(c['dur'] * FPS))
    for i in range(n):
        t = i / FPS; img = fundo(c['ini'] + t); e = ease(t / 0.45)
        if t < t_ico:  # cortina: genérico vira a marca
            u = easeio((t - t_logo) / 0.9); cut = int(AP['cel']['sh'] * u)
            scr = GEN.copy()
            if cut > 0:
                scr[:cut] = BRA[:cut]
                if cut < AP['cel']['sh'] - 6: scr[max(0, cut - 6):cut + 6] = (60, 170, 255)
        elif t < t_card:  # tela inicial do celular com o ícone da lanchonete
            h = HOME.copy(); u = (t - t_ico - 0.4) / 0.5
            if u > 0:
                es = ease(u) + 0.12 * math.sin(min(1, u) * math.pi); s_ = max(2, int(isz * es))
                ic = ICO_.resize((s_, s_), Image.LANCZOS); h.paste(ic, (ix + (isz - s_) // 2, iy + (isz - s_) // 2), ic)
                if u > 0.6: centro(ImageDraw.Draw(h), 'Brasa', F(FI + 'Inter-Bold.otf', 22), iy + isz + 10, (255, 255, 255), ix + isz // 2)
            scr = cv2.cvtColor(np.asarray(h), cv2.COLOR_RGB2BGR)
        elif t < t_hr:
            scr = BRA if t < t_card + 1.2 else ROD
        else:
            scr = ROD
        aparelho(img, scr, 'cel', AP['cel']['cx'], AP['cel']['cy'] + int((1 - e) * 90), alpha=e)
        for ch, tc, lado, y in chips:  # etiquetas apontando
            if t_logo - 0.1 < t < t_ico and t > tc:
                u = ease((t - tc) / 0.35); cola_c(img, ch, W / 2 + lado * (300 + 60 * (1 - u)), y, u * (1 - ease((t - t_ico + 0.3) / 0.3)))
        if t_card < t < t_hr:
            u = ease((t - t_card) / 0.35); cola_c(img, chip_rgba('Seu cardápio e fotos') if 'CC' not in globals() else CC, W / 2, 1640, u)
        if t > t_hr:  # lupa na marca HR Smart, pequenininha no rodapé
            u = ease((t - t_hr) / 0.5)
            a = AP['cel']; sx = int(a['cx'] - a['sw'] / 2 + rx); sy = int(a['cy'] - a['sh'] / 2 + ry)
            src = img[sy - 26:sy + 26, sx - 210:sx + 210].copy()
            lw, lh = 880, 150; z = cv2.resize(src, (lw - 40, int(52 * (lw - 40) / 420)), interpolation=cv2.INTER_CUBIC)
            lens = np.zeros((lh, lw, 3), np.uint8); lens[:] = (18, 19, 24)
            zh = min(lh, z.shape[0]); y0 = (lh - zh) // 2; lens[y0:y0 + zh, 20:lw - 20] = z[(z.shape[0] - zh) // 2:(z.shape[0] - zh) // 2 + zh]
            m = ret_arred(lw, lh, 40).astype(np.float32) / 255
            esc = 0.6 + 0.4 * u; lens_s = cv2.resize(lens, (int(lw * esc), int(lh * esc))); m_s = cv2.resize(m, (int(lw * esc), int(lh * esc)))
            cxl, cyl = W // 2, sy - 330
            blend(img, lens_s, m_s * u, cxl - lens_s.shape[1] // 2, cyl - lens_s.shape[0] // 2)
            cv2.rectangle(img, (cxl - lens_s.shape[1] // 2, cyl - lens_s.shape[0] // 2), (cxl + lens_s.shape[1] // 2, cyl + lens_s.shape[0] // 2), (31, 138, 255), 0)
            if u > 0.3:
                cv2.line(img, (cxl, cyl + lens_s.shape[0] // 2), (sx, sy - 22), (31, 138, 255), 5, cv2.LINE_AA)
                cv2.ellipse(img, (sx, sy), (215, 30), 0, 0, 360, (31, 138, 255), 4, cv2.LINE_AA)
        cola(img, tit, 0, alpha=ease(t / 0.35))
        legenda(img, c, t)
        p.stdin.write(img.tobytes())
    p.stdin.close(); p.wait(); return p.returncode, tmp

def roda(c):
    global SELO
    if SELO is None: SELO = selo_rgba()
    tp = c.get('tipo')
    return cena_abre(c) if tp == 'abre' else cena_fim(c) if tp == 'fim' else cena_placa(c) if tp == 'placa' else cena_marca(c) if tp == 'marca' else cena_app(c)
if __name__ == '__main__':
    so = sys.argv[1:]
    for c in CENAS:
        if so and c['id'] not in so: continue
        r = roda(c)
        if r[0] == 0: os.replace(r[1], f'{OUT}/{c["id"]}.mp4')
        print(c['id'], 'ok' if r[0] == 0 else 'ERRO', round(c['dur'], 2), 's', *(r[2:] and [f'vel {r[2]:.2f}'] or []))
    print('total', round(TOTAL, 2))
