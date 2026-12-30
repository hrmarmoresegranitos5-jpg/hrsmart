import numpy as np,cv2,ctypes,pickle,sys,json,struct,io,gzip,base64
from PIL import Image,ImageDraw,ImageFont
MT,O=pickle.load(open('roda.pkl','rb'));W=1280;LUG={'roda':(0.,0.,.695),'rodal':(.70,0.,.298)}
L=ctypes.CDLL('./ras.so');f=lambda a:np.ascontiguousarray(a).ctypes.data_as(ctypes.c_void_p)
cor=np.zeros((W,W,3),'f4');px=np.dstack([np.full((W,W),.5),np.full((W,W),.5),np.full((W,W),.4)]).astype('f4');VV=np.zeros((W,W),bool)
G=np.random.default_rng(4).random((48,48,48)).astype('f4')
from scipy.ndimage import map_coordinates
def nz(p,e,o=3):
  r=0;a=1;t=0
  for k in range(o):q=p*e*2**k+7;r=r+a*map_coordinates(G,[q[:,0]%47,q[:,1]%47,q[:,2]%47],order=1,mode='wrap');t+=a;a*=.55
  return r/t
# letreiro do flanco, em polar (meia volta)
PM=2200;TL=Image.new('L',(int(np.pi*.40*PM),int(.20*PM)),0)
def let(t,cx,r,alt,fo,esp=0):
  ft=ImageFont.truetype(fo,400);x=0;S=Image.new('L',(6000,560),0);d=ImageDraw.Draw(S);b=ft.getbbox('H')
  for c in t:d.text((x,60-b[1]),c,font=ft,fill=255);x+=ft.getlength(c)+esp
  k=alt*PM/(b[3]-b[1]);S=S.crop((0,0,int(x)+10,560)).resize((int((x+10)*k),int(560*k)),Image.LANCZOS)
  # raio cresce para fora: topo da letra para fora
  TL.paste(S,(int(cx*TL.width-S.width/2),int((.46-r)*PM-(60+(b[3]-b[1])/2)*k)),S)
let('SERTÃO',.50,.375,.047,'bo.ttf',16);let('MUD TERRAIN',.50,.302,.014,'bc800.ttf',30);let('37x12.50 R17',.14,.330,.016,'bc700.ttf',14);let('HR SMART',.86,.330,.017,'bc800.ttf',20)
TA=np.asarray(TL).astype('f4')/255
RES={}
for nome,o in O.items():
  ox,oy,s=LUG[nome];U=o['U'].astype('f4').copy();U[:,1]=1-U[:,1];U=U*s+[ox,oy];o['T']=U.copy();R=np.c_[U[:,0],1-U[:,1]].astype('f4');k=o['pri'];k3=np.repeat(k,3)
  pos=np.zeros((W*W,3),'f4');nor=np.zeros((W*W,3),'f4');ida=np.full(W*W,-1,'i4');i=np.arange(k.sum()).astype('i4');L.ras(f(R[k3]),f(o['P'][k3].astype('f4')),f(o['N'][k3].astype('f4')),f(i),len(i),W,f(pos),f(nor),f(ida));V=ida>=0
  p=pos[V];n=nor[V];n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;m=o['M'][k][ida[V]];nm=np.array(o['nomes'])[o['I'][k][ida[V]]];r=np.hypot(p[:,1],p[:,2])
  sz=int(round(s*W));A=cv2.resize(cv2.GaussianBlur(o['ao'],(0,0),.7),(sz,sz),interpolation=cv2.INTER_CUBIC);AO=np.ones((W,W),'f4');y0,x0=int(round(oy*W)),int(round(ox*W));A=A[:W-y0,:W-x0];AO[y0:y0+A.shape[0],x0:x0+A.shape[1]]=A;ao=np.clip(AO.ravel()[V],0,1)
  a=nz(p,9);b=nz(p,60);c=np.zeros((len(p),3));rr=np.zeros(len(p));me=np.zeros(len(p));h=np.zeros(len(p))
  bo=m==0;c[bo]=np.array([.125,.120,.115])*(1+.30*(b[bo,None]-.5));rr[bo]=.88;h[bo]=(b[bo]-.5)*.0009
  # flanco: letras em relevo gastas, nervuras
  fl=np.isin(nm,['flanco']);t=np.arctan2(p[:,2],p[:,1])%np.pi
  u=(1-t/np.pi)*TA.shape[1];v=(.46-r)*PM
  le=cv2.remap(np.pad(TA,((2,2),(2,2))),np.pad((u+2).astype('f4'),(0,-len(u)%4096)).reshape(-1,4096),np.pad((v+2).astype('f4'),(0,-len(v)%4096)).reshape(-1,4096),cv2.INTER_LINEAR).ravel()[:len(u)]*fl
  c=c*(1-le[:,None]*.80)+np.array([.70,.68,.64])*le[:,None]*.80*(.75+.5*(a[:,None]-.3));h+=le*.0016
  nerv=(np.isin(nm,['flanco','flancod'])&(np.abs(r-.255)<.010));h+=nerv*.0009*(np.sin(r*2*np.pi/.005)>0)
  ga=np.isin(nm,['banda']);h+=ga*.0
  for q,(cc,ru,mm) in {1:((.60,.61,.63),.40,0),2:((.17,.172,.18),.60,0),3:((.80,.80,.80),.34,1),4:((.62,.62,.62),.36,1)}.items():
    w=m==q;c[w]=np.array(cc)*(1+.10*(b[w,None]-.5));rr[w]=ru+.10*(a[w]-.5);me[w]=mm
  # raio: lateral escura e face usinada clara
  ra=np.isin(nm,['raio','garfo','cubo']);fa=np.clip((n[:,0]-.80)/.15,0,1);c=np.where(ra[:,None],c*(.42+.58*fa[:,None]),c)
  # poeira nos sulcos e cantos
  po=np.array([.50,.335,.225]);d=np.clip((.86-ao)/.6,0,1)*.62*(.5+a)+bo*.13*(.4+1.3*a);d=np.clip(d,0,.62);c=c*(1-d[:,None])+po*d[:,None];rr=rr*(1-d)+.93*d;me=np.where(d>.34,0,me)
  c*=(.22+.78*ao**1.1)[:,None]
  cor.reshape(-1,3)[V]=np.clip(c,0,1);px.reshape(-1,3)[V,2]=np.clip(rr,.04,1)*.45+.5*(me>.5);Hh=np.zeros(W*W,'f4');Hh[V]=h;Hh=Hh.reshape(W,W);v2=V.reshape(W,W)
  T3=o['T'][k3].reshape(-1,3,2);P3=o['P'][k3].reshape(-1,3,3);e1=T3[:,1]-T3[:,0];e2=T3[:,2]-T3[:,0];au=np.abs(e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0]);aw=np.linalg.norm(np.cross(P3[:,1]-P3[:,0],P3[:,2]-P3[:,0]),axis=1);den=W*np.sqrt(au/np.maximum(aw,1e-12));D=np.zeros(W*W,'f4');D[V]=den[ida[V]];D=D.reshape(W,W);print(nome,'px/m',np.median(den))
  gx=np.zeros_like(Hh);gy=np.zeros_like(Hh);gx[:,1:-1]=(Hh[:,2:]-Hh[:,:-2])/2*(v2[:,2:]&v2[:,:-2]);gy[1:-1]=(Hh[2:]-Hh[:-2])/2*(v2[2:]&v2[:-2]);px[...,0]=np.where(v2,np.clip(-gx*D,-.7,.7)*.5+.5,px[...,0]);px[...,1]=np.where(v2,np.clip(-gy*D,-.7,.7)*.5+.5,px[...,1]);VV|=v2
def dil(im):
  a=(im*255+.5).astype('u1');m=VV.copy();k=np.ones((3,3),'u1')
  for _ in range(6):nb=cv2.dilate(a*m[...,None].astype('u1'),k);nv=cv2.dilate(m.astype('u1'),k).astype(bool)&~m;a[nv]=nb[nv];m|=nv
  return a
C,X=dil(cor),dil(px);Image.fromarray(C).save('roda_cor.png');Image.fromarray(X).save('roda_px.png')
S=.6;bv=[];ac=[];B=b'';pr=[];me=[]
def poe(b,st=None):
  global B;B+=b'\0'*(-len(B)%4);v={'buffer':0,'byteOffset':len(B),'byteLength':len(b)}
  if st:v['byteStride']=st
  B+=b;bv.append(v);return len(bv)-1
def acc(arr,dt,ct,ty,st=None,**k):ac.append({'bufferView':poe(arr.astype(dt).tobytes(),st),'componentType':ct,'count':len(arr),'type':ty,**k});return len(ac)-1
for nome,o in O.items():
  p=np.round(o['P']/S*32767);n=np.round(o['N']/np.linalg.norm(o['N'],axis=1,keepdims=True)*127);u=np.round(np.clip(o['T'],0,1)*65535);q,ix=np.unique(np.c_[p,n,u].astype('i4'),axis=0,return_inverse=True);ix=ix.ravel();_,fi=np.unique(ix,return_index=True);od=np.argsort(fi);r=np.empty(len(od),'i4');r[od]=np.arange(len(od));q=q[od];ix=r[ix];z=np.zeros((len(q),1))
  a={'POSITION':acc(np.c_[q[:,:3],z],'i2',5122,'VEC3',8,normalized=True,min=[int(t) for t in q[:,:3].min(0)],max=[int(t) for t in q[:,:3].max(0)]),'NORMAL':acc(np.c_[q[:,3:6],z],'i1',5120,'VEC3',4,normalized=True),'TEXCOORD_0':acc(q[:,6:],'u2',5123,'VEC2',normalized=True),'COLOR_0':acc(np.full((len(q),4),255),'u1',5121,'VEC4',normalized=True)}
  ac.append({'bufferView':poe(ix.astype('u2').tobytes()),'componentType':5123,'count':len(ix),'type':'SCALAR'});me.append({'name':nome,'primitives':[{'attributes':a,'indices':len(ac)-1,'material':1}]});print(nome,'vert',len(q),'tri',len(ix)//3)
bio=io.BytesIO();Image.fromarray(C).save(bio,'WEBP',quality=88,method=6);im=poe(bio.getvalue())
j={'asset':{'version':'2.0','generator':'HR Smart roda'},'extensionsUsed':['EXT_texture_webp','KHR_mesh_quantization'],'extensionsRequired':['KHR_mesh_quantization'],'scene':0,'scenes':[{'nodes':[0,1]}],'nodes':[{'name':k,'mesh':i,'scale':[S]*3} for i,k in enumerate(O)],'meshes':me,'materials':[{'name':'vidro','pbrMetallicRoughness':{'baseColorFactor':[.05,.08,.1,1]}},{'name':'geral','pbrMetallicRoughness':{'baseColorTexture':{'index':0}}}],'textures':[{'extensions':{'EXT_texture_webp':{'source':0}}}],'images':[{'mimeType':'image/webp','bufferView':im}],'accessors':ac,'bufferViews':bv}
B+=b'\0'*(-len(B)%4);j['buffers']=[{'byteLength':len(B)}];J=json.dumps(j,separators=(',',':')).encode();J+=b' '*(-len(J)%4);g=struct.pack('<III',0x46546C67,2,28+len(J)+len(B))+struct.pack('<II',len(J),0x4E4F534A)+J+struct.pack('<II',len(B),0x004E4942)+B
D=sys.argv[1];open(D+'/modelos/veiculo_rr303.json','w').write('"~'+base64.b64encode(gzip.compress(g,9)).decode()+'"');Image.fromarray(X).save(D+'/arte/r303-roda-px.webp',quality=90,method=6)
