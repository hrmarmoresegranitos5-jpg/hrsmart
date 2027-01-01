// Controle de gráficos do Sertão Bruto Rally: − e + com 5 níveis e Automático, nos Ajustes (pedido do Hangel, 01/01/2027). Carrega depois de liga_painel.js.
// Quem aplica é o jogo.js (window.GRAF). Aqui só a tela: nível, o que cada um liga e se o aparelho está aguentando.
(function liga(n=0){const $=i=>document.getElementById(i),es=document.querySelector('#pDois .es');if(!es||!window.GRAF){if(n<400)setTimeout(liga,150,n+1);return}
 const diz=['Menos detalhe, para jogar liso','Menos detalhe, para jogar liso','Sombra fina e imagem boa','Raios de sol, sombra de contato, mato até longe','Luz de câmera, sombra miúda, mais nitidez','Tudo ligado, na nitidez total da tela'];
 document.head.insertAdjacentHTML('beforeend',`<style>
#gCtl{grid-column:1/-1;display:grid;grid-template-columns:56px minmax(0,1fr) 56px;gap:6px 10px;align-items:center;text-align:center;margin-bottom:6px}
html body #pausa #gCtl p{margin:0;font:800 23px/1 var(--tc);color:#fff}html body #pausa #gCtl p small{font:600 17px/1 var(--tc);color:#e9e6df!important;opacity:1;margin-right:8px}html body #pausa .es{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:8px 10px}html body #pausa .es>button{min-height:48px!important;padding:4px 6px!important}html body #pausa .es>button small{display:none}
html body #pausa #gCtl button{min-height:50px;padding:0!important;font:800 34px/1 var(--tc)!important;justify-content:center;text-align:center;width:100%}
html body #pausa #gCtl #gAu{grid-column:1/-1;min-height:38px;font:700 17px/1.1 var(--tc)!important;padding:4px 10px!important}
html body #pausa #gCtl button::before{display:none!important}#gCtl button:disabled{opacity:.45!important}
#gB{display:flex;gap:4px;margin-top:8px}#gB i{flex:1;height:9px;border-radius:2px;background:rgba(255,255,255,.2);transform:skewX(-14deg)}#gB i.on{background:#2fb866}#gB i.on.q{background:#ffc23d}#gB i.on.u{background:#ff6a3c}
html body #pausa #gCtl #gD{grid-column:1/-1;font:600 15px/1.2 var(--tc);color:#e9e6df;min-height:18px}
html body #pausa #gCtl #gAu[aria-pressed=true]{--f:#15883c;--l:#1f9f4b;--e:#0a4a1f}
</style>`);
 es.insertAdjacentHTML('afterbegin','<div id="gCtl" role="group" aria-label="Gráficos"><button id="gM" aria-label="Diminuir os gráficos">−</button><div><p aria-live="polite"><small>Gráficos</small><b id="gN"></b></p><div id="gB" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div></div><button id="gP" aria-label="Aumentar os gráficos">+</button><p id="gD"></p><button id="gAu">Automático: o que o celular aguenta</button></div>');
 const mostra=()=>{const n=GRAF.nivel,f=GRAF.quadros,a=GRAF.auto;$('gN').textContent=GRAF.nomes[n];[...$('gB').children].forEach((e,i)=>{e.className=i<Math.max(1,n)?'on'+(n>4?' u':n>3?' q':''):''});
  $('gM').disabled=n<=1;$('gP').disabled=n>=5;$('gAu').setAttribute('aria-pressed',a);
  const alvo=window.FPSA_?.()||30;$('gD').textContent=f?Math.round(f)>=alvo*.93?`Rodou a ${Math.round(f)} quadros: ${n<5?'está folgado, dá para tentar o mais':'aguentou o máximo'}`:f>=23?`Rodou a ${Math.round(f)} quadros: está no limite`:`Rodou a ${Math.round(f)} quadros: pesado, toque no menos`:diz[n]};
 const anda=d=>{GRAF.poe(Math.min(5,Math.max(1,GRAF.nivel+d)));mostra()};$('gM').onclick=()=>anda(-1);$('gP').onclick=()=>anda(1);$('gAu').onclick=()=>{GRAF.poe(GRAF.auto?GRAF.nivel||1:'auto');mostra()};
 for(const i of['pAj','pQd','lCfg','iCtl'])$(i)?.addEventListener('click',()=>setTimeout(mostra,30));new MutationObserver(()=>{if(!$('pDois').hidden&&!$('pausa').hidden)mostra()}).observe($('pausa'),{subtree:true,attributes:true,attributeFilter:['hidden']});mostra()})();
