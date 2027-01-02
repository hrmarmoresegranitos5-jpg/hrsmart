// Som por cima do motor: sopro da turbina, pedrinha no assoalho e estouro do escape. Tudo gravado, menos o sopro.
// Leve de propósito: um ruído só ligado, e apenas nos veículos com turbina. Carregar por último. Precisa de audio.js e jogo.js.
(()=>{const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),sv=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},AR=Math.random;
 // turbo: força do sopro · pedra: quanto a pedra bate no assoalho · tom: chapa grande soa mais grave
 const TIPO={pickup:{turbo:.030,pedra:1,tom:.85},buggy:{turbo:0,pedra:.9,tom:.92},utv:{turbo:.034,pedra:1.1,tom:1.05},quad:{turbo:0,pedra:.55,tom:1.2},moto:{turbo:0,pedra:.35,tom:1.3}};
 let N=null,sp=0,gA=0,tP=0;
 function nos(ac){const g=ac.createGain();g.gain.value=0;g.connect(Som.mestre);const ru=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),d=ru.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=AR()*2-1;const s=ac.createBufferSource(),b=ac.createBiquadFilter();s.buffer=ru;s.loop=true;b.type='bandpass';b.frequency.value=1200;b.Q.value=1.1;s.connect(b);b.connect(g);s.start();return{ac,g,b}}
 // cada pipoco forte acende o fogo do escape e dá um tranco curtinho no celular (só com a vibração ligada nos ajustes)
 let tV=0,vib=true;Som.aoPipoco=f=>{const J=window.JOGO;if(!J||J.est!='corrida')return;window.VEIC?.fogo?.(Math.min(1,f));const n=performance.now();if(f>.5&&vib&&n-tV>160&&!J.bot){tV=n;try{navigator.vibrate?.(8+f*10|0)}catch(e){}}};
 setInterval(()=>{try{vib=JSON.parse(localStorage.getItem('poeira_op')||'{}').vib!==false}catch(e){}},4000);
 // o que o carro está fazendo agora: roda patinando, curso da suspensão e o que tem em volta para devolver o som
 let ecoA=0,tS=0,trA=0;
 const mata=s=>{let v=0;try{for(const[a,b]of ESTREITA)if(s>a-20&&s<b+20)v=Math.max(v,sv(a-20,a+50,s)*(1-sv(b-50,b+20,s)))}catch(e){}return v};
 function carro(o,dt){const j=window.JOGO?.J,m=j?.m;if(!m?.rodas||o.est!='corrida')return;let pa=0,n=0;const v=Math.abs(j.v||0);for(const w of m.rodas){if(w.toca&&w.vr!==undefined&&w.z<0){pa+=Math.max(0,Math.abs(w.vr)-v);n++}}o.patina=n?cl(pa/n/5,0,1)*(1-sv(12,20,v)):0;
  // casa, muro e gente devolvem o som; areião aberto engole
  const alvo=cl(.85*(o.forro||0)+.5*(o.povo||0)+.10,0,1)*(1-(o.are||0)*.6);ecoA+=(alvo-ecoA)*Math.min(1,dt*2);o.eco=Math.max(ecoA,(o.mata=mata(j.s))*.45);
  // suspensão: cada roda que sobe de repente dá a sua pancada, do lado dela
  tS-=dt;let tre=0;for(const w of m.rodas){const s=w.s||0,d=dt>0?(s-(w.sA??s))/dt:0,to=w.toca,caiu=to&&w.tA===0;w.sA=s;w.tA=to;tre+=Math.min(3,Math.abs(d))/m.rodas.length;if(o.pausa||!o.som||tS>0||v<3)continue;const f=caiu?.42:sv(1.9,5.5,d)*.62;if(f>.05&&o.mod){tS=.15+AR()*.10;const p=cl(w.x*.55,-.6,.6)*-1,g=o.mod=='moto'?1.25:o.mod=='quad'?1.12:.82;
    Som.um('sus',4,{v:f*(o.dentro?1.05:.62)*(.8+AR()*.4),r:g*(.82+AR()*.28),p});if(f>.22&&o.mod!='moto'&&AR()<.55)Som.um('lata',6,{v:f*(o.dentro?.75:.35),r:.85+AR()*.3,p:AR()-.5,em:.02+AR()*.04});if(f>.3)Som.toca('pista','pouso'+(1+AR()*4|0),{v:f*.55,r:g*(1.05+AR()*.2),p})}}trA+=(cl(tre/1.6,0,1)-trA)*Math.min(1,dt*10);o.treme=trA}
 // reta livre: sem recado na tela e de pé embaixo, o navegador atiça. Prioridade 0: qualquer aviso de perigo corta
 let tR=0,tL=9;
 const livre=(s,d)=>{try{for(let i=s/PS|0,f=Math.min(NP-1,(s+d)/PS|0);i<=f;i++)if(Math.abs(P.c[i])>.017)return false;return![...LOMBAS,...AGUAS,...DUNAS].some(o=>o.s>s-20&&o.s<s+d)}catch(e){return false}};
 function atica(o,dt){const J=window.JOGO;if(o.est!='corrida'||o.pausa||!J?.J){tL=9;tR=0;return}tL-=dt;tR=!J.J.nota&&o.gas&&!o.ar&&Math.abs(o.v||0)>23?tR+dt:0;if(tR>.5&&tL<=0&&livre(J.J.s,230)){tL=20+AR()*14;tR=0;Som.falar('reta',0)}}
 const an=Som.anda;Som.anda=function(o,dt){carro(o,dt);atica(o,dt);an(o,dt);const ac=Som.ac;if(!ac||!Som.mestre)return;const T=TIPO[o.mod],t=ac.currentTime,vivo=o.som&&!document.hidden&&o.est=='corrida'&&!o.pausa&&T&&!Som.partida;
  if(T?.turbo&&(!N||N.ac!==ac))N=nos(ac);if(!vivo||!T.turbo){N?.g.gain.setTargetAtTime(0,t,.06);if(!vivo)return}
  const v=Math.abs(o.v||0),rot=cl(Som.rot||0,0,1.1),gas=o.gas?1:0,ca=Som.carga??gas;
  sp+=((gas?sv(.25,.95,rot)*(.4+.6*ca):.05)-sp)*Math.min(1,dt*(gas?1.9:4.5));
  if(T.turbo){N.b.frequency.setTargetAtTime(900+sp*2100,t,.05);N.g.gain.setTargetAtTime(T.turbo*sp*sp*(o.dentro?1.5:1),t,.05)}
  gA=gas;
  if(o.patina>.15&&!o.ar)tP+=dt*o.patina*16*T.pedra;
  // pedrinha: quanto mais rápido, mais piçarra e mais de lado, mais bate
  tP+=dt*(o.ar||o.agua?0:sv(6,34,v)*(1-(o.are||0)*.92)*(1+sv(1,6,Math.abs(o.lat||0))*1.4)*7*T.pedra);
  while(tP>1){tP-=1;const g=AR();if(g>.965)Som.um('seixo',4,{v:.16+.22*AR(),r:T.tom*(.9+AR()*.4),p:AR()*1.4-.7});else if(g>.25)Som.toca('pista','cisco'+(1+AR()*8|0),{v:(.05+g*g*g*.34)*(o.dentro?1.4:.8),r:T.tom*(.75+AR()*.6),p:AR()*1.6-.8})}Som.sopro=sp}})();
