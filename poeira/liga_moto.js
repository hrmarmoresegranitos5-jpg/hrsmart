// Versão 2: cinco motos diferentes, uma por piloto (veiculo_moto novo). Com o veiculo_moto antigo continua a moto única.
// Moto nova: quadro, guidão, garfo e balança com textura, rodas raiadas, piloto de trilha e luz de freio.
// Carregar depois de liga_veiculo.js e antes de jogo.js. Precisa em MODELOS: veiculo_moto, veiculo_motopiloto e veiculo_piloto.
{// junta motor e quadro, iguais em todos, com o corpo de cada modelo
 const soma=(a,b)=>{a=a.index?a.toNonIndexed():a;b=b.index?b.toNonIndexed():b;const g=new THREE.BufferGeometry();for(const k in b.attributes){const p=a.attributes[k],q=b.attributes[k];if(!p)continue;const L=[p,q].map(e=>{const o=new Float32Array(e.count*e.itemSize);for(let i=0;i<e.count;i++)for(let j=0;j<e.itemSize;j++)o[i*e.itemSize+j]=e.getComponent(i,j);return o}),o=new Float32Array(L[0].length+L[1].length);o.set(L[0]);o.set(L[1],L[0].length);g.setAttribute(k,new THREE.BufferAttribute(o,q.itemSize))}return g};
 const maquina0=maquina,corpo0=corpoG,mats={},mat=(k,ru)=>mats[k+ru]||(mats[k+ru]=new THREE.MeshStandardMaterial({map:Glb.mapa(k),vertexColors:true,roughness:ru,metalness:.03,envMap:matCarro.envMap,envMapIntensity:ru<.4?.7:.35}));let gr=null,gl=null,molde=null;
 // uma moto por piloto, todas 450 de rali com torre, como na prova: 0 #4, 1 #3, 2 #7, 3 #6, 4 #5. n = placa da frente (altura, frente, inclinação, tamanho); aro = cor da roda; luz = lanterna
 const DE={4:0,3:1,7:2,6:3,5:4},MOD=[{n:[1.445,.792,-.30,.15],aro:[.80,.95,1.35],luz:[1.050,-1.036]},{n:[1.445,.792,-.30,.15],aro:[.60,.66,.85],luz:[1.0905,-1.036]},{n:[1.398,.792,-.33,.13],aro:[.60,.66,.85],luz:[1.050,-1.036]},{n:[1.445,.792,-.30,.15],aro:[1,1,1],luz:[1.077,-1.036]},{n:[1.398,.792,-.33,.13],aro:[.70,.85,1.5],luz:[1.077,-1.036]}],rodas={},qual_=p=>DE[p.num]??Math.abs(p.num|0)%5;
 // piloto: troca as peças presas a cada osso e veste o macacão; a animação continua a do jogo
 corpoG=function(c1,c2,cal,mx,moto){const C=corpo0(c1,c2,cal,mx,moto);if(!moto||!Glb.tem('motopiloto')||!Glb.tem('piloto'))return C;const M=C.M,poe=(m,de,no,ru)=>{const g=Glb.no(de,no,c1,c2);if(g&&m&&m.isMesh){m.geometry=g;m.material=mat(de,ru)}};
  poe(M.cab,'motopiloto','capacete',.26);poe(M.pei,'motopiloto','colete',.6);for(const s of['1','-1']){poe(M['ma'+s],'piloto',s=='1'?'mao_d':'mao_e',.75);poe(M['an'+s],'motopiloto','cotovelo',.7);poe(M['cx'+s],'motopiloto','joelho',.6);poe(M['ca'+s],'motopiloto',s=='1'?'cano_d':'cano_e',.6);poe(M['pe'+s],'motopiloto','bota',.6)}
  const sk=C.g.children.find(o=>o.isSkinnedMesh),g=Glb.no('piloto','macacao',c1,c2);if(sk&&g){if(!molde){const q=corpo0('#fff','#fff','#fff',new THREE.Group(),false).g.children.find(o=>o.isSkinnedMesh).geometry;molde=q.attributes}if(molde.position.count==g.attributes.position.count){g.setAttribute('skinIndex',molde.skinIndex);g.setAttribute('skinWeight',molde.skinWeight);g.boundingSphere=GC.g.boundingSphere;sk.geometry=g;sk.material=mat('piloto',.86)}}
  return C};
 maquina=function(p,minha){const novas=p.mod=='moto'&&Glb.tem('moto')&&!!Glb.no('moto','base','#fff','#fff'),v=novas?qual_(p):0,no0=Glb.no;
  if(novas){Glb.no=(m,n,...r)=>m!='moto'||n=='balanca'?no0(m,n,...r):n=='corpo'&&!r[2]?soma(no0(m,'base',...r),no0(m,n+v,...r)):no0(m,n+v,...r)}
  let o;try{o=maquina0(p,minha)}finally{Glb.no=no0}if(p.mod!='moto'||!Glb.tem('moto'))return o;const mt=o.corpo.children[0].material;
  // guidão, garfo e balança vêm sem imagem: usam a mesma do quadro
  for(const m of[o.guid?.malha,o.garfo?.children[0],o.tras?.malha])if(m)m.material=mt;
  if(Glb.tem('motopiloto')){gr=gr||Glb.no('motopiloto','roda','#fff','#fff');if(gr)for(const r of o.rodas){r.w.geometry=gr;r.w.material=mat('motopiloto',.7);if(novas)r.w.material=rodas[v]||(rodas[v]=(()=>{const m=r.w.material.clone();m.color.setRGB(...MOD[v].aro);return m})())}}
  // a animação do jogo já muda a cor de o.luz na freada; a moto não tinha nenhuma
  if(!o.luz){o.luz=new THREE.MeshBasicMaterial({color:0x8a0f0c});gl=gl||new THREE.PlaneGeometry(.092,.026).rotateY(Math.PI);const m=new THREE.Mesh(gl,o.luz);m.position.set(0,1.057,-1.0215);o.corpo.add(m);if(novas)m.position.set(0,...MOD[v].luz)}
  // placa da frente no lugar certo de cada moto; em duas delas ela vira junto com o guidão
  if(novas){const q=o.corpo.children.filter(m=>m.geometry?.type=='PlaneGeometry'&&m.material.map&&Math.abs(m.position.x)<.01)[0],[y,z,a,k]=MOD[v].n;if(q){q.position.set(0,y,z);q.rotation.set(a,0,0);q.scale.setScalar(k/.15);if(MOD[v].g&&o.guid){o.corpo.updateMatrixWorld(true);o.guid.attach(q)}}}
  return o}}
