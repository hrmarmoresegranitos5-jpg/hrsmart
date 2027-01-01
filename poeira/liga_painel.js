// Painel de rali na corrida: velocímetro de ponteiro, marcha, luzes de giro, tanque, máquina e aviso de motor quente; cronômetro e placa da curva como a planilha do navegador.
// Carregar DEPOIS de liga_botoes.js. Só lê JOGO.J; não muda física, tempo nem planilha. Os ids antigos (vel, mgC, mgT, mgM, tempo, km, plan) continuam valendo: vel e mgC só mudam de lugar, o desenho antigo do mostrador fica escondido.
(()=>{const mg=document.getElementById('mg');if(!mg)return;
 const PI=Math.PI,CX=103,CY=70,FIM=180,p=(r,a,x=CX,y=CY)=>{a*=PI/180;return(x+r*Math.cos(a)).toFixed(1)+' '+(y+r*Math.sin(a)).toFixed(1)},arco=(r,a,b,x,y)=>`M${p(r,a,x,y)}A${r} ${r} 0 ${b-a>180?1:0} 1 ${p(r,b,x,y)}`,ang=v=>135+270*Math.min(1.03,v/FIM);
 let t='';for(let v=0;v<=FIM;v+=10){const g=v%60==0,m=v%30==0;t+=`<path d="M${p(51,ang(v))}L${p(g?42:m?45:47.500,ang(v))}" stroke-width="${g?3:m?2.200:1.300}"/>`}
 const num=[0,60,120,180].map(v=>{const[x,y]=p(32.500,ang(v)).split(' ');return`<text x="${x}" y="${+y+4.600}">${v}</text>`}).join(''),
 led=[...Array(9)].map((_,i)=>{const[x,y]=p(58,222+i*12).split(' ');return`<circle class="l" cx="${x}" cy="${y}" r="3" data-c="${i<4?'#35d06a':i<7?'#ffc93c':'#ff4a35'}"/>`}).join(''),
 mini=(id,x,ic)=>`<g id="${id}"><circle cx="${x}" cy="107" r="18" fill="#0b0c0e"/><circle cx="${x}" cy="107" r="15.800" fill="#59606b"/><circle cx="${x}" cy="107" r="14" fill="#101214"/><path d="${arco(11,135,405,x,107)}" stroke="#33373e" stroke-width="4" fill="none"/><path class="n" d="${arco(11,135,405,x,107)}" pathLength="100" stroke="#fff" stroke-width="4" fill="none"/><g class="ic" transform="translate(${x-6.500} 100.500) scale(.56)">${ic}</g></g>`;
 mg.insertAdjacentHTML('afterbegin',`<svg id="pR" viewBox="0 0 206 140" aria-hidden="true">
<path d="M14 88h178a9 9 0 0 1 9 11l-7 28a11 11 0 0 1-10.500 8H22.500A11 11 0 0 1 12 127L5 99a9 9 0 0 1 9-11z" fill="#3b4048" stroke="#0b0c0e" stroke-width="3"/><path d="M14 90h178" stroke="#616975" stroke-width="2"/>
<circle cx="${CX}" cy="${CY}" r="67" fill="#0b0c0e"/><circle cx="${CX}" cy="${CY}" r="64" fill="#4b515b"/><circle cx="${CX}" cy="${CY}" r="64" fill="none" stroke="#7b838f" stroke-width="1.500"/><circle cx="${CX}" cy="${CY}" r="53.500" fill="#101214" stroke="#0b0c0e" stroke-width="2.500"/>
${led}<path d="${arco(49.500,ang(150),ang(180))}" stroke="#d3271c" stroke-width="4" fill="none"/><g stroke="#f4ead0">${t}</g><g class="nm">${num}</g>
<g id="pRq" transform="translate(${CX-7} 29) scale(.62)"><path d="M9 14V4.500a2.500 2.500 0 0 1 5 0V14a4.500 4.500 0 1 1-5 0zM11.500 9v8M18 5h3M18 9h3"/></g>
<g id="pRa"><path d="M${CX-3.500} ${CY}L${CX-1} ${CY-45}h2L${CX+3.500} ${CY}l-1.500 12h-4z" style="fill:var(--vc)" stroke="#0b0c0e" stroke-width="1.200"/></g><circle cx="${CX}" cy="${CY}" r="8.500" fill="#4b515b" stroke="#0b0c0e" stroke-width="2"/><circle cx="${CX}" cy="${CY}" r="3" fill="#0b0c0e"/>
<rect x="74" y="85" width="58" height="27" rx="4" fill="#07080a" stroke="#4b515b" stroke-width="2"/><rect x="88" y="113" width="30" height="21" rx="4" fill="#07080a" stroke="#4b515b" stroke-width="2"/>
${mini('pRt',22,'<path d="M4 21V4a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v17M2 21h15M6.500 6h6v4h-6zM15 8l4 3v7a1.700 1.700 0 0 0 3.400 0V9l-3-3"/>')}${mini('pRm',184,'<path d="M21 6.500a5.500 5.500 0 0 1-7.500 6L6 20a2.200 2.200 0 0 1-3-3l7.500-7.500a5.500 5.500 0 0 1 6.500-7.300L13.800 5.500l.6 3.200 3.200.6z"/>')}</svg>`);
 document.head.insertAdjacentHTML('beforeend',`<style id="tPainel">
html body #mg{width:calc(var(--mg)*1.4714)!important}html body #mg>svg:not(#pR),html body #mg em{display:none!important}
html body #mg #pR{stroke:none;position:absolute;inset:0;width:100%;height:100%;overflow:visible;stroke-linecap:butt;stroke-linejoin:round}
#pR .nm text{font:800 13px/1 var(--tc);fill:#f4ead0;text-anchor:middle;stroke:none}#pR .l{fill:#23262b;stroke:#0b0c0e;stroke-width:1}#pR .ic,#pRq{fill:none;stroke:#f4ead0;stroke-width:2.500;stroke-linecap:round}#pRq{stroke:#3a3f47}
html body #mg #pR g.mal:not(#pRq){stroke:none!important}#pR .mal .n{stroke:#ff4a35!important}#pR .mal .ic{stroke:#ff6a55}html body #mg #pR #pRq.mal{stroke:#ff4a35!important;stroke-width:3.200}
html body #mg #vel{top:60.700%!important;height:19.300%;transform:none!important;display:grid;place-items:center;font:800 calc(var(--mg)*.205)/1 var(--tc)!important;color:#ffc93c;text-shadow:none!important}html body #velo.multa #vel{color:#ff5a3c}
html body #mg #mgC{top:80.800%!important;height:14.800%;display:grid!important;place-items:center;font:800 calc(var(--mg)*.145)/1 var(--tc)!important;color:#fff}
@media(prefers-reduced-motion:no-preference){#pR .mal .ic,#pRq.mal{animation:pRp .7s steps(2,jump-none) infinite}@keyframes pRp{from{opacity:1}to{opacity:.3}}}
/* cronômetro: visor com número âmbar */
html body #hud .hTopo>div:first-child{background:#0e1012;border:2px solid #0b0c0e;border-radius:5px 12px 5px 12px!important;box-shadow:inset 0 0 0 1.500px #3b4048;padding:6px 12px 7px;text-shadow:none;gap:2px;width:max-content;max-width:46vw}
html body #tempo{color:#ffc93c;letter-spacing:.01em}html body :is(#km,#trNome){color:#f4ead0}html body #trNome{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
html body #dif{position:static!important;font-size:18px}html body #trNome:has(+#dif:not([hidden])){display:none}
/* placa da curva: papel da planilha */
html body.pl-on #plan,html body.pl-on #plan:is(.p1,.p2,.p3,.p4,.perto,.grande){background:#f4ead0!important;color:#17130c!important;border:2px solid #0b0c0e!important;border-radius:5px 12px 5px 12px!important;box-shadow:0 3px 0 #9c8a5f,0 3px 0 2px #0b0c0e,0 9px 14px rgba(0,0,0,.35)!important}
html body #plan #plD{filter:none!important}html body #plan :is(b,span){color:#17130c!important}html body #plan #plD svg{stroke-width:3}
html body.pl-on #plan .pg{border-right:2px solid #0b0c0e}html body.pl-on #plan:not(.p1,.p2,.p3) .pg{border:0}
html body.pl-on #plan.grande>div:nth-child(2){border-right:1.500px solid rgba(23,19,12,.35);align-self:stretch;display:grid;place-items:center;margin-right:7px}
html body :is(.pl-on #plDep.on,#hud #aviso,#hud #dicaC){background:#15171a!important;border:2px solid #0b0c0e!important;border-radius:5px 11px 5px 11px!important;box-shadow:inset 0 0 0 1.500px #3b4048!important}
html body #hud:has(#aviso.on) #dicaC{opacity:0}
/* linha da etapa */
html body #lin{height:7px;background:#15171a;box-shadow:0 0 0 2px #0b0c0e;border-radius:4px!important}html body #lin i{background:var(--vc)}html body #lin b{top:0;height:7px;width:2px;background:#f4ead0;opacity:.7}html body #lin b:last-child{opacity:1;width:13px;height:13px;top:-3px;margin-left:-6px;background:var(--vc);box-shadow:0 0 0 2px #fff,0 0 0 4px #0b0c0e}
html body #hud .hTopo{padding-top:max(17px,calc(env(safe-area-inset-top) + 14px))}
@media(orientation:landscape) and (max-height:560px){html body #hud #velo{--mg:120px;left:206px}html body.canhoto #hud #velo{left:auto;right:204px}html body.pad #hud #velo,html body.d-inclina #hud #velo{left:20px}html body.pl-on #plan{top:17px!important}html body.pl-on #plDep.on{top:92px!important}html body.pl-on #aviso{top:68px}html body.pl-on #plan.grande~#aviso{top:96px}html body.pl-on #plDep.on~#aviso{top:124px}}
@media(orientation:landscape) and (max-height:560px){html body #fps{left:calc(400px + env(safe-area-inset-left));right:auto;transform:none}html body.canhoto #fps{left:auto;right:calc(400px + env(safe-area-inset-right))}}
@media(orientation:landscape) and (max-height:560px) and (max-width:700px){html body #fps,html body.canhoto #fps{left:auto;right:10px;bottom:auto;top:66px}}
@media(orientation:landscape){html body.pl-on #hud #aviso{top:134px!important}}
@media(orientation:landscape) and (max-width:700px){html body.pl-on #hud #aviso{font-size:14px!important;max-width:31vw!important}html body #hud #velo{--mg:106px;left:192px}html body.canhoto #hud #velo{left:auto;right:190px}html body.pl-on #plan.grande{width:206px;left:301px;grid-template-columns:20px 52px minmax(0,1fr)}html body #plan.grande svg{width:48px;height:48px}html body #plan.grande b{font-size:24px}html body #plan.grande span{font-size:15px}html body.pl-on #plDep.on{left:301px}}
@media(orientation:portrait){html body #hud .hTopo>div:first-child{max-width:57vw}html body #hud #velo{--mg:118px}html body.pl-on #plan,html body.pl-on #plan.grande{top:142px}html body.pl-on #plDep.on{top:220px}html body.pl-on #aviso{top:196px}html body.pl-on #plan.grande~#aviso{top:222px}html body.pl-on #plDep.on~#aviso{top:254px}}
</style>`);
 const q=s=>document.querySelector(s),A=q('#pRa'),L=[...document.querySelectorAll('#pR .l')],nt=q('#pRt .n'),nm=q('#pRm .n'),gt=q('#pRt'),gm=q('#pRm'),gq=q('#pRq');const vel=document.getElementById('vel');let v=0,acende=-1,ct=-1,cm=-1,u=0,la=null;
 const enche=(e,k)=>e.setAttribute('stroke-dasharray',Math.max(0,Math.min(100,k)).toFixed(0)+' 200');
 const passo=ms=>{requestAnimationFrame(passo);const J=window.JOGO?.J;if(!J||JOGO.est!='corrida'&&JOGO.est!='replay')return;const dt=Math.min(.1,(ms-u)/1000);if(dt<.022)return;u=ms;
  const alvo=+vel.textContent||0; // o mesmo número do visor: os dois nunca discordam
  v+=(alvo-v)*Math.min(1,dt*11);const g=(ang(v)-270).toFixed(1);if(g!==la){la=g;A.setAttribute('transform',`rotate(${g} ${CX} ${CY})`)}
  const n=Math.round(Math.min(1,Math.max(0,((J.rotG??.1)-.3)/.68))*9);if(n!=acende){acende=n;L.forEach((e,i)=>{e.style.fill=i<n?e.dataset.c:''})}
  const a=Math.round(J.comb??100),b=Math.round(J.vida??100);if(a!=ct){ct=a;enche(nt,a);gt.classList.toggle('mal',a<20)}if(b!=cm){cm=b;enche(nm,b);gm.classList.toggle('mal',b<30)}
  const h=J.temp>96||!!J.ferveu;if(gq.classList.contains('mal')!=h)gq.classList.toggle('mal',h)};
 A.setAttribute('transform',`rotate(${ang(0)-270} ${CX} ${CY})`);requestAnimationFrame(passo);
})();
