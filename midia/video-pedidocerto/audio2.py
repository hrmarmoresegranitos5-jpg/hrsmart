"""Música (sintetizada aqui, sem direitos de terceiros), efeitos e mixagem com a narração."""
import json, subprocess, numpy as np, wave
SR = 44100; PV = '/tmp/pv'; OUT = f'{PV}/render2'
L = json.load(open(f'{OUT}/linha.json')); TOT = L[-1]['ini'] + L[-1]['dur']
N = int(TOT * SR) + SR
rng = np.random.default_rng(3)

def env(n, a, r):
    e = np.ones(n); ia = max(1, int(a * SR)); e[:ia] = np.linspace(0, 1, ia)
    e *= np.exp(-np.arange(n) / (r * SR)); return e
def lp(x, k):  # passa-baixa simples (média móvel em cascata)
    for _ in range(3): x = np.convolve(x, np.ones(k) / k, mode='same')
    return x
def nota(f): return 440 * 2 ** ((f - 69) / 12)

def musica():
    m = np.zeros(N); bpm = 96; beat = 60 / bpm; bar = 4 * beat
    acordes = [(57, [57, 60, 64]), (53, [53, 57, 60]), (48, [48, 52, 55]), (55, [55, 59, 62])]  # Am F C G
    t_all = np.arange(N) / SR
    nb = int(TOT / bar) + 2
    for b in range(nb):
        t0 = b * bar; raiz, ac = acordes[b % 4]
        i0 = int(t0 * SR); n = int(bar * SR)
        if i0 >= N: break
        n = min(n, N - i0); t = np.arange(n) / SR
        # pad quente (acorde) com leve vibrato
        pad = sum(np.sin(2 * np.pi * nota(x + 12) * t * (1 + 0.002 * np.sin(2 * np.pi * 4 * t))) for x in ac) / 3
        pad *= np.minimum(1, t / 0.4) * np.minimum(1, (bar - t) / 0.3)
        m[i0:i0 + n] += 0.10 * pad
        # baixo
        for k in range(4):
            j0 = int(k * beat * SR); jn = min(int(beat * SR), n - j0)
            if jn <= 0: continue
            tt = np.arange(jn) / SR
            m[i0 + j0:i0 + j0 + jn] += 0.22 * np.sin(2 * np.pi * nota(raiz - 12) * tt) * env(jn, 0.01, 0.35)
        # arpejo (pluck)
        for k in range(8):
            j0 = int(k * beat / 2 * SR); jn = min(int(0.5 * SR), n - j0)
            if jn <= 0 or b < 1: continue
            tt = np.arange(jn) / SR; f = nota(ac[[0, 1, 2, 1, 0, 2, 1, 2][k]] + 24)
            m[i0 + j0:i0 + j0 + jn] += 0.06 * (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt)) * env(jn, 0.003, 0.18)
        # bateria
        for k in range(8):
            j0 = i0 + int(k * beat / 2 * SR)
            if j0 >= N: continue
            if k % 4 == 0:  # bumbo
                jn = min(int(0.35 * SR), N - j0); tt = np.arange(jn) / SR
                m[j0:j0 + jn] += 0.55 * np.sin(2 * np.pi * (50 + 90 * np.exp(-tt * 30)) * tt) * env(jn, 0.002, 0.12)
            if k % 4 == 2 and b >= 1:  # caixa
                jn = min(int(0.25 * SR), N - j0)
                m[j0:j0 + jn] += 0.16 * lp(rng.standard_normal(jn), 3) * env(jn, 0.001, 0.07)
            jn = min(int(0.06 * SR), N - j0)  # chimbal
            h = rng.standard_normal(jn); h = h - lp(h, 4)
            m[j0:j0 + jn] += (0.05 if k % 2 else 0.035) * h * env(jn, 0.001, 0.02)
    m *= np.minimum(1, t_all / 1.5) * np.clip((TOT - t_all) / 2.0, 0, 1)
    return m / (np.abs(m).max() + 1e-9) * 0.8

def fx():
    s = np.zeros(N)
    def poe(t, y):
        i = int(t * SR); n = min(len(y), N - i)
        if n > 0: s[i:i + n] += y[:n]
    def whoosh():
        n = int(0.55 * SR); x = rng.standard_normal(n); t = np.arange(n) / SR
        e = np.sin(np.pi * np.minimum(1, t / 0.55)) ** 2
        return 0.35 * (x - lp(x, 2 + int(20 * (1 - t[-1])))) * e * 0.6
    def ding(f=1318):
        n = int(1.2 * SR); t = np.arange(n) / SR
        return 0.35 * (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.5 * t)) * env(n, 0.002, 0.35)
    def sino():
        n = int(1.0 * SR); t = np.arange(n) / SR
        return 0.25 * sum(np.sin(2 * np.pi * f * t) for f in (880, 1320, 1760)) / 3 * env(n, 0.002, 0.4)
    def notif():
        a = ding(988); b = ding(1318); y = np.zeros(int(0.15 * SR) + len(b)); y[:len(a)] += a * 0.8; y[int(0.15 * SR):] += b * 0.8; return y
    por = {c['id']: c for c in L}
    for c in L[1:]: poe(c['ini'] - 0.2, whoosh())
    poe(por['placa']['ini'] + 3.0, ding(1568))
    poe(por['tv']['ini'] + 1.3, sino())
    poe(por['garcom']['ini'] + 6.8, sino())
    poe(por['delivery']['ini'] + por['delivery']['dur'] - 1.3, ding())
    poe(por['entregador']['ini'] + 0.35, notif())
    poe(por['entregador']['ini'] + por['entregador']['dur'] - 2.0, ding(1175))
    poe(por['fim']['ini'] + 0.3, ding(1046))
    return s

def grava(arq, x):
    y = np.clip(x, -1, 1); y = (y * 32767).astype(np.int16)
    with wave.open(arq, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes())
grava(f'{OUT}/musica.wav', musica()); grava(f'{OUT}/sfx.wav', fx())

# mixagem: vozes no lugar certo + música abaixando quando a voz entra (sidechain) + efeitos
voz = f'{PV}/midia/voz/roteiro-pedidocerto-2'
inp, f, i = [], [], 0
for c in L:
    for k, t in c['vozes']:
        ms = int((c['ini'] + t) * 1000); inp += ['-i', f'{voz}/{k}.mp3']
        f.append(f'[{i}:a]aresample=44100,adelay={ms}|{ms},volume=1.6[v{i}]'); i += 1
f.append(''.join(f'[v{j}]' for j in range(i)) + f'amix=inputs={i}:normalize=0,apad=whole_dur={TOT:.2f},asplit[vz][sc]')
f.append(f'[{i}:a]volume=0.32[m]'); f.append('[m][sc]sidechaincompress=threshold=0.03:ratio=6:attack=15:release=300[md]')
f.append(f'[{i + 1}:a]volume=0.8[fx]')
f.append(f'[vz][md][fx]amix=inputs=3:normalize=0,alimiter=limit=0.95,afade=t=out:st={TOT - 1.2:.2f}:d=1.2[a]')
cmd = ['ffmpeg', '-y', '-loglevel', 'error', *inp, '-i', f'{OUT}/musica.wav', '-i', f'{OUT}/sfx.wav', '-filter_complex', ';'.join(f),
       '-map', '[a]', '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', f'{OUT}/audio.m4a']
subprocess.run(cmd, check=True); print('audio ok', round(TOT, 2))
