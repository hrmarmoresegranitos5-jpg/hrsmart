// versão 3: a da v53 do jogo com o conserto da versão leve das motos.
// Solda de pontos: as peças vinham com três pontos por triângulo, sem reaproveitar nenhum. Aqui cada peça ganha um índice, feito em segundo plano, e a placa calcula cada ponto uma vez só.
// A imagem não muda: a ordem dos triângulos e os atributos continuam os mesmos.
// No carro do jogador o índice leva também uma versão leve no fim; ela entra com a câmera de fora, no celular, e sai de perto, na batida, no estúdio e no Ultra.
// Quem troca a geometria de uma peça não precisa fazer nada: a nova entra na fila sozinha.
{let W=null,seq=0,ocup=0;const visto=new WeakSet(),pronto=new WeakMap(),espera=new Map(),fila=[],est={pecas:0,antes:0,depois:0,erros:0};
 try{W=new Worker('solda.js');W.onerror=()=>{W=null;fila.length=0};W.onmessage=e=>{const d=e.data,p=espera.get(d.id);espera.delete(d.id);ocup=0;if(!p)return;if(d.erro){est.erros++;return}aplica(p,d)}}catch(e){W=null}
 const serve=g=>!g.index&&!g.groups.length&&!Object.keys(g.morphAttributes).length&&g.attributes.position?.count>=90&&g.attributes.position.count%3==0&&Object.values(g.attributes).every(a=>a.isInstancedBufferAttribute||!a.isInterleavedBufferAttribute&&a.count===g.attributes.position.count);
 const poe=(g,r)=>{if(g.index||g.attributes.position!==r.pos||r.v!==r.pos.version)return;g.solV_=r.v;g.setIndex(r.at);if(r.lv){g.lv_=g.userData.lv_=[r.n,r.lv];g.setDrawRange(0,r.n)}};
 const aplica=(p,d)=>{const g=p.g,n=d.ix.length;if(g.index||g.attributes.position!==p.pos||p.v.some(([a,v])=>a.version!==v)){visto.delete(p.pos);return}
  let ix=d.ix;const usa=d.lv&&d.lv.length<n*.7;if(usa){ix=new Uint32Array(n+d.lv.length);ix.set(d.ix);ix.set(d.lv,n)}
  const r={pos:p.pos,v:p.pos.version,n,lv:usa?d.lv.length:0,at:new THREE.BufferAttribute(ix,1)};pronto.set(p.pos,r);poe(g,r);if(d.q)est.leves=(est.leves||'')+' '+n/3+'>'+d.q;est.pecas++;est.antes+=n;est.depois+=d.un};
 const solta=()=>{if(!W||ocup||!fila.length)return;const p=fila.shift(),g=p.g;if(!serve(g)){solta();return}ocup=1;const n=g.attributes.position.count,at=[],tr=[];p.pos=g.attributes.position;p.v=Object.values(g.attributes).filter(a=>!a.isInstancedBufferAttribute).map(a=>[a,a.version]);
  for(const k in g.attributes){const a=g.attributes[k];if(a.isInstancedBufferAttribute)continue;const b=a.array.slice(0,n*a.itemSize);at.push({b:b.buffer,t:b.BYTES_PER_ELEMENT*a.itemSize});tr.push(b.buffer)}
  let leve=null;if(p.meu){const A=g.attributes,f=(a,t,z=1)=>{if(!a)return null;const o=new Float32Array(n*t);for(let i=0;i<n;i++){o[i*t]=a.getX(i)*z;o[i*t+1]=a.getY(i)*z;if(t>2)o[i*t+2]=a.getZ(i)}return o};leve={pos:f(A.position,3),nor:f(A.normal,3),uv:f(A.uv,2,g.userData.fino?4:1),cor:f(A.color,3),alvo:Math.round(n/3*(g.userData.fino?.05:.31)),erro:g.userData.fino||.008}}
  const id=++seq;espera.set(id,p);W.postMessage({id,n,at,leve},tr)};
 const V=new THREE.Vector3();
 // leve ou inteira: decide uma vez por quadro, para o carro todo
 let perto=1,quadro=-1;const decide=(cam)=>{const f=window.JOGO?.ren.info.render.frame;if(f===quadro)return;quadro=f;const J=JOGO.J,d=J.m.g.getWorldPosition(V).distanceTo(cam.position);perto=!(JOGO.est=='corrida'&&document.body.dataset.tela=='hud'&&!JOGO.AC&&(window.GRAF?.nivel||0)<5&&d>(perto?5.2:4.6))};
 const liga=e=>{if(e.solda_)return;e.solda_=1;const b0=e.onBeforeRender;e.onBeforeRender=function(r,s,c,g,m,q){b0.call(this,r,s,c,g,m,q);const G=this.geometry;if(!G.lv_)return;let l=0;if(s===window.CENA&&c.isPerspectiveCamera&&window.JOGO?.J){decide(c);l=!perto}const[n,k]=G.lv_;if(l){if(G.drawRange.start!==n)G.setDrawRange(n,k)}else if(G.drawRange.start)G.setDrawRange(0,n)}};
 const mudou=g=>{const p=g.attributes.position,c=g.userData.lv_;if(c&&!g.lv_&&g.index?.count===c[0]+c[1]){g.lv_=c;g.solV_=p.version}if(g.index&&g.solV_!=null&&g.solV_!==p.version){g.setIndex(null);if(g.lv_){g.setDrawRange(0,1/0);g.lv_=null;delete g.userData.lv_}g.solV_=null;pronto.delete(p);visto.delete(p);p.quieto_=performance.now()}
  if(p.quieto_){if(p.vq_!==p.version){p.vq_=p.version;p.quieto_=performance.now()}if(performance.now()-p.quieto_<2500)return 1;p.quieto_=0}return 0};
 const olha=()=>{if(!W||!window.CENA||!window.JOGO)return;const J=JOGO.J,meu=new Set();for(const o of[J?.m,window.CAR?.vit])o?.g?.traverse(e=>{if(e.isMesh)meu.add(e)});
  CENA.traverseVisible(e=>{if(!e.isMesh||!e.geometry?.attributes?.position)return;const g=e.geometry,p=g.attributes.position,m=meu.has(e)&&!e.isSkinnedMesh&&!e.material.inteiro&&p.count>9000;if(m)liga(e);if(mudou(g)||g.index)return;const r=pronto.get(p);if(r){poe(g,r);return}if(visto.has(p)||p.count*(e.count??1)<1800||!serve(g))return;visto.add(p);fila.push({g,meu:m,peso:p.count*(e.count??1)})});
  fila.sort((a,b)=>b.meu-a.meu||b.peso-a.peso);solta()};
 let vez=0;if(W)setInterval(()=>{if(document.hidden)return;if(fila.length&&++vez%8)solta();else olha()},120);
 window.SOLDA={est,fila,get perto(){return perto}}}
