// A cor da máquina no menu, na garagem e no palco 3D. Carregar por ÚLTIMO (depois de jogo.js e liga_garagem.js). Não muda nada na corrida.
// Usa a pintura escolhida na loja; sem pintura, a cor de fábrica (c1). Branco, preto e cinza não destacam nada: aí vale a segunda cor (c2).
// Duas variáveis no <html>: --vc (a cor, já clara o bastante para o fundo escuro) e --vt (letra legível em cima dela).
// O verde continua sendo só do botão que anda para a frente (Começar, Comprar, Largar). Cor nova de botão de escolha: var(--vc) com var(--vt).
(()=>{const H=document.documentElement,rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),hex=c=>'#'+c.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
 const lum=c=>{const[r,g,b]=c.map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b},con=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 const viva=c=>Math.max(...c)>70&&(Math.max(...c)-Math.min(...c))/Math.max(...c)>.35,ESC=[27,26,24],PT=[21,21,21],BR=[255,255,255];
 // clareia só o que falta para aparecer no painel escuro (3,2:1) e para a letra em cima passar de 4,5:1
 const ajusta=c=>{let k=0,d=c;const ok=()=>con(d,ESC)>=3.2&&Math.max(con(d,PT),con(d,BR))>=4.6;while(!ok()&&k<1){k+=.03;d=c.map(v=>v+(255-v)*k)}return d};
 const escolhe=(p,pint)=>{const l=[pint,p.c1,p.c2].filter(Boolean).map(rgb);return ajusta(l.find(viva)||l[0])};
 // a pintura que está na lataria agora (vale também na prova antes de comprar)
 const pintura=o=>{const t=o.corpo?.children[0]?.material?.tn_;if(!t||!(t.a.value.w>0))return'';const b=t.b.value;for(const k in CAR.VIS.cor.o){const q=CAR.VIS.cor.o[k];if(q[4]&&Math.abs(q[4][0]-b.x)<.002&&Math.abs(q[4][1]-b.y)<.002)return q[3]}return''};
 document.head.insertAdjacentHTML('beforeend',`<style>
html{--vc:#d92b1c;--vt:#fff}
html #inicio h1 em,html #quem b,html #gQ b,html .cK .cb[aria-pressed=true],html .cN .cb[aria-pressed=true],html #garagem #cats button[aria-pressed=true],html #eTela button[aria-pressed=true]{background:var(--vc)!important;color:var(--vt)!important}
html #quem b,html #gQ b{border-color:#fff!important;outline:0!important}
html .l4 .bt::before{border-bottom:4px solid var(--vc)!important}
html .cb2 b:not(.ru):not(.me),html #garagem #ficha dd i{background:var(--vc)!important}
@media(orientation:portrait){html .cP{border-top:4px solid var(--vc)!important}}
@media(prefers-reduced-motion:no-preference){html #inicio h1 em,html #quem b,html .l4 .bt::before,html .cP{transition:background-color .45s,color .45s,border-color .45s}}
</style>`);
 let chave='',palco=null,alvo=null;const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const veja=()=>{if(window.JOGO?.est!='menu')return;const o=window.CAR?.vit;if(!o)return;const p=PILOTOS.find(q=>q.num==o.num_&&q.mod==o.mod)||PILOTOS.find(q=>q.num==o.num_);if(!p)return;const pi=pintura(o),k=p.num+pi;
  if(k!=chave){chave=k;const c=escolhe(p,pi);H.style.setProperty('--vc',hex(c));H.style.setProperty('--vt',con(c,PT)>con(c,BR)?'#151515':'#fff');alvo=new THREE.Color(hex(c))}
  // luz da cor da máquina no piso do palco: um disco só, sem lâmpada nova (lâmpada nova refaz todo material)
  const m=window.ESTUDIO?.m,cena=m?.g.parent;if(!cena||!alvo)return;if(!palco){const t=document.createElement('canvas');t.width=t.height=256;const x=t.getContext('2d'),g=x.createRadialGradient(128,128,30,128,128,128);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(.55,'rgba(255,255,255,.3)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,256,256);
   palco=new THREE.Mesh(new THREE.PlaneGeometry(9,9).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(t),transparent:true,opacity:.5,depthWrite:false,blending:THREE.AdditiveBlending,color:alvo.clone()}));palco.position.y=.0015;palco.renderOrder=-1}
  if(palco.parent!==cena)cena.add(palco);palco.material.color.lerp(alvo,calmo?1:.45)};
 setInterval(veja,150);window.CORV={veja,escolhe:(p,x)=>hex(escolhe(p,x)),letra:h=>con(rgb(h),PT)>con(rgb(h),BR)?'#151515':'#fff',con:(a,b)=>con(rgb(a),rgb(b))}})();
