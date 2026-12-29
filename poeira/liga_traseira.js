// Traseira da caminhonete viva: ventoinhas girando, lanternas de LED e barra que acende na freada.
// Carregar depois de liga_veiculo.js e antes de jogo.js. Precisa em MODELOS: veiculo_pickup (versão 3) e veiculo_traseira.
{const maquina0=maquina,anima0=animaMaq;let gv=null,gl=null;
 maquina=function(p,minha){const o=maquina0(p,minha);if(p.mod!='pickup'||!Glb.tem('traseira')||!Glb.tem('pickup')||!o.luz)return o;
  gv=gv||Glb.no('traseira','ventoinha','#fff','#fff');gl=gl||Glb.no('traseira','luzes','#fff','#fff');
  // os dois blocos vermelhos saem; as luzes novas dividem a mesma cor, então o freio do jogo já acende tudo
  for(const m of o.corpo.children.filter(m=>m.material===o.luz))o.corpo.remove(m);
  const t=new THREE.MeshBasicMaterial({map:Glb.mapa('traseira'),vertexColors:true});t.color=o.luz.color;o.corpo.add(new THREE.Mesh(gl,t));
  o.vent=[.287,-.287].map(x=>{const m=new THREE.Mesh(gv,matCarro);m.position.set(x,1.5868,-1.8636);m.rotation.set(0.47,0,0);o.corpo.add(m);return m});return o};
 animaMaq=function(o,e,dt){const r=anima0(o,e,dt);if(o.vent)for(const m of o.vent)m.rotation.z=(m.rotation.z+dt*(13+Math.min(12,Math.abs(e.v||0)*.4)))%6.28318;return r}}
