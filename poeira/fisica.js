// Física real do jogador, versão 2. Carregar ANTES do jogo.js, que a liga na linha "Física real".
// Tudo em metros, segundos e força por quilo. Só vale para quem joga: a simulação de calibração (bot=2) segue com a conta antiga.
// Cada roda tem a própria carga (vem da mola, em corpoFis), o próprio chão, o próprio giro e o próprio escorregamento.
window.FISICA=(()=>{const G0=9.8,sign=Math.sign;
 // P: potência por quilo na roda (W/kg) | A: força máxima na 1ª | tr: parte na frente | mu: pneu na piçarra firme | k2: resistência a girar no eixo vertical (m²)
 // df: quanto o diferencial amarra um lado no outro (999 = eixo inteiriço) | dc: diferencial do meio | cas: a frente se alinha sozinha na derrapagem
 // eb: freio motor | br: freio | bf: parte do freio na frente | cd: ar | tq: peso do tanque cheio | tu: turbo (s para encher) | tra: esterço máximo
 const S={moto:{P:168,A:8.4,tr:0,mu:.97,k2:.62,df:0,dc:0,cas:.8,eb:2.3,br:10,bf:.66,cd:.0011,tq:.10,tu:.05,tra:.62,pil:9,mo:.62,mw:.03,me:.05,n:6,nar:.030},
  quad:{P:128,A:8,tr:0,mu:.92,k2:.66,df:999,dc:0,cas:.78,eb:1.9,br:9.4,bf:.58,cd:.0011,tq:.05,tu:.05,tra:.55,pil:13,mo:.95,mw:.028,me:.04,n:5,nar:.022},
  utv:{P:126,A:7.1,tr:.45,mu:.95,k2:1.35,df:16,dc:22,cas:.76,eb:1.5,br:9.6,bf:.60,cd:.0009,tq:.08,tu:.28,tra:.56,pil:5,mw:.02,me:.03,n:5,nar:.012},
  pickup:{P:122,A:6.9,tr:.46,mu:.95,k2:2.15,df:14,dc:20,cas:.76,eb:1.5,br:9.6,bf:.60,cd:.0006,tq:.17,tu:.30,tra:.54,pil:4.5,mw:.018,me:.03,n:6,nar:.011},
  buggy:{P:142,A:8.2,tr:0,mu:.96,k2:2.0,df:18,dc:0,cas:.82,eb:1.6,br:9.6,bf:.56,cd:.0006,tq:.15,tu:.10,tra:.56,pil:5,mw:.02,me:.035,n:6,nar:.011}};
 let E=null;const teto=(n,k)=>Math.pow(k/n,.86),par=[[0,1],[2,3]];
 // curva do pneu na terra: sobe até r=1, depois cai pouco, porque o pneu cava
 const curva=(r,cai)=>r<1?2/(1+r*r):mix(1,cai,1-1/r)/r;
 // chão embaixo de cada roda: fora da estrada, areia e o lado do sulco que empurra o pneu
 function solo(f0){return(c,m,i,x,z,...r)=>{const a=f0(c,m,i,x,z,...r);if(!c.real)return a;const o=c.so,s=N.s,u=-N.u,w=N.w;(o.fr||(o.fr=[0,0,0,0]))[i]=sm(w*.95,w+3.5,N.d);(o.ar||(o.ar=[0,0,0,0]))[i]=clamp(porTrecho(ARE,s),0,1);
  (o.sl||(o.sl=[0,0,0,0]))[i]=Terra.sulco&&N.d<w*1.1?clamp((min(1.25,Terra.sulco(u+.14,s,w))-min(1.25,Terra.sulco(u-.14,s,w)))/.28*-mix(.055,.085,o.ar[i]),-.22,.22):0;return a-pedraNaRoda(c,m,i,x,z)}}
 // pedra solta embaixo da roda: a roda sobe nela de verdade. Grande e rápido demais, fura
 const pedraNaRoda=(c,m,i,x,z)=>{const q=c.pr||(c.pr=[]),p=q[i],v=Math.hypot(x-(p?p[0]:x),z-(p?p[1]:z));q[i]=[x,z];if(!p||v<.02||v>3||c.to&&!c.to[i])return 0;const C=floor(N.s/40),dx=x-p[0],dz=z-p[1],L=v*v;let h=0,E_=0;for(let k=C-1;k<=C+1;k++){const o=E.pedaco(k);if(!o)continue;for(const n of SEIXO){const a=o.p[n];if(!a)continue;for(let j=0;j<a.length;j+=5){const ax=a[j]-p[0],az=a[j+2]-p[1];if(ax>3||ax<-3||az>3||az<-3)continue;const t=clamp((ax*dx+az*dz)/L,0,1),d=Math.hypot(ax-dx*t,az-dz*t),e=a[j+4],r=e*.9+.13;if(d<r){const g=min(.16,e*.62)*(1-(d/r)**2);if(g>h){h=g;E_=e}}}}}
  const V=v*60;if(h>.05&&V>7&&E.livre){E.treme(min(.35,h*V*.09));Som.fx('pedrada',min(.5,h*V*.12),.9+Math.random()*.3);const j=dono;if(j&&!m.duas&&!j.mousse&&!c.fura?.[i]&&c.furoR!==i&&E_>.13&&V>15&&Math.random()<(j.murcho?.035:.012)*V/25){(c.fura=c.fura||[])[i]=1;E.aviso('Furou o pneu '+E.lado(i)+'! Pare e conserte')}}return h};
 let dono=null;const SEIXO=['seixoA','seixoB'];
 function pneus(j,dt,gas,fre,vm,forca,murcho){const{ct,ent,op,cont,bot}=E,M=j.M,mod=j.p.mod,Q=S[mod],B=MAQ[mod],c=j.c||(j.c={}),R=j.m.rodas,n=R.length,la=R[0].z,lb=-R[n-1].z,L=la+lb,duas=j.m.duas,ar=!!j.ar,so=c.so,rg=j.regra;c.real=1;dono=j;
  const nivel=bot?2:ct.est,aj_=c.aj=[.25,.5,1][nivel],/* subida: quem só traciona atrás ganha um desconto, senão curva em duna vira parede */sub=(c.gp||0)<0&&!Q.tr&&!duas?.62:.9,carga=ar?0:clamp(c.carga??1,0,2);
  let W=j.w4,A=j.a4;if(!W||W.length!=n||W.j!==j.wT+j.wF*3){W=j.w4=R.map(r=>(r.z>0?j.wF:j.wT)??j.v);A=j.a4=R.map(()=>0)}
  // carga, aderência e resistência de cada roda
  const Nz=[],MU=[],SX=[],SY=[],CA=[],RR=[],LS=[],EX=[];let muM=0,Ns_=0;const gr=(rg?clamp(rg.ader??1,.5,1.1):1)*Math.pow(M.gr/B.gr,.8),ex0=so?so.ex.slice(0,n).reduce((a,b)=>a+b,0)/n:0,fa=ex0>.001?clamp((j.afu||0)/ex0,0,1.5):1;
  for(let i=0;i<n;i++){const est=i<n/2?lb/L/(n/2):la/L/(n/2),q=ar||c.to&&!c.to[i]?0:clamp(c.cw?.[i]??est,0,est*2.6),are=so?.ar?.[i]??(j.are||0),fo=so?.fr?.[i]??(j.fora||0),fx=clamp(.3+.5*are+.25*fo,0,1),ba=so?.lama||0;
   Nz[i]=q;MU[i]=Q.mu*gr*(so?.mu[i]??1)*mix(1,mix(.74,.9,murcho),are)*mix(1,.8,fo*(1-are))*(1-.14*(j.agua?0:j.molh||0)*(1-are))*(1-min(.3,(j.prof||0)*(.25+abs(j.v)*.025)))*Math.pow(max(q,.02)/est,-.09)*(duas||mod=='quad'?r2(R[i],are):1);
   SX[i]=mix(.10,.22,fx);SY[i]=mix(.15,.30,fx)*(Q.mo||1);CA[i]=mix(.80,.97,fx);
   RR[i]=G0*q*(.022+are*(.045+.075*(j.fofo||0))*(1-.55*murcho)+.055*fo*(1-are*.5));EX[i]=(Q.tr?12.2:8)*(so?.ex[i]||0)*fa*min(1.3,q*n)/n;LS[i]=-(so?.sl?.[i]||0)*G0*q*.62;muM+=MU[i]*q;Ns_+=q}
  // pneu murcho (ou mousse) flutua: a cova nunca segura mais do que metade da força que sobra, senão quem parou na duna não sairia nunca
  {let T=0,X=0;for(let i=0;i<n;i++){const k=R[i].z>0?Q.tr:1-Q.tr;if(k)T+=MU[i]*G0*Nz[i]*CA[i];X+=EX[i]}const Lm=min(T*.45,max(T*.04,T*.9-RR.reduce((a,b)=>a+b,0)-max(0,-G0*sub*sin(c.gp||0))-.7)),k=(murcho>.3||j.murcho||j.mousse||duas)&&!(so?.lama>.3)&&X>Lm?Lm/X:1;for(let i=0;i<n;i++)RR[i]+=EX[i]*k}
  muM=Ns_>.05?muM/Ns_:Q.mu*.9;const gL=muM*G0*clamp(carga,.3,1.25);
  // motor: potência, peso do tanque, turbo enchendo, giro cortando no fim da marcha
  const rel=forca/(B.ac*1.12*(mod=='moto'&&!bot?1.14:1))*(1+Q.tq*.5)/(1+Q.tq*(j.comb??100)/100);j.tur=(j.tur||0)+((gas?1:0)-(j.tur||0))*min(1,dt/(gas?Q.tu:.5));const marT=teto(Q.n,j.mar||1)*M.vm;
  // volante: pedir o máximo leva o pneu da frente ao ponto em que ele mais segura; passar disso só arrasta
  let vx=j.vx,vz=j.vz,w=j.wr||0,di=j.dir;const v0=abs(j.v);
  if(!j.di0&&j.d<14&&j.v>4&&!ar&&(bot||op.segue||j.parar||j.quebrou||j.querPosto)){const al=ang(naPista(j.s+j.v*.45).a-j.a);if(abs(al)<1.2)di=bot||j.parar||j.quebrou||j.querPosto?clamp(di-al*2.1-clamp(j.lat*.02,-.2,.2),-.8,.8):clamp(di-al*1.1,-.35,.35)}
  let wq=di*min(gL/max(v0,3),max(v0,1)*Math.tan(Q.tra)/L)*sign(j.v||1);
  // moto: para virar, primeiro deita. Trocar de lado em velocidade leva tempo
  if(duas){const al=atan2(wq*v0,G0);j.le=(j.le||0)+clamp((al-(j.le||0))*min(1,dt*9),-2.6*dt,2.6*dt);wq=mix(wq,G0*Math.tan(j.le)/max(v0,3),sm(4,9,v0))*(ar?0:1)}
  const sF=(SY[0]+(n>2?SY[1]:SY[0]))/2,ad=clamp(abs(wq)*v0/gL,0,1),aP=sF*(ad>.02?(1-sqrt(1-min(.96,ad*ad)))/ad:0)*1.12*sign(wq*(j.v||1)),dB=ar?di*.3:clamp((1-Q.cas)*Math.atan(L*wq/max(v0,3))+aP+(v0<6?(1-v0/6)*di*Q.tra:0),-Q.tra,Q.tra);
  const puxa=!ar&&c.w&&n>2?clamp((c.w[0]-c.w[1])*.16,-.03,.03)*sm(4,15,v0):0;let puF=0;if(!ar)for(let i=0;i<n;i++)if(c.fura?.[i]||c.furoR===i)puF-=(n>2?sign(R[i].x)*(R[i].z>0?.034:.018):0)*sm(2,9,v0);
  /* freio: cada freada forte esquenta o disco; quente demais, segura menos */j.tf=j.tf??60;const fade=1-.4*sm(480,800,j.tf),re=fre&&j.v<.6&&fre>=1,mao=!bot&&ent.mao&&!ar&&!duas&&j.v>2,Ns=6,h=dt/Ns,W0=W.reduce((a,b)=>a+b,0);let FyT=0,FxT=0,esF=0,esT=0,dl=0,eT=j.es4||0;
  for(let t=0;t<Ns;t++){const s=sin(j.a),q=cos(j.a),v=vx*s+vz*q,lat=-vx*q+vz*s,VV=Math.hypot(v,lat),be=abs(v)>3?atan2(lat+w*la,abs(v)):0,bC=VV>4?atan2(lat,abs(v)):0;
   // na derrapagem o piloto alivia o volante para o lado certo sozinho; quanto, depende da ajuda escolhida
   const so_=dB*bC<0?1-[.35,.7,.9][nivel]*sm(.16,.5,abs(bC)):1,d=clamp(dB*so_+puxa+puF+clamp(be,-.75,.75)*Q.cas*(v>0?1:0),-.72,.72),cd=cos(d),sd=sin(d);dl=d;
   let wm=0,nd=0;for(let i=0;i<n;i++){const k=R[i].z>0?Q.tr:1-Q.tr;wm+=W[i]*k;nd+=k}wm/=nd||1;
   let Fd=0;if(re)Fd=wm>-6?-4.6:0;else if(gas&&!mao){Fd=rel*min(1,+gas)*min(Q.A,Q.P/max(wm,4))*mix(1-Q.tu*1.1,1,j.tur)*(1-sm(1.03,1.12,wm/marT))*(1-sm(.97,1.02,wm/vm));if(duas&&nivel)Fd*=1-sm(.3,.6,(c.gp||0)-(c.P||0));if(!ar&&nivel)Fd*=mix(1,Q.tr?[1,.72,.45][nivel]:[1,.5,.3][nivel],clamp((eT-(Q.tr?1.6:1.2))/(Q.tr?2.5:1.8),0,1))*(Q.tr?1:1-[0,.45,.6][nivel]*sm(.10,.32,abs(bC)))}
   const eb=!gas&&!re?Q.eb*(.25+.75*clamp(wm/marT,0,1)):0,fr=fre&&!re?Q.br*fade*min(1,+fre)*(duas&&nivel?1-.8*sm(.2,.5,(c.P||0)-(c.gp||0)):1):0;
   let Fx=0,Fy=0,Mz=0;esF=esT=0;
   for(let i=0;i<n;i++){const r=R[i],f=r.z>0,nx=n/2,z=r.z,y=-r.x,N_=MU[i]*G0*Nz[i],vl=v-w*y,vt=lat+w*z,ul=f?vl*cd+vt*sd:vl,ut=f?vt*cd-vl*sd:vt,tr=f?Q.tr:1-Q.tr,Fm=Fd*tr/nx;
    let Fb=fr*(f?Q.bf:1-Q.bf)/nx;if(nivel)Fb=min(Fb,N_*(f?.97:.92));if(mao&&!f)Fb=max(Fb,N_*1.3);Fb+=eb*tr/nx;
    const mw=(Q.mw+(tr?Q.me*tr*2/nx:0))*(duas?1:1),u=max(abs(ul),2.6);let wi=W[i];
    if(N_<.01){wi+=h*(Fm/mw*.55-wi*.1);if(Fb)wi-=sign(wi)*min(abs(wi),h*Fb/mw);W[i]=clamp(wi,-9,min(vm,marT)*1.12);A[i]*=1-min(1,h*9);continue}
    // o pneu leva um pedaço de chão para torcer: a força de lado não nasce na hora
    A[i]+=(-ut/u/SY[i]-A[i])*min(1,h*max(u,5)/(f?.42:.5));const b=A[i],a=(wi-ul)/u/SX[i],g=curva(Math.hypot(a,b),CA[i]),K=N_*g/(u*SX[i]),Fw=Fb*(wi>.05?1:wi<-.05?-1:0);let w2=(wi+h*(Fm-Fw)/mw+h*K/mw*ul)/(1+h*K/mw);if(Fb&&wi*w2<0)w2=0;
    const a2=(w2-ul)/u/SX[i],r2_=Math.hypot(a2,b),g2=curva(r2_,CA[i]),Fl=N_*g2*a2-(VV>.05?clamp(ul*4,-1,1)*min(RR[i],abs(ul)*3+.02):0),Ft=N_*g2*b+LS[i]*clamp(v0/6,0,1)-(duas?0:sign(ut)*G0*Nz[i]*min(1.15,.02*ut*ut*(so?.mole?.[i]||0)));W[i]=w2;if(f)esF=max(esF,r2_);else esT=max(esT,r2_);
    const X=f?Fl*cd-Ft*sd:Fl,Y=f?Fl*sd+Ft*cd:Ft;Fx+=X;Fy+=Y;Mz+=z*Y-y*X}
   // diferenciais: um lado (ou eixo) que dispara leva o outro junto, na medida da trava
   if(n>2){for(const[a,b]of par){const tr=R[a].z>0?Q.tr:1-Q.tr;if(!tr)continue;const m=(W[a]-W[b])*min(1,h*Q.df)*.5;W[a]-=m;W[b]+=m}if(Q.dc){const m=((W[0]+W[1])-(W[2]+W[3]))*.25*min(1,h*Q.dc);W[0]-=m;W[1]-=m;W[2]+=m;W[3]+=m}}
   eT=max(esT,Q.tr?esF:0);
   Fx-=Q.cd*v*abs(v);if(!ar){Fx+=G0*sub*sin(c.gp||0)*min(1,carga)-.1*(j.prof||0)*v*abs(v);Fy+=G0*.85*sin(c.gr||0)*min(1,carga)}
   vx+=(Fx*s-Fy*q)*h;vz+=(Fx*q+Fy*s)*h;w+=Mz/Q.k2*h-w*(ar?.12:.35)*h;
   // ajuda do piloto: segura o giro perto do que o volante pediu e não deixa passar de um ângulo. No nível Solta quase não existe
   if(!ar&&VV>3){const aj=Q.pil*(mao?.15:[.35,1,1.9][nivel])*clamp(carga,.1,1);w+=(wq-w)*min(1,h*aj);const li=mao?1:(duas?[.38,.17,.11]:mod=='quad'?[.5,.17,.11]:[.75,.27,.16])[nivel];if(abs(bC)>li)w+=(bC-sign(bC)*li)*h*(duas?40:26);}
   else if(ar&&duas){w+=(clamp(bC,-.9,.9)*6-w*3.5)*h}
   w=clamp(w,-3.4,3.4);j.a-=w*h;j.x+=vx*h;j.z+=vz*h;FyT+=Fy;FxT+=Fx}
  const s=sin(j.a),q=cos(j.a);let v=vx*s+vz*q,lat=-vx*q+vz*s;if(abs(v)<1.4&&!gas&&!ar){lat*=1-min(1,dt*7);w*=1-min(1,dt*7);if(abs(v)<.35&&!(fre&&v<=.6)){v=0;lat*=.6}vx=v*s-lat*q;vz=v*q+lat*s}
  if(cont>0){v=lat=w=0;vx=vz=0;W.fill(0);A.fill(0);j.le=0}
  // no ar, acelerar a roda empurra o nariz para cima e travar a roda empurra para baixo: é a roda que gira a máquina
  if(ar&&c.wp!==undefined)c.wp-=(W.reduce((a,b)=>a+b,0)-W0)/n*2*Q.nar;
  j.tf+=(fre&&!ar?min(Q.br,abs(FxT/Ns))*max(0,v)*.21:0)*dt-(j.tf-45)*(.012+.0011*abs(v))*dt;
  // passou do ponto de equilíbrio: daqui para a frente é tombo, com o giro que já vinha
  if(E.livre&&c.toca&&!(j.t<(j.imune||0))){const r=c.R-(c.gr||0),p=c.P-(c.gp||0);if(!duas&&(abs(r)>.8&&c.wr*r>0||abs(c.R)>1.02)){const z=c.wr+sign(r)*.9;j.nat=[0,z];if(mod!='quad')j.cap={wz:z,wx:0,vy:.1,nat:1,por:'virou'};E.derruba(j,0,0)}else if(duas&&abs(p)>1&&c.wp*p>0){j.nat=[c.wp+sign(p)*.6,0];E.derruba(j,0,0)}}
  const wF=n>2?(W[0]+W[1])/2:W[0],wT=n>2?(W[2]+W[3])/2:W[1];W.j=wT+wF*3;const es=max(esT,esF*.85);
  Object.assign(j,{dl,vx,vz,v,lat,wr:w,wF,wT,es4:eT,ay:mix(j.ay||0,FyT/Ns,min(1,dt*14)),ax:FxT/Ns,esT,esF,leve:ar?1:sm(.8,.3,carga)});j.esc=mix(j.esc||0,ar||v0<1.5?0:clamp((es-1.15)*.5,0,1),min(1,dt*10));j.pat=ar?0:clamp((abs(wT-v)-1.5)/8,0,1)}
 // moto e quadriciclo trabalham melhor atrás na areia: o pneu de trás é de garra
 const r2=(r,are)=>r.z<0?mix(1.03,1.16,are):1;
 // até onde dá para andar em cada ponto, já contando a distância que o freio precisa na terra
 // curva em cima de morro: o peso alivia no topo, então a conta soma a curva de lado com a curva de cima
 let KV=null,kP=null;const perfil=()=>{kP=P.y;KV=new Float32Array(NP);const e=3,d=e*PS;for(let i=0;i<NP;i++){const a=max(0,i-e),b=min(NP-1,i+e),k=max(0,-(P.y[a]-2*P.y[i]+P.y[b])/(d*d));let c=0;for(let q=max(0,i-4);q<=min(NP-1,i+8);q++)c=max(c,abs(P.c[q]));KV[i]=max(abs(P.c[i])+.75*k*sm(.008,.022,c),.003)}};
 // g de lado que dá para usar com folga: [piçarra, areia]
 const VA={moto:[.68,.56],quad:[.62,.43],utv:[.76,.56],pickup:[.76,.54],buggy:[.70,.45]};
 // guardada por ponto da pista: cada ponto só é calculado uma vez
 let TV=null,tM='';function velPista(s,vm){if(kP!==P.y||tM!==E.mod){if(kP!==P.y)perfil();tM=E.mod;TV=new Float32Array(NP)}const t=clamp(s/PS,0,NP-1.001),i=t|0;return min(vm,mix(TV[i]||(TV[i]=ponto(i*PS)),TV[i+1]||(TV[i+1]=ponto((i+1)*PS)),t-i))}
 function ponto(s){let v=70;const ar=clamp(porTrecho(ARE,s),0,1),fc=VA[E.mod]||VA.utv,ay=G0*mix(fc[0],fc[1],ar),ld=(P.y[clamp((s+30)/PS|0,0,NP-1)]-P.y[clamp(s/PS|0,0,NP-1)])/30,de=clamp(mix(5.6,4.6,ar)+G0*.8*ld,2.4,6.5),f=(x,d)=>{if(d<160&&x<v){const q=d>0?sqrt(x*x+2*de*d):x;if(q<v)v=q}};let voo=0;const LO=LOMBAS.filter(l=>l.h>0&&l.s>s-34&&l.s<s+160);for(let k=0;k<=160;k+=8){/* no ar não tem freio: o trecho do pulo não conta para parar */voo=0;for(const l of LO){const a=max(s,l.s-4),b=min(s+k,l.s+32);if(b>a)voo+=b-a}const i=clamp((s+k)/PS|0,0,NP-1);f(sqrt(ay/KV[i]),k-6-voo)}
  for(const l of LOMBAS){const d=l.s-s;if(d>-2&&d<160){let c=0;if(l.h>0)for(let q=-4;q<=32;q+=4)c=max(c,abs(P.c[clamp((l.s+q)/PS|0,0,NP-1)]));f(l.h>0?mix(25,16,sm(.003,.011,c)):21,d-12)}}for(const D of DUNAS){const d=D.s-34-s;if(d<160&&s<D.s+D.b*.8)f(D.h>15?17:19,d)}for(const a of AGUAS)if(a.lama){const d=a.s-40-s;if(d<160&&s<a.s+a.n){if(d>0)f(20,d);else v=max(min(v,20),15)}}{const r=E.radar,d=r.a-20-s;if(d<160&&s<r.b)f(15.5,d)}return v}
 // a prova com a física real leva mais tempo. [tempo antigo do trecho, quanto cresceu], medido com o mesmo piloto automático nas duas físicas em 02/01/2027
 const RT={moto:[[70,1.33],[110,1.38],[92,1.40],[174,1.30],[220,1.35]],quad:[[82,1.20],[122,1.35],[110,1.38],[197,1.55],[257,1.50]],utv:[[77,1.21],[120,1.34],[111,1.33],[169,1.40],[238,1.38]],pickup:[[75,1.25],[118,1.37],[100,1.45],[180,1.33],[233,1.40]],buggy:[[75,1.28],[119,1.33],[104,1.43],[184,1.60],[244,1.50]]};
 // o relógio oficial (tempo do jogo x calibração) desconta isso, para a disputa com os tempos reais continuar justa
 const ritmo=(mod,m)=>{let a=0,b=0;for(let i=m.ini;i<=min(4,m.fim);i++){const[t,k]=RT[mod][i];a+=t;b+=t*k}return b?a/b:1};
 return{G:G0,S,liga(e){E=e},solo,pneus,velPista,ritmo}})();
