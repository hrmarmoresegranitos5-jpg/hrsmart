// versão 2. Adversários com o desenho das cinco motos novas, em peça mais leve que a antiga: de perto cerca de 15 mil triângulos, de longe uma peça só.
// Carregar DEPOIS de liga_r4.js e ANTES de jogo.js. Para cada número N: modelos/veiculo_vN.json e arte/vN-px.webp. Sem os arquivos, continua a moto antiga.
// Serve também ao jogador no modo mínimo. Não mexe em física, batida nem carreira.
{const NS=[3,4,5,6,7],LUZ={3:[0,1.108,-1.078],4:[0,1.125,-.952],5:[0,1.110,-1.078],6:[0,.985,-1.147],7:[0,1.120,-1.074]},ESC={6:[.42,1.25,1]},pega={},inv=new THREE.Matrix4();
 for(const n of NS){MODELOS['veiculo_v'+n]='modelos/veiculo_v'+n+'.json';if(!GRUPO.moto.includes('v'+n))GRUPO.moto.push('v'+n)}
 // cinza da imagem: até .45 é tinta, plástico ou borracha; de .5 em diante é metal
 const brilho=n=>pega['px'+n]||(pega['px'+n]=new THREE.TextureLoader().load('arte/v'+n+'-px.webp'),pega['px'+n].flipY=false,pega['px'+n].colorSpace=THREE.NoColorSpace,pega['px'+n]);
 const PELE='vec4 pn_=texture2D(roughnessMap,vRoughnessMapUv);float me_=smoothstep(.455,.495,pn_.g);rr_=clamp((pn_.g-me_*.5)/.45,.04,1.);',
 troca=(m,chave,f)=>{if(!m||m.v_)return;m.v_=1;const c0=m.onBeforeCompile,k0=m.customProgramCacheKey();m.onBeforeCompile=(s,r)=>{c0?.call(m,s,r);f(s)};m.customProgramCacheKey=()=>k0+chave;m.needsUpdate=true};
 const peca=(n,no,G)=>{const k=n+no;if(pega[k])return pega[k];const g=Glb.no('v'+n,no,'#fff','#fff');return pega[k]=g&&G?g.applyMatrix4(inv.compose(G.position,G.q0,G.scale).invert()):g};
 // de longe: a moto numa peça só, com o piloto que o jogo já usava de longe (ele é pintado pela cor do ponto)
 const longe=n=>{if(pega['L'+n])return pega['L'+n];const a=peca(n,'longe'),b=Glb.tem('lmoto')&&Glb.no('lmoto','c'+n,'#fff','#fff');if(!a||!b)return null;const ix=[],U=b.attributes.uv,I=b.index,q=I?I.count:U.count;
  for(let i=0;i<q;i+=3){const v=I?I.getX(i):i;if(Math.abs(U.getX(v)*1024-528)<1&&Math.abs(U.getY(v)*1024-672)<1)for(let j=0;j<3;j++)ix.push(I?I.getX(i+j):i+j)}
  const A=a.index?a.toNonIndexed():a,g=new THREE.BufferGeometry();for(const[k,t]of[['position',3],['normal',3],['uv',2],['color',3]]){const x=A.attributes[k],y=b.attributes[k],o=new Float32Array((x.count+ix.length)*t);for(let i=0;i<x.count;i++)for(let j=0;j<t;j++)o[i*t+j]=x.getComponent(i,j);for(let i=0;i<ix.length;i++)for(let j=0;j<t;j++)o[(x.count+i)*t+j]=k=='uv'?(j?8/1024:1016/1024):y.getComponent(ix[i],j);g.setAttribute(k,new THREE.BufferAttribute(o,t))}
  g.computeBoundingSphere();return pega['L'+n]=g};
 const maquina0=maquina;
 maquina=function(p,minha){const o=maquina0(p,minha),n=p.num,k='v'+n;if(p.mod!='moto'||o.r4||!LUZ[n]||!o.t303||!o.guid||!o.tras||!Glb.tem(k))return o;
  const b=o.corpo.children[0],mp=Glb.mapa(k),L=minha?null:longe(n);if(!mp||!minha&&!L)return o;mp.anisotropy=4;
  const perto=minha?peca(n,'lata').clone():peca(n,'lata');b.geometry=perto;o.guid.malha.geometry=peca(n,'guidao',o.guid);o.garfo.children[0].geometry=peca(n,'garfo',o.guid);o.tras.malha.geometry=peca(n,'balanca',o.tras);
  const M=new Set([b.material,o.guid.malha.material,o.garfo.children[0].material,o.tras.malha.material]);for(const m of M){m.map=mp;m.roughnessMap=brilho(n)}
  for(const e of o.corpo.children.slice(1))if(e.isMesh&&!e.sLeve){if(e.material===o.luz){e.position.set(...LUZ[n]);if(ESC[n])e.scale.set(...ESC[n])}else if(e.geometry.type=='PlaneGeometry'||e.material.transparent)o.corpo.remove(e)}
  const mr=pega['mr'+n]||(pega['mr'+n]=new THREE.MeshStandardMaterial({map:mp,roughnessMap:brilho(n),vertexColors:true,roughness:.8,metalness:0,envMap:matCarro.envMap,envMapIntensity:.4}));
  for(const r of o.rodas){const t=r.z>0?'f':'t';r.w.geometry=peca(n,'roda'+t);r.w.material=minha?mr.clone():mr;r.leve=[peca(n,'rodal'+t),r.w.material];r.cheia=null;r.aro_=r.z>0?[.246,.283]:[.210,.246]}
  // para-brisa: o mesmo vidro da moto do jogador, num grupo, só de perto
  const gv=pega['g'+n]||(pega['g'+n]=Glb.no(k,'visor','#fff','#fff',true));if(gv&&gv.attributes.position.count>9){const g=new THREE.Group();g.add(new THREE.Mesh(gv,pega.vid||(pega.vid=new THREE.MeshStandardMaterial({color:'#9fb0ba',transparent:true,opacity:.30,roughness:.08,metalness:0,envMap:matCarro.envMap,envMapIntensity:1.1,depthWrite:false,side:THREE.DoubleSide}))));o.corpo.add(g)}
  o.v4=1;o.lg='r'+n;o.fogo_=window.FICHA_R4?.[n]?.fogo;if(minha)return o;
  const rod=new Set();for(const r of o.rodas)r.w.traverse(e=>rod.add(e));let sombra=b.castShadow,lg=false;
  const vira=l=>{if(l===lg)return;lg=l;b.geometry=l?L:perto;o.g.traverse(e=>{if(e.isMesh&&e!==b&&!rod.has(e)&&e.geometry.type!='PlaneGeometry'){if(l){e.lay_=e.layers.mask;e.layers.mask=0}else if(e.lay_!=null){e.layers.mask=e.lay_;e.lay_=null}}})};
  Object.defineProperty(b,'castShadow',{configurable:true,enumerable:true,get:()=>sombra,set:v=>{sombra=v;vira(!v)}});return o};
 addEventListener('load',()=>{const a0=animaMaq;animaMaq=function(o,e,dt){const r=a0(o,e,dt);if(o.v4===1&&o.ux&&o.acerto){o.v4=2;
  for(const m of new Set([o.corpo.children[0].material,o.guid.malha.material,o.garfo.children[0].material,o.tras.malha.material]))troca(m,'v4',s=>{s.fragmentShader=s.fragmentShader.replace('float rz_=0.','float rr_=.5,rz_=0.')
   .replace(/\{vec2 q=vMapUv\*1024\.;[\s\S]*?\}\s*diffuseColor\*=dx_;/,`{${PELE}mt_=me_*.95;pt_=(1.-me_)*smoothstep(.46,.28,rr_);}\ndiffuseColor*=dx_;`)
   .replace(/\{float cl_=max\([\s\S]*?roughnessFactor=rz_;/,`{rz_=rr_;lk_=max(pt_*.85,mt_*.2);float sq_=clamp(sj_,0.,1.);if(mt_>.3)sq_*=.62;rz_=mix(rz_,.97,sq_);mt_*=1.-.75*sq_;lk_*=1.-smoothstep(.02,.52,sq_);}\nroughnessFactor=rz_;`)});
  for(const w of o.rodas)troca(w.w.material,'rv4',s=>{s.fragmentShader=s.fragmentShader.replace(/float metalnessFactor=0\.;\{float r_=[\s\S]*?diffuseColor\.rgb\*=mix\(1\.75,1\.,bo_\);\}/,`float metalnessFactor=0.;{float rr_;${PELE}{float bo_=step(.288,length(vL_.yz));me_*=1.-bo_;rr_=mix(rr_,.95,bo_);}float sq_=clamp(sj_,0.,1.);roughnessFactor=mix(mix(max(rr_,.93),rr_,me_),.97,sq_);metalnessFactor=me_*.9*(1.-sq_*.8);}`)})}return r}})}
