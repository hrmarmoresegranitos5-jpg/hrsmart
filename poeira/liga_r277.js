// v4: o 277 ganhou carroceria nova (modelos/veiculo_n277.json e arte/n277-px.webp), desenhada a partir de UTVs de rali de verdade: bico estreito, rodas para fora, cabine fechada. Nela m.r277 vale 2770 e m.vao é a porta.
// Também o Cascavel Pro 278, com lataria própria (modelos/veiculo_r278.json e arte/r278-px.webp).
// Mandacaru Turbo (277, 225, 201, 206 e 205) refeito do zero no Blender: a mesma base com relevo, brilho por material, interior, mecânica e roda; cada um com equipamento (nó k<número>), pintura e aro próprios. Só na máquina do jogador; adversário e aparelho fraco seguem com a versão leve. v3.
// Carregar DEPOIS de liga_r303.js e ANTES de liga_cabine.js e de jogo.js. Precisa de modelos/veiculo_r277.json, modelos/veiculo_rr277.json, arte/r277-px.webp, arte/r277-roda-px.webp e arte/r<número>-cor.webp dos outros quatro.
// Sem os arquivos não muda nada. Não mexe em física, medida de roda, batida nem carreira.
{for(const k of['r277','rr277','r278','n277']){MODELOS['veiculo_'+k]='modelos/veiculo_'+k+'.json';if(!GRUPO.utv.includes(k))GRUPO.utv.push(k)}
 const pega={};let falhou=0;const relevo=k=>pega[k]||(pega[k]=new THREE.TextureLoader().load('arte/'+k+'.webp',t=>{t.ok_=1},undefined,()=>{falhou=1}),pega[k].flipY=false,pega[k].colorSpace=THREE.NoColorSpace,pega[k].anisotropy=4,pega[k]);
 // a pintura dos outros quatro vem separada: a da dupla escolhida primeiro, o resto depois, sem pressa
 const ARO={277:0,278:0,225:[.55,.55,.58],201:[1.5,.17,.15],206:[1.75,1.05,.10],205:[.50,1.45,.10]},COR={},cor=n=>COR[n]||(COR[n]=new Promise(f=>{const t=new THREE.TextureLoader().load('arte/r'+n+'-cor.webp',()=>{t.ok_=1;f()},undefined,()=>f());t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;COR['t'+n]=t})),daVez=()=>{try{const n=window.SELN();return ARO[n]?cor(n):0}catch(e){return 0}};
 const soma=(a,b)=>{if(!a||!b)return a||b;a=a.index?a.toNonIndexed():a;b=b.index?b.toNonIndexed():b;const g=new THREE.BufferGeometry();for(const k in a.attributes){const p=a.attributes[k],q=b.attributes[k];if(!q)continue;const o=new p.array.constructor(p.array.length+q.array.length);o.set(p.array);o.set(q.array,p.array.length);g.setAttribute(k,new THREE.BufferAttribute(o,p.itemSize,p.normalized))}return g};
 const chega=()=>Promise.all(['r277-px','r277-roda-px','r278-px','n277-px'].map(k=>new Promise(f=>{const t=relevo(k);let n=0;const v=()=>t.ok_||falhou||n++>80?f():setTimeout(v,50);v()})).concat(daVez())),pede0=Glb.pede;
 Glb.pede=m=>{const p=pede0(m);return m=='utv'?Promise.resolve(p).then(chega):p};setTimeout(()=>{try{if(window.MOD0&&MOD0()=='utv')chega()}catch(e){}},0);
 {const v=()=>{if(!window.JOGO||!Glb.tem('r277')||JOGO.est=='corrida')return setTimeout(v,4000);const f=Object.keys(ARO).find(n=>ARO[n]&&!COR[n]);if(f)cor(f).then(()=>setTimeout(v,1500))};setTimeout(v,9000)}
 // vermelho e verde: relevo; azul: até .45 é tinta, plástico ou borracha, de .5 em diante é metal
 const PELE=`vec4 pn_=texture2D(normalMap,vNormalMapUv);float me_=step(.475,pn_.b);rr_=clamp((pn_.b-me_*.5)/.45,.04,1.);`,
 RELEVO=`{vec3 mapN=vec3(texture2D(normalMap,vNormalMapUv).xy*2.-1.,0.);mapN.z=sqrt(max(.05,1.-dot(mapN.xy,mapN.xy)));normal=normalize(tbn*mapN);}`,
 troca=(m,chave,f)=>{if(m.r3_)return;m.r3_=1;const c0=m.onBeforeCompile,k0=m.customProgramCacheKey();m.onBeforeCompile=(s,r)=>{c0?.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',RELEVO);f(s)};m.customProgramCacheKey=()=>k0+chave;m.needsUpdate=true},
 solto=m=>troca(m,'r277s',s=>{s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',`float rr_;${PELE}float roughnessFactor=rr_;`).replace('#include <metalnessmap_fragment>','float metalnessFactor=me_*.9;')});
 // perfil da porta, para o número acompanhar a chapa
 const PY=[.478,.52,.62,.74,.822,.838,.85],PX=[.728,.740,.752,.758,.773,.787,.789],perfil=y=>{if(y<=PY[0])return PX[0];for(let i=1;i<PY.length;i++)if(y<=PY[i])return PX[i-1]+(PX[i]-PX[i-1])*(y-PY[i-1])/(PY[i]-PY[i-1]);return PX[6]};
 const VER=new THREE.Vector3(),maquina0=maquina;
 // carroceria nova: perfil da porta, vão e tela da janela
 const NPY=[.398,.668,.857,1.045],NPX=[.702,.800,.801,.790],nperf=y=>{if(y<=NPY[0])return NPX[0];for(let i=1;i<4;i++)if(y<=NPY[i])return NPX[i-1]+(NPX[i]-NPX[i-1])*(y-NPY[i-1])/(NPY[i]-NPY[i-1]);return NPX[3]},
 uRe={value:0},NVAO={forro:[1680/2048,1520/2048,.62],pol:[[-.535,.425],[.392,.425],[.392,1.112],[-.535,1.112]],xi:()=>.655,xm:.83,hz:.392,hx:.73,mac:.90,piso:.47,cinto:.93,fr:.56,tr:-.66,rede:(x,y,z)=>y>1.155&&y<1.672&&z>-.650&&z<.474-.827*(y-1.15)&&Math.abs(x-(.690-.223*(y-1.15)))<.012};
 maquina=function(p,minha){const o=maquina0(p,minha);let fr=0;try{fr=localStorage.getItem('poeira_fraco')==='1'}catch(e){}if(fr||!(p.num in ARO)||p.mod!='utv'||!minha||!o.t303||!Glb.tem(p.num==278?'r278':'r277')||!Glb.tem('rr277')||falhou)return o;
  const n=p.num,NV=n==277&&Glb.tem('n277')?1:0,MB=NV?'n277':n==278?'r278':'r277',SO=n==278||NV;if(ARO[n])cor(n);const tc=ARO[n]?COR['t'+n]:null;
  const b=o.corpo.children[0],mp=tc?.ok_?tc:Glb.mapa(MB);if(tc&&!tc.ok_)cor(n).then(()=>{if(tc.ok_&&b.material.map===mp){b.material.map=tc;b.material.needsUpdate=true}});mp.anisotropy=8;b.geometry=SO?Glb.no(MB,'base','#fff','#fff'):soma(Glb.no(MB,'base','#fff','#fff'),Glb.no(MB,'k'+n,'#fff','#fff'));b.material.map=mp;b.material.normalMap=relevo(MB+'-px');if(NV)b.material.inteiro=1;
  const g2=new THREE.Group();o.corpo.add(g2);
  // lentes dos faróis
  const gv=SO?Glb.no(MB,'base','#fff','#fff',true):soma(Glb.no(MB,'base','#fff','#fff',true),Glb.no(MB,'k'+n,'#fff','#fff',true));if(gv){const l=new THREE.Mesh(gv,new THREE.MeshStandardMaterial({color:'#e6eef4',transparent:true,opacity:.17,roughness:.05,metalness:.1,envMap:matCarro.envMap,envMapIntensity:1.6,depthWrite:false}));g2.add(l)}
  for(const e of o.corpo.children.slice(1)){if(!e.isMesh)continue;
   if(e.geometry.type=='PlaneGeometry'){const x=Math.abs(e.position.x);if(x>.5){// número da porta
      const s=Math.sign(e.position.x),q=e.geometry.parameters,g=new THREE.PlaneGeometry(q.width*.80,q.height*.80,1,12),P=g.attributes.position,y0=.697;for(let i=0;i<P.count;i++)P.setZ(i,(NV?nperf:perfil)(y0+P.getY(i))+.0045-.772);const u=e.geometry.attributes.uv;if(u){const a=u.getX(0),c=u.getX(3),d=u.getY(0),h=u.getY(3),U=g.attributes.uv;for(let i=0;i<U.count;i++)U.setXY(i,a+(c-a)*U.getX(i),h+(d-h)*U.getY(i))}e.geometry=g;e.position.set(s*.772,y0,-.03)}
     else if(e.position.y>1.5){e.position.y=NV?1.7835:1.8065;e.position.z=NV?-.36:-.43;e.scale.multiplyScalar(NV?.70:.78);if(n==205)e.visible=false}
     else{e.position.set(0,1.0,NV?-1.6345:-1.6335);e.scale.multiplyScalar(.86)}continue}
   if(e.material===matCarro&&!e.sLeve){o.corpo.remove(e);continue}
   if(e.material.map&&e.material.map===Glb.mapa('traseira')){const kl=NV?'luzn':'luz',Yt=NV?-.010:.0235,Zt=NV?-.7180:-.6925,Zl=NV?-1.6500:-1.6435;if(!pega[kl]){const g=e.geometry.clone(),P=g.attributes.position;for(let i=0;i<P.count;i++)P.getY(i)>1.5?P.setXYZ(i,P.getX(i),P.getY(i)+Yt,Zt):P.setXYZ(i,Math.sign(P.getX(i))*.535+(P.getX(i)-Math.sign(P.getX(i))*.52)*1.2,P.getY(i)+.0215-.010*(1.048-P.getY(i))/.056,Zl);pega[kl]=g}e.geometry=pega[kl]}}
  // rodas: a de perto e a leve, com pinça que não gira
  const mr=Glb.mapa('rr277');mr.anisotropy=8;const m=new THREE.MeshStandardMaterial({map:mr,normalMap:relevo('r277-roda-px'),vertexColors:true,roughness:.8,metalness:0,envMap:matCarro.envMap,envMapIntensity:.4}),me=m.clone();me.envMapIntensity=1;solto(me);
  const rod=k=>pega[k+n]||(pega[k+n]=[0,1].map(i=>{const g=Glb.no('rr277',k,'#fff','#fff'),a=ARO[n];if(a&&k!='pinca'){const P=g.attributes.position,C=g.attributes.color;for(let j=0;j<P.count;j++)if(Math.hypot(P.getY(j),P.getZ(j))<.2275)C.setXYZ(j,C.getX(j)*a[0],C.getY(j)*a[1],C.getZ(j)*a[2])}if(i)g.rotateY(Math.PI);return g})),G=rod('roda'),GL=rod('rodal'),GP=rod('pinca'),RL=[];o.g.updateMatrixWorld(true);
  for(const r of o.rodas){o.g.worldToLocal(r.w.getWorldPosition(VER));const i=VER.x<0?1:0;r.w.geometry=G[i];r.w.material=m;RL.push([r.w,G[i],GL[i]]);const q=new THREE.Mesh(GP[i],me);q.position.copy(r.w.position);r.w.parent.add(q)}
  const es=new THREE.Mesh(GL[0],me);es.position.set(0,NV?1.32:1.392,-1.21);es.rotation.set(0,.4,Math.PI/2,'YXZ');es.castShadow=es.receiveShadow=true;g2.add(es);o.est303=[es];
  const pv=new THREE.Vector3();let lo=0;b.onBeforeRender=(r,s,c)=>{if(s!==window.CENA||c.isOrthographicCamera)return;if(NV){pv.copy(c.position);o.corpo.worldToLocal(pv);uRe.value=Math.abs(pv.x)<.62&&pv.y>.8&&pv.y<1.75&&Math.abs(pv.z)<.75?1:0}const d=o.g.getWorldPosition(pv).distanceTo(c.position),l=d>(lo?4.6:5.2)&&!(window.NIVEL&&NIVEL()>1)&&!window.JOGO?.AC?1:0;if(l===lo)return;lo=l;for(const[w,g,v]of RL)if(w.geometry===(l?g:v))w.geometry=l?v:g};
  o.r277=NV?2770:n;if(NV)o.vao=NVAO;return o};
 // mola do amortecedor mais fina e redonda, em todas as máquinas
 const mola=()=>{const V=9,N=126,K=6,p=[],ix=[];for(let i=0;i<=N;i++){const a=i/N*V*Math.PI*2,y=i/N;for(let j=0;j<K;j++){const w=j/K*Math.PI*2,r=.93+Math.cos(w)*.115;p.push(Math.cos(a)*r,y+Math.sin(w)*.0185,Math.sin(a)*r)}}for(let i=0;i<N;i++)for(let j=0;j<K;j++){const a=i*K+j,b=i*K+(j+1)%K;ix.push(a,b,a+K,b,b+K,a+K)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g};
 addEventListener('load',()=>{try{Susp.mol.geometry=mola()}catch(e){}
  // sombra de contato: chega 20 cm para perto da câmera, senão o chão ondulado furava a placa e ela aparecia em pontas
  try{const s=CENA.children.find(e=>e.isInstancedMesh&&e.material.color?.getHex()==0x120a05);if(s){s.material.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{float d_=length(mvPosition.xyz);mvPosition.xyz*=1.-min(.20/d_,.2);gl_Position=projectionMatrix*mvPosition;}')};s.material.needsUpdate=true}}catch(e){}
  const a0=animaMaq;animaMaq=function(o,e,dt){const r=a0(o,e,dt);if(o.r277&&o.ux&&o.acerto&&!o.r3){o.r3=1;
   troca(o.corpo.children[0].material,o.r277==2770?'r2770':'r277',s=>{s.fragmentShader=s.fragmentShader.replace('float rz_=0.','float rr_=.5,rz_=0.')
     .replace(/\{vec2 q=vMapUv\*1024\.;[\s\S]*?\}\s*diffuseColor\*=dx_;/,`{${PELE}mt_=me_*.95;pt_=(1.-me_)*smoothstep(.40,.26,rr_);le_=(1.-me_)*step(.90,min(dx_.r,min(dx_.g,dx_.b)))*7.;}\ndiffuseColor*=dx_;`)
     .replace(/\{float cl_=max\([\s\S]*?roughnessFactor=rz_;/,`{rz_=rr_;lk_=max(pt_*.9,mt_*.2);float sq_=clamp(sj_,0.,1.);if(mt_>.3)sq_*=.62;rz_=mix(rz_,.97,sq_);mt_*=1.-.75*sq_;lk_*=1.-smoothstep(.02,.52,sq_);}\nroughnessFactor=rz_;`);
    s.vertexShader=s.vertexShader.replace(/if\(abs\(position\.x\)>[\d.]+&&position\.y>-9\.&&position\.y<[\d.]+&&\([^{]*\)\)\{float t_=\([\d.]+-position\.y\);/,'if(abs(color.r-.502)<.003&&position.y>-9.){float t_=max(0.,.655-position.y);');
    // por dentro, a rede da janela do piloto sai da frente do olho
    if(o.r277==2770){s.uniforms.uRe=uRe;s.vertexShader=s.vertexShader.replace('void main() {','uniform float uRe;\nvoid main() {').replace(/\}\s*$/,'if(uRe>.5&&abs(color.r-.9804)<.0015)gl_Position=vec4(0.,0.,-9.,1.);\n}')}});
   for(const w of o.rodas)if(w.w.material.normalMap)troca(w.w.material,'rr277',s=>{s.fragmentShader=s.fragmentShader.replace(/float metalnessFactor=0\.;\{float r_=[\s\S]*?diffuseColor\.rgb\*=mix\(1\.75,1\.,bo_\);\}/,`float metalnessFactor=0.;{float rr_;${PELE}float sq_=clamp(sj_,0.,1.);roughnessFactor=mix(rr_,.96,sq_);metalnessFactor=me_*.9*(1.-sq_*.8);}`)});
   if(o.bor)o.bor.color.multiplyScalar(1.05)}return r}})}
