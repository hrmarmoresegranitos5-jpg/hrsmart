import numpy as np,json,struct,io,gzip,base64,sys
from PIL import Image
D=np.load('malha.npz');P,N,U,M,I,ao=[D[k] for k in('P','N','U','M','I','ao')];MATS=list(D['mats']);mole=D['mole'][I]
vid=np.isin(M,[MATS.index('vidro'),MATS.index('lente')]);S=2.8
def prim(sel,vidro):
  k=np.repeat(sel,3);p=np.round(P[k]/S*32767).astype('i2');n=np.round(N[k]/np.maximum(np.linalg.norm(N[k],axis=1,keepdims=True),1e-6)*127).astype('i1')
  u=np.round(np.clip(np.c_[U[k,0],1-U[k,1]],0,1)*65535).astype('u2');c=np.round(np.clip(ao[k],0,1)**1.1*225+30).astype('u1');c[(c>126)&(c<130)]=131
  if vidro:c[:]=255
  c[np.repeat(mole[sel],3)>0]=128
  A=np.c_[p.astype('i4'),n.astype('i4'),u.astype('i4'),c.astype('i4')];q,inv=np.unique(A,axis=0,return_inverse=True);inv=inv.ravel()
  # ordem de uso, melhor para a placa de vídeo
  _,pri=np.unique(inv,return_index=True);o=np.argsort(pri);r=np.empty(len(o),'i4');r[o]=np.arange(len(o));return q[o],r[inv]
def glb(cor,saida):
  bio=io.BytesIO();Image.open(cor).save(bio,'WEBP',quality=88,method=6);bv=[];ac=[];B=b''
  def poe(b,st=None):
    nonlocal B;B+=b'\0'*(-len(B)%4);v={'buffer':0,'byteOffset':len(B),'byteLength':len(b)}
    if st:v['byteStride']=st
    B+=b;bv.append(v);return len(bv)-1
  pr=[]
  for sel,v,mt in((vid,1,0),(~vid,0,1)):
    q,ix=prim(sel,v);n=len(q);z=np.zeros((n,1));a={}
    def acc(arr,dt,ct,ty,**k):ac.append({'bufferView':poe(arr.astype(dt).tobytes(),k.pop('st',None)),'componentType':ct,'count':len(arr),'type':ty,**k});return len(ac)-1
    a['POSITION']=acc(np.c_[q[:,:3],z],'i2',5122,'VEC3',st=8,normalized=True,min=[int(t) for t in q[:,:3].min(0)],max=[int(t) for t in q[:,:3].max(0)]);a['NORMAL']=acc(np.c_[q[:,3:6],z],'i1',5120,'VEC3',st=4,normalized=True);a['TEXCOORD_0']=acc(q[:,6:8],'u2',5123,'VEC2',normalized=True)
    c=q[:,8:9];a['COLOR_0']=acc(np.c_[c,c,c,z+255],'u1',5121,'VEC4',normalized=True)
    big=n>65535;ac.append({'bufferView':poe(ix.astype('u4' if big else 'u2').tobytes()),'componentType':5125 if big else 5123,'count':len(ix),'type':'SCALAR'});pr.append({'attributes':a,'indices':len(ac)-1,'material':mt});print('vert',n,'tri',len(ix)//3)
  im=poe(bio.getvalue())
  j={'asset':{'version':'2.0','generator':'HR Smart Jagunco'},'extensionsUsed':['EXT_texture_webp','KHR_mesh_quantization'],'extensionsRequired':['KHR_mesh_quantization'],'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'name':'base','mesh':0,'scale':[S]*3}],'meshes':[{'name':'base','primitives':pr}],
   'materials':[{'name':'vidro','pbrMetallicRoughness':{'baseColorFactor':[.05,.08,.1,1]}},{'name':'geral','pbrMetallicRoughness':{'baseColorTexture':{'index':0}}}],'textures':[{'extensions':{'EXT_texture_webp':{'source':0}}}],'images':[{'mimeType':'image/webp','bufferView':im}],'accessors':ac,'bufferViews':bv,'buffers':[{'byteLength':len(B)+(-len(B)%4)}]}
  B+=b'\0'*(-len(B)%4);J=json.dumps(j,separators=(',',':')).encode();J+=b' '*(-len(J)%4);g=struct.pack('<III',0x46546C67,2,28+len(J)+len(B))+struct.pack('<II',len(J),0x4E4F534A)+J+struct.pack('<II',len(B),0x004E4942)+B
  open('nova.glb','wb').write(g);open(saida,'w').write('"~'+base64.b64encode(gzip.compress(g,9)).decode()+'"')
if __name__=='__main__':
  X=sys.argv[1];glb('cor303.png',X+'/modelos/veiculo_r303.json');Image.open('px.png').save(X+'/arte/r303-px.webp',quality=90,method=6)
  import os
  for n in(301,315):Image.open(f'cor{n}.png').save(X+f'/arte/r{n}-cor.webp',quality=86,method=6)
  for f in('modelos/veiculo_r303.json','arte/r303-px.webp','arte/r301-cor.webp','arte/r315-cor.webp'):print(f,os.path.getsize(X+'/'+f)//1024,'KB')
