"""3. Junta tudo: folha de texturas 2048 (ramos, cascas e a foto de cada árvore para longe) e o arquivo do jogo.
python3 atlas.py pasta ../../../poeira/modelos/veiculo_arvores.json"""
import bpy, sys, json, gzip, base64, struct, io, math, numpy as np
from PIL import Image, ImageFilter
P, SAI = sys.argv[1], sys.argv[2]; S = 2048; Z = np.load(f'{P}/arv.npz'); NM = list(dict.fromkeys(k.split('.')[0] for k in Z.files)); T = {k: {a: Z[f'{k}.{a}'] for a in 'vnucf'} for k in NM}
def sangra(i, n=24):  # a cor da folha vaza para o vazio, para a borda não ficar clara nem escura
    a = np.asarray(i).astype(np.float32); al = a[..., 3:] / 255; cor = a[..., :3] * al; w = al.copy(); res = a[..., :3].copy(); tem = al[..., 0] > .5
    for k in (1, 2, 4, 8, 16, 32):
        f = lambda z: np.asarray(Image.fromarray(z.astype(np.float32)).filter(ImageFilter.BoxBlur(k))) if 0 else np.stack([np.asarray(Image.fromarray(z[..., c]).resize((z.shape[1] // k, z.shape[0] // k), Image.BOX).resize((z.shape[1], z.shape[0]), Image.BILINEAR)) for c in range(z.shape[2])], -1)
        b = f(cor.astype(np.float32)); q = f(w.astype(np.float32)); ok = (~tem) & (q[..., 0] > .002); res[ok] = (b / np.maximum(q, 1e-4))[ok]; tem |= ok
    m = a[..., :3][al[..., 0] > .5].mean(0) if (al > .5).any() else np.array([90, 90, 60]); res[~tem] = m
    return Image.fromarray(np.dstack([res, a[..., 3:]]).clip(0, 255).astype(np.uint8), 'RGBA')
def ruido(R, w, h, fx, fy):
    g = R.random((fy, fx)); g = np.pad(g, ((0, 1), (0, 1)), 'wrap'); y = np.linspace(0, fy, h, endpoint=False); x = np.linspace(0, fx, w, endpoint=False); a, b = y.astype(int), x.astype(int); u, v = (y - a)[:, None], (x - b)[None]; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v)
    return (g[a][:, b] * (1 - v) + g[a][:, b + 1] * v) * (1 - u) + (g[a + 1][:, b] * (1 - v) + g[a + 1][:, b + 1] * v) * u
def casca(sem, c0, c1, c2, rugosa):
    R = np.random.default_rng(sem); w, h = 256, 1024; f = sum(ruido(R, w, h, 4 * 2 ** k, (5 if rugosa else 9) * 2 ** k) / 2 ** k for k in range(5)) / 1.9; d = sum(ruido(R, w, h, 14 * 2 ** k, 7 * 2 ** k) / 2 ** k for k in range(3)) / 1.75
    fen = np.clip(1 - np.abs(d - .5) * (11 if rugosa else 30), 0, 1) * (.8 if rugosa else .35); man = np.clip((ruido(R, w, h, 5, 14) * .6 + ruido(R, w, h, 13, 40) * .4 - .55) * 7, 0, 1)
    a, b, c = (np.array(x, float) for x in (c0, c1, c2)); im = a + (b - a) * f[..., None]; im = im + (c - im) * (man * .55)[..., None]; im *= (1 - fen)[..., None]; im *= (.90 + .2 * ruido(R, w, h, 64, 200))[..., None]
    return Image.fromarray(np.dstack([im.clip(0, 255), np.full((h, w), 255)]).astype(np.uint8), 'RGBA')
A = Image.new('RGBA', (S, S), (80, 84, 50, 0))
for k in range(8): A.paste(sangra(Image.open(f'{P}/r/r{k}.png').convert('RGBA').resize((512, 512), Image.LANCZOS)), (k % 4 * 512, k // 4 * 512))
A.paste(casca(1, (118, 106, 92), (168, 156, 140), (196, 192, 176), 0), (0, 1024)); A.paste(casca(2, (72, 60, 48), (128, 110, 90), (150, 146, 128), 1), (256, 1024)); A.save(f'{P}/atlas.png')
# foto de cada árvore, de lado, com a mesma folha
def cena(k, res, arq, ang=0.0, vista=False):
    bpy.ops.wm.read_factory_settings(use_empty=True); d = T[k]; v = d['v'][:, [0, 2, 1]] * [1, -1, 1]; me = bpy.data.meshes.new(k); me.from_pydata(v.tolist(), [], d['f'].tolist()); uv = me.uv_layers.new(); co = me.color_attributes.new('cor', 'FLOAT_COLOR', 'POINT'); ix = np.zeros(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', ix); uv.data.foreach_set('uv', (d['u'][ix] * [1, -1] + [0, 1]).astype(np.float32).ravel()); co.data.foreach_set('color', np.hstack([d['c'], np.ones((len(v), 1))]).astype(np.float32).ravel()); me.normals_split_custom_set_from_vertices((d['n'][:, [0, 2, 1]] * [1, -1, 1]).tolist())
    m = bpy.data.materials.new('m'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear(); o = n.new('ShaderNodeOutputMaterial'); t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{P}/atlas.png'); a = n.new('ShaderNodeAttribute'); a.attribute_name = 'cor'; mu = n.new('ShaderNodeMix'); mu.data_type = 'RGBA'; mu.blend_type = 'MULTIPLY'; mu.inputs[0].default_value = 1; df = n.new('ShaderNodeBsdfDiffuse' if vista else 'ShaderNodeEmission'); tr = n.new('ShaderNodeBsdfTransparent'); mx = n.new('ShaderNodeMixShader'); gt = n.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = .42
    l.new(t.outputs[0], mu.inputs[6]); l.new(a.outputs['Color'], mu.inputs[7]); l.new(mu.outputs[2], df.inputs[0]); l.new(t.outputs[1], gt.inputs[0]); l.new(gt.outputs[0], mx.inputs[0]); l.new(tr.outputs[0], mx.inputs[1]); l.new(df.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], o.inputs[0]); me.materials.append(m); ob = bpy.data.objects.new(k, me); ob.rotation_euler[2] = ang; sc = bpy.context.scene; sc.collection.objects.link(ob)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55 if vista else .85; lu = bpy.data.lights.new('s', 'SUN'); lu.energy = 3.4 if vista else 1.0; lu.angle = .02 if vista else .6; so = bpy.data.objects.new('s', lu); so.rotation_euler = (.7, .35, .4); sc.collection.objects.link(so)
    alt = d['v'][:, 1].max() * 1.02; la = np.abs(d['v'][:, [0, 2]]).max() * 1.03; es = max(alt, 2 * la); ca = bpy.data.cameras.new('c'); ca.type = 'ORTHO'; ca.ortho_scale = es; c = bpy.data.objects.new('c', ca); c.location = (0, -40, es / 2); c.rotation_euler = (math.pi / 2, 0, 0); sc.collection.objects.link(c); sc.camera = c
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.transparent_max_bounces = 40; sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = res; sc.view_settings.view_transform = 'Standard'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = arq; bpy.ops.render.render(write_still=True); return es
if len(sys.argv) > 3:
    for k in NM: cena(k, 420, f'{P}/v_{k}.png', .6, True)
    sys.exit()
IMP = {}
for j, k in enumerate(NM):
    es = cena(k, 680, f'{P}/i_{k}.png'); im = sangra(Image.open(f'{P}/i_{k}.png').convert('RGBA')); x, y = 512 + j % 4 * 384, 1024 + j // 4 * 341; A.paste(im.resize((380, 337), Image.LANCZOS), (x + 2, y + 2)); IMP[k] = (x + 2, y + 2, 380, 337, es)
A.save(f'{P}/atlas.png')
for k, (x, y, w, h, es) in IMP.items():
    v, n, u, f = [], [], [], []
    for a, b in ((1, 0), (0, 1)):
        i = len(v)
        for s, t in ((-.5, 0), (.5, 0), (-.5, 1), (.5, 1)): v.append((a * s * es, t * es, b * s * es)); n.append(np.array([a * s, .55 + t * .5, b * s]) / np.linalg.norm([a * s, .55 + t * .5, b * s])); u.append(((x + (s + .5) * w) / S, (y + (1 - t) * h) / S))
        f += [(i, i + 1, i + 2), (i + 1, i + 3, i + 2)]
    T[k + '_'] = dict(v=np.array(v, np.float32), n=np.array(n, np.float32), u=np.array(u, np.float32), c=np.full((8, 3), .93, np.float32), f=np.array(f))
B = bytearray(); J = dict(asset=dict(version='2.0'), extensionsUsed=['EXT_texture_webp', 'KHR_mesh_quantization'], scene=0, scenes=[dict(nodes=[])], nodes=[], meshes=[], materials=[dict(name='arvores', alphaMode='MASK', doubleSided=True, pbrMetallicRoughness=dict(baseColorTexture=dict(index=0)))], textures=[dict(extensions=dict(EXT_texture_webp=dict(source=0)))], images=[], accessors=[], bufferViews=[])
def bv(b):
    while len(B) % 4: B.append(0)
    J['bufferViews'].append(dict(buffer=0, byteOffset=len(B), byteLength=len(b))); B.extend(b); return len(J['bufferViews']) - 1
def ac(a, ct, ty, **q): J['accessors'].append(dict(bufferView=bv(a.tobytes()), componentType=ct, count=len(a), type=ty, **q)); return len(J['accessors']) - 1
for k, d in T.items():
    v = np.round(d['v'] * 512) / 512; pr = dict(attributes=dict(POSITION=ac(v.astype(np.float32), 5126, 'VEC3', min=v.min(0).tolist(), max=v.max(0).tolist()), NORMAL=ac(np.hstack([np.round(d['n'] * 127), np.zeros((len(v), 1))]).astype(np.int8)[:, :3].copy(), 5120, 'VEC3', normalized=True), TEXCOORD_0=ac(np.round(d['u'].clip(0, 1) * 65535).astype(np.uint16), 5123, 'VEC2', normalized=True), COLOR_0=ac(np.hstack([np.round(d['c'] * 255), np.full((len(v), 1), 255)]).astype(np.uint8), 5121, 'VEC4', normalized=True)), indices=ac(d['f'].astype(np.uint16).ravel(), 5123, 'SCALAR'), material=0)
    J['meshes'].append(dict(name=k, primitives=[pr])); J['nodes'].append(dict(name=k, mesh=len(J['meshes']) - 1)); J['scenes'][0]['nodes'].append(len(J['nodes']) - 1)
q = io.BytesIO(); A.save(q, 'WEBP', quality=74, alpha_quality=80, method=6, exact=True); J['images'].append(dict(bufferView=bv(q.getvalue()), mimeType='image/webp', name='arvores'))
while len(B) % 4: B.append(0)
J['buffers'] = [dict(byteLength=len(B))]; js = json.dumps(J, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); g = b'glTF' + struct.pack('<II', 2, 28 + len(js) + len(B)) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(B)) + b'BIN\0' + bytes(B)
open(SAI, 'w').write('"~' + base64.b64encode(gzip.compress(g, 9, mtime=0)).decode() + '"'); print('imagem', len(q.getvalue()) // 1024, 'KB, arquivo', len(open(SAI).read()) // 1024, 'KB')
