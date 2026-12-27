/* identidade.js — animações do monograma da Armazém da Grife. Só visual; não mexe nos dados. */
(()=>{
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const HATG=`<g class="hat-g"><g fill="none" stroke="currentColor" stroke-width="20" stroke-linejoin="miter"><path d="M740 315A152 152 0 1 0 472 447"/><path d="M505 484A152 152 0 0 0 749 368H634L452 491"/><path d="M470 456 602 254 662 362M684 388 716 438"/></g><g fill="currentColor"><path d="M420 516 451 464 460 486 466 492Z"/></g></g>`;
const hat=(c='')=>`<svg class="bc-hat ${c}" viewBox="412 195 356 340" aria-hidden="true">${HATG}</svg>`;
const fx=()=>window.bcFx||{play(){},burst(){},buzz(){}};
const $=(s,r=document)=>r.querySelector(s);

/* tirar o monograma: levanta e inclina */
const tip=(el,sound)=>{if(!el||calm)return;el.classList.remove('tip');void el.getBoundingClientRect();el.classList.add('tip');if(sound)fx().play('tip')};

/* abertura: toque pula; remove do DOM ao terminar */
const sp=$('.bc-splash');
if(sp){const kill=()=>sp.remove();sp.addEventListener('click',()=>{sp.classList.add('skip');setTimeout(kill,400)});sp.addEventListener('animationend',e=>{if(e.target===sp)kill()});setTimeout(kill,4500)}

/* logo do topo */
const hb=$('.store-header .brand');
if(hb){const old=$('svg',hb);if(old)old.outerHTML=hat('bc-h-logo');const l=$('.bc-h-logo',hb);
  if(l){l.addEventListener('click',()=>{tip(l,true);fx().buzz(12)});setTimeout(()=>tip(l),sp?3600:900);setInterval(()=>{if(!document.hidden)tip(l)},9000)}}

/* logo do rodapé: tira o monograma quando aparece */
const fb=$('footer .brand .crown');
if(fb){fb.outerHTML=hat('bc-f-logo');const fl=$('footer .bc-f-logo');
  if('IntersectionObserver'in window&&fl){new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){setTimeout(()=>tip(fl,true),350)}}),{threshold:.9}).observe(fl)}
  fl&&fl.addEventListener('click',()=>tip(fl,true))}

/* topo: três fotos da loja em leque, com a etiqueta AG */
const hero=$('.lhero');
if(hero){const d=document.createElement('div');d.className='ag-leque';d.setAttribute('aria-hidden','true');
  d.innerHTML=[6,3,1].map(n=>`<img src="../img/polo-${n}.jpg" alt="" width="776" height="880">`).join('');hero.appendChild(d)}

/* títulos de seção */
document.querySelectorAll('.sec-title span').forEach(s=>{if(!$('.bc-hat',s))s.insertAdjacentHTML('afterbegin',hat())});

/* carregando: monograma pulando */
const prod=document.getElementById('products');
const dress=()=>{const e=prod&&$('.empty',prod);if(e&&/Carregando/i.test(e.textContent)&&!$('.bc-load',e))e.insertAdjacentHTML('afterbegin','<div class="bc-load">'+hat()+'</div>')};
if(prod){dress();new MutationObserver(dress).observe(prod,{childList:true})}

/* barra de rolagem com monograma */
if(!calm){const b=document.createElement('div');b.className='bc-prog';b.setAttribute('aria-hidden','true');b.innerHTML='<i></i><span>'+hat()+'</span>';document.body.appendChild(b);
  const bar=$('i',b),h=$('span',b);let q=false;
  const upd=()=>{q=false;const m=document.documentElement.scrollHeight-innerHeight,p=m>0?Math.min(1,Math.max(0,scrollY/m)):0;b.classList.toggle('on',scrollY>80);bar.style.transform=`scaleX(${p})`;h.style.left=(p*100)+'%'};
  addEventListener('scroll',()=>{if(!q){q=true;requestAnimationFrame(upd)}},{passive:true});upd()}

/* monograma voa até a sacola quando um produto é adicionado */
if(!calm&&Element.prototype.animate){
  const ADD='[data-quick],.pv-b2,.ps-add,.ps-buy,.add,.buy,.pdp-add';let last=null;
  document.addEventListener('pointerdown',e=>{const el=e.target.closest(ADD);if(el){const r=el.getBoundingClientRect();last={x:r.left+r.width/2,y:r.top+r.height/2,t:Date.now()}}},true);
  const t0=Date.now();
  const target=()=>{const m=document.getElementById('mobileCart'),o=document.getElementById('openCart');return(m&&m.offsetParent!==null?m:o)||m};
  const fly=()=>{const t=target();if(!last||Date.now()-last.t>2500||!t)return;const r=t.getBoundingClientRect(),x0=last.x,y0=last.y,x1=r.left+r.width/2,y1=r.top+r.height/2;last=null;
    const f=document.createElement('div');f.className='bc-fly';f.innerHTML=hat();document.body.appendChild(f);
    const T=(x,y,s,rot)=>`translate(${x-17}px,${y-13}px) scale(${s}) rotate(${rot}deg)`;
    const a=f.animate([{transform:T(x0,y0,.6,-10),opacity:0},{transform:T(x0,y0-30,1.15,-8),opacity:1,offset:.18},{transform:T((x0+x1)/2,Math.min(y0,y1)-70,1,-22),offset:.55},{transform:T(x1,y1,.35,14),opacity:.5}],{duration:850,easing:'ease-in-out'});
    a.onfinish=()=>f.remove();a.oncancel=()=>f.remove()};
  ['mobileCartCount','cartCount'].forEach(id=>{const el=document.getElementById(id);if(!el)return;let v=el.textContent;
    new MutationObserver(()=>{const n=el.textContent,g=(parseInt(n.replace(/\D/g,''))||0)>(parseInt(v.replace(/\D/g,''))||0);v=n;if(g&&Date.now()-t0>1800)fly()}).observe(el,{childList:true,characterData:true,subtree:true})})}

/* faixa dourada com as promessas da loja (no lugar dos avisos repetidos) */
const chips=$('.lh-chips');
if(chips){const items=['Roupas, calçados e acessórios','Enviamos para todo o Brasil','Atendimento pelo WhatsApp'];
  const row=items.map(t=>`<span>${t}</span><i>◆</i>`).join('');
  const t=document.createElement('div');t.className='bc-tick';t.setAttribute('aria-label',items.join('. '));t.innerHTML=`<div class="bc-tick-in" aria-hidden="true">${row}${row}</div>`;
  chips.replaceWith(t)}

/* cartões: brilho dourado passando + inclinação 3D com mouse */
if(!calm&&matchMedia('(hover:hover)').matches&&prod){
  prod.addEventListener('pointermove',e=>{const c=e.target.closest('.product');if(!c)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform=`perspective(700px) rotateY(${x*7}deg) rotateX(${-y*7}deg) translateY(-3px)`});
  prod.addEventListener('pointerout',e=>{const c=e.target.closest('.product');if(c&&!c.contains(e.relatedTarget))c.style.transform=''})}

/* pedido enviado: chove monograma */
const rain=()=>{if(calm)return;fx().play('bag');fx().buzz(30);
  for(let i=0;i<22;i++){const s=document.createElement('span');s.className='bc-rain';s.innerHTML=hat();
    const w=18+Math.random()*22;s.style.cssText=`left:${Math.random()*100}vw;width:${w}px;animation-duration:${1.6+Math.random()*1.4}s;animation-delay:${Math.random()*.9}s;--r:${(Math.random()*2-1)*540}deg`;
    document.body.appendChild(s);setTimeout(()=>s.remove(),4200)}};
const cs=document.getElementById('checkoutStatus');
if(cs)new MutationObserver(()=>{if(/registrado/i.test(cs.textContent)&&!cs.dataset.rained){cs.dataset.rained='1';rain();setTimeout(()=>delete cs.dataset.rained,3000)}}).observe(cs,{childList:true,characterData:true,subtree:true});

})();
