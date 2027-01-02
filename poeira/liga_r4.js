// versão 11. Motos do jogador, uma categoria por preço da loja: 6 usada, 3 zero, 7 e 5 preparadas, 4 de equipe. Forma, relevo, brilho por material, mecânica e rodas próprias. Adversário, aparelho fraco e falta de arquivo ficam com as de antes.
// Carregar DEPOIS de liga_r277.js e ANTES de liga_cabine.js e de jogo.js. Para cada número N: modelos/veiculo_rN.json, modelos/veiculo_rrN.json, arte/rN-px.webp e arte/rN-roda-px.webp.
// Não mexe em física, medida de roda, batida nem carreira.
{// por moto: lanterna e saída do escape (diferença para a posição antiga)
 const FICHA={3:{luz:[0,1.108,-1.078],fogo:[-.354,-.005,.13]},4:{luz:[0,1.125,-.952],fogo:[-.354,-.005,.13]},5:{luz:[0,1.110,-1.078],fogo:[-.241,.095,-.17]},6:{luz:[0,.985,-1.147],fogo:[-.371,-.442,-.035],esc:[.42,1.25,1]},7:{luz:[0,1.120,-1.074],fogo:[-.362,-.010,.065]}},NS=Object.keys(FICHA);
 window.FICHA_R4=FICHA;
 // só a moto escolhida vem em alta, depois que a tela já abriu; até chegar aparece a leve do liga_rival.js, com o mesmo desenho. Cada uma tem o seu grupo, para a largada não esperar as cinco
 for(const n of NS){for(const k of['r'+n,'rr'+n])MODELOS['veiculo_'+k]='modelos/veiculo_'+k+'.json';GRUPO['moto#'+n]=['r'+n,'rr'+n]}
 const pega={};const falhou={};const relevo=k=>pega[k]||(pega[k]=new THREE.TextureLoader().load('arte/'+k+'.webp',t=>{t.ok_=1},undefined,()=>{falhou[k.slice(0,2)]=1}),pega[k].flipY=false,pega[k].colorSpace=THREE.NoColorSpace,pega[k].anisotropy=4,pega[k]);
 const chega=n=>Promise.all(['r'+n+'-px','r'+n+'-roda-px'].map(k=>new Promise(f=>{const t=relevo(k);let i=0;const v=()=>t.ok_||falhou[k.slice(0,2)]||i++>200?f():setTimeout(v,50);v()})));
 const espera={},pronta={},busca=n=>pronta[n]||(pronta[n]=Promise.all([Glb.pede('moto#'+n),chega(n)]).then(()=>{if(!Glb.tem('r'+n)||!Glb.tem('rr'+n)){delete pronta[n];espera[n]=performance.now()+15000}else pronta[n].ok=1}));
 const daVez=()=>{try{const n=+window.SELN();return window.MOD0()=='moto'&&FICHA[n]?n:0}catch(e){return 0}},fraco=()=>{try{return localStorage.getItem('poeira_fraco')==='1'}catch(e){return false}};
 // vermelho e verde: relevo; azul: até .45 é tinta, plástico ou borracha, de .5 em diante é metal
 const PELE=`vec4 pn_=texture2D(normalMap,vNormalMapUv);float me_=step(.475,pn_.b);rr_=clamp((pn_.b-me_*.5)/.45,.04,1.);`,
 RELEVO=`{vec3 mapN=vec3(texture2D(normalMap,vNormalMapUv).xy*2.-1.,0.);mapN.z=sqrt(max(.05,1.-dot(mapN.xy,mapN.xy)));normal=normalize(tbn*mapN);}`,
 troca=(m,chave,f)=>{if(!m||m.r3_)return;m.r3_=1;const c0=m.onBeforeCompile,k0=m.customProgramCacheKey();m.onBeforeCompile=(s,r)=>{c0?.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',RELEVO);f(s)};m.customProgramCacheKey=()=>k0+chave;m.needsUpdate=true};
 // cada peça na conta do eixo em que ela gira
 const inv=new THREE.Matrix4(),noEixo=(f,n,G)=>pega[f+n]||(pega[f+n]=Glb.no(f,n,'#fff','#fff').applyMatrix4(inv.compose(G.position,G.q0,G.scale).invert()));
 const maquina0=maquina;
 maquina=function(p,minha){const o=maquina0(p,minha);let fr=0;try{fr=localStorage.getItem('poeira_fraco')==='1'}catch(e){}const F='r'+p.num,ficha=FICHA[p.num];if(minha&&ficha&&!fr&&p.mod=='moto'&&!pronta[p.num]?.ok)return o;if(fr||!ficha||p.mod!='moto'||!minha||!o.t303||!o.guid||!o.tras||!Glb.tem(F)||!Glb.tem('r'+F)||falhou[F])return o;
  const b=o.corpo.children[0],mp=Glb.mapa(F);mp.anisotropy=8;b.geometry=pega[F+'corpo']||(pega[F+'corpo']=Glb.no(F,'corpo','#fff','#fff'));b.material.map=mp;b.material.normalMap=relevo(F+'-px');
  o.guid.malha.geometry=noEixo(F,'guidao',o.guid);o.garfo.children[0].geometry=noEixo(F,'garfo',o.guid);o.tras.malha.geometry=noEixo(F,'balanca',o.tras);
  // para-brisa num grupo à parte, senão vira vidro escuro de carro
  const gv=pega[F+'visor']||(pega[F+'visor']=Glb.no(F,'corpo','#fff','#fff',true));if(gv){const g=new THREE.Group();g.add(new THREE.Mesh(gv,new THREE.MeshStandardMaterial({color:'#9fb0ba',transparent:true,opacity:.30,roughness:.08,metalness:0,envMap:matCarro.envMap,envMapIntensity:1.2,depthWrite:false,side:THREE.DoubleSide})));o.corpo.add(g)}
  // número e placa já vêm pintados; a lanterna encosta na rabeta nova
  for(const e of o.corpo.children.slice(1))if(e.isMesh){if(e.material===o.luz){e.position.set(...ficha.luz);if(ficha.esc)e.scale.set(...ficha.esc)}else if(e.geometry.type=='PlaneGeometry'||e.material.transparent)o.corpo.remove(e)}
  const m=new THREE.MeshStandardMaterial({map:Glb.mapa('r'+F),normalMap:relevo(F+'-roda-px'),vertexColors:true,roughness:.8,metalness:0,envMap:matCarro.envMap,envMapIntensity:.4});m.map.anisotropy=8;
  const m2=m.clone();for(const r of o.rodas){const n=r.z>0?'rodaf':'rodat';r.w.geometry=pega[F+n]||(pega[F+n]=Glb.no('r'+F,n,'#fff','#fff'));r.w.material=r.z>0?m:m2;r.aro_=r.z>0?[.246,.283]:[.210,.246]}
  // versão leve da câmera de fora: corte de no máximo 2 mm, senão a balança fura e o aro entorta (liga_solda.js lê isto)
  for(const g of[b.geometry,o.guid.malha.geometry,o.garfo.children[0].geometry,o.tras.malha.geometry,...o.rodas.map(r=>r.w.geometry)])g.userData.fino=.002;
  o.r4=ficha;o.lg=F;return o};
 addEventListener('load',()=>{
  // no menu: pede a da vez e, quando chega, troca a leve pela inteira sem mexer em mais nada
  let visto=0,desde=0;setInterval(()=>{if(document.hidden||!window.JOGO||fraco())return;const n=daVez();if(!n)return;if(n!==visto){visto=n;desde=performance.now();return}
   if(performance.now()-desde<350)return;if(!pronta[n]){if((espera[n]||0)<performance.now())busca(n);return}if(pronta[n].ok&&JOGO.est=='menu'&&!falhou['r'+n]&&window.VITRINE){const m=window.VITM();if(m&&!m.r4&&!m.trocou_&&VITRINE())window.VITM().trocou_=1}},200);
  // medidas da moto nova para acessórios e adesivos
  // brilho do farol e da lanterna no lugar certo
  {const{FAR,TRA}=window.JOGO||{};if(FAR&&TRA){FAR.r3=[[0,1.168,.765,.10]];TRA.r3=[[0,1.108,-1.090]];FAR.r4=[[0,1.2015,.83,.085],[0,1.1345,.83,.085]];TRA.r4=[[0,1.125,-.965]];FAR.r5=[[.044,1.192,.83,.09],[-.044,1.192,.83,.09]];TRA.r5=[[0,1.110,-1.090]];FAR.r6=[[0,1.165,.725,.14]];TRA.r6=[[0,.985,-1.160]];FAR.r7=[[0,1.165,.885,.12]];TRA.r7=[[0,1.120,-1.088]]}}
  if(window.CAR){const L=CAR.LUGA,A=CAR.ONDEA,d=(a,b,r)=>[-1,1].map(q=>[[q*a[0],a[1],a[2]],[q*b[0],b[1],b[2]],r]);
   // par de apoio da mala: duas hastes saindo do corpo e a barra que as une
   const mala=(x0,y0,x1,y1,z0,z1)=>[...d([x0,y0,z0],[x1,y1,z0],.009),...d([x0,y0,z1],[x1,y1,z1],.009),...d([x1-.013,y1+.001,z0+.05],[x1-.013,y1+.001,z1-.05],.009)];
   if(L?.moto){const M=L.moto,mil=(z)=>d([.160,1.062,z-.023],[.104,1.045,.622],.009);
    const torre={teto:[.17,1.612,.742],par:[.18,1.008,.705],mal:[.320,.985,-.68]},st={teto:d([.05,1.612,.734],[.05,1.590,.640],.008),par:d([.104,1.008,.695],[.104,1.008,.640],.009),mal:mala(.105,1.040,.285,1.066,-.58,-.76)};
    L.r3={...M,...torre,ang:.05,len:[[0,1.168,.738,.036]],teto:[.17,1.458,.742],mil:[[.180],1.062,.745,.044],re:[.07,1.090,-1.072],rolo:[0,1.190,-.90],ban:[.040,1.135,-1.030],
     sup:{...st,teto:d([.05,1.458,.734],[.05,1.405,.706],.008),mil:mil(.745),mila:mil(.745),led:d([.022,1.090,-1.064],[.022,1.112,-1.050],.006),rolo:[...d([.10,1.133,-.94],[.066,1.122,-.94],.007),...d([.10,1.133,-.86],[.070,1.108,-.86],.007)]}};
    L.r4={...M,...torre,ang:.05,len:[[0,1.2015,.816,.022],[0,1.1345,.816,.022]],mil:[[.180],1.062,.770,.044],re:[.06,1.094,-.935],rolo:[0,1.204,-.895],ban:[.040,1.145,-.925],
     sup:{...st,mil:mil(.770),mila:mil(.770),led:d([.022,1.094,-.927],[.022,1.120,-.915],.006),rolo:[...d([.10,1.147,-.935],[.064,1.140,-.930],.007),...d([.10,1.147,-.855],[.070,1.118,-.855],.007)]}};
    L.r5={...M,...torre,ang:.05,len:[[.044,1.192,.812,.029]],mil:[[.180],1.062,.755,.044],re:[.07,1.084,-1.072],rolo:[0,1.248,-.950],ban:[.055,1.150,-1.030],
     sup:{...st,mil:mil(.755),mila:mil(.755),led:d([.022,1.084,-1.064],[.022,1.110,-1.050],.006),rolo:[...d([.10,1.191,-.990],[.054,1.184,-.985],.007),...d([.10,1.191,-.910],[.054,1.178,-.905],.007)]}};
    L.r6={...M,ang:.05,len:[[0,1.165,.706,.070]],teto:[.18,1.440,.655],par:[.18,1.030,.690],mil:[[.180],1.040,.745,.044],re:[.08,1.070,-1.082],mal:[.300,.985,-.68],rolo:[0,1.146,-.955],ban:[.100,1.090,-.985],
     sup:{teto:d([.05,1.440,.647],[.05,1.392,.622],.008),par:d([.100,1.030,.680],[.100,1.026,.622],.009),mil:mil(.745).map(([a,b,r])=>[[a[0],1.040,a[2]],[b[0],1.030,b[2]],r]),mila:mil(.745).map(([a,b,r])=>[[a[0],1.040,a[2]],[b[0],1.030,b[2]],r]),led:d([.05,1.070,-1.074],[.05,1.094,-1.060],.006),mal:mala(.114,1.002,.270,1.054,-.60,-.76),rolo:[...d([.10,1.096,-1.000],[.103,1.086,-1.000],.007),...d([.10,1.092,-.915],[.118,1.056,-.915],.007)]}};
    L.r7={...M,ang:.05,len:[[0,1.165,.860,.052]],teto:[.18,1.445,.752],par:[.19,.945,.735],mil:[[.150],1.015,.855,.044],re:[.045,1.066,-1.030],mal:[.335,.985,-.66],rolo:[0,1.296,-.70],ban:[.045,1.148,-.965],
     sup:{teto:d([.05,1.445,.744],[.05,1.398,.706],.008),par:d([.104,.945,.725],[.104,.945,.655],.009),mil:d([.135,1.020,.832],[.120,1.030,.765],.009),mila:d([.135,1.020,.832],[.120,1.030,.765],.009),led:d([.020,1.066,-1.022],[.020,1.090,-1.005],.006),mal:mala(.112,1.062,.300,1.066,-.56,-.78),rolo:[...d([.085,1.244,-.740],[.070,1.214,-.740],.007),...d([.085,1.244,-.660],[.072,1.214,-.660],.007)]}}}
   if(A?.moto){const M=A.moto;
    A.r3={...M,p:[['x',0,-.295,.905,.11,.14]],num:[['z',1,0,1.335,.165,.125]],capo:[['x',0,.33,.930,.14,.055]],lat:[['x',0,.235,1.045,.20,.07]],tras:[['x',0,-.49,.965,.17,.060]]};
    A.r4={...M,p:[['x',0,-.315,.900,.13,.155]],num:[['z',1,0,1.478,.180,.112]],capo:[['x',0,.33,.945,.15,.055]],lat:[['x',0,.255,1.070,.20,.06]],tras:[['x',0,-.585,.985,.15,.055]]};
    A.r5={...M,p:[['x',0,-.325,.905,.17,.19]],num:[['z',1,0,1.460,.180,.100]],capo:[['x',0,.285,.800,.21,.075]],lat:[['x',0,.245,1.050,.22,.07]],tras:[['x',0,-.570,.945,.15,.060]]};
    A.r6={...M,p:[['x',0,-.258,.895,.14,.12]],num:[['z',1,0,1.338,.145,.118]],capo:[['x',0,.27,1.000,.16,.045]],lat:[['x',0,.285,1.090,.17,.055]],tras:[['x',0,-.52,1.050,.22,.055]]};
    A.r7={...M,p:[['x',0,-.330,.938,.10,.10]],num:[['z',1,0,1.330,.140,.135]],capo:[['x',0,.285,.872,.15,.060]],lat:[['x',0,.265,.950,.28,.065]],tras:[['x',0,-.47,.938,.15,.055]]}}}
  let fg=null;const a0=animaMaq;animaMaq=function(o,e,dt){const r=a0(o,e,dt);
   if(o.minha&&o.duas){// o escape novo sai do lado direito
    if(!fg)fg=o.corpo.children.find(q=>q.isGroup&&q.renderOrder==10)||null;if(fg&&fg.parent===o.corpo&&fg.r4_!==(o.r4||o.fogo_)){fg.r4_=o.r4||o.fogo_;fg.position.set(...o.r4?.fogo||o.fogo_||[0,0,0])}}
   if(o.r4&&o.ux&&o.acerto&&!o.r3){o.r3=1;
    for(const m of new Set([o.corpo.children[0].material,o.guid.malha.material,o.garfo.children[0].material,o.tras.malha.material]))troca(m,'r4',s=>{s.fragmentShader=s.fragmentShader.replace('float rz_=0.','float rr_=.5,rz_=0.')
     .replace(/\{vec2 q=vMapUv\*1024\.;[\s\S]*?\}\s*diffuseColor\*=dx_;/,`{${PELE}mt_=me_*.95;pt_=(1.-me_)*smoothstep(.46,.28,rr_);}\ndiffuseColor*=dx_;`)
     .replace(/\{float cl_=max\([\s\S]*?roughnessFactor=rz_;/,`{rz_=rr_;lk_=max(pt_*.85,mt_*.2);float sq_=clamp(sj_,0.,1.);if(mt_>.3)sq_*=.62;rz_=mix(rz_,.97,sq_);mt_*=1.-.75*sq_;lk_*=1.-smoothstep(.02,.52,sq_);}\nroughnessFactor=rz_;`)});
    for(const w of o.rodas)troca(w.w.material,'rr4',s=>{s.fragmentShader=s.fragmentShader.replace(/float metalnessFactor=0\.;\{float r_=[\s\S]*?diffuseColor\.rgb\*=mix\(1\.75,1\.,bo_\);\}/,`float metalnessFactor=0.;{float rr_;${PELE}float sq_=clamp(sj_,0.,1.);roughnessFactor=mix(rr_,.96,sq_);metalnessFactor=me_*.9*(1.-sq_*.8);}`)})}
   return r}})}
