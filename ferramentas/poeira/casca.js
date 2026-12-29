// Sertão Bruto Rally como aplicativo: guarda no celular, atualiza sozinho parado no menu, botão voltar, pausa ao sair e tela acesa na corrida.
(()=>{const V=__V__,$=i=>document.getElementById(i),ve=e=>e&&!e.hidden&&e.checkVisibility?.()!==false,J=()=>window.JOGO,md=m=>matchMedia(`(display-mode:${m})`).matches,noApp=md('standalone')||md('fullscreen')||navigator.standalone===true;
// ---------- Sair e voltar ----------
let trava=null;const acesa=async()=>{try{if(J()?.est=='corrida'&&!document.hidden){if(!trava||trava.released)trava=await navigator.wakeLock?.request('screen')}else{trava?.release();trava=null}}catch(e){}};
const pausar=()=>{if(J()?.est=='corrida'&&!ve($('pausa')))$('bPausa')?.click()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){pausar();try{Som.ac?.suspend()}catch(e){}}else{try{Som.ac?.resume()}catch(e){}}acesa()});
// verdadeiro quando o jogo tratou o voltar; falso = já está no menu
const volta=()=>{if(window.HRInstalar&&$('hrin')){HRInstalar.fecha();return true}if(!J())return false;const aperta=e=>{e.click();return true};
 if(ve($('ctls')))return aperta($('ctSai'));if(ve($('livro'))){const b=$('livro').querySelector('.topo button');if(b)return aperta(b)}
 if(ve($('pausa')))return aperta(ve($('pDois'))?$('pFim'):$('pVolta'));
 const t=document.body.dataset.tela;if(!t||t=='inicio')return false;if(J().est=='corrida'){pausar();return true}
 const s=$(t),b=s&&[...s.querySelectorAll('.topo button')].find(ve);if(b)return aperta(b);if(t=='fim')return aperta(s.querySelector('[data-ir=garagem]'));const m={foto:'ftSai',replay:'rpSai'}[t];if($(m))aperta($(m));return true};
// no aplicativo, o voltar do celular passa por aqui antes de fechar
if(noApp){const arma=()=>{if(history.state!=='jogo')history.pushState('jogo','')};addEventListener('pointerup',arma);addEventListener('popstate',()=>{if(volta())arma()})}
// ---------- Guardar no celular e atualizar ----------
let reg=null,nova=null,troca=false;const linha=document.createElement('p');linha.id='pVersao';const botao=document.createElement('button');botao.id='pInst';
const parado=()=>J()?.est=='menu'&&!ve($('pausa'))&&(document.body.dataset.tela||'inicio')=='inicio';
const diz=t=>{linha.innerHTML='';linha.append('Versão '+V+(t?'. '+t:''));if(nova){const b=document.createElement('button');b.textContent='Atualizar agora';b.onclick=aplica;linha.append(b)}};
const aplica=()=>{troca=true;nova?.postMessage('troca')};
if('serviceWorker'in navigator&&window.top===window){
 const tinha=!!navigator.serviceWorker.controller;let toque=0;addEventListener('pointerdown',()=>toque=Date.now(),true);
 const chegou=w=>{nova=w;diz('Tem uma mais nova.');// na aba do navegador só troca pelo botão: recarregar sozinho parecia que o jogo tinha caído
  const v=()=>{if(!nova||!noApp)return;if(document.hidden&&J()?.est!='corrida'||parado()&&Date.now()-toque>20000)aplica();else setTimeout(v,4000)};v()};
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(troca&&tinha){troca=false;location.reload()}});
 navigator.serviceWorker.addEventListener('message',e=>{const d=e.data||{};if(d.guardou!=null)diz(d.guardou>=d.total?'Funciona sem internet.':'Guardando no celular: '+Math.round(d.guardou/d.total*100)+'%');if(d.falhou)diz('Falta guardar uma parte. Abra de novo com internet.')});
 navigator.serviceWorker.register('sw.js').then(r=>{reg=r;if(r.waiting&&tinha)chegou(r.waiting);if(tinha)setTimeout(()=>r.update().catch(()=>{}),4000);r.addEventListener('updatefound',()=>{const w=r.installing;w?.addEventListener('statechange',()=>{if(w.state=='installed'&&navigator.serviceWorker.controller&&tinha)chegou(w)})});setInterval(()=>{if(!document.hidden)r.update().catch(()=>{})},36e5)}).catch(()=>{});
 // só guarda o resto depois que o jogo abriu, para não disputar a internet com ele
 const guarda=()=>{if(!(typeof Glb!='undefined'&&(Glb.cheio||window.POUCO))||!$('carrega')?.hidden)return setTimeout(guarda,1500);navigator.serviceWorker.ready.then(r=>r.active?.postMessage('guarda'));navigator.storage?.persist?.().catch(()=>{})};guarda()}
addEventListener('load',()=>{const D=$('pDois');if(D){diz();D.append(linha);if(window.HRInstalar?.celular&&!noApp){botao.textContent='Instalar no celular';botao.onclick=()=>HRInstalar.abre({nome:'Sertão Bruto Rally',icone:'../kit/marca/apps/poeira-192.png'});D.querySelector('.es')?.append(botao)}}setInterval(acesa,3000)});
document.head.insertAdjacentHTML('beforeend','<style>#pVersao{font:500 15px/1.3 var(--tc);color:#fff;opacity:.9;text-align:center;margin:0}#pVersao button{margin-left:8px;background:none;border:0;color:#fff;font:700 15px/1.3 var(--tc);text-decoration:underline;min-height:44px;padding:0 6px}</style>');
window.CASCA={volta,V,get nova(){return!!nova}}})();
