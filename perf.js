/* perf.js — pausa as animações dos cartões de produto que estão fora da tela (as animações continuam iguais quando visíveis). */
(()=>{
if(!('IntersectionObserver'in window))return;
const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('pf-off',!e.isIntersecting)),{rootMargin:'80px 0px'});
const seen=new WeakSet();
const scan=r=>r.querySelectorAll('.product').forEach(p=>{if(!seen.has(p)){seen.add(p);io.observe(p)}});
const boot=()=>{const g=document.getElementById('products');if(!g)return;scan(g);new MutationObserver(()=>scan(g)).observe(g,{childList:true})};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
