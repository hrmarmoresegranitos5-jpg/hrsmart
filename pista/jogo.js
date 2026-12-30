// Pista Quente: abertura, tela inicial e aplicativo (guardar no celular, atualizar sozinho parado na tela inicial)
{const V=2,$=i=>document.getElementById(i),DUR=7,calmo=matchMedia('(prefers-reduced-motion:reduce)').matches,md=m=>matchMedia(`(display-mode:${m})`).matches,noApp=md('standalone')||md('fullscreen')||navigator.standalone===true;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ea=x=>1-Math.pow(1-cl(x),3),mola=x=>{x=cl(x);return 1-Math.exp(-6*x)*Math.cos(9*x)};
$('tit').innerHTML=['Pista','Quente'].map(w=>'<b aria-hidden="true">'+[...w].map(c=>`<span>${c}</span>`).join('')+'</b>').join('');const L=[...document.querySelectorAll('#tit span')];
$('bar').innerHTML='<i></i>'.repeat(10);const B=[...$('bar').children],vi=$('vi');
// ---------- abertura ----------
let vivo=0,t0=0,ok=0,mostr=0;const AR=['arte/capa.webp','arte/abre-2.webp'];
Tiro.baixa();AR.forEach(a=>{const i=new Image;i.onload=i.onerror=()=>ok++;i.src=a});
function des(t,prog){
 const k=ea((t-3.7)/.8);$('som2').style.opacity=k;
 L.forEach((e,i)=>{const u=(t-3.9-i*.06)/.75,m=calmo?1:mola(u);e.style.opacity=calmo?1:cl(u*5);e.style.transform=calmo?'none':`translateY(${(1-m)*70}%) scale(${1+(1-ea(u))*.6})`});
 $('sub').style.opacity=calmo?1:ea((t-4.9)/.6);B.forEach((e,i)=>e.style.setProperty('--c',cl(prog*10-i)));$('pc').textContent=Math.round(prog*100)+'%';$('msg').textContent=prog>=1?'Pronto':'Carregando'}
function fim(){vivo=0;vi.pause();$('carga').hidden=true;$('ini').hidden=false}
function passo(n){if(!vivo)return;const rel=(n-t0)/1000,t=vi.paused||vi.ended?rel:Math.max(vi.currentTime,Math.min(rel,vi.currentTime+.4));mostr=Math.max(mostr,Math.min((ok+(vi.readyState>=3||rel>4?1:0)+Tiro.p*6)/(AR.length+7),t/(DUR-.9)));des(t,cl(mostr));if(t>DUR&&mostr>=1||rel>14)return fim();requestAnimationFrame(passo)}
function ini(){$('ini').hidden=true;$('carga').hidden=false;mostr=0;vivo=1;t0=performance.now();
 if(calmo){vi.hidden=true;$('po').src='arte/abre-2.webp'}else{try{vi.currentTime=0}catch(e){}const p=vi.play();/* celular economizando bateria não deixa o filme tocar: fica a foto final */p&&p.catch(()=>{if(!vivo)return;vi.hidden=true;$('po').src='arte/abre-2.webp'})}
 requestAnimationFrame(passo)}
// botão da pista: mostra quanto falta baixar e, se a internet cair, deixa tentar de novo
const bj=$('jogar'),olhaBotao=()=>{const f=Tiro.falhou&&!Tiro.ok;bj.disabled=!Tiro.ok&&!f;bj.textContent=Tiro.ok?'Ir para a pista':f?'Sem internet. Tentar de novo':'Carregando a pista: '+Math.round(Tiro.p*100)+'%';if(!Tiro.ok)setTimeout(olhaBotao,400)};olhaBotao();
bj.onclick=()=>{if(!Tiro.ok){Tiro.refaz();return}Som.liga();$('ini').hidden=true;try{Tiro.entra()}catch(e){console.error(e);$('ini').hidden=false;$('jogo').hidden=true;$('exp').textContent='Este celular não conseguiu abrir a pista em 3D. Atualize o navegador e tente de novo.'}};
$('pula').onclick=fim;$('de').onclick=ini;window.quadro=t=>{vivo=0;vi.pause();vi.currentTime=t;des(t,cl(t/(DUR-.9)))};ini();
// ---------- aplicativo ----------
const linha=$('ver');let nova=null,troca=false,toque=0;addEventListener('pointerdown',()=>toque=Date.now(),true);
const diz=t=>{linha.textContent='HR Smart, versão '+V+(t?'. '+t:'');if(nova){const b=document.createElement('button');b.textContent='Atualizar agora';b.onclick=aplica;linha.append(b)}},aplica=()=>{troca=true;nova?.postMessage('troca')};diz();
if(window.HRInstalar?.celular&&!noApp){$('inst').hidden=false;$('inst').onclick=()=>HRInstalar.abre({nome:'Pista Quente',icone:'../kit/marca/apps/pista-192.png'})}
if('serviceWorker'in navigator&&window.top===window&&/^https?:/.test(location.protocol)){const sw=navigator.serviceWorker,tinha=!!sw.controller;
 const chegou=w=>{nova=w;diz('Tem uma mais nova.');const v=()=>{if(!nova||!noApp)return;if(Tiro.ligado){setTimeout(v,4000);return}if(document.hidden||!$('ini').hidden&&Date.now()-toque>20000)aplica();else setTimeout(v,4000)};v()};
 sw.addEventListener('controllerchange',()=>{if(troca&&tinha){troca=false;location.reload()}});
 sw.addEventListener('message',e=>{const d=e.data||{};if(d.guardou!=null&&d.guardou>=d.total)diz('Funciona sem internet.');if(d.falhou)diz('Falta guardar uma parte. Abra de novo com internet.')});
 sw.register('sw.js').then(r=>{if(r.waiting&&tinha)chegou(r.waiting);r.addEventListener('updatefound',()=>{const w=r.installing;w?.addEventListener('statechange',()=>{if(w.state=='installed'&&sw.controller&&tinha)chegou(w)})});if(tinha)setTimeout(()=>r.update().catch(()=>{}),4000);setInterval(()=>{if(!document.hidden)r.update().catch(()=>{})},36e5)}).catch(()=>{});
 sw.ready.then(r=>setTimeout(()=>r.active?.postMessage('guarda'),2500))}
}
