// versão 1. Haste cromada do garfo das motos: liga o tubo de cima à canela quando a suspensão abre. Sem ela o garfo aparecia partido no ar.
// Carregar DEPOIS de liga_rival.js e ANTES de jogo.js. Sobe e desce com a canela (o.garfo); não mexe em física. Vale para o jogador e para os adversários.
{const guarda=new WeakMap();let mt=null;
 // mede a canela de cada moto: topo e centro do tubo direito, na conta do próprio garfo
 const haste=G=>{if(guarda.has(G))return guarda.get(G);const P=G.attributes.position;let t=-9,a=9,b=-9,c=9,d=-9,r=null;
  for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i);if(x>.05&&x<.16&&Math.abs(z-.044)<.05)t=Math.max(t,P.getY(i))}
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);if(y>t-.06&&x>.05&&x<.16&&Math.abs(z-.044)<.045){a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,z);d=Math.max(d,z)}}
  if(t>-.8&&t<-.4&&b>a){const x=(a+b)/2,z=(c+d)/2,um=new THREE.CylinderGeometry(.0205,.0205,.34,10,1,true).toNonIndexed(),p=um.attributes.position,n=um.attributes.normal,Q=new Float32Array(p.count*6),N=new Float32Array(p.count*6);
   for(let l=0;l<2;l++)for(let i=0;i<p.count;i++){const k=(l*p.count+i)*3;Q[k]=p.getX(i)+(l?-x:x);Q[k+1]=p.getY(i)+t+.07;Q[k+2]=p.getZ(i)+z;N[k]=n.getX(i);N[k+1]=0;N[k+2]=n.getZ(i)}
   r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(Q,3));r.setAttribute('normal',new THREE.BufferAttribute(N,3))}
  guarda.set(G,r);return r};
 const maquina0=maquina;maquina=function(p,minha){const o=maquina0(p,minha);try{if(p.mod=='moto'&&o.garfo?.children[0]?.isMesh){const g=haste(o.garfo.children[0].geometry);if(g){mt=mt||new THREE.MeshStandardMaterial({color:'#c9ced2',roughness:.22,metalness:.9,envMap:matCarro.envMap,envMapIntensity:1});const h=new THREE.Mesh(g,mt);h.name='haste';o.garfo.add(h)}}}catch(e){}return o}}
