"""1. Ramos da caatinga: pinta 8 pontas de galho (folha no tamanho de verdade) com o Blender, 512x512 cada, fundo vazio.
python3 ramos.py pasta"""
import bpy, math, random, sys, numpy as np
from mathutils import Vector, Matrix
P = sys.argv[1]; UP = Vector((0, 0, 1))
def limpa():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def material():
    m = bpy.data.materials.new('f'); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links; n.clear()
    o = n.new('ShaderNodeOutputMaterial'); d = n.new('ShaderNodeBsdfDiffuse'); t = n.new('ShaderNodeBsdfTranslucent'); x = n.new('ShaderNodeMixShader'); a = n.new('ShaderNodeAttribute'); a.attribute_name = 'cor'
    x.inputs[0].default_value = .35; l.new(a.outputs['Color'], d.inputs[0]); l.new(a.outputs['Color'], t.inputs[0]); l.new(d.outputs[0], x.inputs[1]); l.new(t.outputs[0], x.inputs[2]); l.new(x.outputs[0], o.inputs[0]); return m
class Malha:
    def __init__(s): s.v = []; s.f = []; s.c = []
    def tubo(s, a, b, ra, rb, cor, n=5):
        d = (b - a).normalized(); x = d.cross(Vector((0.3, 1, .2))).normalized(); y = d.cross(x); i = len(s.v)
        for p, r in ((a, ra), (b, rb)):
            for k in range(n): t = k / n * math.tau; s.v.append(p + x * math.cos(t) * r + y * math.sin(t) * r)
        for k in range(n): s.f.append((i + k, i + (k + 1) % n, i + n + (k + 1) % n, i + n + k)); s.c.append(cor)
    def folha(s, p, d, nn, L, W, cor, dobra=.25):
        d = d.normalized(); x = d.cross(nn)
        if x.length < 1e-3: x = d.cross(Vector((1, .3, 0)))
        x.normalize(); n = x.cross(d); i = len(s.v)
        perfil = ((0, 0), (.22, .72), (.5, 1), (.78, .7), (1, 0))
        for t, w in perfil:
            c = p + d * L * t - n * L * .16 * t * t
            s.v += [c - x * W * w * .5 + n * W * w * dobra, c, c + x * W * w * .5 + n * W * w * dobra]
        for k in range(4):
            for e in (0, 1): a = i + k * 3 + e; s.f.append((a, a + 1, a + 4, a + 3)); s.c.append(tuple(v * (1.0 if e else .9) for v in cor))
    def poe(s, m):
        me = bpy.data.meshes.new('r'); me.from_pydata(s.v, [], s.f); at = me.color_attributes.new('cor', 'FLOAT_COLOR', 'CORNER'); k = 0
        for f, c in zip(me.polygons, s.c):
            for _ in f.loop_indices: at.data[k].color = (*c, 1); k += 1
        me.materials.append(m); o = bpy.data.objects.new('r', me); bpy.context.collection.objects.link(o)
def lin(h): return tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5))
def mistura(R, L): a, b = lin(R.choice(L)), lin(R.choice(L)); t = R.random(); k = R.uniform(.82, 1.16); return tuple((x + (y - x) * t) * k for x, y in zip(a, b))
def ramo(nome, semente, folhas, tipo, cores, dens, L, casca='#7d7060', fino=1, feixe=1):
    limpa(); R = random.Random(semente); M = Malha(); cs = lin(casca); pontas = []
    def cresce(p, d, comp, r, nv):
        n = max(3, int(comp / .05)); q = p.copy(); dd = d.normalized()
        for i in range(n):
            dd = (dd + Vector((R.gauss(0, .13), R.gauss(0, .10), R.gauss(0, .10) + .03))).normalized(); nq = q + dd * comp / n; t = i / n
            M.tubo(q, nq, r * (1 - .6 * t), r * (1 - .6 * (t + 1 / n)), tuple(v * R.uniform(.85, 1.1) for v in cs)); q = nq
            if nv < 3 and i > 0 and R.random() < (.97 if nv == 0 else .62 if nv == 1 else .42) * fino:
                s = 1 if (i % 2) else -1; ang = R.uniform(.55, 1.05) * s; e = Matrix.Rotation(ang, 3, 'Y') @ dd; e.y += R.uniform(-.55, .55)
                cresce(q, e, comp * R.uniform(.36, .56) * (1 - .55 * t), r * .55, nv + 1)
            if nv >= 1 or t > .45: pontas.append((q.copy(), dd.copy()))
    for g in range(feixe): cresce(Vector((0, 0, -.50)), Vector(((g - (feixe - 1) / 2) * .62 + R.uniform(-.1, .1), R.uniform(-.3, .3), 1)), R.uniform(.80, .96), .010, 0)
    if folhas:
        for p, d in pontas:
            for _ in range(R.choice((1, 2, 2, 3)) if R.random() < dens else 0):
                s = Vector((R.uniform(-1, 1), R.uniform(-1, .6), R.uniform(-.35, .8))).normalized(); dr = (d * .55 + s).normalized(); nn = (Vector((0, -1, .55)) + Vector((R.gauss(0, .5), R.gauss(0, .3), R.gauss(0, .5)))).normalized(); co = mistura(R, cores)
                if tipo == 'oval': l = L * R.uniform(.65, 1.2); M.folha(p, dr, nn, l, l * R.uniform(.5, .66), co)
                else:  # folha composta: raque com folíolos miúdos dos dois lados
                    c = L * R.uniform(.7, 1.2); k = 9; x = dr.cross(nn).normalized(); q = p.copy(); w = dr.copy()
                    for j in range(k):
                        w = (w + Vector((0, 0, -.045))).normalized(); q2 = q + w * c / k; M.tubo(q, q2, .0011, .0009, tuple(v * .8 for v in co), 3); q = q2; t = (j + 1) / k; lf = c * .30 * math.sin(math.pi * min(.96, .18 + .8 * t)) ** .7
                        for sd in (-1, 1): M.folha(q, (x * sd + w * .45), nn, lf, lf * .36, tuple(v * R.uniform(.9, 1.1) for v in co), .12)
    M.poe(material())
    sc = bpy.context.scene; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .78
    lu = bpy.data.lights.new('s', 'SUN'); lu.energy = 1.5; lu.angle = .5; o = bpy.data.objects.new('s', lu); o.rotation_euler = (.75, .25, .3); sc.collection.objects.link(o)
    ca = bpy.data.cameras.new('c'); ca.type = 'ORTHO'; zs = [v.z for v in M.v]; h = max(zs) + .5; es = max(h, 2 * max(abs(v.x) for v in M.v)) * 1.02; ca.ortho_scale = es; c = bpy.data.objects.new('c', ca); c.location = (0, -4, -.5 + es / 2 - .004); c.rotation_euler = (math.pi / 2, 0, 0); sc.collection.objects.link(c); sc.camera = c
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 40; sc.cycles.use_denoising = False; sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = 768; sc.view_settings.view_transform = 'Standard'; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = f'{P}/{nome}.png'; bpy.ops.render.render(write_still=True); print(nome, len(M.f), flush=True)
V = ['#4f6b2a', '#5d7a30', '#6b8638', '#42591f', '#7c8f45']; VE = ['#3c5226', '#465e2b', '#556b31', '#31441d', '#6a7440']; VB = ['#5c7434', '#6b833d', '#7b8f4a', '#4d642c']; OL = ['#6d7038', '#7f7c40', '#5c6433', '#948648']; AM = ['#958142', '#a18b4c', '#86743d', '#7f8048', '#ab9659', '#6f7340']; MA = ['#75583f', '#87684a', '#665040', '#94785a', '#7d7347']
so = sys.argv[2].split(',') if len(sys.argv) > 2 else None
for a in (('r0', 3, 1, 'oval', V, .95, .052, '#7d7060', .85, 3), ('r1', 8, 1, 'oval', VE, .93, .048, '#7d7060', .85, 3), ('r2', 5, 1, 'pena', VB, .30, .125, '#7d7060', .85, 3), ('r3', 12, 1, 'pena', OL, .28, .115, '#7d7060', .85, 3), ('r4', 21, 1, 'oval', AM, .55, .046, '#7d7060', .9, 2), ('r5', 30, 1, 'oval', MA, .50, .043, '#7d7060', .9, 2), ('r6', 41, 0, '', V, 0, 0, '#8b8174', 1.1, 2), ('r7', 52, 1, 'oval', MA + AM, .10, .040, '#857a6c', 1.05, 2)):
    if not so or a[0] in so: ramo(*a)
