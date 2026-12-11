/* musica.js — instrumentais de fundo ORIGINAIS, gerados no navegador (Web Audio). Sem arquivos, sem direitos autorais.
   Cada faixa tem tom, andamento e harmonia próprios; a ordem é sorteada sem repetir até tocar todas; troca com fade.
   Volume bem baixo por padrão. Config opcional: STORE_CONFIG.musica = { ativa:true, volume:0.11 } */
(()=>{
const NOTE=m=>440*Math.pow(2,(m-69)/12);
const SC=[0,2,4,5,7,9,11];
const deg=(root,d,k)=>{const i=d+k;return root+SC[((i%7)+7)%7]+12*Math.floor(i/7)};
const triad=(root,d)=>[deg(root,d,0),deg(root,d,2),deg(root,d,4)];
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* 8 faixas: nome, tom (MIDI da tônica), andamento, harmonia (graus), estilo */
const SPECS=[
 {n:'Manhã',root:48,bpm:66,prog:[0,4,5,3],st:'arp'},
 {n:'Graça',root:50,bpm:72,prog:[0,3,0,4],st:'block'},
 {n:'Descanso',root:53,bpm:60,prog:[5,3,0,4],st:'slow'},
 {n:'Esperança',root:55,bpm:70,prog:[0,2,3,4],st:'arp'},
 {n:'Gratidão',root:51,bpm:64,prog:[0,5,3,4],st:'block'},
 {n:'Refúgio',root:57,bpm:58,prog:[3,0,4,5],st:'slow'},
 {n:'Aurora',root:52,bpm:74,prog:[0,4,3,4],st:'arp'},
 {n:'Fé',root:46,bpm:62,prog:[5,4,3,4],st:'block'}];
const impulse=(c,sec=2)=>{const r=c.sampleRate,l=Math.floor(r*sec),b=c.createBuffer(1,l,r);for(let ch=0;ch<1;ch++){const d=b.getChannelData(ch);for(let i=0;i<l;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/l,2.8)}return b};
/* barramento: dry + reverb -> filtro suave -> saída */
const bus=(c,dest)=>{const inp=c.createGain(),dry=c.createGain(),wet=c.createGain(),cv=c.createConvolver(),lp=c.createBiquadFilter();
 dry.gain.value=.75;wet.gain.value=.5;cv.buffer=impulse(c);lp.type='lowpass';lp.frequency.value=4200;
 inp.connect(dry);inp.connect(cv);cv.connect(wet);dry.connect(lp);wet.connect(lp);lp.connect(dest);return inp};
const piano=(c,out,midi,t,dur,vel)=>{const f=NOTE(midi),g=c.createGain(),lp=c.createBiquadFilter();
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel,t+.012);g.gain.exponentialRampToValueAtTime(Math.max(vel*.3,.0003),t+.4);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 lp.type='lowpass';lp.frequency.value=1600+vel*5000;
 [[f,'sine',1],[f*2,'triangle',.26]].forEach(([fr,ty,a])=>{const o=c.createOscillator(),og=c.createGain();o.type=ty;o.frequency.value=fr;og.gain.value=a;o.connect(og);og.connect(g);o.start(t);o.stop(t+dur+.05)});
 g.connect(lp);lp.connect(out)};
const pad=(c,out,midi,t,dur,vel)=>{const f=NOTE(midi),g=c.createGain(),lp=c.createBiquadFilter(),a=Math.min(1.6,dur/3);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel,t+a);g.gain.setValueAtTime(vel,t+dur-a);g.gain.linearRampToValueAtTime(0,t+dur);
 lp.type='lowpass';lp.frequency.value=800;
 [-7,7].forEach(dt=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=dt;o.connect(lp);o.start(t);o.stop(t+dur+.05)});
 lp.connect(g);g.connect(out)};
const bass=(c,out,midi,t,dur,vel)=>{const g=c.createGain(),o=c.createOscillator();o.type='sine';o.frequency.value=NOTE(midi);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel,t+.05);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(out);o.start(t);o.stop(t+dur+.05)};
/* agenda um compasso (4 tempos) da faixa */
const playBar=(c,out,sp,bar,t)=>{
 const d=sp.prog[bar%sp.prog.length],ch=triad(sp.root,d),beat=60/sp.bpm,bd=beat*4,r=rng(sp.root*131+(bar%sp.prog.length)*17+Math.floor(bar/sp.prog.length)%2*5);
 const pent=[0,1,2,4,5].map(i=>sp.root+SC[i]+24);
 ch.forEach(m=>pad(c,out,m+12,t,bd+1.4,.05));
 bass(c,out,deg(sp.root,d,0)-12,t,bd*.95,.34);
 const h=()=>(r()-.5)*.016;
 if(sp.st==='arp'){const tones=[ch[0]+12,ch[1]+12,ch[2]+12,ch[0]+24],pat=[0,1,2,3,2,1,2,1];
  pat.forEach((p,i)=>piano(c,out,tones[p],t+i*beat/2+h(),beat*1.9,.16+(i%2?0:.04)));
  [0,2].forEach(b=>{if(r()<.55)piano(c,out,pent[Math.floor(r()*5)]+12,t+b*beat+beat/2+h(),beat*2.4,.14)})}
 else if(sp.st==='block'){ch.forEach(m=>piano(c,out,m+12,t+h(),bd*.95,.13));
  ch.forEach(m=>piano(c,out,m+12,t+beat*2+h(),bd*.45,.08));
  [.0,1.5,2,3].forEach(b=>{if(r()<.5)piano(c,out,pent[Math.floor(r()*5)]+12,t+b*beat+h(),beat*2.2,.15)})}
 else{[0,2].forEach(b=>{if(r()<.7)piano(c,out,pent[Math.floor(r()*5)],t+b*beat+h(),beat*3,.16)});
  if(r()<.4)piano(c,out,ch[2]+12,t+beat*3+h(),beat*2.5,.1)}
 return bd};
window.bcMusicaKit={SPECS,playBar,bus};

/* ===== reprodução em tempo real ===== */
const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
const cfg=(window.STORE_CONFIG&&window.STORE_CONFIG.musica)||{};
if(cfg.ativa===false)return;
const VOL=cfg.volume!=null?cfg.volume:.11;
const LSg=k=>{try{return localStorage.getItem(k)}catch(e){return null}},LSs=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let c=null,master=null,input=null,on=false,started=false,timer=null,bag=[],last=-1,cur=null;
const nextIdx=()=>{if(!bag.length){bag=SPECS.map((_,i)=>i).sort(()=>Math.random()-.5);if(bag[0]===last)bag.push(bag.shift())}last=bag.shift();return last};
const startTrack=()=>{const sp=SPECS[nextIdx()],tg=c.createGain(),now=c.currentTime+.15;
 tg.gain.setValueAtTime(0,now);tg.gain.linearRampToValueAtTime(1,now+5);tg.connect(input);
 const barDur=60/sp.bpm*4,total=Math.max(24,Math.round((130+Math.random()*60)/barDur));
 cur={sp,tg,bar:0,next:now,total};btn&&(btn.title='Instrumental: '+sp.n)};
const tick=()=>{if(!on||!cur)return;
 while(cur.next<c.currentTime+4){
  if(cur.bar>=cur.total){const old=cur;old.tg.gain.setValueAtTime(old.tg.gain.value,c.currentTime);old.tg.gain.linearRampToValueAtTime(0,c.currentTime+5);setTimeout(()=>{try{old.tg.disconnect()}catch(e){}},9000);startTrack();return}
  const d=playBar(c,cur.tg,cur.sp,cur.bar,cur.next);cur.next+=d;cur.bar++}};
const ensure=()=>{if(c)return;try{c=new AC({latencyHint:'playback',sampleRate:24000})}catch(e){c=new AC()}master=c.createGain();master.gain.value=0;master.connect(c.destination);input=bus(c,master)};
const start=()=>{ensure();c.resume&&c.resume();on=true;started=true;LSs('bc-musica','on');
 const t=c.currentTime;master.gain.cancelScheduledValues(t);master.gain.setValueAtTime(master.gain.value,t);master.gain.linearRampToValueAtTime(VOL,t+4);
 if(!cur)startTrack();clearInterval(timer);timer=setInterval(tick,500);tick();ui()};
const stop=(save=true)=>{on=false;if(save)LSs('bc-musica','off');if(c){const t=c.currentTime;master.gain.cancelScheduledValues(t);master.gain.setValueAtTime(master.gain.value,t);master.gain.linearRampToValueAtTime(0,t+1.2);setTimeout(()=>{if(!on&&c)c.suspend&&c.suspend()},1400)}clearInterval(timer);ui()};
/* botão */
let btn=null;
const ui=()=>{if(!btn)return;btn.classList.toggle('on',on);btn.setAttribute('aria-pressed',on);btn.setAttribute('aria-label',on?'Pausar música de fundo':'Tocar música de fundo')};
const mk=()=>{btn=document.createElement('button');btn.type='button';btn.className='bc-mus';
 btn.innerHTML='<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span><svg class="nt" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/></svg>';
 btn.onclick=e=>{e.stopPropagation();if(on){stop(true)}else{start()}};document.body.appendChild(btn);ui()};
document.addEventListener('visibilitychange',()=>{if(!c)return;if(document.hidden){c.suspend&&c.suspend()}else if(on){c.resume&&c.resume()}});
/* aviso curto quando a música começa sozinha */
const hint=()=>{if(!document.getElementById('bc-mus-css')){const st=document.createElement('style');st.id='bc-mus-css';
  st.textContent='.bc-mus-hint{position:fixed;left:62px;bottom:calc(132px + env(safe-area-inset-bottom,0px));z-index:70;max-width:230px;padding:9px 12px;border-radius:12px;background:#151515;color:#f1dda8;font:600 12px/1.35 system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.28);opacity:0;transform:translateY(6px);transition:opacity .4s,transform .4s;pointer-events:none}.bc-mus-hint.show{opacity:1;transform:none}';document.head.appendChild(st)}
 const h=document.createElement('div');h.className='bc-mus-hint';h.textContent='Música ambiente · toque em ♪ para desligar';document.body.appendChild(h);
 requestAnimationFrame(()=>h.classList.add('show'));setTimeout(()=>{h.classList.remove('show');setTimeout(()=>h.remove(),600)},6000)};
/* começa sozinha depois de um tempinho (cfg.atraso, padrão 6 s). Se o navegador bloquear som automático, começa no primeiro toque do cliente.
   Se o cliente desligar, fica desligada nas próximas visitas. */
const DELAY=cfg.atraso!=null?cfg.atraso:6000;
const boot=()=>{mk();
 if(LSg('bc-musica')==='off')return;
 let ready=false,unlocked=false;
 const EV=['pointerdown','keydown','touchend'];
 const begin=()=>{if(started||LSg('bc-musica')==='off')return;EV.forEach(n=>removeEventListener(n,go,true));start();hint()};
 const check=()=>{if(ready&&unlocked)begin()};
 function go(e){if(btn&&e&&e.target&&btn.contains(e.target))return;try{ensure();c.resume&&c.resume()}catch(_){}unlocked=true;check()}
 EV.forEach(n=>addEventListener(n,go,true));
 setTimeout(()=>{ready=true;if(started)return;
  try{ensure();Promise.resolve(c.resume&&c.resume()).then(()=>setTimeout(()=>{if(c.state==='running')unlocked=true;check()},300)).catch(()=>{})}catch(_){}},DELAY)};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.bcMusica={start,stop,get on(){return on},get track(){return cur&&cur.sp.n},get ctx(){return c},get master(){return master}};
})();
