/* identidade.js — animações do chapéu da Belo Cavalheiro. Só visual; não mexe nos dados. */
(()=>{
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const HATG=`<g class="hat-g"><ellipse cx="32" cy="39" rx="27" ry="6.5" fill="#0d0d0d" stroke="#b99a62" stroke-width="1"/><path d="M18 39 20.5 9C27 6.5 37 6.5 43.5 9L46 39C38 43 26 43 18 39Z" fill="#171717" stroke="#b99a62" stroke-width="1" stroke-linejoin="round"/><ellipse cx="32" cy="9" rx="11.7" ry="3" fill="#2c2c2c" stroke="#b99a62" stroke-width="1"/><path d="M18.4 32C26 36 38 36 45.600 32L46 39C38 43 26 43 18 39Z" fill="#7a1822"/><path d="M18.4 32C26 36 38 36 45.600 32" fill="none" stroke="#e7c98a" stroke-width="1"/><path d="M23.500 15 22.600 30" stroke="#ffffff" stroke-width="1.700" stroke-linecap="round" opacity=".22"/><path class="hat-shine" d="M24.500 13 23.600 32"/></g>`;
const BOW=`<path d="M20 10 3 2Q1 10 3 18Z" fill="#b3202a"/><path d="M20 10 37 2Q39 10 37 18Z" fill="#b3202a"/><rect x="16" y="5" width="8" height="10" rx="3" fill="#8f1620"/><path d="M5 5 17 9.500M35 5 23 9.500" stroke="#d9505a" stroke-width=".8" fill="none" opacity=".7"/>`;
const hat=(c='')=>`<svg class="bc-hat ${c}" viewBox="0 0 64 48" aria-hidden="true">${HATG}</svg>`;
const bow=(c='')=>`<svg class="${c}" viewBox="0 0 40 20" aria-hidden="true">${BOW}</svg>`;
const fx=()=>window.bcFx||{play(){},burst(){},buzz(){}};
const $=(s,r=document)=>r.querySelector(s);

/* tirar o chapéu: levanta e inclina */
const tip=(el,sound)=>{if(!el||calm)return;el.classList.remove('tip');void el.getBoundingClientRect();el.classList.add('tip');if(sound)fx().play('tip')};

/* abertura: toque pula; remove do DOM ao terminar */
const sp=$('.bc-splash');
if(sp){const kill=()=>sp.remove();sp.addEventListener('click',()=>{sp.classList.add('skip');setTimeout(kill,400)});sp.addEventListener('animationend',e=>{if(e.target===sp)kill()});setTimeout(kill,4500)}

/* logo do topo */
const hb=$('.store-header .brand');
if(hb){const old=$('svg',hb);if(old)old.outerHTML=hat('bc-h-logo');const l=$('.bc-h-logo',hb);
  if(l){l.addEventListener('click',()=>{tip(l,true);fx().buzz(12)});setTimeout(()=>tip(l),sp?3600:900);setInterval(()=>{if(!document.hidden)tip(l)},9000)}}

/* logo do rodapé: tira o chapéu quando aparece */
const fb=$('footer .brand .crown');
if(fb){fb.outerHTML=hat('bc-f-logo');const fl=$('footer .bc-f-logo');
  if('IntersectionObserver'in window&&fl){new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){setTimeout(()=>tip(fl,true),350)}}),{threshold:.9}).observe(fl)}
  fl&&fl.addEventListener('click',()=>tip(fl,true))}

/* hero: mascote com cartola, barba e gravata borboleta */
const hero=$('.lhero');
if(hero){const d=document.createElement('div');d.className='lh-hat';d.setAttribute('role','img');d.setAttribute('aria-label','Mascote da Belo Cavalheiro');
  d.innerHTML=`<svg class="bc-mascote bcM" viewBox="0 0 480 930" role="img" aria-label="Belo Cavalheiro: cavalheiro de cartola, barba e gravata borboleta vermelha" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="bcBeardH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9a9af"/><stop offset=".45" stop-color="#f4f4f6"/><stop offset="1" stop-color="#d6d6db"/></linearGradient><linearGradient id="bcBrimH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#f2f2f4"/><stop offset="1" stop-color="#b9b9bf"/></linearGradient><linearGradient id="bcRedH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff4a4a"/><stop offset="1" stop-color="#b30e14"/></linearGradient><path id="bcSparkH" d="M0-14C1.5-5 5-1.5 14 0 5 1.5 1.5 5 0 14-1.5 5-5 1.5-14 0-5-1.5-1.5-5 0-14z"/></defs><g class="bcA-body"><g class="bcA-susp" fill="#f5f5f7"><path d="M82 622 L44 628 Q28 760 40 892 L74 898 Q66 760 82 622Z"/><path d="M398 622 L436 628 Q452 760 440 892 L406 898 Q414 760 398 622Z"/></g><circle class="bcA-btn b1" cx="238" cy="798" r="11" fill="#f5f5f7"/><circle class="bcA-btn b2" cx="238" cy="866" r="11" fill="#f5f5f7"/><g class="bcA-beard"><path fill="url(#bcBeardH)" fill-rule="evenodd" d="M122 352H352L362 430Q368 500 366 545Q350 590 330 606L283 640L240 652L197 628L150 600Q118 580 112 540Q110 480 116 430ZM146 366H340Q346 405 338 442Q330 470 300 473Q270 463 240 469Q210 463 180 473Q150 470 146 442Z"/><path class="bcA-mus" d="M205 510Q240 486 275 510Q240 519 205 510Z" fill="#17171a"/></g><g class="bcA-bow"><path d="M158 648L234 684L158 733Z" fill="url(#bcRedH)"/><path d="M322 648L246 684L322 733Z" fill="url(#bcRedH)"/><rect x="226" y="672" width="28" height="26" rx="9" fill="#d81a20"/></g><g class="bcA-hat"><path d="M112 54Q112 38 132 38H350Q372 38 372 58L358 248Q356 264 338 264H142Q124 264 122 248Z" fill="#fff"/><path d="M136 72Q240 94 346 72" fill="none" stroke="#c9c9ce" stroke-width="3" stroke-linecap="round"/><path d="M70 302Q68 288 90 290Q240 302 390 290Q412 288 408 306Q394 338 330 349Q240 364 150 349Q84 338 70 302Z" fill="url(#bcBrimH)"/></g><use class="bcA-sp s1" href="#bcSparkH" x="348" y="88" fill="#fff"/><use class="bcA-sp s2" href="#bcSparkH" x="284" y="690" fill="#ffd3d3"/><use class="bcA-sp s3" href="#bcSparkH" x="100" y="318" fill="#fff"/></g></svg><div class="bc-bubble" role="status"><b>Paz do Senhor! Seja bem-vindo.</b><a href="#" target="_blank" rel="noopener">Chamar no WhatsApp</a></div>`;
  hero.appendChild(d);const m=$('.bc-mascote',d),bub=$('.bc-bubble',d),wa=$('a',bub);
  const say=(ms=4200)=>{const w=document.getElementById('heroWa');wa.href=w&&w.href&&w.href!==location.href+'#'?w.href:'#';bub.classList.add('show');clearTimeout(say.t);say.t=setTimeout(()=>bub.classList.remove('show'),ms)};
  d.addEventListener('click',e=>{if(e.target.closest('a'))return;tip(m,true);say();const r=d.getBoundingClientRect();fx().burst(r.left+r.width/2,r.top+r.height/2,10);fx().buzz(16)});
  setInterval(()=>{if(!document.hidden)tip(m)},7000);setTimeout(()=>{tip(m,true);say(5000)},sp?4200:1800)}

/* títulos de seção */
document.querySelectorAll('.sec-title span').forEach(s=>{if(!$('.bc-hat',s))s.insertAdjacentHTML('afterbegin',hat())});

/* carregando: chapéu pulando */
const prod=document.getElementById('products');
const dress=()=>{const e=prod&&$('.empty',prod);if(e&&/Carregando/i.test(e.textContent)&&!$('.bc-load',e))e.insertAdjacentHTML('afterbegin','<div class="bc-load">'+hat()+'</div>')};
if(prod){dress();new MutationObserver(dress).observe(prod,{childList:true})}

/* barra de rolagem com chapéu */
if(!calm){const b=document.createElement('div');b.className='bc-prog';b.setAttribute('aria-hidden','true');b.innerHTML='<i></i><span>'+hat()+'</span>';document.body.appendChild(b);
  const bar=$('i',b),h=$('span',b);let q=false;
  const upd=()=>{q=false;const m=document.documentElement.scrollHeight-innerHeight,p=m>0?Math.min(1,Math.max(0,scrollY/m)):0;b.classList.toggle('on',scrollY>80);bar.style.transform=`scaleX(${p})`;h.style.left=(p*100)+'%'};
  addEventListener('scroll',()=>{if(!q){q=true;requestAnimationFrame(upd)}},{passive:true});upd()}

/* chapéu voa até a sacola quando um produto é adicionado */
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
if(chips){const items=['Moda social masculina','Fardamento para igrejas e ministérios','Enviamos para todo o Brasil','Em até 6x sem juros','Atendimento pelo WhatsApp','Pilão Arcado – BA'];
  const row=items.map(t=>`<span>${t}</span><i>◆</i>`).join('');
  const t=document.createElement('div');t.className='bc-tick';t.setAttribute('aria-label',items.join('. '));t.innerHTML=`<div class="bc-tick-in" aria-hidden="true">${row}${row}</div>`;
  chips.replaceWith(t)}

/* aviso do modo demonstração */
const mark=()=>{if(!window.__BC_DEMO||$('.bc-demo'))return;const d=document.createElement('div');d.className='bc-demo';d.textContent='Modo demonstração · produtos de exemplo';document.body.prepend(d)};
mark();setTimeout(mark,600);

/* cartões: brilho dourado passando + inclinação 3D com mouse */
if(!calm&&matchMedia('(hover:hover)').matches&&prod){
  prod.addEventListener('pointermove',e=>{const c=e.target.closest('.product');if(!c)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform=`perspective(700px) rotateY(${x*7}deg) rotateX(${-y*7}deg) translateY(-3px)`});
  prod.addEventListener('pointerout',e=>{const c=e.target.closest('.product');if(c&&!c.contains(e.relatedTarget))c.style.transform=''})}

/* o chapéu do hero acompanha a rolagem (parallax leve) */
if(!calm){const hh=$('.lh-hat');if(hh){let q2=false;addEventListener('scroll',()=>{if(q2)return;q2=true;requestAnimationFrame(()=>{q2=false;hh.style.translate=`0 ${Math.min(60,scrollY*.12)}px`;hh.style.rotate=`${Math.min(5,scrollY*.012)}deg`})},{passive:true})}}

/* pedido enviado: chove chapéu */
const rain=()=>{if(calm)return;fx().play('bag');fx().buzz(30);
  for(let i=0;i<22;i++){const s=document.createElement('span');s.className='bc-rain';s.innerHTML=hat();
    const w=18+Math.random()*22;s.style.cssText=`left:${Math.random()*100}vw;width:${w}px;animation-duration:${1.6+Math.random()*1.4}s;animation-delay:${Math.random()*.9}s;--r:${(Math.random()*2-1)*540}deg`;
    document.body.appendChild(s);setTimeout(()=>s.remove(),4200)}};
const cs=document.getElementById('checkoutStatus');
if(cs)new MutationObserver(()=>{if(/registrado/i.test(cs.textContent)&&!cs.dataset.rained){cs.dataset.rained='1';rain();setTimeout(()=>delete cs.dataset.rained,3000)}}).observe(cs,{childList:true,characterData:true,subtree:true});

/* ===== Detalhes gospel: versículos, fardamento para igrejas ===== */
const CROSS='<svg class="bc-cross" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.5C10.4 5.3 8 4.8 4 5v13c4-.2 6.4.3 8 1.5 1.6-1.2 4-1.7 8-1.5V5c-4-.2-6.4.3-8 1.5zM12 6.5v13"/></svg>';
const gcfg=(window.STORE_CONFIG&&window.STORE_CONFIG.gospel)||{};
const VERSES=gcfg.verses||[
 ['Eu e a minha casa serviremos ao Senhor.','Josué 24:15'],
 ['E tudo quanto fizerdes, fazei-o de todo o coração, como ao Senhor.','Colossenses 3:23'],
 ['Como o ferro com o ferro se afia, assim o homem afia o rosto do seu amigo.','Provérbios 27:17']];
const tk=$('.bc-tick');
if(tk){const v=document.createElement('div');v.className='bc-verse';
  v.innerHTML=CROSS+'<blockquote><p></p><cite></cite></blockquote>';tk.after(v);
  const p=$('p',v),c=$('cite',v);let i=0;
  const show=()=>{v.classList.remove('in');setTimeout(()=>{p.textContent='“'+VERSES[i][0]+'”';c.textContent=VERSES[i][1]+' · ARC';v.classList.add('in');i=(i+1)%VERSES.length},calm?0:450)};
  show();if(!calm)setInterval(show,8000)}

const wnum=(window.STORE_CONFIG&&window.STORE_CONFIG.defaults&&window.STORE_CONFIG.defaults.whatsapp)||'';
const ft=$('footer');
if(ft&&wnum){const s=document.createElement('section');s.className='bc-farda';
  const msg=encodeURIComponent('Paz do Senhor! Quero um orçamento de fardamento para a nossa igreja/ministério. Quantidade aproximada: ');
  s.innerHTML=CROSS+`<div><small>PARA IGREJAS E MINISTÉRIOS</small><h3>Fardamento com padrão e elegância</h3><p>Camisas sociais padronizadas para obreiros, diaconia, grupo de louvor, jovens e ministérios. Peça um orçamento por quantidade.</p><a href="https://wa.me/${wnum}?text=${msg}" target="_blank" rel="noopener">Pedir orçamento pelo WhatsApp</a></div>`;
  ft.before(s)}
})();
