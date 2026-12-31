// Motos do jogador refeitas do zero no Blender: 4 e 5 (Gavião 450), 3, 6 e 7 (Asa Branca 450). Forma, relevo, brilho por material, mecânica e rodas próprias. Adversário, aparelho fraco e falta de arquivo ficam com as de antes.
// Carregar DEPOIS de liga_r277.js e ANTES de liga_cabine.js e de jogo.js. Para cada número N: modelos/veiculo_rN.json, modelos/veiculo_rrN.json, arte/rN-px.webp e arte/rN-roda-px.webp.
// Não mexe em física, medida de roda, batida nem carreira.
{// por moto: lanterna e saída do escape (diferença para a posição antiga)
 const FICHA={4:{luz:[0,1.104,-1.157],fogo:[-.366,.053,.03]},3:{luz:[0,1.150,-1.137],fogo:[-.378,-.007,.19]},5:{luz:[0,1.040,-1.189],fogo:[-.374,.081,.05]},6:{luz:[0,1.0895,-1.108],fogo:[-.186,.147,-.165]},7:{luz:[0,1.116,-.946],fogo:[-.363,-.016,.03]}},NS=Object.keys(FICHA);
 for(const k of NS.flatMap(n=>['r'+n,'rr'+n])){MODELOS['veiculo_'+k]='modelos/veiculo_'+k+'.json';if(!GRUPO.moto.includes(k))GRUPO.moto.push(k)}
 const pega={};const falhou={};const relevo=k=>pega[k]||(pega[k]=new THREE.TextureLoader().load('arte/'+k+'.webp',t=>{t.ok_=1},undefined,()=>{falhou[k.slice(0,2)]=1}),pega[k].flipY=false,pega[k].colorSpace=THREE.NoColorSpace,pega[k].anisotropy=4,pega[k]);
 const chega=()=>Promise.all(NS.flatMap(n=>['r'+n+'-px','r'+n+'-roda-px']).map(k=>new Promise(f=>{const t=relevo(k);let n=0;const v=()=>t.ok_||falhou[k.slice(0,2)]||n++>80?f():setTimeout(v,50);v()}))),pede0=Glb.pede;
 Glb.pede=m=>{const p=pede0(m);return m=='moto'?Promise.resolve(p).then(chega):p};setTimeout(()=>{try{if(window.MOD0&&MOD0()=='moto')chega()}catch(e){}},0);
 // vermelho e verde: relevo; azul: até .45 é tinta, plástico ou borracha, de .5 em diante é metal
 const PELE=`vec4 pn_=texture2D(normalMap,vNormalMapUv);float me_=step(.475,pn_.b);rr_=clamp((pn_.b-me_*.5)/.45,.04,1.);`,
 RELEVO=`{vec3 mapN=vec3(texture2D(normalMap,vNormalMapUv).xy*2.-1.,0.);mapN.z=sqrt(max(.05,1.-dot(mapN.xy,mapN.xy)));normal=normalize(tbn*mapN);}`,
 troca=(m,chave,f)=>{if(!m||m.r3_)return;m.r3_=1;const c0=m.onBeforeCompile,k0=m.customProgramCacheKey();m.onBeforeCompile=(s,r)=>{c0?.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',RELEVO);f(s)};m.customProgramCacheKey=()=>k0+chave;m.needsUpdate=true};
 // cada peça na conta do eixo em que ela gira
 const inv=new THREE.Matrix4(),noEixo=(f,n,G)=>pega[f+n]||(pega[f+n]=Glb.no(f,n,'#fff','#fff').applyMatrix4(inv.compose(G.position,G.q0,G.scale).invert()));
 const maquina0=maquina;
 maquina=function(p,minha){const o=maquina0(p,minha);let fr=0;try{fr=localStorage.getItem('poeira_fraco')==='1'}catch(e){}const F='r'+p.num,ficha=FICHA[p.num];if(fr||!ficha||p.mod!='moto'||!minha||!o.t303||!o.guid||!o.tras||!Glb.tem(F)||!Glb.tem('r'+F)||falhou[F])return o;
  const b=o.corpo.children[0],mp=Glb.mapa(F);mp.anisotropy=8;b.geometry=pega[F+'corpo']||(pega[F+'corpo']=Glb.no(F,'corpo','#fff','#fff'));b.material.map=mp;b.material.normalMap=relevo(F+'-px');
  o.guid.malha.geometry=noEixo(F,'guidao',o.guid);o.garfo.children[0].geometry=noEixo(F,'garfo',o.guid);o.tras.malha.geometry=noEixo(F,'balanca',o.tras);
  // para-brisa num grupo à parte, senão vira vidro escuro de carro
  const gv=pega[F+'visor']||(pega[F+'visor']=Glb.no(F,'corpo','#fff','#fff',true));if(gv){const g=new THREE.Group();g.add(new THREE.Mesh(gv,new THREE.MeshStandardMaterial({color:'#9fb0ba',transparent:true,opacity:.30,roughness:.08,metalness:0,envMap:matCarro.envMap,envMapIntensity:1.2,depthWrite:false,side:THREE.DoubleSide})));o.corpo.add(g)}
  // número e placa já vêm pintados; a lanterna encosta na rabeta nova
  for(const e of o.corpo.children.slice(1))if(e.isMesh){if(e.material===o.luz)e.position.set(...ficha.luz);else if(e.geometry.type=='PlaneGeometry'||e.material.transparent)o.corpo.remove(e)}
  const m=new THREE.MeshStandardMaterial({map:Glb.mapa('r'+F),normalMap:relevo(F+'-roda-px'),vertexColors:true,roughness:.8,metalness:0,envMap:matCarro.envMap,envMapIntensity:.4});m.map.anisotropy=8;
  const m2=m.clone();for(const r of o.rodas){const n=r.z>0?'rodaf':'rodat';r.w.geometry=pega[F+n]||(pega[F+n]=Glb.no('r'+F,n,'#fff','#fff'));r.w.material=r.z>0?m:m2;r.aro_=r.z>0?[.246,.283]:[.210,.246]}
  // versão leve da câmera de fora: corte de no máximo 2 mm, senão a balança fura e o aro entorta (liga_solda.js lê isto)
  for(const g of[b.geometry,o.guid.malha.geometry,o.garfo.children[0].geometry,o.tras.malha.geometry,...o.rodas.map(r=>r.w.geometry)])g.userData.fino=.002;
  o.r4=ficha;o.lg=F;return o};
 addEventListener('load',()=>{
  // medidas da moto nova para acessórios e adesivos
  // brilho do farol e da lanterna no lugar certo
  {const{FAR,TRA}=window.JOGO||{};if(FAR&&TRA){FAR.r4=[[.045,1.168,.83,.10],[-.045,1.168,.83,.10]];TRA.r4=[[0,1.104,-1.175]];FAR.r3=[[.056,1.175,.84,.08],[-.056,1.175,.84,.08]];TRA.r3=[[0,1.150,-1.15]];FAR.r5=[[.064,1.220,.82,.12],[-.064,1.220,.82,.12]];TRA.r5=[[0,1.040,-1.20]];FAR.r6=[[.042,1.170,.815,.11],[-.042,1.170,.815,.11]];TRA.r6=[[0,1.0895,-1.12]];FAR.r7=[[0,1.201,.865,.10],[0,1.141,.870,.10]];TRA.r7=[[0,1.116,-.958]]}}
  if(window.CAR){const L=CAR.LUGA,A=CAR.ONDEA;if(L?.moto){// sup: os suportes de cada peça, para nada ficar solto no ar
    const d=(a,b,r)=>[-1,1].map(q=>[[q*a[0],a[1],a[2]],[q*b[0],b[1],b[2]],r]),mil=d([.05,.996,.728],[.05,1.062,.725],.009);
    L.r4={...L.moto,len:[[.045,1.168,.818,.033]],teto:[.17,1.516,.752],par:[.20,1.003,.725],mil:[[.165],1.066,.750,.044],re:[.10,1.078,-1.158],mal:[.302,.975,-.70],rolo:[0,1.172,-.86],ban:[.035,1.135,-1.03],
     sup:{teto:d([.06,1.516,.745],[.06,1.500,.65],.008),par:d([.05,1.003,.715],[.05,1.062,.725],.009),mil,mila:mil,led:d([.03,1.080,-1.150],[.03,1.120,-1.10],.006),
      mal:[...d([.075,1.062,-.60],[.27,1.055,-.60],.009),...d([.075,1.070,-.80],[.27,1.055,-.80],.009),...d([.255,1.057,-.55],[.255,1.057,-.85],.009),...d([.10,.93,-.56],[.27,.90,-.60],.009)],
      rolo:[...d([.10,1.115,-.90],[.085,1.070,-.90],.007),...d([.10,1.115,-.82],[.085,1.070,-.82],.007)]}}};if(A?.moto)A.r4={...A.moto,p:[['x',0,-.300,.920,.195,.165]],num:[['z',1,0,1.375,.165,.20]],capo:[['x',0,.605,1.425,.13,.065]],lat:[['x',0,.33,.835,.20,.10]],tras:[['x',0,-.735,1.026,.15,.072]]};
   if(L?.moto){const d=(a,b,r)=>[-1,1].map(q=>[[q*a[0],a[1],a[2]],[q*b[0],b[1],b[2]],r]),mil=d([.04,.974,.780],[.04,1.048,.742],.009);
    L.r3={...L.moto,ang:.45,len:[[.045,1.170,.818,.0145],[.074,1.181,.769,.0145]],teto:[.15,1.476,.728],par:[.18,1.000,.715],mil:[[.150],1.042,.800,.042],re:[.09,1.120,-1.128],mal:[.320,.985,-.68],rolo:[0,1.190,-.84],ban:[.018,1.150,-.98],
     sup:{teto:d([.05,1.476,.720],[.05,1.446,.650],.008),par:d([.04,1.000,.705],[.04,1.052,.700],.009),mil,mila:mil,led:d([.020,1.122,-1.118],[.020,1.152,-1.09],.006),
      mal:[...d([.070,1.075,-.58],[.285,1.066,-.58],.009),...d([.055,1.092,-.78],[.285,1.066,-.78],.009),...d([.272,1.067,-.53],[.272,1.067,-.83],.009),...d([.10,1.0,-.48],[.275,1.062,-.58],.008)],
      rolo:[...d([.10,1.133,-.88],[.066,1.100,-.88],.007),...d([.10,1.133,-.80],[.078,1.090,-.80],.007)]}}}
   if(L?.moto){const d=(a,b,r)=>[-1,1].map(q=>[[q*a[0],a[1],a[2]],[q*b[0],b[1],b[2]],r]),mil=d([.06,.989,.755],[.06,1.060,.735],.009);
    L.r5={...L.moto,ang:.04,len:[[.064,1.220,.810,.046]],teto:[.22,1.528,.738],par:[.20,1.002,.725],mil:[[.172],1.057,.775,.044],re:[.10,.992,-1.166],mal:[.314,.985,-.68],rolo:[0,1.214,-.985],ban:[.045,1.150,-1.083],
     sup:{teto:d([.07,1.528,.730],[.07,1.494,.690],.008),par:d([.05,1.002,.715],[.05,1.050,.695],.009),mil,mila:mil,led:d([.022,.992,-1.158],[.022,.988,-1.122],.006),
      mal:[...d([.120,1.055,-.60],[.280,1.062,-.60],.009),...d([.122,1.088,-.80],[.280,1.062,-.80],.009),...d([.266,1.063,-.54],[.266,1.063,-.84],.009),...d([.122,1.0,-.50],[.270,1.060,-.60],.008)],
      rolo:[...d([.10,1.156,-1.02],[.107,1.146,-1.01],.007),...d([.10,1.156,-.95],[.116,1.138,-.95],.007)]}}}
   if(A?.moto)A.r5={...A.moto,p:[['x',0,-.288,.893,.150,.155]],num:[['z',1,0,1.368,.190,.152]],capo:[['x',0,.615,1.415,.11,.055]],lat:[['x',0,.30,.775,.14,.07]],tras:[['x',0,-.52,1.005,.11,.045]]};
   if(L?.moto){const d=(a,b,r)=>[-1,1].map(q=>[[q*a[0],a[1],a[2]],[q*b[0],b[1],b[2]],r]),mil=d([.05,.978,.780],[.05,1.016,.770],.009);
    L.r6={...L.moto,ang:.10,len:[[.042,1.134,.806,.029],[.042,1.208,.786,.029]],teto:[.20,1.507,.728],par:[.19,.962,.800],mil:[[.178],1.046,.800,.044],re:[.11,1.143,-1.098],mal:[.272,.985,-.70],rolo:[0,1.186,-.92],ban:[.080,1.134,-1.050],
     sup:{teto:d([.07,1.507,.720],[.07,1.472,.700],.008),par:d([.05,.962,.790],[.05,1.016,.770],.009),mil,mila:mil,led:d([.04,1.143,-1.090],[.04,1.118,-1.075],.006),
      mal:[...d([.106,1.108,-.79],[.245,1.076,-.79],.009),...d([.095,1.050,-.60],[.245,1.076,-.60],.009),...d([.230,1.077,-.54],[.230,1.077,-.86],.009)],
      rolo:[...d([.10,1.140,-.965],[.105,1.118,-.985],.007),...d([.10,1.140,-.875],[.107,1.116,-.855],.007)]}}}
   if(A?.moto)A.r6={...A.moto,p:[['x',0,-.305,.893,.17,.165]],num:[['z',1,0,1.368,.196,.168]],capo:[['x',0,.648,1.355,.074,.040]],lat:[['x',0,.395,.716,.12,.05]],tras:[['x',0,-.455,.842,.13,.050]]};
   if(L?.moto){const d=(a,b,r)=>[-1,1].map(q=>[[q*a[0],a[1],a[2]],[q*b[0],b[1],b[2]],r]),mil=d([.05,.972,.775],[.05,1.036,.755],.009);
    L.r7={...L.moto,ang:.06,len:[[0,1.1115,.846,.0215],[0,1.171,.850,.0215],[0,1.2305,.838,.0215]],teto:[.18,1.500,.748],par:[.19,.990,.770],mil:[[.170],1.046,.795,.044],re:[.10,1.066,-.958],mal:[.320,.985,-.66],rolo:[0,1.268,-.70],ban:[.052,1.165,-.880],
     sup:{teto:d([.06,1.500,.740],[.06,1.480,.690],.008),par:d([.05,.990,.760],[.05,1.036,.745],.009),mil,mila:mil,led:d([.035,1.066,-.950],[.035,1.092,-.920],.006),
      mal:[...d([.090,1.085,-.56],[.290,1.066,-.56],.009),...d([.080,1.085,-.78],[.290,1.066,-.78],.009),...d([.274,1.067,-.50],[.274,1.067,-.82],.009)],
      rolo:[...d([.085,1.215,-.740],[.080,1.170,-.740],.007),...d([.085,1.215,-.660],[.085,1.175,-.660],.007)]}}}
   if(A?.moto)A.r7={...A.moto,p:[['x',0,-.385,.985,.150,.150]],num:[['z',1,0,1.384,.170,.158]],capo:[['x',0,.600,1.180,.12,.055]],lat:[['x',0,.250,.900,.10,.05]],tras:[['x',0,-.565,.955,.14,.052]]};
   if(A?.moto)A.r3={...A.moto,p:[['x',0,-.292,.905,.17,.165]],num:[['z',1,0,1.345,.132,.150]],capo:[['x',0,.585,1.412,.10,.05]],lat:[['x',0,.355,.805,.14,.07]],tras:[['x',0,-.70,1.003,.14,.065]]}}
  let fg=null;const a0=animaMaq;animaMaq=function(o,e,dt){const r=a0(o,e,dt);
   if(o.minha&&o.duas){// o escape novo sai do lado direito
    if(!fg)fg=o.corpo.children.find(q=>q.isGroup&&q.renderOrder==10)||null;if(fg&&fg.parent===o.corpo&&fg.r4_!==o.r4){fg.r4_=o.r4;fg.position.set(...o.r4?.fogo||[0,0,0])}}
   if(o.r4&&o.ux&&o.acerto&&!o.r3){o.r3=1;
    for(const m of new Set([o.corpo.children[0].material,o.guid.malha.material,o.garfo.children[0].material,o.tras.malha.material]))troca(m,'r4',s=>{s.fragmentShader=s.fragmentShader.replace('float rz_=0.','float rr_=.5,rz_=0.')
     .replace(/\{vec2 q=vMapUv\*1024\.;[\s\S]*?\}\s*diffuseColor\*=dx_;/,`{${PELE}mt_=me_*.95;pt_=(1.-me_)*smoothstep(.46,.28,rr_);}\ndiffuseColor*=dx_;`)
     .replace(/\{float cl_=max\([\s\S]*?roughnessFactor=rz_;/,`{rz_=rr_;lk_=max(pt_*.85,mt_*.2);float sq_=clamp(sj_,0.,1.);if(mt_>.3)sq_*=.62;rz_=mix(rz_,.97,sq_);mt_*=1.-.75*sq_;lk_*=1.-smoothstep(.02,.52,sq_);}\nroughnessFactor=rz_;`)});
    for(const w of o.rodas)troca(w.w.material,'rr4',s=>{s.fragmentShader=s.fragmentShader.replace(/float metalnessFactor=0\.;\{float r_=[\s\S]*?diffuseColor\.rgb\*=mix\(1\.75,1\.,bo_\);\}/,`float metalnessFactor=0.;{float rr_;${PELE}float sq_=clamp(sj_,0.,1.);roughnessFactor=mix(rr_,.96,sq_);metalnessFactor=me_*.9*(1.-sq_*.8);}`)})}
   return r}})}
