// Cenário que não "carrega na cara": cada planta, pedra, bicho e pessoa escolhe sozinho o desenho pela distância até a câmera, troca longe e aos poucos.
// Antes o jogo trocava um trecho inteiro de 40 m de uma vez, a 20-80 m do carro. Também apaga devagar a beirada da sombra e não desenha o que está atrás da câmera.
// v2: não desenha lote vazio nem peça de reserva escondida (torrão de raiz, lasca) e o povo que corre usa o desenho leve de longe.
// Carregar DEPOIS de modelos3d.js e ANTES de jogo.js. Usa window.CENA, window.JOGO (TP, pedaco, J, est, cam) e window.NIVEL. Precisa do modelo veiculo_longe; sem ele continua como era.
{MODELOS.veiculo_longe='modelos/veiculo_longe.json';
 // beirada da sombra some aos poucos em vez de aparecer de repente na frente do carro
 {const k='shadowmap_pars_fragment',s=THREE.ShaderChunk[k],m=s.match(/float getShadow\s*\([^)]*\)\s*\{/);if(m){const i=s.lastIndexOf('return shadow;')>0?s.lastIndexOf('return shadow;',s.indexOf('vec2 cubeToUV')>0?s.indexOf('vec2 cubeToUV'):s.length):-1;if(i>0)THREE.ShaderChunk[k]=s.slice(0,i)+'{vec2 bq_=abs(shadowCoord.xy-.5)*2.;shadow=mix(shadow,1.,smoothstep(.78,.98,max(bq_.x,bq_.y)));}'+s.slice(i)}}
 const CH=40,LG=12,FIM=436,ART={},PESADO=/^(vaca|cabra|galinhas)/,GENTE=/^gente/;
 // distância em que cada tipo passa do inteiro para o do meio e do meio para o de longe: [celular, qualidade alta]
 const faixa=(k,tri,alt)=>GENTE.test(k)?[[17,17],[64,64]]:/^(mandacaru|xique)$/.test(k)?[[17,60],[44,120]]:/^(vaca|cabra)/.test(k)?[[18,70],[46,150]]:/^pedra/.test(k)?[[22,75],[58,150]]:/^(moto|pick)/.test(k)?[[18,70],[50,150]]:/^(tenda|carreta)/.test(k)?[[16,80],[62,170]]:/^(casaVar|igreja)/.test(k)?[[42,120],[90,210]]:/^casa|^(capela|escola|taipa|curral)$/.test(k)?[[85,85],[150,150]]:tri<40?[[115,115],[130,130]]:alt>3?[[74,74],[108,108]]:[[56,56],[84,84]];
 // miudeza: some crescendo do chão, tão pequena na tela que não se nota
 const ate=k=>/^seixo|^folhico/.test(k)?135:/^(relva|frade|macambira|galhoc|fita)/.test(k)?300:/^(tufo|capim)/.test(k)?340:FIM;
 const veste=m=>{if(m.hz_)return;m.hz_=1;const c0=m.onBeforeCompile,k0=m.customProgramCacheKey(),corta=m.alphaTest>0;m.onBeforeCompile=(s,r)=>{c0?.call(m,s,r);
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n#ifdef USE_INSTANCING\nattribute vec3 hz;varying vec2 vHz_;\n#endif').replace('#include <project_vertex>',`#ifdef USE_INSTANCING
{float d_=distance(cameraPosition.xz,instanceMatrix[3].xz);vHz_=vec2(hz.x>0.?clamp((d_-hz.x)/${LG}.,0.,1.):1.,hz.y>0.?clamp((d_-hz.y)/${LG}.,0.,1.):0.);if(hz.z>0.)transformed*=clamp((hz.z-d_)/(hz.z*.13),0.,1.);}
#endif
#include <project_vertex>`);
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n#ifdef USE_INSTANCING\nvarying vec2 vHz_;\n#endif').replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
#ifdef USE_INSTANCING
if(vHz_.x<1.||vHz_.y>0.){float n_=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));if(n_>=vHz_.x||n_<vHz_.y)discard;}
#endif`)};m.customProgramCacheKey=()=>k0+'|hz';m.needsUpdate=true};
 // o InstancedMesh ganha uma geometria só dele (as medidas são divididas com a original) com as três distâncias
 const poeHz=(i,a,b,c)=>{let g=i.geometry;if(!g.hz_){const n=new THREE.BufferGeometry();for(const k in g.attributes)n.setAttribute(k,g.attributes[k]);n.index=g.index;n.boundingSphere=g.boundingSphere;n.boundingBox=g.boundingBox;n.setAttribute('hz',new THREE.InstancedBufferAttribute(new Float32Array(3),3,false,1e9));n.hz_=1;i.geometry=g=n;veste(i.material)}const h=g.attributes.hz,v=h.array;if(v[0]!=a||v[1]!=b||v[2]!=c){v[0]=a;v[1]=b;v[2]=c;h.needsUpdate=true}};
 const tris=g=>(g.index?g.index.count:g.attributes.position.count)/3;
 // peças do meio e de longe: malha própria, material da peça inteira
 const extra=(TP,k,suf,no,cap)=>{const g=Glb.no('longe',k+no,'#fff','#fff');if(!g)return;const T=TP[k],G=T.i.geometry;for(const a of['braco','bal'])if(G.attributes[a]&&!g.attributes[a]){const n=g.attributes.position.count,q=new Float32Array(n);if(a=='bal'){G.computeBoundingBox();const h=G.boundingBox.max.y,f=Math.max(...G.attributes.bal.array),p=g.attributes.position;for(let i=0;i<n;i++)q[i]=Math.min(1,Math.max(0,(p.getY(i)/h-.15)*1.1))*f}g.setAttribute(a,new THREE.BufferAttribute(q,1))}
  if(TP[k+suf]&&suf=='_'){TP[k+suf].i.geometry=g;TP[k+suf].i.material=T.i.material;return}
  const i=new THREE.InstancedMesh(g,T.i.material,cap);i.count=0;i.frustumCulled=false;i.castShadow=false;i.receiveShadow=true;i.instanceMatrix.setUsage(THREE.DynamicDrawUsage);T.i.parent.add(i);TP[k+suf]={i,cap};
  // quem tem peça do meio faz sombra com ela: mesma silhueta, muito menos peso
  if(suf=='~'&&(T.som0??T.i.castShadow)){const c=Math.min(cap,120),q=new THREE.InstancedMesh(g,T.i.material,c);q.count=0;q.frustumCulled=false;q.castShadow=true;q.instanceMatrix.setUsage(THREE.DynamicDrawUsage);if(T.i.customDepthMaterial)q.customDepthMaterial=T.i.customDepthMaterial;T.som0=false;T.i.castShadow=false;const S={i:q,cap:c,so:1,n:0};q.onBeforeShadow=()=>{q.count=S.n};q.onAfterShadow=()=>{q.count=0};T.i.parent.add(q);T.S_=S}};
 let TP,pronto=0,ux=1e9,uz=0,ua=9,ur=9,ug=0;const V=new THREE.Vector3(),mt=new THREE.Matrix4(),qt=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0),ps=new THREE.Vector3(),es=new THREE.Vector3(),memo=new WeakMap(),INFO={},ver=new Map();
 const mats=a=>{let m=memo.get(a);if(m&&m.n==a.length&&m.x==a[0]&&m.y==a[a.length-5]&&m.h==a[1])return m.m;const n=a.length/5,M=new Float32Array(n*16);for(let i=0,j=0;i<n;i++,j+=5){mt.compose(ps.set(a[j],a[j+1],a[j+2]),qt.setFromAxisAngle(up,a[j+3]),es.setScalar(a[j+4]));mt.toArray(M,i*16)}memo.set(a,{n:a.length,x:a[0],y:a[a.length-5],h:a[1],m:M});return M};
 const prepara=()=>{TP=JOGO.TP;if(!Glb.tem('longe')||!TP.vacaP||!TP.gente0)return;const cel=matchMedia('(pointer:coarse)').matches;
  for(const k of Object.keys(TP))if(!k.endsWith('_')){if(Glb.no('longe',k+'_3','#fff','#fff')){extra(TP,k,'~','_2',TP[k].cap);extra(TP,k,'_','_3',TP[k].cap)}else extra(TP,k,'~','_2',TP[k].cap)}
  // os de longe que não existiam no jogo (vaca, cabra, casaVar)
  for(const k of['vacaP','vacaM','cabraP','cabraN','casaVar'])if(TP[k]&&!TP[k+'_']){extra(TP,k,'_ ','_3',TP[k].cap)}
  for(const k in TP)poeHz(TP[k].i,0,0,0);
  pronto=1};
 // ---- o que o jogo desenhava à toa
 const some=(e,v)=>{if(!v){if(e.visible){e.visible=false;e.hzv_=1}}else if(e.hzv_){e.visible=true;e.hzv_=0}};
 let lotes=null,corre=null;
 const separa=()=>{const meus=new Set();for(const k in TP){meus.add(TP[k].i);if(TP[k].S_)meus.add(TP[k].S_.i)}lotes=[];corre=[];
  for(const e of CENA.children)if(e.isInstancedMesh&&!meus.has(e)&&!e.hz2_){const A=e.geometry.attributes;if(A.osso&&A.an2){// corredor: acha o corpo leve de mesma pessoa
    let k=-1;for(let i=0;i<16;i++){const g=TP['gente'+i]?.i.geometry;if(g&&(g.attributes.position===A.position||g.attributes.position.count==A.position.count&&g.attributes.position.array[1]==A.position.array[1]&&g.attributes.uv.array[0]==A.uv.array[0]&&g.attributes.uv.array[7]==A.uv.array[7]))k=i}
    const L=TP['gente'+k+'_']?.i.geometry;if(!L||!L.attributes.osso)continue;const g=new THREE.BufferGeometry();for(const a in A)if(A[a].isInstancedBufferAttribute){const q=new THREE.InstancedBufferAttribute(new Float32Array(A[a].array.length),A[a].itemSize);q.setUsage(THREE.DynamicDrawUsage);g.setAttribute(a,q)}else if(L.attributes[a])g.setAttribute(a,L.attributes[a]);else{g.vazio=1}
    if(g.vazio)continue;if(L.index)g.setIndex(L.index);const n=e.instanceMatrix.count,m=new THREE.InstancedMesh(g,e.material,n);m.hz2_=1;m.count=0;m.frustumCulled=false;m.castShadow=true;if(e.customDepthMaterial)m.customDepthMaterial=e.customDepthMaterial;m.receiveShadow=true;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);CENA.add(m);corre.push({e,m,v:-1})}
   else if(e.count>1&&tris(e.geometry)*e.count>1000)lotes.push(e)}};
 const limpa=cam=>{if(!lotes)separa();for(const k in TP){const T=TP[k];some(T.i,T.i.count>0);if(T.S_)some(T.S_.i,T.S_.n>0)}
  for(const e of lotes){const a=e.instanceMatrix.array;let v=0;for(let i=0,n=e.count*16;i<n;i+=16)if(a[i]||a[i+1]||a[i+2]||a[i+5]){v=1;break}some(e,v)}
  const cx=cam.position.x,cz=cam.position.z,D=(window.NIVEL&&NIVEL()>1?74:21)**2;
  for(const c of corre){const{e,m}=c,M=e.instanceMatrix;if(M.version==c.v)continue;const A=[],B=M.array,b=m.instanceMatrix.array;for(const k in e.geometry.attributes){const q=e.geometry.attributes[k];if(q.isInstancedBufferAttribute)A.push([q.array,m.geometry.attributes[k].array,q.itemSize])}
   let u=0,w=0;for(let i=0;i<e.count;i++){const o=i*16,x=B[o+12]-cx,z=B[o+14]-cz;if(x*x+z*z>D){for(let q=0;q<16;q++)b[w*16+q]=B[o+q];for(const[p,r,s]of A)for(let q=0;q<s;q++)r[w*s+q]=p[i*s+q];w++}else{if(u!=i){B.copyWithin(u*16,o,o+16);for(const[p,,s]of A)p.copyWithin(u*s,i*s,i*s+s)}u++}}
   e.count=u;m.count=w;M.needsUpdate=m.instanceMatrix.needsUpdate=true;for(const k in e.geometry.attributes){const q=e.geometry.attributes[k];if(q.isInstancedBufferAttribute)q.needsUpdate=m.geometry.attributes[k].needsUpdate=true}c.v=M.version;m.visible=w>0}};
 const enche=(cam)=>{const J=JOGO.J,al=window.NIVEL&&NIVEL()>1?1:0,cx=cam.position.x,cz=cam.position.z,e=cam.matrixWorld.elements,fx0=-e[8],fz0=-e[10],fl=Math.hypot(fx0,fz0)||1,fx=fx0/fl,fz=fz0/fl,c=Math.floor(J.s/CH);
  // meia abertura da câmera com folga: atrás disso só entra o que está perto (por causa da sombra)
  const ab=Math.min(3.1,Math.atan(Math.tan(cam.fov*Math.PI/360)*cam.aspect)+.38),co=fl<.3?-1:Math.cos(ab),ordem=[c];for(let q=1;q<=14;q++){ordem.push(c+q);if(q<7)ordem.push(c-q)}
  const usa=new Map(),jx=J.x,jz=J.z,sr=al?72:50,bota=(T,M,i,som)=>{let n=usa.get(T)||0;if(n>=T.cap){T.cheio_=1;return}const b=T.i.instanceMatrix.array,o=i*16;
   // quem faz sombra vai para o começo da lista
   if(som&&T.i.castShadow){const u=T.nz;if(u<n)b.copyWithin(n*16,u*16,u*16+16);for(let q=0;q<16;q++)b[u*16+q]=M[o+q];T.nz=u+1}else for(let q=0;q<16;q++)b[n*16+q]=M[o+q];usa.set(T,n+1)},zera=T=>{if(usa.has(T))return;usa.set(T,0);T.nz=0;if(T.S_)T.S_.n=0};
  for(const k in TP)if(TP[k].S_)TP[k].S_.n=0;
  for(const q of ordem){const p=JOGO.pedaco(q).p;for(const k in p){const a=p[k];if(!a||!a.length)continue;const T=TP[k];if(!T)continue;let I=INFO[k];if(!I||I.g!==T.i.geometry||I.al!=al){const g=T.i.geometry;if(!g.boundingBox)g.computeBoundingBox();const f=faixa(k,tris(g),g.boundingBox.max.y)[al],m=TP[k+'~'],l=TP[k+'_']||TP[k+'_ '],fi=ate(k);
     poeHz(T.i,0,m||l?f[0]:0,fi);if(m)poeHz(m.i,f[0],l?f[1]:0,fi);if(l)poeHz(l.i,m?f[1]:f[0],0,fi);I=INFO[k]={g:T.i.geometry,al,m,l,d1:f[0],d2:f[1],fi,alt:g.boundingBox.max.y}}
    const M=mats(a),lim=(GENTE.test(k)&&!al?38:sr+(I.alt>3?8:0))**2,S=T.S_;zera(T);if(I.m)zera(I.m);if(I.l)zera(I.l);
    for(let i=0,j=0;j<a.length;i++,j+=5){const dx=a[j]-cx,dz=a[j+2]-cz,d=Math.hypot(dx,dz);if(d>I.fi+9||d>50&&dx*fx+dz*fz<d*co)continue;const r=I.m||I.l,sx=a[j]-jx,sz=a[j+2]-jz,som=sx*sx+sz*sz<lim;if(S&&som&&S.n<S.cap)S.i.instanceMatrix.array.set(M.subarray(i*16,i*16+16),S.n++*16);if(!r||d<I.d1+LG+9)bota(T,M,i,som);if(r&&d>I.d1-9){if(I.m&&I.l){if(d<I.d2+LG+9)bota(I.m,M,i);if(d>I.d2-9)bota(I.l,M,i)}else bota(I.m||I.l,M,i)}}}}
  const sobe=(i,n)=>{const m=i.instanceMatrix;if(m.addUpdateRange){m.clearUpdateRanges();if(n)m.addUpdateRange(0,n*16)}if(n)m.needsUpdate=true;return m.version};
  for(const[T,n]of usa){T.i.count=T.n=n;ver.set(T.i,sobe(T.i,n));if(T.S_)sobe(T.S_.i,T.S_.n);if(!T.nz_){T.nz_=1;Object.defineProperty(T,'ns',{configurable:true,get:()=>T.nz,set(){}})}}
  ux=cx;uz=cz;ua=fx;ur=fz};
 // o jogo refez a lista dele (trocou de trecho, derrubou uma árvore): refaz a nossa por cima
 const mexeu=()=>{for(const[i,v]of ver)if(i.instanceMatrix.version!=v)return 1;return 0};
 const quadro=cam=>{if(!pronto)prepara();const J=JOGO.J;if(!pronto||!J||!cam.isPerspectiveCamera||!/^(corrida|replay|fim)$/.test(JOGO.est)){ux=1e9;if(pronto&&lotes){for(const k in TP)some(TP[k].i,1);for(const e of lotes)some(e,1);for(const c of corre){c.m.visible=false;c.v=-1}}return}
  const e=cam.matrixWorld.elements,l=Math.hypot(e[8],e[10])||1,dx=cam.position.x-ux,dz=cam.position.z-uz;if(dx*dx+dz*dz>49||-e[8]/l*ua-e[10]/l*ur<.985||mexeu())enche(cam);limpa(cam)};
 const liga=()=>{if(!window.CENA||!window.JOGO)return setTimeout(liga,200);const b0=CENA.onBeforeRender;CENA.onBeforeRender=function(r,s,c,...x){b0?.call(this,r,s,c,...x);if(c===JOGO.cam)try{quadro(c)}catch(e){if(!ug++)console.warn('horizonte',e)}}};liga();window.HORIZONTE={enche,quadro,forca(){ux=1e9}}}
