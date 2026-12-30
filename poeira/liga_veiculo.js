// as formas antigas saíram dos arquivos: sem a nova, vale o desenho feito por código
{const t0=Glb.tem,P={quad:['quad4'],moto:['moto4'],pickup:['t303','t304'],utv:['u225','u278'],buggy:['b373']};Glb.tem=k=>t0.call(Glb,k)&&(!P[k]||k=='utv'&&window.POUCO&&MOD0()!='utv'||P[k].every(q=>t0.call(Glb,q)))}
// Liga a arte nova: roda, piloto e navegador. Carregar depois de arte.js e antes de jogo.js.
// Precisa em MODELOS: veiculo_pickup, veiculo_roda e veiculo_piloto (nomes de veículo, para o leitor atual já aceitar).
{const mats={},mat=(k,ru)=>mats[k+ru]||(mats[k+ru]=new THREE.MeshStandardMaterial({map:Glb.mapa(k),vertexColors:true,roughness:ru,metalness:.03,envMap:matCarro.envMap,envMapIntensity:ru<.4?.7:.35}));
 // ---- roda
 const maquina0=maquina,cacheR={};
 maquina=function(p,minha){const o=maquina0(p,minha);for(const r of o.rodas)r.leve=[r.w.geometry,r.w.material];if(Glb.tem('roda')&&['pickup','buggy'].includes(p.mod)){const g=cacheR.g||(cacheR.g=Glb.no('roda','roda','#fff','#fff'));for(const r of o.rodas){r.w.geometry=g;r.w.material=mat('roda',.8)}}return o};
 // ---- piloto e navegador: troca as peças presas a cada osso, a animação continua a mesma
 const corpo0=corpoG,PE={peito:'pei',mao_d:'ma1',mao_e:'ma-1'};let pesos=null;
 // cada ponto do macacão novo copia os pesos do ponto mais perto do corpo antigo
 const pesa=g=>{if(pesos)return pesos;const A=GC.g.attributes,q=A.position.array,n=A.position.count,p=g.attributes.position,si=new Uint8Array(p.count*4),sw=new Float32Array(p.count*4),me=new Map();
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=`${x.toFixed(4)},${y.toFixed(4)},${z.toFixed(4)}`;let r=me.get(k);if(!r){const b=[];for(let j=0;j<n;j++){const d=(q[j*3]-x)**2+(q[j*3+1]-y)**2+(q[j*3+2]-z)**2;if(b.length<4||d<b[3][0]){b.push([d,j]);b.sort((u,v)=>u[0]-v[0]);if(b.length>4)b.pop()}}
    const w=new Float32Array(10);let t=0;for(const[d,j]of b){const f=1/(d+1e-6);t+=f;for(let e=0;e<4;e++)w[A.skinIndex.array[j*4+e]]+=f*A.skinWeight.getComponent(j,e)}
    r=[...w].map((v,e)=>[v/t,e]).sort((u,v)=>v[0]-u[0]).slice(0,4);const s=r.reduce((u,v)=>u+v[0],0);r.forEach(v=>v[0]/=s);me.set(k,r)}
   for(let e=0;e<4;e++){si[i*4+e]=r[e][1];sw[i*4+e]=r[e][0]}}
  return pesos=[new THREE.BufferAttribute(si,4),new THREE.BufferAttribute(sw,4)]};
 corpoG=function(c1,c2,cal,mx,moto){const C=corpo0(c1,c2,cal,mx,moto);if(moto||!Glb.tem('piloto'))return C;const M=C.M,poe=(m,no,ru)=>{const g=Glb.no('piloto',no,c1,c2);if(g&&m.isMesh){m.geometry=g;m.material=mat('piloto',ru)}};
  poe(M.cab,'capacete',.24);poe(M.pei,'peito',.6);for(const s of['1','-1']){poe(M['ma'+s],s=='1'?'mao_d':'mao_e',.75);poe(M['an'+s],'punho',.75);poe(M['pe'+s],'bota',.75);poe(M['ca'+s],'cano',.75)}
  const sk=C.g.children.find(o=>o.isSkinnedMesh),g=Glb.no('piloto','macacao',c1,c2);if(sk&&g){const[a,b]=pesa(g);g.setAttribute('skinIndex',a);g.setAttribute('skinWeight',b);g.boundingSphere=GC.g.boundingSphere;sk.geometry=g;sk.material=mat('piloto',.86)}
  return C}}
