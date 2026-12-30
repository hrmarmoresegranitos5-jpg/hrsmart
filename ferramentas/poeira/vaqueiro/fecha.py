# junta as peças, abre e encaixa as UVs, calcula sombra de contato, grava malha.npz
import sys;sys.path.insert(0,'/home/claude/vq')
import numpy as np,bpy,corpo,kit,time
from mathutils.bvhtree import BVHTree
from mathutils import Vector
corpo.monta();PEC=kit.PEC;t0=time.time();print('tri',kit.tris(),len(PEC))
GR={'tinta','adesivo'};NM={'moldura','pchoque','pchoquet','soleira','carter','tomada','grelhavidro','moldgrade','fundoesc'}
MATS=['tinta','adesivo','plastico','preto','metal','aco','vidro','borracha','luz','vermelho','aluminio','carbono','lente','refletor','letra']
bpy.ops.wm.read_factory_settings(use_empty=True);ob=[]
for i,p in enumerate(PEC):
  p['atlas']=p['uv'] is not None and (p['mat'] in GR and p['nome']!='persiana' or p['nome'] in NM)
  me=bpy.data.meshes.new(f'{i}');me.from_pydata(p['V'].tolist(),[],p['F'].tolist());me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.set_sharp_from_angle(angle=np.radians(p['ang']))
  o=bpy.data.objects.new(f'{i}',me);bpy.context.collection.objects.link(o)
  l=me.uv_layers.new(name='u');
  if p['atlas']:l.uv.foreach_set('vector',(p['uv'][p['F'].ravel()]*p['dens']*[1,1]).ravel().astype('f4'))
  m=o.modifiers.new('w','WEIGHTED_NORMAL');m.keep_sharp=True;ob.append(o)
at=[o for o,p in zip(ob,PEC) if p['atlas']]
# encaixe
bpy.ops.object.select_all(action='DESELECT')
for o in at:o.select_set(True)
bpy.context.view_layer.objects.active=at[0]
# espelhar uv para o texto e o relevo ficarem no mesmo sentido não é preciso: a pintura é por posição
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.select_all(action='SELECT')
bpy.ops.uv.pack_islands(rotate=True,scale=True,margin_method='FRACTION',margin=.0022,shape_method='CONCAVE',udim_source='CLOSEST_UDIM')
bpy.ops.object.mode_set(mode='OBJECT');print('pack',time.time()-t0)
# faixa reservada no topo do atlas para as amostras de material: comprime v em 0..(1-F)
FX=36/2048
dg=bpy.context.evaluated_depsgraph_get();P=[];N=[];U=[];M=[];I=[]
for i,(o,p) in enumerate(zip(ob,PEC)):
  e=o.evaluated_get(dg);me=e.to_mesh();n=len(me.loops);assert len(me.polygons)==len(p['F'])
  vi=np.empty(n,'i4');me.loops.foreach_get('vertex_index',vi);co=np.empty(len(me.vertices)*3,'f4');me.vertices.foreach_get('co',co);co=co.reshape(-1,3)
  no=np.empty(n*3,'f4');me.corner_normals.foreach_get('vector',no);uv=np.empty(n*2,'f4');me.uv_layers['u'].uv.foreach_get('vector',uv);uv=uv.reshape(-1,2)
  if p['atlas']:uv[:,1]=uv[:,1]*(1-FX);uv[:,0]*=(1-FX)
  else:
    k=MATS.index(p['mat']);uv=np.tile([[(k+.5)/len(MATS)*.95+.01,1-FX/2]],(n,1)).astype('f4')
  P.append(co[vi]);N.append(no.reshape(-1,3));U.append(uv);M.append(np.full(n//3,MATS.index(p['mat'])));I.append(np.full(n//3,i));e.to_mesh_clear()
P=np.vstack(P);N=np.vstack(N);U=np.vstack(U);M=np.concatenate(M);I=np.concatenate(I)
# sombra de contato por vértice (raios) para as peças miúdas; o atlas ganha a dele por pixel
at_=np.array([p['atlas'] for p in PEC]);vidro=np.isin(M,[MATS.index('vidro'),MATS.index('lente')])
tr=P.reshape(-1,3,3)[~vidro];bv=BVHTree.FromPolygons(tr.reshape(-1,3).tolist(),np.arange(len(tr)*3).reshape(-1,3).tolist())
rng=np.random.default_rng(3);
def raios(pn,nr=40,mx=.55):
  k=np.arange(nr)+.5;ph=np.pi*(1+5**.5)*k;z=np.sqrt(1-k/nr);r=np.sqrt(1-z*z);D=np.c_[r*np.cos(ph),r*np.sin(ph),z];o=np.empty(len(pn))
  for i,(a,b,c,x,y,w) in enumerate(pn.tolist()):
    n=Vector((x,y,w));n.normalize();t=n.orthogonal().normalized();b2=n.cross(t);p=Vector((a,b,c))+n*.0025;s=0.
    for dx,dy,dz in D.tolist():
      h=bv.ray_cast(p,t*dx+b2*dy+n*dz,mx)
      s+=1. if h[0] is None else min(1,h[3]/mx)**.7*.9
    o[i]=s/nr
  return o
fora=~at_[np.repeat(I,3)]&~np.repeat(vidro,3);key=np.round(np.c_[P,N*.5][fora],3);u,inv=np.unique(key,axis=0,return_inverse=True);inv=inv.ravel()
u2=u.copy();u2[:,3:]*=2;ao=np.ones(len(P));ao[fora]=raios(u2,28)[inv];print('ao vertices',len(u),time.time()-t0)
np.savez('malha.npz',P=P,N=N,U=U,M=M,I=I,ao=ao,atlas=at_,mats=MATS,nomes=[p['nome'] for p in PEC],mole=np.array([p.get('mole',0) for p in PEC]))
# sombra por pixel em 1024 no Cycles
sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=220;w=bpy.data.worlds.new('w');sc.world=w;w.light_settings.distance=.6
me=bpy.data.meshes.new('J');me.from_pydata(P.tolist(),[],np.arange(len(P)).reshape(-1,3).tolist());l=me.uv_layers.new(name='u');l.uv.foreach_set('vector',U.ravel().astype('f4'));me.normals_split_custom_set(N.tolist())
for o in ob:bpy.data.objects.remove(o)
o=bpy.data.objects.new('J',me);bpy.context.collection.objects.link(o)
mA=bpy.data.materials.new('a');mA.use_nodes=True;im=bpy.data.images.new('ao',1024,1024,float_buffer=True);nd=mA.node_tree.nodes.new('ShaderNodeTexImage');nd.image=im;mA.node_tree.nodes.active=nd;me.materials.append(mA)
mV=bpy.data.materials.new('v');mV.use_nodes=True;nv=mV.node_tree;nv.nodes.clear();tpp=nv.nodes.new('ShaderNodeBsdfTransparent');out=nv.nodes.new('ShaderNodeOutputMaterial');nv.links.new(tpp.outputs[0],out.inputs[0]);i2=bpy.data.images.new('lixo',8,8);nd2=nv.nodes.new('ShaderNodeTexImage');nd2.image=i2;nv.nodes.active=nd2;me.materials.append(mV)
me.polygons.foreach_set('material_index',vidro.astype('i4'))
o.select_set(True);bpy.context.view_layer.objects.active=o;sc.render.bake.margin=6;bpy.ops.object.bake(type='AO');a=np.empty(1024*1024*4,'f4');im.pixels.foreach_get(a);np.save('ao.npy',a.reshape(1024,1024,4)[...,0]);print('ao pixel',time.time()-t0)
