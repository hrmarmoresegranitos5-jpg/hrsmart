// Versão 2: três quadriciclos diferentes, um por piloto (veiculo_quad novo). Com o veiculo_quad antigo continua o quadriciclo único.
// Quadriciclo novo: quadro, guidão e balança com textura, rodas em escala e luz de freio.
// Carregar depois de liga_veiculo.js e liga_moto.js (que veste o piloto) e antes de jogo.js. Precisa em MODELOS: veiculo_quad e veiculo_roda.
{// junta motor e quadro, iguais em todos, com o corpo de cada modelo
 const soma=(a,b)=>{a=a.index?a.toNonIndexed():a;b=b.index?b.toNonIndexed():b;const g=new THREE.BufferGeometry();for(const k in b.attributes){const p=a.attributes[k],q=b.attributes[k];if(!p)continue;const L=[p,q].map(e=>{const o=new Float32Array(e.count*e.itemSize);for(let i=0;i<e.count;i++)for(let j=0;j<e.itemSize;j++)o[i*e.itemSize+j]=e.getComponent(i,j);return o}),o=new Float32Array(L[0].length+L[1].length);o.set(L[0]);o.set(L[1],L[0].length);g.setAttribute(k,new THREE.BufferAttribute(o,q.itemSize))}return g};
 const maquina0=maquina;let gr=null,mr=null,gl=null;
 // um por piloto, todos esportivos, como na prova: 0 #100, 1 #107 (com torre e bolha), 2 #101 (tanque extra). n = placa da frente (altura, frente, inclinação, tamanho); aro = cor da roda; luz = lanterna
 const DE={100:0,107:1,101:2},MOD=[{n:[.845,.93,-1.02,.15],aro:[.75,.75,.80],luz:[.955,-1.0315]},{n:[.830,1.015,-.96,.16],aro:[1.5,1.5,1.5],luz:[.86,-1.0765]},{n:[.830,1.015,-.96,.16],aro:[1.35,1.0,.55],luz:[.86,-1.0765]}],rodas={};
 maquina=function(p,minha){const novas=p.mod=='quad'&&Glb.tem('quad')&&!!Glb.no('quad','base','#fff','#fff'),v=DE[p.num]??Math.abs(p.num|0)%3,no0=Glb.no;
  if(novas){Glb.no=(m,n,...r)=>m!='quad'||n=='balanca'?no0(m,n,...r):n=='corpo'&&!r[2]?soma(no0(m,'base',...r),no0(m,n+v,...r)):no0(m,n+v,...r)}
  let o;try{o=maquina0(p,minha)}finally{Glb.no=no0}if(p.mod!='quad'||!Glb.tem('quad'))return o;const mt=o.corpo.children[0].material;
  for(const m of[o.guid?.malha,o.tras?.malha])if(m)m.material=mt;
  if(Glb.tem('roda')){if(!gr){gr=Glb.no('roda','roda','#fff','#fff');gr.scale(.69,.62,.62);mr=new THREE.MeshStandardMaterial({map:Glb.mapa('roda'),vertexColors:true,roughness:.8,metalness:.03,envMap:matCarro.envMap,envMapIntensity:.35})}for(const r of o.rodas){r.w.geometry=gr;r.w.material=novas?rodas[v]||(rodas[v]=(()=>{const m=mr.clone();m.color.setRGB(...MOD[v].aro);return m})()):mr}}
  if(!o.luz){o.luz=new THREE.MeshBasicMaterial({color:0x8a0f0c});gl=gl||new THREE.PlaneGeometry(.145,.030).rotateY(Math.PI);const m=new THREE.Mesh(gl,o.luz);m.position.set(0,.912,-1.0865);o.corpo.add(m);if(novas)m.position.set(0,...MOD[v].luz)}
  if(novas){const q=o.corpo.children.filter(m=>m.geometry?.type=='PlaneGeometry'&&m.material.map&&Math.abs(m.position.x)<.01)[0],[y,z,a,k]=MOD[v].n;if(q){q.position.set(0,y,z);q.rotation.set(a,0,0);q.scale.setScalar(k/.17)}}
  return o}}
