/* belo-anim.js — detalhes animados do Belo Cavalheiro + regulador de desempenho */
(()=>{
try{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const root=document.documentElement;
if((navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=2)root.classList.add('bo-lite');

/* ---- regulador: pausa animações fora da tela e com a aba escondida ---- */
document.addEventListener('visibilitychange',()=>root.classList.toggle('bo-hidden',document.hidden));
let io=null;
if('IntersectionObserver'in window){
  io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('bo-off',!e.isIntersecting)),{rootMargin:'120px 0px'});
}
const seen=new WeakSet();
const watch=el=>{if(io&&el&&!seen.has(el)){seen.add(el);io.observe(el)}};
const pend=new Set();
const swing=el=>{ // cabide: o cartão "pendura" balançando
  if(calm||pend.has(el)||!el.animate)return;pend.add(el);
  el.style.transformOrigin='50% 0';
  try{el.animate([{rotate:'-4deg'},{rotate:'3deg',offset:.3},{rotate:'-1.6deg',offset:.55},{rotate:'.7deg',offset:.8},{rotate:'0deg'}],{duration:1200,easing:'ease-out'})}catch(e){}
};
const io2='IntersectionObserver'in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){swing(e.target);io2.unobserve(e.target)}}),{threshold:.25}):null;
const scan=()=>{
  $$('.lhero,.bc-verse,.bc-farda,.bc-tick,footer,.bc-mus').forEach(watch);
  $$('.product').forEach(p=>{watch(p);if(io2&&!p.dataset.bo){p.dataset.bo='1';io2.observe(p)}});
};
scan();
const grid=document.getElementById('products'),rails=document.getElementById('homeRails');
if('MutationObserver'in window){let t=0;const mo=new MutationObserver(()=>{clearTimeout(t);t=setTimeout(scan,120)});
  [grid,rails,document.body].forEach((n,i)=>n&&mo.observe(n,{childList:true,subtree:i<2}))}

/* ---- hero: peças do Belo flutuando ---- */
const hero=$('.lhero');
if(hero&&!calm&&!$('.bo-float',hero)){
  const ic=[
   '<path d="M4 17h16M7 17V8h10v9M7 12.5h10"/>',                      // cartola
   '<path d="M12 12 4 8v8zM12 12l8-4v8z"/><rect x="10.5" y="10.5" width="3" height="3" rx="1"/>', // gravata borboleta
   '<path d="M12 9 3 17h18z"/><path d="M12 9V7.5a2 2 0 1 0-2-2"/>',    // cabide
   '<path d="M10 3h4l-1 3 2 12-3 3-3-3 2-12z"/>',                      // gravata
   '<path d="M2 10h14v4H2z"/><rect x="16" y="8" width="5" height="8" rx="1"/><path d="M18.5 12h-2"/>', // cinto
   '<path d="M8 4 3 7l2 4 2-1v10h10V10l2 1 2-4-5-3-2 2h-4z"/>'         // camisa
  ];
  const f=document.createElement('div');f.className='bo-float';f.setAttribute('aria-hidden','true');
  f.innerHTML=ic.map(p=>`<svg viewBox="0 0 24 24">${p}</svg>`).join('')+'<i></i><i></i><i></i><i></i><i></i>';
  hero.prepend(f);watch(hero);
}

/* ---- Bíblia vira a página a cada versículo novo ---- */
const v=$('.bc-verse');
if(v&&!calm&&'MutationObserver'in window&&v.animate){
  const b=$('.bc-cross',v);let was=false;
  new MutationObserver(()=>{const on=v.classList.contains('in');
    if(on&&!was&&b){try{b.animate([{transform:'rotateY(0)'},{transform:'rotateY(180deg)'},{transform:'rotateY(360deg)'}],{duration:900,easing:'ease-in-out'})}catch(e){}}
    was=on}).observe(v,{attributes:true,attributeFilter:['class']});
}

/* ---- balão do mascote: frases da loja em rotação ---- */
const bub=$('.bc-bubble'),bt=bub&&$('b',bub);
if(bub&&bt&&!calm){
  const F=['Paz do Senhor! Seja bem-vindo.','Camisa social que não amarrota!','Em até 6x sem juros no cartão.','Enviamos para todo o Brasil!','Fardamento para a sua igreja.','Vestindo o homem moderno com estilo.','Venha provar, a gente espera você!'];
  let i=0;
  setInterval(()=>{
    if(document.hidden||bub.classList.contains('show')||!hero||hero.classList.contains('bo-off'))return;
    i=(i+1)%F.length;bt.textContent=F[i];bub.classList.add('show');setTimeout(()=>bub.classList.remove('show'),3800);
  },12000);
}
}catch(e){}
})();
