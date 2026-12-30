// Cascalho solto: pedra, torrão e graveto em 3D perto da câmera. Um desenho só; as pedras são sorteadas por quadrado do chão, então ficam sempre no mesmo lugar.
// Carregar DEPOIS do jogo.js. Usa window.CENA, window.JOGO, chao() e VEIC.chao().
{const L=1.15,R=17,MX=720,hx=(a,b,k)=>{let h=Math.imul(a|0,374761393)^Math.imul(b|0,668265263)^Math.imul(k|0,2147483647);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};let m=null,li=null,lj=null,fe=0;const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),P=new THREE.Vector3(),S=new THREE.Vector3(),C=new THREE.Color();
 const cria=()=>{const g=new THREE.IcosahedronGeometry(1,(window.NIVEL?.()??1)>1?1:0),p=g.attributes.position,co=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.80+.36*hx(Math.round(x*50),Math.round(y*50),Math.round(z*50)+3);p.setXYZ(i,x*k,Math.max(y*k,-.45),z*k);const s=.42+.58*Math.min(1,Math.max(0,(y+.55)/1.0));co[i*3]=co[i*3+1]=co[i*3+2]=s}g.setAttribute('color',new THREE.BufferAttribute(co,3));g.computeVertexNormals();
  const mt=new THREE.MeshLambertMaterial({vertexColors:true});m=new THREE.InstancedMesh(g,mt,MX);m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(MX*3),3);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.instanceColor.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;m.receiveShadow=true;m.name='cascalho';window.CENA.add(m)};
 const cel=new Map(),faz=(i,j,are,B)=>{const ch=i*65536+j,v=cel.get(ch);if(v!==undefined)return v;let o=null;const q=hx(i,j,1),li_=.62-.50*are,to=hx(i>>3,j>>3,9);if(q<=li_*(.35+1.1*to)){const x=(i+hx(i,j,2)-.5)*L,z=(j+hx(i,j,3)-.5)*L,t=hx(i,j,4),e=.030+.10*t*t*t+(t>.95?.06:0);P.set(x,chao(x,z)+e*.10,z);E.set(hx(i,j,5)*.7,hx(i,j,6)*6.28,hx(i,j,7)*.7);S.set(e*(.8+.7*hx(i,j,8)),e*(.5+.45*hx(i,j,10)),e);M.compose(P,Q.setFromEuler(E),S);const c=.75+.7*hx(i,j,11),ci=hx(i,j,12)>.62?.55:.12,g=(B[0]+B[1]+B[2])/3+.10;o={m:M.elements.slice(),q:q/(li_*(.35+1.1*to)),c:[(B[0]*1.25*(1-ci)+g*ci)*c,(B[1]*1.25*(1-ci)+g*ci)*c,(B[2]*1.3*(1-ci)+g*ci*.95)*c]}}cel.set(ch,o);return o};
 const poe=(J,n)=>{const i0=Math.round((J.x+Math.sin(J.a)*7)/L),j0=Math.round((J.z+Math.cos(J.a)*7)/L);if(i0===li&&j0===lj)return;li=i0;lj=j0;if(cel.size>5000)cel.clear();let k=0;const r=Math.round((n>1?R:R*.72)/L),b=window.VEIC?.chao?.(),B=b?[b.r,b.g,b.b]:[.45,.24,.12],are=J.are||0,A=m.instanceMatrix.array,K=m.instanceColor.array;
  for(let i=i0-r;i<=i0+r&&k<MX;i++)for(let j=j0-r;j<=j0+r&&k<MX;j++){const d=Math.hypot(i-i0,j-j0)/r;if(d>1)continue;const o=faz(i,j,are,B);if(!o||o.q>1-.75*Math.max(0,d-.6)/.4)continue;A.set(o.m,k*16);K.set(o.c,k*3);k++}
  m.count=k;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true};
 addEventListener('load',()=>{const a0=animaMaq;animaMaq=function(o,e,dt){const r=a0(o,e,dt);if(o.minha)try{const J=window.JOGO?.J,n=window.NIVEL?.()??1,on=J&&J.m===o&&n>0&&JOGO.est!='menu';if(on){if(!m)cria();poe(J,n)}if(m)m.visible=!!on}catch(x){if(!fe++)console.warn('cascalho',x)}return r}});
}

// Acabamento das telas (versão 19): fica por último para valer sobre os estilos antigos
document.head.insertAdjacentHTML("beforeend",`<style id="t19">/* Acabamento da versão 19: vidro escuro, linha fina, um só destaque por tela */
:root{--vi:rgba(17,18,20,.72);--v2:rgba(255,255,255,.075);--li:rgba(255,255,255,.15);--ve:#157f3b;--at:#f3f2ee}
/* menu de entrada */
.bt::before{background:rgba(17,18,20,.74)!important;box-shadow:inset 0 0 0 1px var(--li),0 8px 22px rgba(0,0,0,.28)!important;border-radius:7px!important}.bt{color:#fff!important}.bt:active{transform:scale(.975)}.bt:active::before{background:rgba(40,42,46,.86)!important}
.l4 .bt svg{stroke-width:2.1;opacity:.92}.l4 .bt{font-weight:700!important;letter-spacing:.01em}
#lGo::before{background:var(--ve)!important;box-shadow:0 10px 26px rgba(0,0,0,.34)!important}#lGo:active::before{background:#0f6630!important}
#lN{background:rgba(17,18,20,.62)!important;box-shadow:inset 0 0 0 1px var(--li)!important;border-radius:8px!important}#lDin{box-shadow:inset 0 0 0 1px var(--li)!important;background:rgba(17,18,20,.74)!important}
/* carreira, oficina, loja, piloto */
.cx .cb,#cDet .cb{background:rgba(255,255,255,.11);color:#fff;box-shadow:inset 0 0 0 1px var(--li)!important;margin-bottom:0;font-weight:700;border-radius:8px!important}.cx .cb:active,#cDet .cb:active{transform:scale(.98);background:rgba(255,255,255,.2)}
.cx .cb.v,#cDet .cb.v{background:var(--ve);box-shadow:none!important;font-weight:800}.cx .cb.v:active,#cDet .cb.v:active{background:#0f6630}.cx .cb.r,#cDet .cb.r{background:rgba(196,38,24,.2);box-shadow:inset 0 0 0 1px rgba(255,110,90,.55)!important;color:#ffd9d2}.cx .cb:disabled,#cDet .cb:disabled{background:rgba(255,255,255,.07);color:#b9b6b0;box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)!important}
.cx .cb.gg{background:#fff!important;color:#1f1f1f!important;box-shadow:none!important}
.cT .bk{background:var(--vi)!important;color:#fff!important;box-shadow:inset 0 0 0 1px var(--li)!important;border-radius:8px!important;font-weight:700!important}.cx .cS{background:var(--vi)!important;box-shadow:inset 0 0 0 1px var(--li)!important;border-radius:8px!important}
.cx .ce,.cx .cw,.cx .cA button{background:var(--v2)!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.09)!important;border-radius:9px!important}.cx .ce:active,.cx .cw:active,.cx .cA button:active{background:rgba(255,255,255,.17)!important}
.cx .ce svg{stroke-width:2.1}
.cx .ce.k,.cx .gan,#cDet .gan{background:rgba(214,152,28,.17)!important;box-shadow:inset 0 0 0 1px rgba(240,179,35,.62)!important;border-radius:9px!important}
.cx .ce.op[aria-checked=true],.cx .cw[aria-pressed=true],.cx .cA [aria-pressed=true],#cDet .ce.op[aria-checked=true]{background:rgba(38,158,80,.24)!important;box-shadow:inset 0 0 0 1.5px #3fc06c!important}
.ce.op::before{box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.75)!important}.ce.op[aria-checked=true]::before{background:#fff!important;box-shadow:inset 0 0 0 5.5px #1f9e4b!important}.cx .ce.op.dt::before{box-shadow:none!important}
#cDet .ce{background:var(--v2);box-shadow:inset 0 0 0 1px rgba(255,255,255,.09);border-radius:9px!important}#cDet>div{background:#191a1c!important;border-radius:12px!important;box-shadow:0 24px 70px rgba(0,0,0,.55),inset 0 0 0 1px rgba(255,255,255,.10)}#cDet .fj{background:#191a1c!important}
.cQ div,.pr div{background:var(--v2)!important;border-radius:8px!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.07)!important}.pr div:first-child{background:rgba(214,152,28,.17)!important;box-shadow:inset 0 0 0 1px rgba(240,179,35,.62)!important}.cQ .ru{background:rgba(196,38,24,.34)!important}.cQ .me{background:rgba(214,152,28,.24)!important}
.cb2{height:5px!important;border-radius:3px!important;background:rgba(255,255,255,.16)!important}.cb2 b,.cb2 s{border-radius:3px!important}.cF div{gap:6px}.cF span{font-weight:500}.cF span b{font-weight:800}
/* abas: uma régua só, a escolhida fica clara */
.cN,.cK{gap:3px!important;padding:3px;background:rgba(255,255,255,.07);border-radius:10px!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)}.cN .cb,.cK .cb{background:none!important;box-shadow:none!important;border-radius:7px!important;color:#e9e7e2;min-height:44px!important}.cN [aria-pressed=true],.cK [aria-pressed=true]{background:var(--at)!important;color:#141414!important;transform:none!important;box-shadow:none!important}
.cP>.fx{border-radius:8px!important;box-shadow:0 0 0 9px #131415,0 40px 0 9px #131415!important;bottom:6px}
@media(orientation:landscape) and (min-width:600px){.cx .cP{background:linear-gradient(90deg,transparent,rgba(17,18,20,.985) 44px)}}@media(orientation:portrait){.cx .cP{background:rgba(17,18,20,.985)}}
/* corrida */
#hud .bots button{background:rgba(14,15,17,.42)!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.17)!important;border-radius:50%!important}#hud .bots button svg{stroke-width:2;transform:scale(.88)}#hud .bots #bMapa[aria-pressed=true]{background:#fff!important}
.pl-on #plan.p1,.pl-on #plan.p2,.pl-on #plan.p3,.pl-on #plan.p4,#plan,#plan.perto,.pl-on #plan.grande{background:rgba(15,16,18,.80)!important;color:#fff!important}#plan #plD{filter:brightness(0) invert(1)}#plan b,#plan span{color:#fff}.pl-on #plan.grande{box-shadow:0 0 0 1px rgba(255,255,255,.14),0 10px 26px rgba(0,0,0,.30)!important;overflow:hidden}#plan.grande b{font-size:29px}#plan.grande span{font-weight:500;font-size:17px;opacity:.95}
.pl-on #plDep.on,#aviso{background:rgba(15,16,18,.72)!important;border-radius:7px!important}
#mg .f{fill:rgba(14,15,17,.34)!important}#mg path.b{stroke-width:3.4!important}#mg path.g{stroke-width:3!important}#mg .t{stroke-width:1.1!important;stroke:rgba(255,255,255,.42)!important}
#hud .ctl .ped,#hud #bPneu{background:rgba(14,15,17,.34);box-shadow:inset 0 0 0 1px rgba(255,255,255,.22)!important;border-radius:12px!important}#hud .ctl .ped.on{background:rgba(255,255,255,.20)!important}#hud .ctl .ped{font-weight:600;font-size:15px}
#hud #anel{background:rgba(14,15,17,.28)!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.24)!important}#hud #pino{background:rgba(255,255,255,.86)!important;box-shadow:0 3px 12px rgba(0,0,0,.35)!important}
#dicaC{background:rgba(15,16,18,.78)!important;color:#fff!important;border-radius:8px!important;font-weight:600!important}
/* pausa */
body #pausa button{box-shadow:inset 0 0 0 1px var(--li)!important;background:rgba(255,255,255,.10)!important;color:#fff!important;border-radius:9px!important;margin-bottom:0}body #pausa #pVolta{background:var(--ve)!important;box-shadow:none!important}body #pausa #pFim,body #pausa #pSai{background:rgba(196,38,24,.24)!important;box-shadow:inset 0 0 0 1px rgba(255,110,90,.55)!important}body #pausa button:active{transform:scale(.98)!important}body #pausa button svg,body #pausa button svg *{stroke-width:2.1;stroke:#fff!important}body #pausa{background:rgba(9,10,12,.74)!important}
/* telas inteiras */
.topo button{background:rgba(17,18,20,.72)!important;color:#fff!important;box-shadow:inset 0 0 0 1px var(--li)!important;border-radius:8px!important}
#garagem #cats button:not([aria-pressed=true]),#rota #trechos button:not([aria-pressed=true]),#rota #rDuo button,#crAb button:not([aria-pressed=true]):not([aria-selected=true]),.abT button:not([aria-pressed=true]):not([aria-selected=true]),#carr .dif button:not([aria-pressed=true]),#posto .fila button,#pecas button,.cpG button,#ctls .seg button:not([aria-pressed=true]){box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)!important}
#pecas button:not(#pcNao),#posto .fila button,.cpG button,body #mvBar button{background:rgba(255,255,255,.10)!important;color:#f3f2ee!important}#pecas #pcNao{padding:8px 14px!important;background:rgba(255,255,255,.10)!important;color:#f3f2ee!important;white-space:nowrap}
#pecas,#posto{border-radius:12px 12px 0 0!important}#nomeF{background:#1c1d20!important;color:#f3f2ee!important;box-shadow:0 24px 70px rgba(0,0,0,.6),inset 0 0 0 1px rgba(255,255,255,.12)!important}#nomeI{background:#0f1012!important;color:#fff!important;border:1px solid rgba(255,255,255,.4)!important}#nomeX{background:rgba(255,255,255,.10)!important;color:#f3f2ee!important}#nomeF .vai,.vai{background:var(--ve)}
#rota #trechos button small,#rota #trechos button span{color:#d2cfc9!important;opacity:1}
.cx .cP>.cb.fx,.cx .cP>.cb.v.fx{box-shadow:0 0 0 9px #141517,0 34px 0 9px #141517!important}.cx .cP>.cb.fx:disabled{background:#2c2d30!important;color:#c9c6c0}
#rota #trechos button[aria-pressed=true] small,#rota #trechos button[aria-pressed=true] span{color:#fff!important}
body #pausa button:not(#pVolta)::before{background-color:#fff!important}
/* versão 24 */
body:not([data-tela=hud]) #fps{display:none!important}
.cP,.tela{scrollbar-width:none}.cP::-webkit-scrollbar,.tela::-webkit-scrollbar{display:none}
.ce.esc{box-shadow:inset 0 0 0 2px #45c274!important;background:#16331f!important}
.cx .cP>.cb.fx::before{content:"";position:absolute;left:-9px;right:-9px;bottom:calc(100% + 8px);height:26px;background:linear-gradient(transparent,#141517);pointer-events:none}
#lS .bt span{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;padding:0 22px;box-sizing:border-box}#lS .bt small{margin:0;white-space:nowrap;opacity:.85}#lS .bt small::first-letter{text-transform:uppercase}
#lS .bt:not(:only-child) span{flex-direction:column;align-items:flex-start;gap:2px;padding:0 18px}#lS .bt small{max-width:100%;overflow:hidden;text-overflow:ellipsis}
</style>`);

// Respingo de barro na lente: três desenhos prontos, no máximo cinco na tela, sempre longe do meio
let respN=0;const respT=[];function respingo(perto){if(respN>4||document.hidden)return;if(!respT.length)for(let k=0;k<3;k++){const c=document.createElement('canvas'),x=c.getContext('2d');c.width=c.height=128;x.fillStyle='#24140a';const g=(a,b,r)=>{x.beginPath();x.ellipse(a,b,r,r*(.7+Math.random()*.5),Math.random()*3,0,7);x.fill()};for(let i=0;i<9;i++)g(64+(Math.random()-.5)*34,64+(Math.random()-.5)*34,7+Math.random()*11);for(let i=0;i<22;i++){const a=Math.random()*6.3,r=26+Math.random()*34;g(64+Math.cos(a)*r,64+Math.sin(a)*r,1+Math.random()*4)}respT.push(c.toDataURL())}
 const e=document.createElement('i'),l=Math.random()<.5,t=(perto?46:30)+Math.random()*(perto?60:36);respN++;e.setAttribute('aria-hidden','true');e.style.cssText=`position:absolute;z-index:0;pointer-events:none;width:${t}px;height:${t}px;left:${l?Math.random()*24:76+Math.random()*22}%;top:${22+Math.random()*50}%;background:url(${respT[Math.random()*3|0]}) center/contain no-repeat;opacity:.8;transform:rotate(${Math.random()*360|0}deg)`;document.querySelector('canvas').insertAdjacentElement('afterend',e);
 const fim=()=>{e.remove();respN--};if(e.animate)e.animate([{opacity:.82},{opacity:.7,offset:.5},{opacity:0}],{duration:1900+Math.random()*900}).onfinish=fim;else setTimeout(fim,1800)}

// Acertos da versão 26
document.head.insertAdjacentHTML("beforeend",`<style id="t26">
#pQd small{color:#f3f2ee!important;opacity:.85!important}
@media(orientation:landscape){#carrega.mini{inset:52% auto auto 18px!important;translate:none!important;text-align:left;width:170px;font-size:17px}#carrega.mini #cgT{margin:4px 0 0!important;width:160px!important}}
#carrega.mini{transform:none!important;margin:0!important}#carrega.mini>*{max-width:100%}
#quem{white-space:nowrap}
#quem strong,#quem em,#quem small{overflow:hidden;text-overflow:ellipsis;max-width:34vw}
.cx .cw{min-width:0}.cx .cw,.cx .cw span{font-size:clamp(13px,2.1vw,16px)}
#fim .painel>button.vai,#fim .painel .vai{white-space:nowrap}
@media(orientation:landscape) and (max-width:700px){#lGo small{white-space:nowrap}#lGo{overflow:hidden}#fim .painel{align-content:safe center!important}#quem svg{display:none}#lGo small{font-size:14px}#lGo svg{width:34px}
.cx .topo{flex-wrap:wrap;max-width:42vw}
#gQ strong{font-size:18px;white-space:nowrap}#gQ b{flex:none;font-size:20px;min-width:44px;padding:0 4px}#gQ span{min-width:0;font-size:13px}#garagem [id^=cat-]{font-size:13px;padding-left:2px;padding-right:2px}#garagem .painel dt,#garagem dt{font-size:13px}}
@media(orientation:landscape) and (max-width:620px){#lN span,#lN i{display:none!important}
.cx .cP{left:auto!important;right:0!important;top:0!important;bottom:0!important;max-height:none!important;width:58vw!important;border-radius:0!important;padding:12px 14px!important;background:linear-gradient(90deg,transparent,rgba(14,14,14,.92) 14px)!important}
#lGo svg{display:none}#lGo small{font-size:13px}#gAnt{margin-left:auto}#garagem .topo{z-index:5}
#garagem #eVer,#eVer.v{padding:4px 10px;min-height:44px;font-size:15px}body[data-tela=garagem] #eVer{display:none!important}}
@media(orientation:landscape) and (max-width:620px){.cx .cT,.cx>.tp,.cx .tpo{max-width:41vw;flex-wrap:wrap}#garagem #ficha dl{display:none!important}body #garagem .painel{padding:58px 14px 12px!important;gap:8px!important}#garagem #cats button,#garagem .duo2 button{min-height:46px!important}#lN{display:none!important}.cx .cP h2{font-size:22px}#fRes{gap:8px!important}#fRes span{white-space:nowrap;font-size:14px!important;min-width:0;overflow:hidden;text-overflow:ellipsis}#fRes b{font-size:17px!important}#fRes em{font-size:13px!important;padding:3px 6px!important;white-space:nowrap}#fim .duo{grid-column:1/3!important}#fDeNovo{font-size:16px!important;width:100%;padding-left:8px!important;padding-right:8px!important}}
@media(orientation:landscape) and (max-width:700px){#quem span{flex:1 0 auto}#quem strong{max-width:none}#gQ span{white-space:nowrap;overflow:hidden}#gQ strong{overflow:hidden;text-overflow:ellipsis;font-size:16px!important}#gAnt,#gPro{min-width:40px!important;width:40px!important;padding:0!important}#gQ{gap:7px!important}#garagem #ficha dt{font-size:12.5px!important;letter-spacing:-.02em}#garagem #cats button{font-size:12.5px!important;letter-spacing:-.02em}#garagem #cats{gap:7px!important}}
</style>`);
