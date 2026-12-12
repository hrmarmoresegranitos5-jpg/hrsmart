/* fx.js — sons suaves e detalhes animados. Só efeito visual/sonoro; não mexe nos dados. */
(()=>{
const LS=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const LSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let on=LS('bc-snd')!=='off',ctx=null;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const AC=()=>{if(!ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;try{ctx=new A()}catch(e){return null}}if(ctx.state==='suspended')ctx.resume().catch(()=>{});return ctx};
const tone=(f,t,d,g=.07,type='sine')=>{const c=AC();if(!c)return;const o=c.createOscillator(),v=c.createGain(),n=c.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,n);v.gain.setValueAtTime(0.0001,n);v.gain.exponentialRampToValueAtTime(g,n+.012);v.gain.exponentialRampToValueAtTime(0.0001,n+d);o.connect(v);v.connect(c.destination);o.start(n);o.stop(n+d+.05)};
const noise=(t,d,g=.035,f0=500,f1=3200)=>{const c=AC();if(!c)return;const len=Math.floor(c.sampleRate*d),b=c.createBuffer(1,len,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<len;i++)a[i]=(Math.random()*2-1)*(1-i/len);const s=c.createBufferSource(),fl=c.createBiquadFilter(),v=c.createGain(),n=c.currentTime+t;s.buffer=b;fl.type='bandpass';fl.Q.value=.8;fl.frequency.setValueAtTime(f0,n);fl.frequency.exponentialRampToValueAtTime(f1,n+d);v.gain.setValueAtTime(g,n);v.gain.exponentialRampToValueAtTime(0.0001,n+d);s.connect(fl);fl.connect(v);v.connect(c.destination);s.start(n)};
const snd={
  tick(){tone(1900,0,.05,.025)},
  pop(){tone(880,0,.09,.05);tone(1320,.03,.1,.03)},
  heart(){tone(1047,0,.28,.06);tone(1319,.09,.34,.05);tone(1568,.18,.42,.035)},
  bag(){[1319,1568,2093].forEach((f,i)=>tone(f,i*.085,.5,.06));tone(2637,.27,.6,.03)},
  open(){noise(0,.34,.03,400,2600)},
  off(){tone(660,0,.14,.04)},
  tip(){tone(784,0,.1,.05);tone(1175,.08,.18,.04);noise(.02,.12,.012,2000,4200)}
};
const play=k=>{if(on&&snd[k]){try{snd[k]()}catch(e){}}};
const buzz=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};

window.bcFx={play:k=>play(k),buzz:ms=>buzz(ms),burst:(...a)=>burst(...a)};
/* botão de som */
const btn=document.createElement('button');btn.type='button';btn.className='snd-btn';
const ico=()=>{btn.setAttribute('aria-pressed',on);btn.setAttribute('aria-label',on?'Desligar sons':'Ligar sons');btn.innerHTML=on?'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500l5 4v-13l-5 4z"/><path d="M16 9a4 4 0 010 6M18.500 6.500a8 8 0 010 11"/></svg>':'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500l5 4v-13l-5 4z"/><path d="M17 9.500l5 5M22 9.500l-5 5"/></svg>'};
ico();btn.onclick=()=>{on=!on;LSet('bc-snd',on?'on':'off');ico();if(on)snd.heart();else snd.off()};
document.body.appendChild(btn);

/* faíscas */
const burst=(x,y,n=9,cols=['#b99a62','#F1DDA8','#b99a62','#fff'])=>{if(calm)return;for(let i=0;i<n;i++){const s=document.createElement('span');s.className='spark';s.textContent=i%3?'✦':'◆';const a=Math.PI*2*i/n+Math.random()*.5,r=34+Math.random()*34;s.style.cssText=`left:${x}px;top:${y}px;color:${cols[i%cols.length]};--dx:${Math.cos(a)*r}px;--dy:${Math.sin(a)*r-14}px;font-size:${10+Math.random()*8}px`;document.body.appendChild(s);setTimeout(()=>s.remove(),1000)}};
const center=el=>{const r=el.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};

/* ondinha ao tocar */
const RIP='.pv-btn,.ps-add,.ps-buy,.filter,.icon-btn,.market-nav-item';
document.addEventListener('pointerdown',e=>{const el=e.target.closest(RIP);if(!el||calm)return;if(getComputedStyle(el).position==='static')el.style.position='relative';el.style.overflow='hidden';const r=el.getBoundingClientRect(),d=Math.max(r.width,r.height)*1.6,s=document.createElement('span');s.className='ripple';s.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;el.appendChild(s);setTimeout(()=>s.remove(),700)},{passive:true});

/* sons e faíscas nos toques */
document.addEventListener('click',e=>{
  const t=e.target;
  const fav=t.closest('[data-fav]');
  if(fav){setTimeout(()=>{if(fav.classList.contains('on')){play('heart');buzz(18);const[x,y]=center(fav);burst(x,y,10)}else play('tick')},0);return}
  if(t.closest('[data-quick]')||t.closest('.pv-b2,.ps-add')){const[x,y]=center(t.closest('[data-quick],.pv-b2,.ps-add'));burst(x,y,8);buzz(14);return}
  if(t.closest('.filter,.pdp-size,.pdp-sw,.market-nav-item,.gallery-arrow,.detail-thumb'))play('tick');
  else if(t.closest('.product'))play('open');
},true);

/* sacola: som e pulinho quando a quantidade muda */
const t0=Date.now();
const bump=el=>{if(calm||!el)return;el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump')};
const watch=el=>{if(!el)return;let last=el.textContent;new MutationObserver(()=>{const v=el.textContent;if(v===last)return;const grew=(parseInt(v.replace(/\D/g,''))||0)>(parseInt(last.replace(/\D/g,''))||0);last=v;if(Date.now()-t0<1800)return;bump(el);bump(document.getElementById('mobileCart'));if(grew)play('bag')}).observe(el,{childList:true,characterData:true,subtree:true})};
watch(document.getElementById('mobileCartCount'));watch(document.getElementById('openCart'));

/* revelar ao rolar */
if('IntersectionObserver'in window&&!calm){
  const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target)}}),{threshold:.15});
  document.querySelectorAll('.wall,.sec-title,.lh-chips span,footer,.pv-count').forEach((el,i)=>{el.classList.add('rv');el.style.transitionDelay=(el.matches('.lh-chips span')?(i%4)*.09:0)+'s';io.observe(el)});
}
})();
