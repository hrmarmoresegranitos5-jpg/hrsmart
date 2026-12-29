// Quadriciclos de rali refeitos (veiculo_quad4): uma base com três torres, pintura e roupa de cada piloto (100, 101, 107), roda balão com anel parafusado.
// Carregar DEPOIS de liga_quad.js, liga_303.js e liga_moto4.js (que veste o piloto) e ANTES de jogo.js. Sem o arquivo do modelo continuam os quadriciclos de antes.
{const DE={107:'a',100:'b',101:'c'},ALT={a:1.235,b:1.200,c:1.225};
 MODELOS.veiculo_quad4='modelos/veiculo_quad4.json';for(const n of[100,101])MODELOS['veiculo_q'+n]='modelos/veiculo_q'+n+'.json';for(const n of[100,101,107])MODELOS['veiculo_roupa'+n]='modelos/veiculo_roupa'+n+'.json';
 const maquina0=maquina,cache={};let gr=null,mr=null;
 const pintura=(n,minha)=>{const c=Glb.mapa(n==107?'quad4':'q'+n)||Glb.mapa('quad4');if(!c)return null;c.anisotropy=8;if(minha)return c;if(!cache[n]){const q=document.createElement('canvas');q.width=q.height=1024;const x=q.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c.image,0,0,1024,1024);const t=c.clone();t.source=new THREE.Source(q);t.anisotropy=4;t.needsUpdate=true;cache[n]=t}return cache[n]};
 maquina=function(p,minha){if(p.mod!='quad'||!Glb.tem('quad4')||!Glb.tem('quad'))return maquina0(p,minha);const f=DE[p.num]||'abc'[Math.abs(p.num|0)%3],no0=Glb.no;
  Glb.no=(m,n,...r)=>m!='quad'?no0(m,n,...r):n=='base'||n=='balanca'?no0('quad4',n,...r):/^corpo/.test(n)?no0('quad4','torre'+f,...r):/^guidao/.test(n)?no0('quad4','guidao',...r):no0(m,n,...r);
  let o;window.ROUPA=DE[p.num]?p.num:0;try{o=maquina0(p,minha)}finally{Glb.no=no0;window.ROUPA=0}
  const m=o.corpo.children[0].material,t=pintura(p.num,minha);if(t)m.map=t;o.t303=1;o.fosco=1;
  gr=gr||Glb.no('quad4','roda','#fff','#fff');mr=mr||new THREE.MeshStandardMaterial({map:Glb.mapa('quad4'),vertexColors:true,roughness:.7,metalness:.03,envMap:matCarro.envMap,envMapIntensity:.4});for(const r of o.rodas){r.w.geometry=gr;r.w.material=mr}
  // placas: uma na frente da torre, uma de cada lado
  const pl=o.corpo.children.filter(e=>e.geometry?.type=='PlaneGeometry'&&e.material.map);for(const e of pl){const s=Math.sign(e.position.x)*(Math.abs(e.position.x)>.01),k=e.geometry.parameters.width;if(s){e.position.set(s*.1075,ALT[f]+.02,.622);e.rotation.set(0,s*Math.PI/2,0);e.scale.setScalar(.112/k)}else{e.position.set(0,ALT[f],.8235);e.rotation.set(-.05,0,0);e.scale.setScalar(.150/k)}}
  for(const e of o.corpo.children)if(e.material===o.luz)e.position.set(0,1.000,-.9665);
  return o}}
