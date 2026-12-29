// Buggy novo: lanternas de LED e luz de freio alta. As rodas já vêm do liga_veiculo.js.
// Carregar depois de liga_veiculo.js e antes de jogo.js. Precisa em MODELOS: veiculo_buggy, veiculo_roda e veiculo_traseira.
{const maquina0=maquina;let gl=null;
 const luzes=()=>{const p=[],u=[],q=(x0,x1,y0,y1,z)=>{p.push(x1,y0,z,x0,y0,z,x0,y1,z,x1,y0,z,x0,y1,z,x1,y1,z);u.push(0,1,1,1,1,0,0,1,1,0,0,0)};for(const s of[.6,-.6])q(s-.094,s+.094,1.014,1.086,-2.0625);q(-.17,.17,1.735,1.770,-.7475);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.computeVertexNormals();return g};
 maquina=function(p,minha){const o=maquina0(p,minha);if(p.mod!='buggy'||!Glb.tem('buggy')||!o.luz||!Glb.tem('traseira'))return o;gl=gl||luzes();
  for(const m of o.corpo.children.filter(m=>m.material===o.luz))o.corpo.remove(m);const t=new THREE.MeshBasicMaterial({map:Glb.mapa('traseira')});t.color=o.luz.color;o.corpo.add(new THREE.Mesh(gl,t));return o}}
