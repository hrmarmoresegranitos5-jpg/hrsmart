// Caminhonetes 303, 301, 315 e 304 em alta definição (v3): as três primeiras usam uma forma só (veiculo_t303, nó base) e, por carro, a pintura e o equipamento de teto (nó extra); a 304 tem forma própria (veiculo_t304).
// Carregar DEPOIS de liga_frota.js e ANTES de jogo.js. Sem o arquivo do modelo não muda nada.
{for(const k of['t303','t301','t315','t304','roda303'])MODELOS['veiculo_'+k]='modelos/veiculo_'+k+'.json';
 const LISTA={303:[1,1,1],301:[1.75,1.75,1.75],315:[1.9,1.25,.62],304:[.42,.42,.44]},// cor da liga de cada um
 no0=Glb.no,maquina0=maquina,cache={};let uso=0;
 const soma=(a,b)=>{const g=new THREE.BufferGeometry();for(const k in a.attributes){const p=a.attributes[k],q=b.attributes[k];if(!q)continue;const o=new Float32Array(p.array.length+q.array.length);o.set(p.array);o.set(q.array,p.array.length);g.setAttribute(k,new THREE.BufferAttribute(o,p.itemSize))}return g};
 Glb.no=function(m,n,...r){if(uso&&m=='pickup'&&n=='corpo'){const g=no0.call(Glb,uso==304?'t304':'t303','base',...r);if(g){const x=no0.call(Glb,'t'+uso,'extra',...r);return x?soma(g,x):g}}return no0.call(Glb,m,n,...r)};
 // adversário usa a pintura em 1024 para poupar memória do celular; o carro do jogador usa a de 2048
 const pintura=(n,minha)=>{const c=Glb.mapa('t'+n);if(!c)return null;c.anisotropy=8;if(minha)return c;const k='m'+n;if(!cache[k]){const q=document.createElement('canvas');q.width=q.height=1024;const x=q.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c.image,0,0,1024,1024);const t=c.clone();t.source=new THREE.Source(q);t.anisotropy=4;t.needsUpdate=true;cache[k]=t}return cache[k]};
 // a roda só tem desenho do lado +x: do outro lado do carro ela entra virada
 const roda=(n,vira)=>{const k='r'+n+(vira?1:0);if(cache[k])return cache[k];const g=Glb.no('roda303','roda','#fff','#fff'),P=g.attributes.position,C=g.attributes.color,a=LISTA[n];let R=0;for(let i=0;i<P.count;i++)R=Math.max(R,Math.hypot(P.getY(i),P.getZ(i)));for(let i=0;i<P.count;i++)if(Math.hypot(P.getY(i),P.getZ(i))<R*.545)C.setXYZ(i,C.getX(i)*a[0],C.getY(i)*a[1],C.getZ(i)*a[2]);if(vira)g.rotateY(Math.PI);return cache[k]=g};
 maquina=function(p,minha){const n=p.mod=='pickup'&&LISTA[p.num]&&(p.num==304||Glb.tem('t303'))&&Glb.tem('t'+p.num)?p.num:0;if(!n)return maquina0(p,minha);let o;uso=n;try{o=maquina0(p,minha)}finally{uso=0}
  o.t303=1;const m=o.corpo.children[0]?.material,pt=pintura(n,minha);if(m?.map&&pt)m.map=pt;
  // ventoinhas e barra alta do modelo antigo: a barra desce para o teto
  for(const v of o.vent||[])o.corpo.remove(v);o.vent=null;
  for(const e of o.corpo.children)if(e.isMesh&&e.material.map&&e.material.map===Glb.mapa('traseira')){if(!cache.luz){const g=e.geometry.clone(),P=g.attributes.position;for(let i=0;i<P.count;i++)if(P.getY(i)>1.7){P.setY(i,P.getY(i)+.026);P.setZ(i,P.getZ(i)+.717)}cache.luz=g}e.geometry=cache.luz}
  if(Glb.tem('roda303'))for(const r of o.rodas)if(r.w.material.map){const q=new THREE.Vector3();o.g.updateMatrixWorld(true);o.g.worldToLocal(r.w.getWorldPosition(q));r.w.geometry=roda(n,q.x<0)}
  return o};
 // Dois acertos no material do veiculo_real.js, feitos na hora de montar:
 // 1) nas quatro caminhonetes e nas motos novas a pintura vem da imagem (lá a imagem só servia para a sujeira);
 // 2) em TODOS os carros: peça solta é escondida em y=-50 e o balanço do para-barro a esticava numa haste gigante. Conserto definitivo lá, na função mole: somar &&position.y>-9. na condição do para-barro.
 addEventListener('load',()=>{const a0=animaMaq;animaMaq=function(o,e,dt){const r=a0(o,e,dt);if(o.ux&&!o.acerto){o.acerto=1;const t=!!o.t303,L=new Set([o.corpo.children[0],o.guid?.malha,o.garfo?.children[0],o.tras?.malha].map(e=>e?.material).filter(m=>m?.map&&!m.ac_));for(const m of L){m.ac_=1;const c0=m.onBeforeCompile,k0=m.customProgramCacheKey();m.onBeforeCompile=(s,q)=>{c0?.call(m,s,q);if(t)s.fragmentShader=s.fragmentShader.replace('dx_.rgb=mix(vec3(1.),dx_.rgb,.16);','');if(!s.vertexShader.includes('position.y>-9.'))s.vertexShader=s.vertexShader.replace(/if\(abs\(position\.x\)>([\d.]+)&&position\.y</,'if(abs(position.x)>$1&&position.y>-9.&&position.y<')};m.customProgramCacheKey=()=>k0+'ac'+(t?1:0);m.needsUpdate=true}}return r}})}
