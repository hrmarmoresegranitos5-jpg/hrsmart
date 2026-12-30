// Quadriciclo do jogador refeito do zero no Blender, a partir de quadriciclos de rali de verdade: bico em V com guelras, asas facetadas, torre estreita com dois faróis, estribo de tubo e mecânica à mostra. v2: 100, 101 e 107, cada um com frente, torre, carga e pintura próprias.
// Só na máquina do jogador; adversário, aparelho fraco e falta de arquivo ficam com o de antes. Carregar DEPOIS de liga_r4.js e ANTES de liga_cabine.js e de jogo.js.
// Precisa de modelos/veiculo_nq<número>.json e arte/nq<número>-px.webp. A roda sai da roda dos UTVs (veiculo_rr277.json e r277-roda-px.webp), com aro menor e pneu balão. Não mexe em física, medida de roda, batida nem carreira.
{const FICHA={100:{aro:[.62,.62,.66],num:[1.272,.8235,-.20,.112],far:[[0,1.082,.862,.030],[0,1.153,.862,.030]]},101:{aro:[1.5,.17,.15],num:[1.250,.8275,-.24,.125],far:[[.050,1.107,.870,.038]]},107:{aro:[1.3,1.3,1.32],num:[1.275,.8290,-.19,.090],far:[[0,1.102,.862,.037]]}},LUZ=[0,1.015,-1.0395],NS=Object.keys(FICHA);
 for(const n of NS){MODELOS['veiculo_nq'+n]='modelos/veiculo_nq'+n+'.json';if(!GRUPO.quad.includes('nq'+n))GRUPO.quad.push('nq'+n)}
 MODELOS.veiculo_rr277='modelos/veiculo_rr277.json';if(!GRUPO.quad.includes('rr277'))GRUPO.quad.push('rr277');
 const pega={};let falhou=0;const relevo=k=>pega[k]||(pega[k]=new THREE.TextureLoader().load('arte/'+k+'.webp',t=>{t.ok_=1},undefined,()=>{falhou=1}),pega[k].flipY=false,pega[k].colorSpace=THREE.NoColorSpace,pega[k].anisotropy=4,pega[k]);
 const daVez=()=>{let n=0;try{n=+window.SELN()}catch(e){}return n in FICHA?n:100};{const v=()=>{if(!window.JOGO||!Glb.tem('nq100')||JOGO.est=='corrida')return setTimeout(v,4000);for(const n of NS)relevo('nq'+n+'-px')};setTimeout(v,6000)}
 const chega=()=>Promise.all(['r277-roda-px','nq'+daVez()+'-px'].map(k=>new Promise(f=>{const t=relevo(k);let n=0;const v=()=>t.ok_||falhou||n++>80?f():setTimeout(v,50);v()}))),pede0=Glb.pede;
 Glb.pede=m=>{const p=pede0(m);return m=='quad'?Promise.resolve(p).then(chega):p};setTimeout(()=>{try{if(window.MOD0&&MOD0()=='quad')chega()}catch(e){}},0);
 const PELE=`vec4 pn_=texture2D(normalMap,vNormalMapUv);float me_=step(.475,pn_.b);rr_=clamp((pn_.b-me_*.5)/.45,.04,1.);`,
 RELEVO=`{vec3 mapN=vec3(texture2D(normalMap,vNormalMapUv).xy*2.-1.,0.);mapN.z=sqrt(max(.05,1.-dot(mapN.xy,mapN.xy)));normal=normalize(tbn*mapN);}`,
 troca=(m,chave,f)=>{if(!m||m.r3_)return;m.r3_=1;const c0=m.onBeforeCompile,k0=m.customProgramCacheKey();m.onBeforeCompile=(s,r)=>{c0?.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',RELEVO);f(s)};m.customProgramCacheKey=()=>k0+chave;m.needsUpdate=true};
 const inv=new THREE.Matrix4(),noEixo=(f,n,G)=>pega[f+n]||(pega[f+n]=Glb.no(f,n,'#fff','#fff').applyMatrix4(inv.compose(G.position,G.q0||G.quaternion,G.scale).invert()));
 // roda dos UTVs com o aro encolhido e o pneu gordo; a de trás é mais larga
 const roda=(n,tr,i,k)=>{const c='rd'+n+tr+i+k;if(pega[c])return pega[c];const g=Glb.no('rr277',k,'#fff','#fff'),P=g.attributes.position,C=g.attributes.color,a=FICHA[n].aro,lx=tr?.98:.80;for(let j=0;j<P.count;j++){const y=P.getY(j),z=P.getZ(j),r=Math.hypot(y,z)||1e-6,q=(r<.2275?r*.152/.2275:.152+(r-.2275)*(.31-.152)/(.4006-.2275))/r;P.setXYZ(j,P.getX(j)*lx,y*q,z*q);if(r<.2275)C.setXYZ(j,C.getX(j)*a[0],C.getY(j)*a[1],C.getZ(j)*a[2])}if(i)g.rotateY(Math.PI);g.computeBoundingSphere();return pega[c]=g};
 const ADES=q=>({...q,p:[['x',0,.130,.955,.13,.10]],num:[['z',1,0,1.272,.110,.10]]});
 const maquina0=maquina,VER=new THREE.Vector3();
 maquina=function(p,minha){const o=maquina0(p,minha);let fr=0;try{fr=localStorage.getItem('poeira_fraco')==='1'}catch(e){}const F='nq'+p.num,fi=FICHA[p.num];if(fr||!fi||p.mod!='quad'||!minha||!o.t303||!o.guid||!o.tras||!Glb.tem(F)||!Glb.tem('rr277')||falhou)return o;
  const b=o.corpo.children[0],mp=Glb.mapa(F);mp.anisotropy=8;b.geometry=pega[F+'c']||(pega[F+'c']=Glb.no(F,'corpo','#fff','#fff'));for(const m of new Set([b.material,o.guid.malha.material,o.tras.malha.material])){m.map=mp;m.normalMap=relevo(F+'-px');m.inteiro=1}
  o.guid.malha.geometry=noEixo(F,'guidao',o.guid);o.tras.malha.geometry=noEixo(F,'balanca',o.tras);
  // placas: na torre e nos lados do tanque; a lanterna encosta na rabeta
  for(const e of o.corpo.children.slice(1)){if(!e.isMesh)continue;if(e.material===o.luz){e.position.set(...LUZ);continue}if(e.geometry.type=='PlaneGeometry'&&e.material.map){const s=Math.abs(e.position.x)>.01?Math.sign(e.position.x):0,k=e.geometry.parameters.width;if(s){e.rotation.order='YXZ';e.position.set(s*.2105,.958,.13);e.rotation.set(-.31,s*Math.PI/2,0);e.scale.setScalar(.125/k)}else{e.position.set(0,fi.num[0],fi.num[1]);e.rotation.set(fi.num[2],0,0);e.scale.setScalar(fi.num[3]/k)}}else if(e.material.transparent)o.corpo.remove(e)}
  const gv=pega[F+'v']||(pega[F+'v']=Glb.no(F,'corpo','#fff','#fff',true));if(gv){const g=new THREE.Group();g.add(new THREE.Mesh(gv,new THREE.MeshStandardMaterial({color:'#8fa0aa',transparent:true,opacity:.30,roughness:.07,metalness:0,envMap:matCarro.envMap,envMapIntensity:1.3,depthWrite:false,side:THREE.DoubleSide})));o.corpo.add(g)}
  const mr=Glb.mapa('rr277');mr.anisotropy=8;const m=new THREE.MeshStandardMaterial({map:mr,normalMap:relevo('r277-roda-px'),vertexColors:true,roughness:.8,metalness:0,envMap:matCarro.envMap,envMapIntensity:.4}),RL=[];o.g.updateMatrixWorld(true);
  for(const r of o.rodas){o.g.worldToLocal(r.w.getWorldPosition(VER));const i=VER.x<0?1:0,t=VER.z<0?1:0;r.w.geometry=roda(p.num,t,i,'roda');r.w.material=m;r.aro_=[.118,.152];RL.push([r.w,r.w.geometry,roda(p.num,t,i,'rodal')])}
  const pv=new THREE.Vector3();let lo=0;b.onBeforeRender=(r,s,c)=>{if(s!==window.CENA||c.isOrthographicCamera)return;const d=o.g.getWorldPosition(pv).distanceTo(c.position),l=d>(lo?4.6:5.2)&&!(window.NIVEL&&NIVEL()>1)&&!window.JOGO?.AC?1:0;if(l===lo)return;lo=l;for(const[w,g,v]of RL)if(w.geometry===(l?g:v))w.geometry=l?v:g};
  o.q100=fi;o.lg=F;return o};
 addEventListener('load',()=>{
  // luz, acessórios e adesivos medidos nesta carroceria
  const{FAR,TRA}=window.JOGO||{},L=window.CAR?.LUGA,A=window.CAR?.ONDEA;for(const n of NS){const k='nq'+n;if(FAR&&TRA){FAR[k]=[...FICHA[n].far.flatMap(([x,y,z,r])=>(x?[x,-x]:[0]).map(q=>[q,y,z+.04,r*2.7])),[.20,.705,1.06,.07],[-.20,.705,1.06,.07]];TRA[k]=[[0,1.015,-1.055]]}
   if(L?.quad)L[k]={...L.quad,len:FICHA[n].far,teto:[.30,.585,1.250],mil:[[.150],.580,1.232,.043],re:[.17,.958,-1.035],ban:[.185,1.150,-1.06],bau:[0,{100:1.235,101:1.284,107:1.318}[n],-.86]};
   if(A?.quad)A[k]=ADES(A.quad)}
  const a0=animaMaq;animaMaq=function(o,e,dt){const r=a0(o,e,dt);if(o.q100&&o.ux&&o.acerto&&!o.r3){o.r3=1;
   for(const m of new Set([o.corpo.children[0].material,o.guid.malha.material,o.tras.malha.material]))troca(m,'q100',s=>{s.fragmentShader=s.fragmentShader.replace('float rz_=0.','float rr_=.5,rz_=0.')
    .replace(/\{vec2 q=vMapUv\*1024\.;[\s\S]*?\}\s*diffuseColor\*=dx_;/,`{${PELE}mt_=me_*.95;pt_=(1.-me_)*smoothstep(.40,.26,rr_);}\ndiffuseColor*=dx_;`)
    .replace(/\{float cl_=max\([\s\S]*?roughnessFactor=rz_;/,`{rz_=max(rr_,pt_*.27);lk_=max(pt_*.42,mt_*.2);float sq_=clamp(sj_,0.,1.);if(mt_>.3)sq_*=.62;rz_=mix(rz_,.97,sq_);mt_*=1.-.75*sq_;lk_*=1.-smoothstep(.02,.52,sq_);}\nroughnessFactor=rz_;`)});
   for(const w of o.rodas)troca(w.w.material,'rq100',s=>{s.fragmentShader=s.fragmentShader.replace(/float metalnessFactor=0\.;\{float r_=[\s\S]*?diffuseColor\.rgb\*=mix\(1\.75,1\.,bo_\);\}/,`float metalnessFactor=0.;{float rr_;${PELE}float sq_=clamp(sj_,0.,1.);roughnessFactor=mix(rr_,.96,sq_);metalnessFactor=me_*.9*(1.-sq_*.8);}`)})}
  return r}})}
