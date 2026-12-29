// Um carro diferente por dupla: seis UTVs e quatro caminhonetes (veiculo_utv e veiculo_pickup novos).
// Carregar DEPOIS de liga_veiculo.js, liga_traseira.js e liga_utv.js e antes de jogo.js. Com os modelos antigos não muda nada.
{const soma=(a,b)=>{if(!a||!b)return a||b;a=a.index?a.toNonIndexed():a;b=b.index?b.toNonIndexed():b;const g=new THREE.BufferGeometry();for(const k in b.attributes){const p=a.attributes[k],q=b.attributes[k];if(!p)continue;const s=q.itemSize,o=new Float32Array((p.count+q.count)*s);let n=0;for(const e of[p,q])for(let i=0;i<e.count;i++)for(let j=0;j<s;j++)o[n++]=e.getComponent(i,j);g.setAttribute(k,new THREE.BufferAttribute(o,s))}return g};
 const DE={utv:{225:0,277:1,201:2,206:3,205:4,278:5},pickup:{303:0,301:1,315:2,304:3}},
 // cor da roda de cada um (multiplica o cinza da roda)
 ARO={utv:[[1,1,1],[1.7,1.7,1.7],[2.2,.45,.4],[2.4,1.7,.35],[.9,2.0,.4],[.55,.55,.57]],pickup:[[1,1,1],[1.7,1.7,1.7],[2.3,1.25,.4],[.6,.6,.62]]},rodas={};
 const no0=Glb.no,maquina0=maquina;let atual=0;
 Glb.no=function(m,n,...r){if(n!='corpo'||!DE[m])return no0.call(Glb,m,n,...r);const b=no0.call(Glb,m,'base',...r);if(!b&&!no0.call(Glb,m,'base',r[0],r[1]))return no0.call(Glb,m,n,...r);return soma(b,no0.call(Glb,m,'corpo'+atual,...r))};
 maquina=function(p,minha){const d=DE[p.mod];atual=d?d[p.num]??Math.abs(p.num|0)%ARO[p.mod].length:0;let o;try{o=maquina0(p,minha)}finally{var v=atual;atual=0}
  // só o aro muda de cor, o pneu continua preto
  if(d&&Glb.tem(p.mod)&&Glb.tem('roda')&&o.rodas)for(const r of o.rodas){const k=p.mod+v;if(!r.w.geometry.attributes.color||!r.w.material.map)continue;r.w.geometry=rodas[k]||(rodas[k]=(()=>{const g=r.w.geometry.clone(),P=g.attributes.position,C=g.attributes.color,a=ARO[p.mod][v];let R=0;for(let i=0;i<P.count;i++)R=Math.max(R,Math.hypot(P.getY(i),P.getZ(i)));for(let i=0;i<P.count;i++)if(Math.hypot(P.getY(i),P.getZ(i))<R*.60)C.setXYZ(i,C.getX(i)*a[0],C.getY(i)*a[1],C.getZ(i)*a[2]);return g})())}
  return o}}
