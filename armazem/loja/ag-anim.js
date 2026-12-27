/* ag-anim.js — detalhes animados da Armazém da Grife + regulador de desempenho */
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

}catch(e){}
})();
