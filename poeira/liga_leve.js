// Adversários leves: de longe a lataria e o piloto viram uma peça só, de 3 mil triângulos (veiculo_lpickup, lbuggy, lutv, lmoto, lquad); de perto entra a lataria inteira com roda mais leve.
// v2: a sombra do carro do jogador sai da mesma peça leve (o desenho dele não muda). Volta à sombra inteira com porta aberta ou piloto fora.
// v3: na câmera de fora o carro do jogador usa a roda leve (3.200 triângulos em vez de 6.700); a menos de 4,6 m da câmera, na batida e no Ultra volta a completa.
// Aproveita o detalheRival do jogo: quando ele desliga a sombra do adversário distante, a peça leve entra.
// Carregar DEPOIS de liga_utv4.js e liga_quad4.js e ANTES de jogo.js. Sem os arquivos dos modelos não muda nada.
{for(const m of['pickup','buggy','utv','moto','quad'])MODELOS['veiculo_l'+m]='modelos/veiculo_l'+m+'.json';
 const maquina0=maquina,rodas=new WeakMap(),far={},BASE={moto:'moto4',quad:'quad4'};
 // a roda leve ganha a mesma escala, o mesmo lado e a mesma cor de aro da roda inteira
 const rodaDe=(cheia,mod)=>{let r=rodas.get(cheia);if(r)return r;const b=Glb.no(BASE[mod]||'roda303','roda','#fff','#fff'),A=b?.attributes.position,F=cheia.attributes.position;if(!A||A.count!=F.count)return null;
  const s=['getX','getY','getZ'].map(g=>{let a=0,c=0;for(let i=0;i<A.count;i+=7){const x=A[g](i);a+=x*F[g](i);c+=x*x}return a/c});let R=0;for(let i=0;i<A.count;i++)R=Math.max(R,Math.hypot(A.getY(i),A.getZ(i)));
  const cb=b.attributes.color,cf=cheia.attributes.color,t=['getX','getY','getZ'].map(g=>{let a=0,c=0;for(let i=0;i<A.count;i++)if(Math.hypot(A.getY(i),A.getZ(i))<R*.5){a+=cf[g](i);c+=cb[g](i)}return c?a/c:1});
  r=['roda','rodal'].map(n=>{const g=Glb.no('l'+mod,n,'#fff','#fff'),P=g.attributes.position,C=g.attributes.color;for(let i=0;i<P.count;i++)if(Math.hypot(P.getY(i),P.getZ(i))<R*.545)C.setXYZ(i,C.getX(i)*t[0],C.getY(i)*t[1],C.getZ(i)*t[2]);if(s[0]<0&&s[2]<0)g.rotateY(Math.PI);g.scale(...s.map(Math.abs));return g});rodas.set(cheia,r);return r};
 // peça que só existe na sombra: no desenho normal ela tem zero triângulo
 const matS=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}),GS={},WS=new WeakMap();
 const soSombra=g=>{const m=new THREE.Mesh(g,matS);g.setDrawRange(0,0);m.sLeve=1;m.onBeforeShadow=()=>g.setDrawRange(0,1/0);m.onAfterShadow=()=>g.setDrawRange(0,0);return m};
 // tira vidro (deixa a luz passar) e, na moto e no quadriciclo, o piloto, que continua com a sombra dele; encolhe 2 cm para não manchar a pintura
 // pinturas novas: ponto branco onde mora a cor chapada de piloto e peças pequenas (px em 1024)
 const BR=window.BR_={277:[630,105],225:[401,53],201:[202,83],206:[429,88],205:[79,54],278:[681,55],100:[229,34],101:[417,55],107:[890,50]};
 const forma=(g0,semPil,enc,br)=>{const g=new THREE.BufferGeometry(),P=g0.attributes.position,N=g0.attributes.normal,U=g0.attributes.uv,C=g0.attributes.color,I=g0.index,n=I?I.count:P.count,q=new Float32Array(P.count*3),ix=[];
  for(let i=0;i<P.count;i++){q[i*3]=P.getX(i)-N.getX(i)*enc;q[i*3+1]=P.getY(i)-N.getY(i)*enc;q[i*3+2]=P.getZ(i)-N.getZ(i)*enc}
  for(let i=0;i<n;i+=3){const a=I?I.getX(i):i,u=U.getX(a)*1024,v=U.getY(a)*1024;if(Math.abs(u-448)<1&&Math.abs(v-816)<1&&C.getX(a)<.03)continue;if(semPil&&(Math.abs(u-528)<1&&Math.abs(v-672)<1||br&&Math.abs(u-br[0])<1&&Math.abs(v-br[1])<1))continue;ix.push(a,I?I.getX(i+1):i+1,I?I.getX(i+2):i+2)}
  g.setAttribute('position',new THREE.BufferAttribute(q,3));g.setIndex(ix);g.computeBoundingSphere();return g};
 let meu=null;
 const poeSombra=(o,p)=>{const k=p.mod+p.num,aberto=p.mod=='moto'||p.mod=='quad';if(!GS[k]){const L=Glb.no('l'+p.mod,'c'+p.num,'#fff','#fff');if(!L)return;GS[k]=forma(L,aberto,.02,BR[p.num])}
  const S=[soSombra(GS[k])],gr=new Set(),pil=new Set();o.corpo.add(S[0]);const RD=[];for(const r of o.rodas){const g=rodaDe(r.w.geometry,p.mod);if(!g)continue;RD.push([r.w,r.w.geometry,g[0]]);let f=WS.get(g[1]);if(!f)WS.set(g[1],f=forma(g[1],0,.005));const m=soSombra(f);r.w.add(m);S.push(m);r.w.traverse(e=>e!==m&&gr.add(e))}
  const semR=S.length<5&&S.length<o.rodas.length+1;if(aberto&&o.piloto)o.piloto.g.traverse(e=>pil.add(e));
  const cheias=new Set();let leve=null,cont=0;
  // roda: troca só quando a câmera muda de lugar; se outra peça do jogo pôs uma roda diferente, não mexe
  let rl=0;const V=new THREE.Vector3(),roda_=cam=>{if(!cam||!RD.length)return;const d=o.g.getWorldPosition(V).distanceTo(cam.position),l=d>(rl?4.6:5.2)&&(window.GRAF?.nivel||0)<5&&!window.JOGO?.AC?1:0;if(l===rl)return;rl=l;for(const[w,c,v]of RD)if(w.geometry===(l?c:v))w.geometry=l?v:c};
  const ve=cam=>{roda_(cam);const fora=[o.piloto,...o.gente||[]].some(t=>t&&!t.g.visible)||(o.portas||[]).some(t=>Math.abs(t.g.rotation.y)>.12),l=!fora;
   if(l&&(leve!==l||cont++%20==0))o.g.traverse(e=>{if(e.castShadow&&!e.sLeve&&!pil.has(e)&&!(semR&&gr.has(e))){cheias.add(e);e.castShadow=false}});
   if(!l&&leve!==l)for(const e of cheias)e.castShadow=true;if(leve!==l){leve=l;for(const m of S)m.castShadow=l}};
  o.sombraLeve=S;meu={o,ve}};
 // antes de cada quadro confere se a sombra leve ainda vale
 addEventListener('load',()=>{const a0=animaMaq;animaMaq=function(o,...a){const r=a0(o,...a);if(meu&&o===meu.o){let c=o.g;while(c.parent)c=c.parent;if(c.isScene&&!c.sLeve_){c.sLeve_=1;const b0=c.onBeforeRender;c.onBeforeRender=function(...x){b0?.apply(this,x);if(meu.o.g.parent)meu.ve(x[2])}}}return r}});
 maquina=function(p,minha){const o=maquina0(p,minha);if(minha&&o.t303&&Glb.tem('l'+p.mod)){poeSombra(o,p);return o}if(minha||!o.t303||!Glb.tem('l'+p.mod)||BR[p.num]&&!(Glb.tem((p.mod=='quad'?'nq':'n')+p.num)&&Glb.tem('rr277')))return o;const k=p.mod+p.num,L=far[k]||(far[k]=Glb.no('l'+p.mod,'c'+p.num,'#fff','#fff'));if(!L)return o;
  for(const r of o.rodas){const g=rodaDe(r.w.geometry,p.mod);if(g){r.w.geometry=g[0];r.leve=[g[1],r.w.material]}}
  const b=o.corpo.children[0],rod=new Set();for(const r of o.rodas)r.w.traverse(e=>rod.add(e));let sombra=b.castShadow,longe=false,pert_=b.geometry;
  const troca=l=>{if(l===longe)return;longe=l;if(l){pert_=b.geometry;b.geometry=L}else b.geometry=pert_;o.g.traverse(e=>{if(e.isMesh&&e!==b&&!rod.has(e)&&e.geometry.type!='PlaneGeometry'){if(l){e.lay_=e.layers.mask;e.layers.mask=0}else if(e.lay_!=null){e.layers.mask=e.lay_;e.lay_=null}}})};
  Object.defineProperty(b,'castShadow',{configurable:true,enumerable:true,get:()=>sombra,set:v=>{sombra=v;troca(!v)}});return o}}
