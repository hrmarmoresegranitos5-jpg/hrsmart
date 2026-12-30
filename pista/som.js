// Pista Quente: todo o som é feito na hora, sem arquivo. Só começa depois do primeiro toque.
window.Som=(()=>{let ac,sai,amb,mudo=0,ruido;try{mudo=+(localStorage.pqMudo||0)}catch(e){}
const liga=()=>{if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();const c=ac.createDynamicsCompressor();c.threshold.value=-10;c.ratio.value=8;c.attack.value=.001;sai=ac.createGain();sai.gain.value=mudo?0:.9;sai.connect(c);c.connect(ac.destination);
 ruido=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=ruido.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;vento()}if(ac.state=='suspended')ac.resume()};
const env=(g,t,v,a,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
// ruído filtrado: tipo, de f0 a f1, volume, subida, queda, lado (-1 a 1), atraso
const R=(tp,f0,f1,v,a,d,lado=0,at=0,q=.7)=>{if(!ac)return;const t=ac.currentTime+at,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=ruido;f.type=tp;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+a+d);env(g,t,v,a,d);s.connect(f);f.connect(g);sair(g,lado);s.start(t,Math.random());s.stop(t+a+d+.05)};
const T=(tp,f0,f1,v,a,d,lado=0,at=0)=>{if(!ac)return;const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=tp;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+a+d);env(g,t,v,a,d);o.connect(g);sair(g,lado);o.start(t);o.stop(t+a+d+.05)};
const sair=(g,l)=>{if(ac.createStereoPanner&&l){const p=ac.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,l));g.connect(p);p.connect(sai)}else g.connect(sai)};
function vento(){const s=ac.createBufferSource(),f=ac.createBiquadFilter();amb=ac.createGain();s.buffer=ruido;s.loop=true;f.type='lowpass';f.frequency.value=330;amb.gain.value=.035;const o=ac.createOscillator(),og=ac.createGain();o.frequency.value=.11;og.gain.value=.016;o.connect(og);og.connect(amb.gain);s.connect(f);f.connect(amb);amb.connect(sai);s.start();o.start()}
return{liga,get mudo(){return!!mudo},troca(){mudo=mudo?0:1;try{localStorage.pqMudo=mudo}catch(e){}if(sai)sai.gain.value=mudo?0:.9;return!!mudo},pausa(p){if(ac)p?ac.suspend():ac.resume()},
tiro(){R('highpass',2600,900,.75,.0005,.035);R('lowpass',5200,260,1.5,.0008,.15);T('sine',165,42,1.25,.001,.14);T('triangle',420,80,.45,.0005,.05);R('bandpass',1500,500,.30,.01,.42,0,.03,.6);R('lowpass',900,180,.20,.05,1.1,-.35,.13);R('lowpass',700,150,.13,.06,1.3,.45,.27)},
seco(){R('highpass',3500,2500,.25,.0005,.018);T('square',900,500,.05,.0005,.02)},
papel(l,d){R('bandpass',1900,700,.30,.0005,.05,l,d/340);T('triangle',300,120,.16,.0005,.05,l,d/340)},
aco(l,d,f=1){const a=d/340;for(const[k,v,q]of[[1,.34,.55],[2.76,.26,.42],[5.4,.17,.26],[8.93,.09,.14]])T('sine',610*f*k,606*f*k,v,.0006,q,l,a);R('highpass',4200,3000,.28,.0005,.03,l,a)},
cai(l,d){const a=d/340;R('lowpass',420,110,.42,.004,.16,l,a);T('sine',190,90,.25,.002,.18,l,a);R('bandpass',1400,700,.09,.004,.09,l,a+.05)},
terra(l,d){R('lowpass',1100,240,.32,.002,.12,l,d/340);R('bandpass',2600,1500,.06,.01,.25,l,d/340+.02)},
madeira(l,d){R('bandpass',900,380,.5,.0006,.06,l,d/340,1.4);T('triangle',260,130,.3,.0005,.07,l,d/340)},
capsula(){const l=.5+Math.random()*.3;for(let i=0;i<3;i++)T('sine',5200+Math.random()*1800,4700,.045/(i+1),.0005,.05,l,i*.085+Math.random()*.02)},
bip(){T('square',2750,2750,.16,.002,.30);T('sine',2750,2750,.30,.002,.32)},
clique(f=1,at=0){R('bandpass',2600*f,1500*f,.34,.0006,.03,0,at,1.6);T('triangle',520*f,240*f,.14,.0005,.03,0,at)},
ponto(){T('sine',880,1175,.10,.004,.09)},fim(){T('sine',660,660,.12,.005,.12);T('sine',990,990,.12,.005,.22,0,.12)}}})();
