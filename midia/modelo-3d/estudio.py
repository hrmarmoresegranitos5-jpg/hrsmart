# Estúdio 3D da HR Smart (Blender pelo Python: pip install bpy fonttools brotli). Palco, luz, letras, a esfera do Sexta-feira, batida, queda, cacos e gravação que continua de onde parou.
# Uma cena é um arquivo pequeno que monta isto e chama grava(). Modelo pronto: ano_novo.py. Ordem completa: LEIA-ME.md
import bpy, math, os, random, sys, time
from mathutils import Vector, Matrix
AQUI = os.path.dirname(os.path.abspath(__file__)); KIT = os.environ.get('KIT', os.path.join(AQUI, '../../kit')); FPS = 30
AZUL, CIANO, VIOLETA, VERDE = (.05, .12, 1), (.08, .62, 1), (.30, .08, 1), (.05, .9, .5)
# ---- curvas de tempo
lim = lambda x, a=0, b=1: max(a, min(b, x)); mist = lambda a, b, k: a + (b - a) * k
def parte(t, a, b): return lim((t - a) / (b - a)) if b > a else float(t >= a)
def suave(k): return k * k * k * (k * (k * 6 - 15) + 10)
def sai(k, n=3): return 1 - (1 - k) ** n
def entra(k, n=3): return k ** n
def caminho(t, pontos, curva=suave):   # passa pelos pontos [(tempo, (x, y, z))], acelerando e freando em cada trecho
    if t <= pontos[0][0]: return Vector(pontos[0][1])
    for (a, p), (b, q) in zip(pontos, pontos[1:]):
        if t <= b: return Vector(p).lerp(Vector(q), curva(parte(t, a, b)))
    return Vector(pontos[-1][1])
def mola(t, f=3.2, a=5): return 0 if t < 0 else 1 - math.exp(-a * t) * math.cos(f * 2 * math.pi * t)   # passa um pouco e assenta
def treme(t, t0, forca, dura=.5):   # tremida curta da câmera depois de uma batida
    k = t - t0
    if k < 0 or k > dura: return Vector((0, 0, 0))
    e = forca * (1 - k / dura) ** 2; return Vector((math.sin(k * 91) * e, math.sin(k * 67 + 1) * e * .4, math.sin(k * 79 + 2) * e))
# ---- materiais
def material(nome, cor=(.8, .8, .8), metal=0, aspero=.3, brilho=None, forca=0, verniz=0):
    m = bpy.data.materials.new(nome); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']; i = p.inputs
    i['Base Color'].default_value = (*cor, 1); i['Metallic'].default_value = metal; i['Roughness'].default_value = aspero; i['Coat Weight'].default_value = verniz
    if brilho: i['Emission Color'].default_value = (*brilho, 1); i['Emission Strength'].default_value = forca
    return m
def luz_pura(nome, cor, forca):
    m = bpy.data.materials.new(nome); m.use_nodes = True; n = m.node_tree; n.nodes.clear(); e = n.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*cor, 1); e.inputs[1].default_value = forca; n.links.new(e.outputs[0], n.nodes.new('ShaderNodeOutputMaterial').inputs[0]); return m
def nucleo_mat():   # luz que muda de ciano no meio para violeta na beira
    m = bpy.data.materials.new('nucleo'); m.use_nodes = True; n = m.node_tree; n.nodes.clear(); N = n.nodes.new; lw = N('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .35; r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements
    e[0].color = (.10, .62, 1, 1); e[1].color = (.16, .01, .75, 1); x = e.new(.5); x.color = (.02, .10, 1, 1); em = N('ShaderNodeEmission'); em.inputs[1].default_value = 1.15; n.links.new(lw.outputs[1], r.inputs[0]); n.links.new(r.outputs[0], em.inputs[0]); n.links.new(em.outputs[0], N('ShaderNodeOutputMaterial').inputs[0]); return m
# ---- objetos
def poe(malha, mat=None, nome='obj', pai=None):
    o = bpy.data.objects.new(nome, malha); bpy.context.collection.objects.link(o)
    if mat: o.data.materials.append(mat)
    o.parent = pai; return o
def vazio(nome='v'): return poe(None, nome=nome)
def liso(o):
    for p in o.data.polygons: p.use_smooth = True
    return o
def malha_de(f, **k):
    f(**k); o = bpy.context.object; d = o.data; bpy.data.objects.remove(o); return d
def toro(r, fino, mat, nome='aro', pai=None): return liso(poe(malha_de(bpy.ops.mesh.primitive_torus_add, major_radius=r, minor_radius=fino, major_segments=128, minor_segments=8), mat, nome, pai))
def letra_ttf(peso=850):   # Archivo do kit, no peso pedido
    d = f'/tmp/archivo-{peso}.ttf'
    if not os.path.exists(d):
        from fontTools.ttLib import TTFont; from fontTools.varLib.instancer import instantiateVariableFont as fixa
        f = TTFont(os.path.join(KIT, 'fontes/archivo.woff2')); f.flavor = None; e = {a.axisTag: a.defaultValue for a in f['fvar'].axes}; e['wght'] = peso; fixa(f, e, inplace=True); f.save(d)
    return d
def texto3d(t, mat, altura=2, fundo=.34, peso=850, chanfro=.035, nome=None, pai=None):
    """Letra em pé, com a origem no meio da base: z=0 é o chão. Devolve (objeto, largura)."""
    c = bpy.data.curves.new(nome or t, 'FONT'); c.body = t; c.font = bpy.data.fonts.load(letra_ttf(peso), check_existing=True); c.size = 1; c.extrude = .1; o = poe(c, None, 'tmp'); bpy.context.view_layer.update(); h = o.dimensions.y; c.size = altura / h; c.extrude = fundo / 2; c.bevel_depth = chanfro; c.bevel_resolution = 4; c.resolution_u = 10; bpy.context.view_layer.update()
    m = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); xs = [v.co.x for v in m.vertices]; ys = [v.co.y for v in m.vertices]; m.transform(Matrix.Rotation(math.pi / 2, 4, 'X') @ Matrix.Translation((-(min(xs) + max(xs)) / 2, -min(ys), 0))); m.materials.clear(); return poe(m, mat, nome or t, pai), max(xs) - min(xs)
def palco(cor=(.012, .016, .035)):
    """Chão escuro que reflete, fundo com aros de luz, três luzes de estúdio e poeira no ar."""
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.004, .006, .018, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 1
    ch = poe(malha_de(bpy.ops.mesh.primitive_plane_add, size=160), material('chao', cor, .0, .16, verniz=.6), 'chao')
    for nome, pos, alvo, tam, cor_l, w_l in (('chave', (-5, -6, 8), (0, 0, 1), 5, (1, .97, .92), 1500), ('recorte', (6, 5, 6), (0, 0, 1.4), 4, (.35, .55, 1), 1500), ('recorte2', (-7, 4, 3), (0, 0, 1.2), 3, (.55, .25, 1), 1100), ('frente', (3, -9, 2), (0, 0, 1), 6, (.6, .78, 1), 420)):
        l = bpy.data.lights.new(nome, 'AREA'); l.energy = w_l; l.color = cor_l; l.size = tam; o = poe(l, nome=nome); o.location = pos; o.rotation_euler = (Vector(alvo) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    for i, (r, f, c, e) in enumerate(((2.1, .014, CIANO, 1.1), (2.6, .008, AZUL, 1.6), (3.25, .022, VIOLETA, .9))): o = toro(r, f, luz_pura(f'aro{i}', c, e), f'fundo{i}'); o.location = (0, 3.6 + i * .5, 2.5); o.rotation_euler = (math.pi / 2, 0, 0)
    return ch
class Esfera:
    """O Sexta-feira: núcleo de luz, rede que gira, três aros e uma luz que ilumina o que está perto."""
    def __init__(s, r=.55):
        s.r = r; s.raiz = vazio('sexta'); s.nucleo = liso(poe(malha_de(bpy.ops.mesh.primitive_uv_sphere_add, radius=r * .74, segments=48, ring_count=24), nucleo_mat(), 'nucleo', s.raiz))
        g = malha_de(bpy.ops.mesh.primitive_ico_sphere_add, radius=r, subdivisions=3); s.rede = poe(g, luz_pura('rede', (.06, .45, 1), 1.9), 'rede', s.raiz); w = s.rede.modifiers.new('w', 'WIREFRAME'); w.thickness = r * .011
        s.aros = [toro(r * k, r * .012, luz_pura(f'a{k}', c, 2.6), f'aro{k}', s.raiz) for k, c in ((1.28, CIANO), (1.46, VIOLETA), (1.64, (.12, .45, 1)))]
        l = bpy.data.lights.new('luz', 'POINT'); l.energy = 260; l.color = (.35, .6, 1); l.shadow_soft_size = r * .7; s.luz = poe(l, nome='luz', pai=s.raiz)
    def anima(s, onde, escala=lambda t: 1, energia=lambda t: 1):
        """onde(t) devolve a posição; escala e energia são multiplicadores no tempo."""
        anima(s.raiz, lambda t: (onde(t), (0, 0, 0), (escala(t),) * 3)); anima(s.rede, lambda t: ((0, 0, 0), (t * .5, t * .9, t * .3), (1, 1, 1)))
        for i, a in enumerate(s.aros): anima(a, lambda t, i=i: ((0, 0, 0), (1.1 + i * .8 + t * (.9 + i * .35), .4 * i + t * (.6 - i * .5), t), (1, 1, 1)))
        chave(s.luz.data, 'energy', lambda t: 260 * energia(t))
# ---- movimento: grava a posição de cada quadro, para o borrão de movimento sair certo
DUR = [1.0]
def quadros(): return range(0, int(DUR[0] * FPS) + 2)
def reta(d):
    a = getattr(d, 'animation_data', None); ac = a and a.action
    if not ac: return
    for c in (ac.fcurves if hasattr(ac, 'fcurves') else [c for l in ac.layers for st in l.strips for b in st.channelbags for c in b.fcurves]):
        for k in c.keyframe_points: k.interpolation = 'LINEAR'
def anima(o, f):
    """f(t) devolve (posição, rotação, escala). Escala zero esconde."""
    o.rotation_mode = 'XYZ'
    for q in quadros():
        p, r, e = f(q / FPS); o.location, o.rotation_euler, o.scale = p, r, e
        for c in ('location', 'rotation_euler', 'scale'): o.keyframe_insert(c, frame=q)
    reta(o)
def chave(d, campo, f):
    for q in quadros(): setattr(d, campo, f(q / FPS)); d.keyframe_insert(campo, frame=q)
    reta(d)
def camera(onde, olha, lente=42, foco=None, abre=2.8):
    c = bpy.data.cameras.new('cam'); o = poe(c, nome='cam'); bpy.context.scene.camera = o; c.sensor_fit = 'VERTICAL'; L = lente if callable(lente) else lambda t: lente
    def f(t): p, a = Vector(onde(t)), Vector(olha(t)); return p, (a - p).to_track_quat('-Z', 'Y').to_euler(), (1, 1, 1)
    anima(o, f); chave(c, 'lens', L)
    if foco: c.dof.use_dof = True; c.dof.aperture_fstop = abre; chave(c.dof, 'focus_distance', lambda t: (Vector(foco(t)) - Vector(onde(t))).length)
    return o
def voa(p, v, giro, chao=0, quica=.42, atrito=.72, g=9.8, rot0=(0, 0, 0)):
    """Trajetória com peso: sai em p com velocidade v, quica no chão e perde força. Devolve f(tempo desde a batida)."""
    lp, lr = [Vector(p)], [Vector(rot0)]; P, V, R, G = Vector(p), Vector(v), Vector(rot0), Vector(giro); d = 1 / 240
    for i in range(240 * 12):
        V.z -= g * d; P += V * d; R += G * d
        if P.z < chao and V.z < 0: P.z = chao; V.z *= -quica; V.x *= atrito; V.y *= atrito; G *= atrito; V.z = 0 if V.z < .25 else V.z
        lp.append(P.copy()); lr.append(R.copy())
    return lambda t: (lp[min(len(lp) - 1, max(0, int(t * 240)))], lr[min(len(lr) - 1, max(0, int(t * 240)))])
def cacos(onde, t0, n=70, forca=5, cores=(CIANO, VIOLETA, (1, 1, 1)), semente=3, vida=1.6, tam=.05, dire=(0, 0, .5)):
    """Faíscas de uma batida: voam, quicam e somem."""
    rg = random.Random(semente); mats = [luz_pura(f'caco{t0:.2f}{i}', c, 4) for i, c in enumerate(cores)]; cubo = [malha_de(bpy.ops.mesh.primitive_ico_sphere_add, radius=1, subdivisions=1) for _ in mats]
    for m, x in zip(cubo, mats): m.materials.append(x)
    for i in range(n):
        d = Vector((rg.gauss(0, 1), rg.gauss(0, 1), rg.gauss(0, 1) + .5)).normalized() + Vector(dire); f = voa(onde, d * forca * rg.uniform(.3, 1), (rg.uniform(-9, 9),) * 3, .03, .5); s = tam * rg.uniform(.35, 1); v = vida * rg.uniform(.5, 1); o = poe(cubo[i % len(cubo)], None, 'caco')
        anima(o, lambda t, f=f, s=s, v=v: (lambda k: (*f(k), (s * (1 - lim(k / v)) ** .7 if 0 <= k <= v else 0,) * 3))(t - t0))
def onda(onde, t0, ate=5, dura=.9, cor=CIANO, forca=3):
    """Aro de luz que corre pelo chão depois de uma batida."""
    o = toro(1, .016, luz_pura(f'onda{t0:.2f}', cor, forca), 'onda'); anima(o, lambda t: (lambda k: (onde, (0, 0, 0), (ate * sai(k, 3),) * 2 + ((1 - k) * 3,) if 0 < k < 1 else (0, 0, 0)))((t - t0) / dura))
def chuva(t0, n=130, semente=5, area=(4.5, 3.5), alto=7, cores=(CIANO, VIOLETA, (.9, .95, 1), VERDE), cai=1.25):
    """Papel picado de luz caindo devagar, girando."""
    rg = random.Random(semente); ms = []
    for i, c in enumerate(cores): m = malha_de(bpy.ops.mesh.primitive_plane_add, size=1); m.materials.append(material(f'papel{i}', c, .5, .25, c, 1.1)); ms.append(m)
    for i in range(n):
        x, y, a, v, f, s, at = rg.uniform(-area[0], area[0]), rg.uniform(-area[1], area[1]), rg.uniform(0, 6), cai * rg.uniform(.7, 1.3), rg.uniform(2, 6), rg.uniform(.05, .11), rg.uniform(0, 3.2); o = poe(ms[i % len(ms)], None, 'papel')
        def q(t, x=x, y=y, a=a, v=v, f=f, s=s, at=at): k = t - t0 - at; z = alto - v * k; return ((x + .25 * math.sin(a + k * 1.7), y + .2 * math.cos(a + k * 1.3), max(.01, z)), (a + k * f, a * 2 + k * f * .7, a) if z > .01 else (0, 0, a), (s, s * 1.7, s) if k > 0 else (0, 0, 0))
        anima(o, q)
# ---- gravar
def comeca(dur): bpy.ops.wm.read_factory_settings(use_empty=True); DUR[0] = dur
def grava(pasta='fr', larg=540, alt=960, amostras=int(os.environ.get('AM', 9)), lista=None, calmo=None):
    """Um arquivo por quadro; o que já existe é pulado, então dá para parar e continuar. Diz quanto falta.
    cena.py prev = um quadro a cada meio segundo, pequeno · cena.py cheio = tudo · cena.py 45,90 = só esses quadros"""
    s = bpy.context.scene; r = s.render; r.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = amostras; c.use_adaptive_sampling = True; c.adaptive_threshold = .05; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 4; c.diffuse_bounces = 1; c.glossy_bounces = 3; c.transmission_bounces = 2; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4; c.blur_glossy = 1; c.denoising_quality = os.environ.get('DQ', 'FAST'); c.denoising_prefilter = 'FAST'; s.render.threads_mode = 'AUTO'; c.debug_use_spatial_splits = False
    r.fps = FPS; r.resolution_percentage = 100; r.use_persistent_data = True; r.use_motion_blur = os.environ.get('BORRAO', '1') == '1'; r.motion_blur_shutter = .45; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; r.image_settings.file_format = 'PNG'; r.image_settings.color_depth = '8'
    a = sys.argv[1] if len(sys.argv) > 1 else 'cheio'; n = int(DUR[0] * FPS)
    if a == 'prev': larg, alt, c.samples, pasta, lista = 324, 576, 10, 'prev', list(range(0, n, FPS // 2))
    elif a != 'cheio': lista = [int(x) for x in a.split(',')]; pasta = 'teste'
    if a == 'cheio' and calmo: lista = [q for q in range(n) if q < calmo * FPS or q % 2 == 0]   # monta.py faz os que faltam
    r.resolution_x, r.resolution_y = larg, alt; os.makedirs(pasta, exist_ok=True); l = [q for q in (lista or range(n)) if not os.path.exists(f'{pasta}/{q:04d}.png')]; t0 = time.time()
    for i, q in enumerate(l):
        if os.environ.get('SECO'): continue
        s.frame_set(q); tmp = os.path.abspath(f'{pasta}/_{q:04d}.png'); r.filepath = tmp; bpy.ops.render.render(write_still=True); os.replace(tmp, f'{pasta}/{q:04d}.png'); m = (time.time() - t0) / (i + 1); print(f'GRAVOU {q} · {round((i + 1) / len(l) * 100)}% · {m:.1f} s por quadro · faltam {m * (len(l) - i - 1) / 60:.0f} min', flush=True)
