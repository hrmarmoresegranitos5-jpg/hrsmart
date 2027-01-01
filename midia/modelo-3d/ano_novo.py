# Modelo de cena: o Sexta-feira derruba o 6 de 2026 e põe o 7 no lugar. 13 segundos e meio. Uso: python3 ano_novo.py prev | cheio | 45,90
from estudio import *
T = 13.5; comeca(T); palco(); BATE, CAI = 3.0, 5.0
met = material('numero', (.78, .84, 1), .92, .2, (.1, .2, 1), .05, .5); H = 1.46; VAO = .03
pos, x, obj = {}, 0, {}
larg = {}
for i, c in enumerate('2026'): obj[i], larg[i] = texto3d(c, met, H, .42, 820, nome=f'n{i}')
total = sum(larg.values()) + VAO * 3; x = -total / 2
for i in range(4): pos[i] = x + larg[i] / 2; x += larg[i] + VAO
sete, _ = texto3d('7', met, H, .42, 820, nome='sete'); X6 = pos[3]
# os três primeiros sentem a batida e a queda
for i in range(3):
    def f(t, i=i): k = math.exp(-7 * (t - BATE)) * math.sin((t - BATE) * 34) if t > BATE else 0; q = math.exp(-8 * (t - CAI)) * abs(math.sin((t - CAI) * 20)) if t > CAI else 0; return ((pos[i], 0, q * .07), (0, -k * .05 * (i + 1) / 3, 0), (1, 1, 1))
    anima(obj[i], f)
foi = voa((X6, 0, 0), (-.55, -8.2, 6.0), (-5.2, 2.1, 1.4), chao=-9)   # vem girando na direção de quem assiste
anima(obj[3], lambda t: ((X6, 0, 0), (0, 0, 0), (1, 1, 1)) if t < BATE else (*foi(t - BATE), (1, 1, 1) if t < BATE + 1.45 else (0, 0, 0)))
def f7(t):
    k = parte(t, CAI - .5, CAI); z = 6.5 * (1 - entra(k, 2)); a = t - CAI; am = math.exp(-9 * a) * math.cos(a * 26) * .13 if a > 0 else 0
    return ((X6, 0, z), (0, 0, (1 - k) * 2.2), (1 + am * .6, 1 + am * .6, 1 - am) if t > CAI - .5 else (0, 0, 0))
anima(sete, f7)
# a esfera: espia por trás, toma distância, bate no 6, sobe, chama o 7 e fica no alto
e = Esfera(.62); CAM = [(0, (-2.6, 3.4, 2.5)), (1.3, (1.0, 3.0, 2.9)), (2.35, (-3.2, -1.6, 2.1)), (2.62, (-3.5, -2.0, 1.9)), (BATE, (X6 - .25, -.35, 1.0)), (3.35, (X6 + 1.1, -.9, 2.1)), (4.2, (X6 - .2, -.3, 3.6)), (4.5, (X6 - .2, -.3, 3.8)), (CAI, (X6 - 1.3, -.5, 3.0)), (6.3, (0, -.2, 3.3)), (T + 1, (0, -.2, 3.3))]
def onde(t):
    for (a, p), (b, q) in zip(CAM, CAM[1:]):
        if t <= b: k = parte(t, a, b); k = entra(k, 2.4) if b == BATE else sai(k, 2) if a == BATE else suave(k); v = Vector(p).lerp(Vector(q), k); break
    return v + Vector((math.sin(t * 1.3) * .05, 0, math.sin(t * 1.9) * .06))
e.anima(onde, lambda t: 1 + .5 * math.exp(-6 * abs(t - BATE)) + .25 * math.exp(-6 * abs(t - CAI)) + .03 * math.sin(t * 5), lambda t: 1 + 7 * math.exp(-9 * abs(t - BATE)) + 4 * math.exp(-8 * abs(t - CAI)))
cacos((X6 - .1, -.2, 1), BATE, 90, 6.5, dire=(.6, -.1, .4)); onda((X6, 0, .03), BATE, 5, .8, CIANO); cacos((X6, 0, .1), CAI, 60, 4.5, semente=8, dire=(0, 0, .7)); onda((X6, 0, .03), CAI, 6.5, 1.0, VIOLETA); onda((0, 0, .03), CAI + .15, 9, 1.4, CIANO, 6); chuva(CAI + .25)
def cam(t):   # começa colada nos números, abre para a batida, acompanha o 7 e termina com tudo na tela
    p = caminho(t, [(0, (-3.0, -5.6, .55)), (2.5, (.2, -12.7, 1.5)), (BATE, (.4, -12.3, 1.5)), (4.1, (.5, -12.2, 1.7)), (CAI, (.35, -12.4, 1.8)), (7.2, (0, -14.4, 1.9)), (T, (1.5, -13.9, 2.1))]); return p + treme(t, BATE, .2) + treme(t, CAI, .16, .6)
def olha(t): return caminho(t, [(0, (-1.2, 0, .95)), (2.5, (.02, 0, 1.75)), (BATE, (.1, 0, 1.75)), (4.1, (.3, 0, 2.1)), (CAI, (.15, 0, 2.0)), (7.2, (0, 0, 2.35)), (T, (0, 0, 2.35))])
camera(cam, olha, 35, lambda t: (0, -.2, 1.2), 3.2)
if __name__ == '__main__': grava(calmo=7.5)   # depois de 7,5 s nada corre: grava um quadro sim, outro não
