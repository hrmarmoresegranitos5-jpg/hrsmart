# Lê a voz e o tempo de cada palavra. Serve para dois jeitos:
#   pasta voz/ com c1.mp3, c2.mp3... + tempos.json (robô voz-pedido.yml)  ·  um .wav só, do gravar-voz.html (voz natural), com 1,5 s de silêncio entre as falas
# Cada fala sai sem silêncio nas pontas, com as pausas de dentro encurtadas e no mesmo volume.
import json, os, re, subprocess, unicodedata
from math import gcd
import numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
SR = 48000
def _le(p):
    if not p.endswith('.wav'): subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '/tmp/_v.wav'], check=True); p = '/tmp/_v.wav'
    y, r = sf.read(p); y = y if y.ndim == 1 else y.mean(1); g = gcd(SR, int(r)); return y if r == SR else resample_poly(y, SR // g, int(r) // g)
def _pausas(v, mn):
    h = 480; e = np.sqrt(np.convolve(v ** 2, np.ones(h * 2) / (h * 2), 'same'))[::h] < .012; o, k = [], 0
    while k < len(e):
        if not e[k]: k += 1; continue
        j = k
        while j < len(e) and e[j]: j += 1
        if (j - k) * h / SR >= mn and k > 0 and j < len(e): o.append((k * h, j * h))
        k = j
    return o
def _trata(x, mx):
    """devolve (som, conv) — conv(t) leva um tempo do áudio original para o tratado"""
    x = sosfilt(butter(2, 70, 'high', fs=SR, output='sos'), x); q = np.where(np.abs(x) > .012)[0]; ini = max(0, q[0] - 240); x = x[ini:q[-1] + 1800]; x = x / np.sqrt(np.mean(x[np.abs(x) > .02] ** 2)) * .15; o, tira, p = [], [], 0
    for a, b in _pausas(x, mx + .06):
        m = int(mx * SR / 2); y = x[p:a + m].copy(); y[-240:] *= np.linspace(1, 0, 240); o.append(y); p = b - m; tira.append((a + m, p - (a + m)))
    o.append(x[p:]); return np.concatenate(o), lambda t: max(0, t - ini / SR - sum(min(d, max(0, t * SR - ini - a)) for a, d in tira) / SR)
def falas(fonte, nomes, mx=.34):
    """(lista de sons, lista de palavras [[palavra, início], ...] ou None). mx = pausa máxima dentro da fala (padrão HR pede curta)."""
    if os.path.isdir(fonte):
        T = json.load(open(f'{fonte}/tempos.json')); S, P = [], []
        for n in nomes: v, c = _trata(_le(f'{fonte}/{n}.mp3'), mx); S.append(v); P.append([[w[2], round(c(w[0]), 2)] for w in T[n]])
        return S, P
    y = _le(fonte); z = np.abs(y) < 1e-5; cortes, st, run = [], 0, 0
    for k, q in enumerate(np.append(z, False)):
        if q: run += 1; continue
        if run >= 1.4 * SR: cortes.append((st, k - run)); st = k
        run = 0
    if len(y) - st > .2 * SR: cortes.append((st, len(y)))
    cortes = [c for c in cortes if c[1] - c[0] > .15 * SR]; assert len(cortes) == len(nomes), f'o áudio tem {len(cortes)} falas e o roteiro tem {len(nomes)}'
    return [_trata(y[a:b], mx)[0] for a, b in cortes], (json.load(open('palavras.json')) if os.path.exists('palavras.json') else None)
_n = lambda s: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode())
def inicios(texto, pal, dur):
    """texto com | entre os pedaços da legenda → início de cada pedaço, achando a primeira palavra dele na fala"""
    ps = texto.split('|'); w = np.array([len(p) + (6 if p.strip()[-1:] in '.!?,' else 0) for p in ps], float); chute = np.r_[0, np.cumsum(w)[:-1]] / w.sum() * dur; o, k = [0.], 0
    for i, p in enumerate(ps[1:], 1):
        alvo = [_n(x) for x in p.split()][:3]; c = [(abs(t - chute[i]) - 2 * sum(_n(pal[j + q][0]) == a for q, a in enumerate(alvo) if j + q < len(pal)), j, t) for j, (x, t) in enumerate(pal or []) if j > k and _n(x) == alvo[0]]
        if c: _, k, t = min(c)
        else: t = float(chute[i])
        o.append(max(t, o[-1] + .25))
    return o
