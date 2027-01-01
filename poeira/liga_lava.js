// versão 1: a água lava e molha a máquina do jogador, e o pneu amassa com o peso (mais quando murcho e no pouso)
// quem desenha é o sombreador de suja(), no jogo.js: sg_.z = limpo, sg_.w = molhado, pn_ = quanto o pneu amassa
addEventListener('load',()=>{const lista=new WeakMap();let j0=null,limpo=0,limR=0,mol=0,yA=0,d=0,imp=0;
 const mats=o=>{let L=lista.get(o);if(!L||L.t<performance.now()){const S=new Map();o.g.traverse(e=>{const m=e.material;if(m?.sg_)S.set(m.sg_.value,m.pn_?1:0)});L={S:[...S],t:performance.now()+2500};lista.set(o,L)}return L.S};
 const a0=animaMaq;animaMaq=function(o,e,dt){const r=a0(o,e,dt);if(!o.minha||!(dt>0))return r;
  try{const j=window.JOGO?.J,na=j&&j.m===o;if(j!==j0){j0=j;limpo=limR=mol=0;imp=0}
   // água limpa lava em meio segundo; atoleiro não. Depois seca em uns 15 s e a poeira volta com a distância, primeiro na roda
   if(na&&!window.JOGO.AC){const ag=j.agua&&!(j.lama>.3),v=Math.abs(j.v||0);
    if(ag){limpo=Math.min(1,limpo+dt*(.7+v*.12));limR=Math.min(1,limR+dt*(1+v*.2));mol=Math.min(1,mol+dt*4)}else{mol=Math.max(0,mol-dt/15);limpo=Math.max(0,limpo-dt*v*(j.lama>.3?.05:.0008));limR=Math.max(0,limR-dt*v*(j.lama>.3?.2:.006))}}
   for(const[s,r]of mats(o)){s.z=r?limR:limpo;s.w=mol}
   // pneu: peso parado, mais o murcho, mais o tranco do pouso; no ar volta a ser redondo. Moto corre com mousse
   const w=o.rodas[0],p=!o.duas&&w?.w.material.pn_||w?.mat0?.pn_;if(p&&!o.duas){const R=w.raio,ar=!!e.ar,m=na?j.prM??(j.murcho?1:0):0;
    if(na){if(!ar&&o.noAr_)imp=Math.min(.10,.02+.014*Math.max(0,-(o.vyA_||0)));o.noAr_=ar;const y=o.g.position.y;if(ar)o.vyA_=(y-yA)/dt;yA=y}
    imp*=Math.exp(-dt*9);const alvo=ar?0:.032+.075*m+imp;d+=(alvo-d)*Math.min(1,dt*(ar?10:26));
    for(const q of o.rodas){const P=(q.mat0||q.w.material).pn_;if(P)P.value.set(d*R,R)}
    // a máquina desce o que o pneu amassou; quem não reposiciona a cada quadro (garagem) não desce duas vezes
    const g=o.g.position;if(g.y===o.yP_)g.y+=o.dP_;o.dP_=d*R*.9;g.y-=o.dP_;o.yP_=g.y}
  }catch(x){if(!window.LAVA_X){window.LAVA_X=1;console.warn('liga_lava',x)}}return r}});
