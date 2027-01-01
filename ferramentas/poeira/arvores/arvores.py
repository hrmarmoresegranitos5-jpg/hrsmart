"""2. Árvores da caatinga: tronco e galhos que se dividem, copa feita de ramos (ramos.py). Grava arv.npz.
python3 arvores.py pasta"""
import numpy as np, sys
P = sys.argv[1]; CEL = 512 / 2048
un = lambda v: v / (np.linalg.norm(v) + 1e-9)
def sprig(k): x, y = k % 4, k // 4; return x * CEL, y * CEL
def arvore(nome, sem, troncos, alt, raio, base, ramos, n, tam, casca=0, abre=.55, niv=3, r0=.13, topo=.5, chao=0, lados=5, torto=.16, cupula=.25):
    """alt: altura da copa; raio: meia largura; base: onde a copa começa; ramos: [(ramo, peso)]; n: quantos ramos de folha; tam: tamanho do ramo em metros"""
    R = np.random.default_rng(sem); V, N, U, C, F = [], [], [], [], []; pontos = []; cen = np.array([0, base + (alt - base) * .42, 0]); eix = np.array([raio, (alt - base) * .62, raio])
    def tubo(cam, r1, r2, ld):
        i0 = len(V); L = 0; cam = np.array(cam); m = len(cam)
        for j, p in enumerate(cam):
            d = un(cam[min(j + 1, m - 1)] - cam[max(j - 1, 0)]); x = un(np.cross(d, [.31, .1, .95])); y = np.cross(d, x); r = r1 + (r2 - r1) * j / (m - 1)
            if j: L += np.linalg.norm(p - cam[j - 1])
            vv = L / 2.2; vv = abs((vv + 1) % 2 - 1)
            for a in range(ld + 1):
                t = a / ld * 2 * np.pi; nn = x * np.cos(t) + y * np.sin(t); V.append(p + nn * r * (1.35 if j == 0 and p[1] < .1 else 1)); N.append(nn); U.append(((casca + .03 + .94 * a / ld) * .125, .5 + .49 * vv + .005)); q = np.clip(.62 + .30 * p[1] / alt, 0, 1); C.append([q] * 3)
        for j in range(m - 1):
            for a in range(ld): b = i0 + j * (ld + 1) + a; c = b + ld + 1; F.extend([(b, b + 1, c), (b + 1, c + 1, c)])
    def cresce(p, d, comp, r, nv):
        k = 3 if nv == 0 else 2; cam = [p]; q = p.copy(); dd = un(d)
        for j in range(k):
            puxa = (un(q - cen) * [1, .25, 1]) * (.10 if nv else .05); dd = un(dd + R.normal(0, torto, 3) + puxa + [0, .07 if nv < 2 else .02, 0]); q = q + dd * comp / k; cam.append(q.copy())
        tubo(cam, r, r * .62, lados if nv == 0 else 3)
        if nv + 1 < niv:
            f = 4 if nv == 0 and troncos < 3 else 3 if nv == 0 else 2 + int(R.random() < .45)
            for j in range(f):
                a = R.uniform(0, 2 * np.pi) if nv else 2 * np.pi * (j + R.uniform(-.25, .25)) / f; x = un(np.cross(dd, [.2, 1, .3])); y = np.cross(dd, x); e = un(dd * (1 - abre * .5) + (x * np.cos(a) + y * np.sin(a)) * abre * R.uniform(.8, 1.3)); o = cam[-1] if j < 2 else cam[-2]
                cresce(o, e, comp * R.uniform(.62, .84), r * .60, nv + 1)
        for c in cam[1:]: pontos.append((c, dd, nv))
    for t in range(troncos):
        a = 2 * np.pi * (t + R.uniform(-.2, .2)) / troncos; s = .12 if troncos > 1 else 0; inc = R.uniform(.28, .62) if troncos > 1 else R.uniform(0, .18)
        cresce(np.array([np.cos(a) * s, -.12, np.sin(a) * s]), np.array([np.cos(a) * inc, 1, np.sin(a) * inc]), base * R.uniform(.85, 1.15) + .5, r0 * R.uniform(.8, 1.1) / (1 if troncos < 3 else 1.15), 0)
    # encaixa a armação na copa pedida
    A = np.array(V); pt = np.array([p for p, _, _ in pontos]); mx = np.abs(pt[:, [0, 2]]).max(); sy = (alt - tam * .55) / pt[:, 1].max(); sx = (raio - tam * .5) / mx
    enc = lambda p: p * np.array([1 + (sx - 1) * np.clip(p[1] / (base + .01), 0, 1) ** 1.2, sy, 1 + (sx - 1) * np.clip(p[1] / (base + .01), 0, 1) ** 1.2])
    for i in range(len(V)): V[i] = enc(V[i])
    galhos = len(F); pts = [(enc(p), d, nv) for p, d, nv in pontos if nv >= niv - 2 and enc(p)[1] > max(chao, base * .55)]; W = np.array([w for _, w in ramos], float); W /= W.sum()
    # ponta por ponta, a mais afastada das que já têm folha, para a copa fechar por igual
    Q = np.array([p for p, _, _ in pts]); esc = [int(R.integers(len(Q)))]; d2 = ((Q - Q[esc[0]]) ** 2).sum(1)
    while len(esc) < min(len(Q), n): k = int(np.argmax(d2 * R.uniform(.5, 1, len(Q)))); esc.append(k); d2 = np.minimum(d2, ((Q - Q[k]) ** 2).sum(1))
    for m in range(n):
        p, d, nv = pts[esc[m % len(esc)]]
        if R.random() < cupula:  # fecha a copa: ramo solto na casca do domo, apontando para fora
            g = R.normal(0, 1, 3); g[1] = abs(g[1]) * .9 - .28; g = un(g); p = cen + g * (eix - tam * .42) * R.uniform(.72, 1); d = g
        fora = (p - cen) / eix; f = un(fora + R.normal(0, .42, 3) + [0, topo * .45, 0]); e = un(f + d * .35); T = tam * R.uniform(.78, 1.2) * (1 if m < len(esc) else .9)
        o = p - e * T * .22; x = un(np.cross(e, un(R.normal(0, 1, 3)) + fora * .6)); nn = np.cross(x, e); k = ramos[int(R.choice(len(ramos), p=W))][0]; u, v = sprig(k); ep = .004; i0 = len(V); inv = R.random() < .5
        for a, b in ((-.5, 0), (.5, 0), (-.5, 1), (.5, 1)):
            q = o + x * a * T + e * b * T + nn * (.10 * T if b else 0) * (1 if a < 0 else -1); V.append(q); g = (q - cen) / eix; N.append(un(un(g) + [0, .35, 0])); uu = a + .5; uu = 1 - uu if inv else uu; U.append((u + ep + uu * (CEL - 2 * ep), v + ep + (1 - b) * (CEL - 2 * ep)))
            ao = np.clip(np.linalg.norm(g), 0, 1.1); lum = (.46 + .54 * ao ** 1.6) * (.80 + .24 * np.clip((q[1] - base) / (alt - base), 0, 1)); C.append(list(np.clip(np.array([1, 1, 1]) * lum * (1 + R.normal(0, .02)), 0, 1)))
        F.extend([(i0, i0 + 1, i0 + 2), (i0 + 1, i0 + 3, i0 + 2)])
    V = np.array(V, np.float32); print(f'{nome:10s} tri {len(F)} (galhos {galhos}, ramos {n}) alt {V[:,1].max():.1f} raio {np.abs(V[:,[0,2]]).max():.1f}')
    return dict(v=V, n=np.array(N, np.float32), u=np.array(U, np.float32), c=np.array(C, np.float32), f=np.array(F, np.int32))
L = dict(
 juazeiro=arvore('juazeiro', 4, 1, 7.0, 5.0, 2.0, [(0, 4), (1, 1)], 210, 2.0, 1, .85, 3, .26, .4, 1.3, cupula=.62),
 sombra=arvore('sombra', 9, 1, 7.8, 6.2, 2.6, [(1, 3), (0, 2)], 230, 2.3, 1, .95, 3, .32, .5, cupula=.55),
 catinga=arvore('catinga', 11, 3, 6.1, 4.0, 1.9, [(3, 4), (2, 1)], 150, 1.8, 0, .7, 3, .11, .6, cupula=.38),
 catingb=arvore('catingb', 16, 3, 6.0, 3.9, 1.8, [(1, 4), (0, 1)], 140, 1.75, 0, .7, 3, .11, .6, cupula=.38),
 catingo=arvore('catingo', 23, 3, 6.0, 4.0, 1.7, [(4, 3), (5, 1.2), (7, 1.6), (3, .8)], 140, 1.75, 0, .7, 3, .11, .5, cupula=.38),
 catingv=arvore('catingv', 27, 3, 6.6, 4.0, 2.1, [(2, 1)], 155, 1.85, 0, .7, 3, .12, .6, cupula=.38),
 catingw=arvore('catingw', 31, 2, 5.7, 4.1, 2.6, [(3, 2), (1, 2)], 135, 1.7, 0, .95, 3, .13, .9, cupula=.5),
 secaa=arvore('secaa', 36, 2, 6.5, 4.0, 1.9, [(6, 5), (7, 1)], 120, 1.9, 0, .7, 3, .13, .5),
 angico=arvore('angico', 42, 1, 10.7, 4.2, 5.2, [(2, 2), (3, 2)], 130, 2.1, 1, .85, 3, .20, .7, cupula=.45),
 marmeleiro=arvore('marmeleiro', 47, 5, 3.5, 2.2, .5, [(5, 3), (4, 1)], 95, 1.25, 0, .6, 2, .045, .5, 0, 4),
 marmv=arvore('marmv', 51, 5, 3.4, 2.3, .5, [(1, 2), (0, 2)], 100, 1.3, 0, .6, 2, .045, .5, 0, 4),
 secab=arvore('secab', 57, 5, 3.5, 2.3, .5, [(6, 3), (7, 2)], 80, 1.35, 0, .6, 2, .045, .5, 0, 4))
np.savez_compressed(f'{P}/arv.npz', **{f'{k}.{a}': x for k, d in L.items() for a, x in d.items()})
