// v5 (30/12/2026): Jagunço V8 (303, 301 e 315) redesenhada chapa por chapa; receita em ferramentas/poeira/jagunco. Medidas da porta e das lanternas em J_.
// Picapes ultra realistas: Jagunço V8 (303, 301 e 315) e Vaqueiro V8 (304); e o Buggy Calango (373), só no carro do jogador: forma nova, pintura, relevo e brilho tirados do modelo de alta definição.
// Carregar DEPOIS de liga_leve.js e ANTES de jogo.js. Precisa de modelos/veiculo_r303.json, modelos/veiculo_rr303.json, arte/r303-px.webp, arte/r303-roda-px.webp, arte/r301-cor.webp, arte/r315-cor.webp, modelos/veiculo_r304.json, arte/r304-px.webp, modelos/veiculo_r373.json e arte/r373-px.webp.
// Sem os arquivos não muda nada: continuam as de antes. Não mexe em física, medida de roda nem batida.
{for(const[k,...G]of[['r303','pickup'],['r304','pickup'],['r373','buggy'],['rr303','pickup','buggy']]){MODELOS['veiculo_'+k]='modelos/veiculo_'+k+'.json';for(const g of G)if(!GRUPO[g].includes(k))GRUPO[g].push(k)}
 // de cada número: a forma, o ponto mais alto do amortecedor, as lanternas (esquerda, direita, alta) e o estepe
 const J_={f:'r303',mod:'pickup',ys:1.03,luz:[[-.80,1.008,-2.140],[.80,1.008,-2.140],[0,1.775,-.876]],vao:{pol:[[-.40,.62],[.60,.62],[.60,1.10],[.53,1.28],[.104,1.738],[-.40,1.738]],xi:y=>y<1.185?.69:.55-.02*(y>1.6),xm:.94,hz:.60,hx:.85,mac:1.05,piso:.64,cinto:1.17,fr:.60,tr:-.60,forro:[.5117,.0078,.62]},es:[[0,1.27,-1.34,.26,Math.PI/2,0],[0,1.24,-1.71,.26,Math.PI/2,0]]},FICHA={303:J_,301:J_,315:J_,304:{...J_,f:'r304',luz:[J_.luz[0],J_.luz[1],[0,1.757,-.671]]},373:{f:'r373',mod:'buggy',ys:.93,luz:[[-.74,1.05,-2.014],[.74,1.05,-2.014],[0,1.722,-.70]],es:[[0,1.45,-1.36,-.29,0,Math.PI/2]],
  vao:{pol:[[-.40,.62],[.60,.62],[.60,1.02],[.53,1.20],[.07,1.695],[-.40,1.695]],xi:y=>y<1.19?.66:.50,xm:.94,hz:.60,hx:.80,mac:1.02,piso:.56,cinto:1.07,fr:.60,tr:-.60,forro:[.4414,.0352,.62]}}};
 // relevo (vermelho e verde) e brilho (azul: até .45 é tinta ou borracha, de .5 em diante é metal)
 const pega={},relevo=(k,op)=>pega[k]||(pega[k]=new THREE.TextureLoader().load('arte/'+k+'.webp',t=>{t.ok_=1},undefined,()=>{t0=0}),pega[k].flipY=false,pega[k].colorSpace=THREE.NoColorSpace,pega[k].anisotropy=op,pega[k]),
 // a forma, o relevo e o brilho são os mesmos; muda só a imagem da pintura
 tinta=n=>{const t=relevo('r'+n+'-cor',8);t.colorSpace=THREE.SRGBColorSpace;return t};let t0=1;
 const chega=L=>Promise.all(L.map(k=>new Promise(f=>{const t=k.endsWith('-cor')?tinta(k.slice(1,4)):relevo(k,4);let n=0;const v=()=>t.ok_||!t0||n++>80?f():setTimeout(v,50);v()}))),FIG={pickup:['r303-px','r303-roda-px','r301-cor','r315-cor','r304-px'],buggy:['r373-px','r303-roda-px']},pede0=Glb.pede;
 Glb.pede=m=>{const p=pede0(m),L=FIG[m];return L?Promise.resolve(p).then(()=>chega(L)):p};setTimeout(()=>{try{const L=window.MOD0&&FIG[MOD0()];if(L)chega(L)}catch(e){}},0);
 // vão da porta na linha desta lataria. O jogo.js usa em fazPortas: const D=m.vao||PORTA[m.mod]
 const VAO={pol:[[-.40,.62],[.60,.62],[.60,1.10],[.53,1.28],[.07,1.775],[-.40,1.775]],xi:y=>y<1.27?.70:.55,xm:.94,hz:.60,hx:.85,mac:1.10,piso:.64,cinto:1.15,fr:.60,tr:-.60};
 const maquina0=maquina;
 maquina=function(p,minha){const o=maquina0(p,minha);const f=FICHA[p.num];if(!f||p.mod!=f.mod||!minha||!o.t303||!Glb.tem(f.f)||!Glb.tem('rr303')||!t0)return o;const F=f.f;
  const b=o.corpo.children[0],mp=p.num==301||p.num==315?tinta(p.num):Glb.mapa(F),nr=relevo(F+'-px',4);mp.anisotropy=8;b.geometry=Glb.no(F,'base','#fff','#fff');b.material.map=mp;b.material.normalMap=nr;
  const v=o.corpo.children.find(e=>e.isMesh&&e.material.transparent&&e.geometry.type!='PlaneGeometry'),gv=Glb.no(F,'base','#fff','#fff',true);if(v&&gv)v.geometry=gv;
  // número, bancos e lanterna já vêm no modelo novo
  for(const e of o.corpo.children.slice(1)){if(!e.isMesh)continue;if(e.geometry.type=='PlaneGeometry'||e.material===matCarro&&!e.sLeve)o.corpo.remove(e);else if(e.material.map&&e.material.map===Glb.mapa('traseira')){if(!pega['luz'+F]){const g=e.geometry.clone(),P=g.attributes.position,c=[[],[],[]].map(()=>[9,9,9,-9,-9,-9]);const tp=i=>P.getY(i)>1.5?2:P.getX(i)>0?1:0;for(let i=0;i<P.count;i++){const b=c[tp(i)],v=[P.getX(i),P.getY(i),P.getZ(i)];v.forEach((x,k)=>{b[k]=Math.min(b[k],x);b[k+3]=Math.max(b[k+3],x)})}
   // lanternas encostadas na lataria nova e a barra alta no santantônio
   const alvo=f.luz;for(let i=0;i<P.count;i++){const k=tp(i),b=c[k];P.setXYZ(i,P.getX(i)-(b[0]+b[3])/2+alvo[k][0],P.getY(i)-(b[1]+b[4])/2+alvo[k][1],P.getZ(i)-b[2]+alvo[k][2])}pega['luz'+F]=g}e.geometry=pega['luz'+F]}}
  const mr=Glb.mapa('rr303');mr.anisotropy=8;const m=new THREE.MeshStandardMaterial({map:mr,normalMap:relevo('r303-roda-px',4),vertexColors:true,roughness:.8,metalness:0,envMap:matCarro.envMap,envMapIntensity:.4});
  const rod_=n=>pega[n]||(pega[n]=[0,1].map(i=>{const g=Glb.no('rr303',n,'#fff','#fff');if(i)g.rotateY(Math.PI);return g})),G=rod_('roda'),GL=rod_('rodal'),q=new THREE.Vector3();
  const RL=[];o.g.updateMatrixWorld(true);for(const r of o.rodas){o.g.worldToLocal(r.w.getWorldPosition(q));const i=q.x<0?1:0;r.w.geometry=G[i];r.w.material=m;RL.push([r.w,G[i],GL[i]])}
  // estepes: a mesma roda leve, sem peso novo na memória. O jogo esconde o que foi usado por o.est303
  const me=m.clone();me.envMapIntensity=1;troca(me,'es303',s=>{s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',`float rr_;${PELE}float roughnessFactor=rr_;`).replace('#include <metalnessmap_fragment>','float metalnessFactor=me_*.9;')});const gE=new THREE.Group();o.est303=f.es.map(e=>{const es=new THREE.Mesh(GL[0],me);es.position.set(e[0],e[1],e[2]);es.rotation.set(e[3],e[4],e[5],'XYZ');es.castShadow=true;gE.add(es);return es});o.corpo.add(gE);
  // de longe a roda usa menos da metade dos triângulos; roda trocada por outra peça do jogo não é mexida
  const pv=new THREE.Vector3();let lo=0;b.onBeforeRender=(r,s,c)=>{if(s!==window.CENA||c.isOrthographicCamera)return;const d=o.g.getWorldPosition(pv).distanceTo(c.position),l=d>(lo?4.6:5.2)&&!(window.NIVEL&&NIVEL()>1)&&!window.JOGO?.AC?1:0;if(l===lo)return;lo=l;for(const[w,g,v]of RL)if(w.geometry===(l?g:v))w.geometry=l?v:g};
  o.r303=1;o.kf=F;o.fi303=f;o.vao=f.vao||VAO;return o};
 // o amortecedor desta picape prende mais baixo, senão a ponta dele fura o capô (só o desenho)
 const susp0=pecasSusp;pecasSusp=function(m){if(!m.r303)return susp0(m);const G=GEOM[m.mod],y=G.ys;G.ys=m.fi303.ys;try{return susp0(m)}finally{G.ys=y}};
 const PELE=`vec4 pn_=texture2D(normalMap,vNormalMapUv);float me_=step(.475,pn_.b);rr_=clamp((pn_.b-me_*.5)/.45,.04,1.);`,
 RELEVO=`{vec3 mapN=vec3(texture2D(normalMap,vNormalMapUv).xy*2.-1.,0.);mapN.z=sqrt(max(.05,1.-dot(mapN.xy,mapN.xy)));normal=normalize(tbn*mapN);}`;
 const troca=(m,chave,f)=>{if(m.r3_)return;m.r3_=1;const c0=m.onBeforeCompile,k0=m.customProgramCacheKey();m.onBeforeCompile=(s,r)=>{c0?.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',RELEVO);f(s)};m.customProgramCacheKey=()=>k0+chave;m.needsUpdate=true};
 addEventListener('load',()=>{
  const a0=animaMaq;animaMaq=function(o,e,dt){const r=a0(o,e,dt);if(o.r303&&o.ux&&o.acerto&&!o.r3){o.r3=1;
   troca(o.corpo.children[0].material,'r303',s=>{s.fragmentShader=s.fragmentShader.replace('float rz_=0.','float rr_=.5,rz_=0.')
     .replace(/\{vec2 q=vMapUv\*1024\.;[\s\S]*?\}\s*diffuseColor\*=dx_;/,`{${PELE}mt_=me_*.95;pt_=(1.-me_)*smoothstep(.60,.40,rr_);}\ndiffuseColor*=dx_;`)
     .replace(/\{float cl_=max\([\s\S]*?roughnessFactor=rz_;/,`{rz_=rr_;lk_=max(pt_*.85,mt_*.2);{float y_=dot(diffuseColor.rgb,vec3(.3,.59,.11)),bg_=max(0.,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))-min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)));diffuseColor.rgb=max(mix(vec3(y_),diffuseColor.rgb,1.+.25*smoothstep(.1,.5,bg_)*pt_),vec3(0.))*mix(1.,.74,pt_);}float sq_=clamp(sj_,0.,1.);if(mt_>.3)sq_*=.62;rz_=mix(rz_,.97,sq_);mt_*=1.-.75*sq_;lk_*=1.-smoothstep(.02,.52,sq_);}\nroughnessFactor=rz_;`);
    s.vertexShader=s.vertexShader.replace(/if\(abs\(position\.x\)>[\d.]+&&position\.y>-9\.&&position\.y<[\d.]+&&\([^{]*\)\)\{float t_=\([\d.]+-position\.y\);/,'if(abs(color.r-.502)<.003&&position.y>-9.){float t_=max(0.,.585-position.y);')});
   for(const w of o.rodas)if(w.w.material.normalMap)troca(w.w.material,'rr303',s=>{s.fragmentShader=s.fragmentShader.replace(/float metalnessFactor=0\.;\{float r_=[\s\S]*?diffuseColor\.rgb\*=mix\(1\.75,1\.,bo_\);\}/,`float metalnessFactor=0.;{float rr_;${PELE}float sq_=clamp(sj_,0.,1.);roughnessFactor=mix(rr_,.96,sq_);metalnessFactor=me_*.9*(1.-sq_*.8);}`)});
   if(o.bor)o.bor.color.multiplyScalar(.42)}return r}})}
