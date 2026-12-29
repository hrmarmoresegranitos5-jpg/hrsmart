// UTV novo: rodas da caminhonete em escala, lanternas de LED e luz de freio na gaiola.
// Carregar depois de liga_veiculo.js e liga_traseira.js e antes de jogo.js. Precisa em MODELOS: veiculo_utv, veiculo_roda e veiculo_traseira.
{const maquina0=maquina,E=.8;let gr=null,gl=null,mr=null;
 const luzes=()=>{const p=[],u=[],q=(x0,x1,y0,y1,z,a=0,b=1)=>{p.push(x1,y0,z,x0,y0,z,x0,y1,z,x1,y0,z,x0,y1,z,x1,y1,z);u.push(a,1,b,1,b,0,a,1,b,0,a,0)};
  for(const s of[1,-1]){const x=s*.52;q(x-.066,x+.066,.992,1.048,-1.6425)}q(-.16,.16,1.655,1.690,-.6465);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.computeVertexNormals();return g};
 maquina=function(p,minha){const o=maquina0(p,minha);if(p.mod!='utv'||!Glb.tem('utv'))return o;
  if(Glb.tem('roda')){if(!gr){gr=Glb.no('roda','roda','#fff','#fff');gr.scale(E,E,E);mr=new THREE.MeshStandardMaterial({map:Glb.mapa('roda'),vertexColors:true,roughness:.8,metalness:.03,envMap:matCarro.envMap,envMapIntensity:.35})}for(const r of o.rodas){r.w.geometry=gr;r.w.material=mr}}
  if(o.luz&&Glb.tem('traseira')){gl=gl||luzes();for(const m of o.corpo.children.filter(m=>m.material===o.luz))o.corpo.remove(m);const t=new THREE.MeshBasicMaterial({map:Glb.mapa('traseira')});t.color=o.luz.color;o.corpo.add(new THREE.Mesh(gl,t))}
  return o}}
