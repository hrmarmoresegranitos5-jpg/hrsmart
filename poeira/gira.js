// Tela em pé ou deitada do Sertão Bruto Rally, versão 2. ENTRA NO LUGAR do gira.js do jogo (mesmo nome, mesmo lugar: o primeiro <script>). Não vai dentro do jogo.js.
// Versão 2: 1) a tela acompanha o celular mesmo com a rotação bloqueada, pelo sensor, para os dois lados; 2) botão de virar na corrida, na abertura e na pausa; 3) também força em pé.
// Gira a página inteira. Tudo que o jogo pergunta sobre tamanho, toque e posição responde já virado, então nenhum outro arquivo precisa saber disso. Mantém GIRA.muda, GIRA.on e GIRA.quer.
// Guarda poeira_tela (escolha do botão: 'd' deitado, 'p' em pé, '' nenhuma) e poeira_vira (0 = não seguir o celular).
(()=>{const W0=Object.getOwnPropertyDescriptor(window,'innerWidth').get.bind(window),H0=Object.getOwnPropertyDescriptor(window,'innerHeight').get.bind(window);let w_=0,h_=0,qd=-1e9;const med=()=>{w_=W0();h_=H0();qd=performance.now()},ve=()=>{if(performance.now()-qd>1000)med()},W=()=>(ve(),w_),H=()=>(ve(),h_),solta_=()=>{qd=-1e9};for(const e of['resize','orientationchange','fullscreenchange'])addEventListener(e,solta_,true);window.visualViewport?.addEventListener('resize',solta_);screen.orientation?.addEventListener?.('change',solta_);const dedo=matchMedia('(pointer:coarse)').matches;
const le=k=>{try{return localStorage.getItem('poeira_'+k)}catch(e){return null}},gr_=(k,v)=>{try{localStorage.setItem('poeira_'+k,v)}catch(e){}};
let esc=le('tela3')||'d',segue=le('vira')!='0',on=0; // on: 0, 90 ou -90 graus
let lado=null,base=null,sente=0; // lado do celular pelo sensor: 0 em pé, 90 e -90 deitado (null = ainda não sabe)
Object.defineProperty(window,'innerWidth',{configurable:true,get:()=>on?H():W()});Object.defineProperty(window,'innerHeight',{configurable:true,get:()=>on?W():H()});
const M=MouseEvent.prototype,gx=Object.getOwnPropertyDescriptor(M,'clientX').get,gy=Object.getOwnPropertyDescriptor(M,'clientY').get;
Object.defineProperty(M,'clientX',{configurable:true,get(){return on?on>0?gy.call(this):H()-gy.call(this):gx.call(this)}});Object.defineProperty(M,'clientY',{configurable:true,get(){return on?on>0?W()-gx.call(this):gx.call(this):gy.call(this)}});
const E=Element.prototype,gr=E.getBoundingClientRect;E.getBoundingClientRect=function(){const r=gr.call(this);return on?on>0?new DOMRect(r.top,W()-r.right,r.height,r.width):new DOMRect(H()-r.bottom,r.left,r.height,r.width):r};
// ângulo real do navegador. Quem dirige inclinando soma 90 quando GIRA.on; virado para o outro lado, corrige aqui
const SO=window.ScreenOrientation&&Object.getOwnPropertyDescriptor(ScreenOrientation.prototype,'angle'),ang=()=>((SO&&screen.orientation?SO.get.call(screen.orientation):window.orientation||0)%360+360)%360;
if(SO)Object.defineProperty(ScreenOrientation.prototype,'angle',{configurable:true,get(){return(SO.get.call(this)+(on<0?180:0))%360}});
// regras de tela (deitado, em pé, largura, altura) e unidades vw, vh e margem do recorte, trocadas de lado
const serve=t=>t.split(/\s+and\s+/).every(c=>{c=c.replace(/[()\s]/g,'');const w=innerWidth,h=innerHeight,m=c.match(/^(min|max)-(width|height):([\d.]+)px$/);if(m){const v=m[2]=='width'?w:h;return m[1]=='min'?v>=+m[3]:v<=+m[3]}if(c=='orientation:landscape')return w>=h;if(c=='orientation:portrait')return h>w;return matchMedia('('+c+')').matches});
const TR={vw:'vh',vh:'vw'},LA={90:{left:'top',right:'bottom',top:'right',bottom:'left'},'-90':{left:'bottom',right:'top',top:'left',bottom:'right'}},troca=s=>s.replace(/([\d.])(vw|vh)\b/g,(_,n,u)=>n+TR[u]).replace(/safe-area-inset-(left|right|top|bottom)/g,(_,l)=>'safe-area-inset-'+LA[on][l]);
function regras(L){for(const r of L){if(r.media&&r.cssRules){if(r.m0===undefined)r.m0=r.media.mediaText;const q=on?(serve(r.m0)?'all':'not all'):r.m0;if(r.media.mediaText!=q)r.media.mediaText=q;regras(r.cssRules)}else if(r.style&&r.selectorText){if(r.c0===undefined){const c=r.style.cssText;r.c0=/\d(vw|vh)\b|safe-area/.test(c)?c:''}if(r.c0){const q=on?troca(r.c0):r.c0;if(r.c1!==q){r.c1=q;r.style.cssText=q}}}}}
// quantos graus a página gira: a escolha do botão manda; sem escolha, o lado em que o celular está
function graus(){if(!dedo)return 0;const a=ang(),pe=H()>W();if(esc){if((esc=='p')==pe)return 0;if(segue&&lado!=null&&(lado==0)==(esc=='p')){const g=((lado-a+540)%360)-180;if(Math.abs(g)==90)return g}return pe?90:a==90?-90:90}
 if(!segue||lado==null)return 0;const g=((lado-a+540)%360)-180;return Math.abs(g)==90?g:0}
function poe(){on=graus();const b=document.body;if(!b)return;b.classList.toggle('gira',!!on);b.style.cssText=on?`position:fixed;left:${on>0?W():0}px;top:${on>0?0:H()}px;width:${H()}px;height:${W()}px;transform-origin:0 0;transform:rotate(${on}deg)`:'';for(const s of document.styleSheets)try{regras(s.cssRules)}catch(e){}
 const t=innerWidth>innerHeight?'Jogar em pé':'Jogar deitado';for(const i of['iGira','pGira']){const e=document.getElementById(i);if(e){e.hidden=!dedo;e.textContent=t}}const B=document.getElementById('bGira');if(B)B.setAttribute('aria-label',t);const o=document.getElementById('o-vira');if(o)o.checked=segue&&sente>0}
const refaz=()=>{poe();dispatchEvent(new Event('resize'))};addEventListener('resize',poe);
// ---------- Sensor: para que lado está o "para cima" no plano da tela ----------
const pede=typeof DeviceOrientationEvent!='undefined'&&typeof DeviceOrientationEvent.requestPermission=='function'; // iPhone pede licença num toque
let cand=null,desde=0,livre=0,a0=null,ult_=0;
function ouve(e){if(e.beta==null||e.gamma==null)return;sente=1;const n=performance.now();if(n-ult_<60)return;ult_=n;const b=e.beta*Math.PI/180,g=e.gamma*Math.PI/180,x=-Math.cos(b)*Math.sin(g),y=Math.sin(b);if(Math.hypot(x,y)<.42){cand=null;return} // deitado na mesa: não mexe
 const t=Math.atan2(x,y)*180/Math.PI,q=Math.abs(t)<30?0:t>58&&t<122?90:t<-58&&t>-122?-90:null;if(q==null||q===lado){cand=null;return}
 if(q!==cand){cand=q;desde=n;return}if(n-desde<(lado==null?0:livre?900:380))return; // se o navegador já vira sozinho, espera ele
 if(lado!=null&&document.body.classList.contains('d-inclina')&&document.body.dataset.tela=='hud'&&document.getElementById('pausa')?.hidden)return; // dirigindo por inclinar, não vira no meio
 const pri=lado==null;lado=q;cand=null;if(!segue)return;base=q;const v=on;if(graus()!=v||pri)refaz()}
function liga(){if(!sente){sente=-1;addEventListener('deviceorientation',ouve)}}
// Dentro do Claude a página só recebe o sensor se declarar "motion" e a pessoa permitir; permitir recarrega a página, por isso não pede no meio da corrida.
// Devolve '' quando liberou, ou o motivo.
const NAO='Aqui o celular não libera o sensor. Use o botão de virar.';
async function licenca(){let ok=!pede;if(pede)try{ok=await DeviceOrientationEvent.requestPermission()=='granted'}catch(e){}liga();if(ok&&await espera())return'';
 try{const P=await Promise.race([window.claude?.use?.('permissions'),new Promise(r=>setTimeout(r,4000))]);if(!P||await P.state('motion')=='unavailable')return NAO;if(await P.state('motion')=='granted')return pede&&!ok?'Toque de novo para liberar.':NAO;if(document.getElementById('hud')?.hidden===false)return'Ligue aqui antes de largar: o jogo recarrega ao liberar o sensor.';await P.request(['motion'])}catch(e){return NAO}return await espera()?'':NAO}
const espera=()=>new Promise(r=>{let i=0;const f=()=>sente>0?r(true):i++>10?r(false):setTimeout(f,100);f()});
const mudouA=()=>{const a=ang();if(a0!=null&&a!=a0)livre=1;a0=a};addEventListener('resize',mudouA);
// ---------- Botões ----------
const cheia=async()=>{try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen?.({navigationUI:'hide'})}catch(e){}};
// A tela vira de verdade, pelo sistema: a barra do Android fica em cima e o jogo não depende de girar a página. O navegador só trava em tela cheia; o aplicativo instalado trava direto. No iPhone não existe essa trava e continua valendo a página girada.
let falhou=0;const app=matchMedia('(display-mode:fullscreen),(display-mode:standalone)').matches,trava=async toque=>{const o=screen.orientation,q=esc=='p'?'portrait':'landscape';if(!dedo||!o?.lock||falhou>4)return;try{await o.lock(q);falhou=0;return}catch(e){}if(!toque)return;await cheia();try{await o.lock(q);falhou=0}catch(e){falhou++}};
const muda=()=>{const d=innerWidth>innerHeight;esc=d?'p':'d';base=lado;gr_('tela3',esc);refaz();falhou=0;trava(!d)};
addEventListener('click',e=>{if(esc=='d'&&H()>W()&&!e.target.closest?.('a,#pInst,#hrin,input'))trava(1)});
if(app)trava();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(app||document.fullscreenElement))trava()});
window.GIRA={muda,licenca,get on(){return!!on},get graus(){return on},get quer(){return innerWidth>innerHeight},get sensor(){return sente>0}};
if(dedo)liga();
poe();addEventListener('load',()=>{const $=i=>document.getElementById(i);
 if(dedo){$('bCam')?.insertAdjacentHTML('beforebegin','<button id="bGira"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 12V5h10v12M13 17h14v10H13zM21 5c4 0 6 2 6 7M27 12l-3-3M27 12l3-3"/></svg></button>');
  $('o-segue')?.closest('label').insertAdjacentHTML('beforebegin','<label class="liga" for="o-vira">Acompanhar o lado em que seguro o celular<input type="checkbox" id="o-vira"></label><p id="viraNao" role="status">Funciona mesmo com a rotação do celular bloqueada.</p>');
  const o=$('o-vira');if(o)o.onchange=async()=>{segue=o.checked;gr_('vira',segue?1:0);const d=$('viraNao');d.textContent='Funciona mesmo com a rotação do celular bloqueada.';if(segue){if(sente<=0){d.textContent='Procurando o sensor…';const m=await licenca();d.textContent=m||'Pronto. Pode segurar para qualquer lado.'}}refaz()}}
 for(const i of['iGira','pGira','bGira']){const e=$(i);if(e)e.onclick=muda}
 for(const i of['iJogar','rLargar','iCont'])$(i)?.addEventListener('click',()=>{if(innerWidth>innerHeight&&dedo)cheia().then(()=>trava(1));if(pede&&sente<=0&&le('vira')=='1')DeviceOrientationEvent.requestPermission().catch(()=>{})});a0=ang();refaz()});
// ---------- Com a página girada o navegador não rola lista nem arrasta régua com o dedo: aqui fazemos os dois, com embalo ----------
document.head.insertAdjacentHTML('beforeend','<style>.gira,.gira *{touch-action:none!important}@media(orientation:portrait){#hud #bGira{position:absolute;right:12px;top:224px}#hud.cena #bGira{visibility:hidden}}</style>');
let D=null,emb=0,mudo=0;const rola=(e,ax)=>{for(;e&&e!==document.body;e=e.parentElement){const c=getComputedStyle(e);if(ax=='y'?/auto|scroll/.test(c.overflowY)&&e.scrollHeight>e.clientHeight+1:/auto|scroll/.test(c.overflowX)&&e.scrollWidth>e.clientWidth+1)return e}return null},
regua=(e,v)=>{const r=e.getBoundingClientRect(),a=+e.min||0,b=+e.max||100,p=+e.step||1,k=Math.min(1,Math.max(0,(v.clientX-r.left-10)/(r.width-20)));e.value=a+Math.round(k*(b-a)/p)*p;e.dispatchEvent(new Event('input',{bubbles:true}))};
addEventListener('touchstart',e=>{if(on&&e.target.type=='range')e.preventDefault()},{passive:false,capture:true});
addEventListener('pointerdown',v=>{if(!on||D||!v.target.closest)return;cancelAnimationFrame(emb);mudo=0;const t=v.target;D={id:v.pointerId,t,x:v.clientX,y:v.clientY,r:t.type=='range'?t:null,e:null,ax:0,v:0,q:performance.now()};if(D.r)regua(t,v)},true);
addEventListener('pointermove',v=>{if(!D||v.pointerId!==D.id)return;if(D.r)return regua(D.r,v);const dx=v.clientX-D.x,dy=v.clientY-D.y;if(!D.ax){if(Math.hypot(dx,dy)<9)return;D.ax=Math.abs(dy)>Math.abs(dx)?'y':'x';D.e=rola(D.t,D.ax);D.x=v.clientX;D.y=v.clientY;if(D.e)mudo=1;return}if(!D.e)return;const d=D.ax=='y'?dy:dx,n=performance.now(),k=Math.max(1,n-D.q);D.e[D.ax=='y'?'scrollTop':'scrollLeft']-=d;D.v=D.v*.6+d/k*.4;D.q=n;D.x=v.clientX;D.y=v.clientY},true);
for(const t of['pointerup','pointercancel'])addEventListener(t,v=>{if(!D||v.pointerId!==D.id)return;const d=D;D=null;if(!d.e||performance.now()-d.q>90)return;const p=d.ax=='y'?'scrollTop':'scrollLeft';let v0=d.v,a=performance.now(),s=d.e[p];const f=n=>{const k=Math.min(40,n-a);a=n;s-=v0*k;d.e[p]=s;v0*=Math.pow(.996,k);if(Math.abs(v0)>.02)emb=requestAnimationFrame(f)};emb=requestAnimationFrame(f)},true);
addEventListener('click',e=>{if(on&&mudo){mudo=0;e.preventDefault();e.stopImmediatePropagation()}},true);
// ---------- A tela de carregar é a primeira coisa que aparece: aqui, porque este é o primeiro arquivo ----------
document.head.insertAdjacentHTML('beforeend','<style>body #carrega{background:#151515;color:#fff;place-content:end start;text-align:left;padding:clamp(20px,5vw,64px);padding-bottom:max(40px,env(safe-area-inset-bottom))}body #carrega h1{font:800 clamp(64px,20vw,128px)/.8 "Barlow Condensed","Arial Narrow",sans-serif;letter-spacing:-.02em}body #carrega p{font:500 20px/1.3 "Barlow Condensed","Arial Narrow",sans-serif}</style>');
{const c=document.getElementById('carrega');if(c){c.querySelector('h1').innerHTML='Sertão<br>Bruto';c.querySelector('p').textContent='Carregando'}}
})();
