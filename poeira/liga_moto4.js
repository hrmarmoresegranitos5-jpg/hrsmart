// Motos de rali refeitas (veiculo_moto4): duas famílias de carenagem, uma pintura por piloto, roda de cravo com aro preto.
// Carregar DEPOIS de liga_moto.js e ANTES de jogo.js. Sem o arquivo do modelo continuam as motos de antes.
{const DE={4:'a',5:'a',3:'b',7:'b',6:'b'},L={a:{n:[1.375,.838,-.165,.125],luz:[1.087,-1.110]},b:{n:[1.375,.850,-.165,.125],luz:[1.115,-1.110]}};
 MODELOS.veiculo_moto4='modelos/veiculo_moto4.json';for(const n of[3,5,6,7])MODELOS['veiculo_m'+n]='modelos/veiculo_m'+n+'.json';
 for(const n of[3,4,5,6,7])MODELOS['veiculo_roupa'+n]='modelos/veiculo_roupa'+n+'.json';
 const maquina0=maquina,corpo0=corpoG,no0=Glb.no,mapa0=Glb.mapa,cache={};let gr=null,mr=null,atual=0;
 const pintura=(n,minha)=>{const c=Glb.mapa(n==4?'moto4':'m'+n)||Glb.mapa('moto4');if(!c)return null;c.anisotropy=8;if(minha)return c;const k='m'+n;if(!cache[k]){const q=document.createElement('canvas');q.width=q.height=1024;const x=q.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c.image,0,0,1024,1024);const t=c.clone();t.source=new THREE.Source(q);t.anisotropy=4;t.needsUpdate=true;cache[k]=t}return cache[k]};
 // roupa pintada de cada piloto: mesma malha e mesmos ossos do macacão do jogo, só muda a pintura
 corpoG=function(c1,c2,cal,mx,moto){const C=corpo0(c1,c2,cal,mx,moto),num=atual||moto&&PILOTOS.find(p=>p.mod=='moto'&&p.c1==c1&&p.c2==c2)?.num||0,k='roupa'+num;if(!moto||!num||!Glb.tem(k)||!Glb.tem('roupa4'))return C;const sk=C.g.children.find(o=>o.isSkinnedMesh),g=Glb.no('roupa4','macacao','#fff','#fff');if(sk&&g&&g.attributes.position.count==sk.geometry.attributes.position.count){const G=sk.geometry.clone();for(const a of['position','normal','uv','color'])G.setAttribute(a,g.attributes[a]);G.boundingSphere=sk.geometry.boundingSphere;sk.geometry=G;sk.material=cache[k]||(cache[k]=new THREE.MeshStandardMaterial({map:Glb.mapa(k),vertexColors:true,roughness:.88,metalness:0,envMap:matCarro.envMap,envMapIntensity:.3}))}
  // bota escura com a canela na cor do piloto
  const tinge=(m,r,g_,b)=>{const c=m?.geometry?.attributes.color;if(!c)return;const G=m.geometry=m.geometry.clone(),q=c.clone();for(let i=0;i<q.count;i++)q.setXYZ(i,c.getX(i)*r,c.getY(i)*g_,c.getZ(i)*b);G.setAttribute('color',q)},a=new THREE.Color(c1);for(const s of['1','-1']){tinge(C.M['pe'+s],.16,.16,.17);tinge(C.M['ca'+s],a.r*.9+.04,a.g*.9+.04,a.b*.9+.04)}return C};
 maquina=function(p,minha){if(p.mod!='moto'||!Glb.tem('moto4')||!Glb.tem('moto'))return maquina0(p,minha);const f=DE[p.num]||'ab'[Math.abs(p.num|0)%2],q=L[f];
  Glb.no=(m,n,...r)=>m!='moto'?no0(m,n,...r):n=='balanca'?no0('moto4','balanca',...r):/^(base|corpo\d|guidao\d|garfo\d)$/.test(n)?n=='base'?no0('moto4','corpo'+f,...r):n[0]=='c'?r[2]?no0('moto4','corpo'+f,...r):vazio():no0('moto4',n.slice(0,-1)+f,...r):no0(m,n,...r);
  let o;atual=DE[p.num]?p.num:0;try{o=maquina0(p,minha)}finally{Glb.no=no0;atual=0}
  const m=o.corpo.children[0].material,t=pintura(p.num,minha);if(t)m.map=t;o.t303=1;
  gr=gr||Glb.no('moto4','roda','#fff','#fff');mr=mr||new THREE.MeshStandardMaterial({map:Glb.mapa('moto4'),vertexColors:true,roughness:.7,metalness:.03,envMap:matCarro.envMap,envMapIntensity:.35});for(const r of o.rodas){r.w.geometry=gr;r.w.material=mr}
  const pl=o.corpo.children.filter(e=>e.geometry?.type=='PlaneGeometry'&&e.material.map&&Math.abs(e.position.x)<.01)[0];if(pl){pl.position.set(0,q.n[0],q.n[1]);pl.rotation.set(q.n[2],0,0);pl.scale.setScalar(q.n[3]/.15)}
  for(const e of o.corpo.children)if(e.material===o.luz)e.position.set(0,...q.luz);
  return o};
 const vazio=()=>{const g=new THREE.BufferGeometry();for(const[k,n]of[['position',3],['normal',3],['color',3],['uv',2],['braco',1]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(0),n));return g}}
