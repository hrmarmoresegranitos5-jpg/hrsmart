# Acabamento do vídeo 3D: completa os quadros, põe brilho, cor e letreiro, legenda palavra por palavra, música e efeitos próprios, e confere. Roda na pasta que tem fr/ e voz/.
# Uso: python3 monta.py filme.json   (pip install opencv-python-headless pillow numpy scipy fonttools brotli; precisa do ffmpeg)
import json, os, re, subprocess, sys, math
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.signal import butter, sosfilt
F = json.load(open(sys.argv[1])); FPS, W, A = 30, 1080, 1920; N = int(F['dur'] * FPS); SR = 48000; AQUI = os.path.dirname(os.path.abspath(__file__)); KIT = os.environ.get('KIT', os.path.join(AQUI, '../../kit'))
lim = lambda x: max(0., min(1., x)); sai = lambda k: 1 - (1 - lim(k)) ** 3
def ttf(p):
    d = f'/tmp/archivo-{p}.ttf'
    if not os.path.exists(d):
        from fontTools.ttLib import TTFont; from fontTools.varLib.instancer import instantiateVariableFont as fx
        f = TTFont(KIT + '/fontes/archivo.woff2'); f.flavor = None; fx(f, {'wght': p}, inplace=True); f.save(d)
    return d
fonte = lambda t, p=800: ImageFont.truetype(ttf(p), t)
# ---- legenda: palavras da voz agrupadas em linhas de até 22 letras, com a palavra de agora acesa
def linhas():
    o = []
    for c, ini, txt in F['falas']:
        pal = TEMPOS[c]; ps, esc, j = [], [], 0
        for x in txt.split():   # "2027{6}" = escrito numa palavra, falado em seis
            z = re.fullmatch(r'(.+?)\{(\d+)\}(\W*)', x); ps.append(z[1] + z[3] if z else x); esc.append(ini + pal[min(j, len(pal) - 1)][0]); j += int(z[2]) if z else 1
        fim = ini + pal[-1][1]; g = []
        for i, p in enumerate(ps):
            if g and len(' '.join(x[0] for x in g + [(p,)])) > 22:
                solta = [g.pop()] if len(g) > 1 and len(re.sub(r'\W', '', g[-1][0])) < 3 else []; o.append([g, 0]); g = solta   # "a", "e" e "de" não ficam sozinhos no fim da linha
            g.append((p, esc[i]))
        o.append([g, fim + .12])
    for i, l in enumerate(o):
        if not l[1]: l[1] = o[i + 1][0][0][1]
        elif i + 1 < len(o): l[1] = min(l[1], o[i + 1][0][0][1])
    return o
TEMPOS = json.load(open('voz/tempos.json')) if F['falas'] else {}; LEG = linhas()
def legenda(im, t):
    for g, fim in LEG:
        if g[0][1] - .05 <= t < fim:
            k = sai((t - g[0][1] + .05) / .16); f = fonte(66); d = ImageDraw.Draw(im); esp = d.textlength(' ', f) * 1.35; w = sum(d.textlength(p, f) for p, _ in g) + esp * (len(g) - 1)
            if w > 960: f = fonte(int(66 * 960 / w)); esp = d.textlength(' ', f) * 1.35; w = sum(d.textlength(p, f) for p, _ in g) + esp * (len(g) - 1)
            x, y = (W - w) / 2, F.get('legenda_y', 1500) + (1 - k) * 26
            for i, (p, q) in enumerate(g): aceso = q <= t and (i + 1 == len(g) or t < g[i + 1][1]); d.text((x, y), p, font=f, fill=(120, 226, 255) if aceso else (255, 255, 255), stroke_width=7, stroke_fill=(5, 8, 22)); x += d.textlength(p, f) + esp
def letreiro(im, t):   # marca no fim: logo, nome e endereço entram um depois do outro
    L = F.get('final')
    if not L or t < L['t']: return
    k = t - L['t']; c = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(c)
    for i, (tx, tam, peso, y, cor) in enumerate(L['linhas']):
        e = sai((k - .1 - i * .14) / .45)
        if e <= 0: continue
        f = fonte(tam, peso); w = d.textlength(tx, f); d.text(((W - w) / 2, y + (1 - e) * 34), tx, font=f, fill=(*cor, int(255 * e)))
    im.paste(c, (0, 0), c)
# ---- imagem
def quadro(q):
    p = f'fr/{q:04d}.png'
    if os.path.exists(p): return cv2.imread(p).astype(np.float32) / 255
    a, b = quadro(q - 1), quadro(min(q + 1, N - 1)) if os.path.exists(f'fr/{q + 1:04d}.png') else quadro(q - 1)   # o que foi pulado: anda metade do caminho entre os dois vizinhos
    g = lambda x: cv2.cvtColor((x * 255).astype(np.uint8), cv2.COLOR_BGR2GRAY); fl = OPT.calc(g(a), g(b), None); h, w = fl.shape[:2]; xx, yy = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32)); return .5 * cv2.remap(a, xx - fl[..., 0] * .5, yy - fl[..., 1] * .5, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE) + .5 * cv2.remap(b, xx + fl[..., 0] * .5, yy + fl[..., 1] * .5, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
OPT = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); yy, xx = np.mgrid[0:A, 0:W].astype(np.float32); VIN = 1 - .42 * np.clip(((xx / W - .5) ** 2 * 1.5 + (yy / A - .5) ** 2 * 1.3), 0, 1)[..., None] * 1.6; rg = np.random.default_rng(3); GRAO = [rg.normal(0, .007, (A, W, 1)).astype(np.float32) for _ in range(6)]
def acaba(q):
    t = q / FPS; x = quadro(q); m = cv2.resize(x, (270, 480), interpolation=cv2.INTER_AREA); cl = np.clip(m - .55, 0, None) * np.clip((m.max(2, keepdims=True) - m.min(2, keepdims=True)) * 2.2 + .06, 0, 1); br = cv2.GaussianBlur(cl, (0, 0), 5) * .9 + cv2.GaussianBlur(cl, (0, 0), 20) * 1.1
    x = cv2.resize(x, (W, A), interpolation=cv2.INTER_LANCZOS4); x = x + .35 * (x - cv2.GaussianBlur(x, (0, 0), 1.6)); x = x + cv2.resize(br, (W, A), interpolation=cv2.INTER_CUBIC); x = np.where(x > .8, .8 + .2 * np.tanh((x - .8) / .28), x); g = x.mean(2, keepdims=True); x = (g + (x - g) * 1.28) * VIN + GRAO[q % 6]
    for b in F.get('clarao', []): k = t - b; x = x + (.3 * math.exp(-k * 18) if 0 <= k < .4 else 0)
    x = x * lim(t / .25) * lim((F['dur'] - t) / .2) if F.get('apaga', True) else x; im = Image.fromarray(cv2.cvtColor((np.clip(x, 0, 1) * 255).astype(np.uint8), cv2.COLOR_BGR2RGB)); legenda(im, t); letreiro(im, t); return im
# ---- som: tudo feito aqui, sem música de ninguém
def som():
    T = F['dur']; n = int(T * SR); m, s, v = np.zeros((n, 2)), np.zeros((n, 2)), np.zeros(n); r = np.random.default_rng(7); tt = lambda d: np.arange(int(d * SR)) / SR; bp = lambda x, a, b: sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x); nota = lambda k: 440 * 2 ** ((k - 69) / 12)
    def poe(d, t, y, g=1, pan=0):
        i = int(t * SR)
        if 0 <= i < n: y = y[:n - i]; d[i:i + len(y), 0] += y * g * (1 - max(0, pan)); d[i:i + len(y), 1] += y * g * (1 + min(0, pan))
    vira = F.get('vira', 0); B = 60 / 124; ac = [(45, (57, 60, 64, 71)), (41, (57, 60, 65, 69)), (48, (55, 60, 64, 67)), (43, (55, 59, 62, 67))]   # antes da virada é só tensão; depois entra a batida
    d = tt(vira + .1); poe(m, 0, (np.sin(2 * np.pi * 55 * d) + .5 * np.sin(2 * np.pi * 82.4 * d + np.sin(d * 2))) * np.minimum(1, d / 1.5) * np.clip((vira + .1 - d) / .1, 0, 1), .16)
    for i in range(int(vira / B * 2)): poe(m, i * B / 2, bp(r.standard_normal(int(.05 * SR)), 5000, 12000) * np.exp(-tt(.05) / .012), .05 + .05 * i / max(1, vira / B * 2), .4 * (-1) ** i)
    for b in range(int((T - vira) / B) + 1):
        t = vira + b * B; raiz, q = ac[(b // 4) % 4]
        if t > T - .55: break
        k = tt(.3); poe(m, t, np.sin(2 * np.pi * (48 * k + 3 * (1 - np.exp(-k * 34)))) * np.exp(-k / .1), .42); k = tt(.4); poe(m, t + B / 2, np.tanh(2 * np.sin(2 * np.pi * nota(raiz) * k)) * np.exp(-k / .16), .17); poe(m, t + B / 2, bp(r.standard_normal(int(.08 * SR)), 7000, 14000) * np.exp(-tt(.08) / .03), .1, .3)
        if b % 2: poe(m, t, bp(r.standard_normal(int(.2 * SR)), 1200, 7000) * np.exp(-tt(.2) / .05), .15)
        if b % 4 == 0:
            k = tt(B * 4.1)
            for j, x in enumerate(q): poe(m, t, sum(np.sin(2 * np.pi * nota(x) * k * (1 + z)) for z in (-.003, 0, .003)) * np.minimum(1, k / .05) * np.exp(-k / 1.6), .035, .5 * (-1) ** j)
        for j in range(2): k = tt(.3); x = q[(b * 2 + j) % 4] + 12; poe(m, t + j * B / 2, (np.sin(2 * np.pi * nota(x) * k) + .3 * np.sin(4 * np.pi * nota(x) * k)) * np.exp(-k / .09), .06, .5 * (-1) ** j)
    for t, tipo in F.get('efeitos', []):
        if tipo == 'passa': k = tt(.6); y = bp(r.standard_normal(len(k)), 300, 4200) * np.sin(np.pi * k / .6) ** 2; poe(s, t - .45, y, .5, .3)
        if tipo == 'batida': k = tt(1.3); poe(s, t, np.sin(2 * np.pi * (38 * k + 6 * (1 - np.exp(-k * 18)))) * np.exp(-k / .32), .85); k = tt(.5); poe(s, t, bp(r.standard_normal(len(k)), 250, 7000) * np.exp(-k / .07), .55); k = tt(1.6); poe(s, t, sum(np.sin(2 * np.pi * f * k) / (i + 1) for i, f in enumerate((523, 1244, 2093, 3322))) * np.exp(-k / .35), .1)
        if tipo == 'sobe': k = tt(.9); y = bp(r.standard_normal(len(k)), 700, 9000) * (k / .9) ** 2.5; poe(s, t - .9, y, .3)
        if tipo == 'brilho':
            for j, x in enumerate((76, 79, 83, 88)): k = tt(1); poe(s, t + j * .07, np.sin(2 * np.pi * nota(x) * k) * np.exp(-k / .25), .1, .4 * (-1) ** j)
    for c, ini, _ in F['falas']: y = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'voz/{c}.mp3', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32); i = int(ini * SR); y = y[:n - i]; v[i:i + len(y)] += y
    rms = lambda x: np.sqrt((x[np.abs(x) > .01] ** 2).mean()) if (np.abs(x) > .01).any() else 1
    if F['falas']: v *= .14 / rms(v)
    env = sosfilt(butter(1, 4, fs=SR, output='sos'), np.abs(v)); m *= .05 / rms(m) * np.clip(1.5 - env * 9, .55, 1.5)[:, None]; fim = np.clip((T - np.arange(n) / SR) / .25, 0, 1)[:, None]; x = (m + s * .2) * fim + v[:, None]
    import wave; x = np.tanh(x * 1.1) * .92; w = wave.open('som.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes()); w.close()
if __name__ == '__main__':
    if len(sys.argv) > 2: [acaba(int(q)).save(f'ver-{q}.jpg', quality=90) for q in sys.argv[2].split(',')]; sys.exit()
    som(); p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{A}', '-r', str(FPS), '-i', '-', '-i', 'som.wav', '-af', 'loudnorm=I=-15:TP=-1.5:LRA=9', '-c:v', 'libx264', '-b:v', '8M', '-maxrate', '10M', '-bufsize', '16M', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-movflags', '+faststart', '-t', str(F['dur']), 'video.mp4'], stdin=subprocess.PIPE)
    for q in range(N): p.stdin.write(acaba(q).tobytes())
    p.stdin.close(); p.wait(); acaba(int(F.get('capa', F['dur'] - 2) * FPS)).save('capa.jpg', quality=86); print('pronto', os.path.getsize('video.mp4') // 1024, 'KB')
