// Ruído, traçado da pista e relevo
const {sin,cos,abs,min,max,floor,sqrt,PI,atan2,exp}=Math;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hs=(x,z)=>{let h=Math.imul(x,374761393)+Math.imul(z,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
function vn(x,z){const a=floor(x),b=floor(z);let u=x-a,v=z-b;u=u*u*(3-2*u);v=v*v*(3-2*v);return mix(mix(hs(a,b),hs(a+1,b),u),mix(hs(a,b+1),hs(a+1,b+1),u),v)}
const ang=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a};

const PS=4,LJ=15000,NP=LJ/PS+1; // passo, comprimento e nº de pontos da pista no jogo
const S_FIM=14820,kmS=k=>k/KM_ESPECIAL*S_FIM,sKm=s=>s/S_FIM*KM_ESPECIAL;
const P={x:new Float32Array(NP),z:new Float32Array(NP),y:new Float32Array(NP),a:new Float32Array(NP),c:new Float32Array(NP),w:new Float32Array(NP)};
let grade,LOMBAS=[],AGUAS=[],AREIOES=[],FIM={x:0,z:0,y:0,a:0};
// por trecho: ondulação, dunas, areia
const AMP=[7,6,3,2.4,3.5],DUN=[0,0,.7,1.5,5.5],ARE=[0,.05,.95,1,1];
const LIM=TRECHOS.map(t=>kmS(t.k0)).concat(LJ);
const trechoDe=s=>{for(let i=4;i>0;i--)if(s>=LIM[i])return i;return 0};
function porTrecho(arr,s){const i=trechoDe(s),m=(LIM[i]+LIM[i+1])/2;
 const j=s<m?i-1:i+1;if(j<0||j>4)return arr[i];const b=s<m?LIM[i]:LIM[i+1],d=abs(s-b),r=130;return d>r?arr[i]:mix((arr[i]+arr[j])/2,arr[i],d/r)}
const grossa=[];
function sLonge(x,z){let b=1e12,k=0;for(const g of grossa){const d=(g[0]-x)**2+(g[1]-z)**2;if(d<b){b=d;k=g[2]}}return k}
// duna de vento: sobe manso de um lado, crista, e cai no ângulo em que a areia escorre (uns 32 graus)
function dunaQ(x,z){const w=vn(x/75,z/75)*64+vn(x/28,z/28)*9,f=(z*.9+x*.35+w)/92,k=floor(f),g=f-k,a=.45+.55*hs(k,3),q=g<.8?sm(-.1,.8,g)*1.02-.02:1-sm(.8,.975,g);const f2=(z*.75-x*.5+w*.6)/37,g2=f2-floor(f2);return max(0,q)*a+.11*(g2<.76?sm(0,.76,g2):1-sm(.76,1,g2))}
// ---------- Altitude real: a serra sobe, despenca e vira chapada, na proporção da etapa ----------
let MAC=null;const altEm=s=>{const t=clamp(s/S_FIM,0,1)*(ALTITUDE.length-1),i=min(ALTITUDE.length-2,t|0);return(mix(ALTITUDE[i],ALTITUDE[i+1],t-i)-430)*.34};
function montaMacro(){MAC=null;if(!grossa.length)return;const H=grossa.map((g,i)=>{let a=0,n=0;for(let k=-3;k<=3;k++){a+=altEm(g[2]+k*70);n++}return a/n});let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const g of grossa){x0=min(x0,g[0]);x1=max(x1,g[0]);z0=min(z0,g[1]);z1=max(z1,g[1])}x0-=700;z0-=700;const C=60,W=Math.ceil((x1-x0+700)/C)+2,Q=Math.ceil((z1-z0+700)/C)+2,M=new Float32Array(W*Q);
 for(let j=0;j<Q;j++)for(let i=0;i<W;i++){const x=x0+i*C,z=z0+j*C;let a=0,n=0;for(let k=0;k<grossa.length;k++){const d=(grossa[k][0]-x)**2+(grossa[k][1]-z)**2,w=1/(d+4900)**2;a+=H[k]*w;n+=w}M[j*W+i]=a/n}MAC={x0,z0,C,W,Q,M}}
function macro(x,z){if(!MAC)return 0;const{x0,z0,C,W,Q,M}=MAC,a=clamp((x-x0)/C,0,W-1.001),b=clamp((z-z0)/C,0,Q-1.001),i=a|0,j=b|0,u=a-i,v=b-j,k=j*W+i;return mix(mix(M[k],M[k+1],u),mix(M[k+W],M[k+W+1],u),v)}
// ---------- Dunas grandes no caminho: subida comprida, crista viva e descida no ângulo da areia ----------
let DUNAS=[];const ABAST_={a:kmS(136)+150,b:kmS(136)+220};const perfilD=(f,D)=>f<-D.a||f>D.b?0:f<0?(t=>t*t*(3-2*t)*.93+t*.07)(1+f/D.a):(t=>t*t*(3-2*t))(1-f/D.b);
function dunas(x,z){let h=0;for(const D of DUNAS){const dx=x-D.x,dz=z-D.z;if(dx*dx+dz*dz>44000)continue;const u=dx*D.c-dz*D.n,f=dx*D.n+dz*D.c+u*u*.0021+(vn(u/34+D.k,D.k)-.5)*9*sm(6,30,abs(u));if(abs(u)>150)continue;h+=D.h*perfilD(f,D)*(1-sm(38,150,abs(u)))*(1+.22*(vn(u/46+D.k*3,2)-.5)*sm(8,40,abs(u)))}return h}
function relevo(x,z,s){
 let h=(vn(x/190,z/190)-.5)*2*porTrecho(AMP,s)+(vn(x/60+9,z/60)-.5)*porTrecho(AMP,s)*.5;
 const d=porTrecho(DUN,s);if(d>.01)h+=d*dunaQ(x,z)*(.5+.75*vn(x/70+5,z/70))+d*.05*vn(x/9,z/9);
 return h+macro(x,z)+(DUNAS.length?dunas(x,z):0)}
function rioFator(x,z){const q=(x-FIM.x)*sin(FIM.a)+(z-FIM.z)*cos(FIM.a);return q}
// mata fechada: a estrada aperta uns 20% (mesmos trechos da lista MATA do vida.js)
const ESTREITA=[[640,900],[1480,1880],[2540,2960],[3080,3530],[3450,3900],[4180,4800],[5640,5980],[6250,6760],[6680,7160],[7280,7880],[8260,9280]];
// trilha pronta (rota real) em pontos de 6 m; quem carrega um GPX continua com o traçado do arquivo
function trilhaReal(){const q=[];let x=0,z=0;for(let i=0;i<TRILHA.length;i+=2){x+=TRILHA[i];z+=TRILHA[i+1];q.push([x/10,z/10])}return q}
function montarPista(ll){const REAL=ll===ROTA;MAC=null;DUNAS=[];grossa.length=0;
 // projeta lon/lat, mede e reamostra
 const cx=cos(10*PI/180);let pts=ll.map(p=>[(p[0]+42.699)*cx*111.3,-(p[1]+9.015)*111.3]);
 const den=[];for(let i=0;i<pts.length-1;i++){const p0=pts[max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[min(pts.length-1,i+2)];
  const n=ll.length>40?3:24;for(let j=0;j<n;j++){const t=j/n,f=k=>.5*(2*p1[k]+(p2[k]-p0[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t*t+(3*p1[k]-p0[k]-3*p2[k]+p3[k])*t*t*t);den.push([f(0),f(1)])}}
 den.push(pts[pts.length-1]);
 const amostra=(q,n)=>{const L=[0];for(let i=1;i<q.length;i++)L.push(L[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));const T=L[L.length-1],o=[];let k=0;
  for(let i=0;i<n;i++){const d=T*i/(n-1);while(k<L.length-2&&L[k+1]<d)k++;const t=(d-L[k])/((L[k+1]-L[k])||1);o.push([mix(q[k][0],q[k+1][0],t),mix(q[k][1],q[k+1][1],t)])}return[o,T]};
 let [q,T]=amostra(den,900);const e=LJ*.93/T;q=q.map(p=>[p[0]*e,p[1]*e]);
 for(let r=0;r<14;r++)q=q.map((p,i)=>i&&i<899?[(q[i-1][0]+p[0]*2+q[i+1][0])/4,(q[i-1][1]+p[1]*2+q[i+1][1])/4]:p);
 [q]=amostra(q,NP);
 // curvas de estrada de sertão por cima do rumo geral
 const cid=LUGARES.map(l=>[kmS(l.k),l.n/2+70]);
 let w=q.map((p,i)=>{const s=i*PS,a=q[max(0,i-1)],b=q[min(NP-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;
  let f=sm(60,320,s)*sm(60,300,LJ-s);for(const c of cid)f*=mix(.12,1,sm(c[1]*.6,c[1]+130,abs(s-c[0])));
  const t=trechoDe(s),k=[.9,1.15,1,1.2,1][t],o=f*k*(22*sin(s/71+1)+15*sin(s/43+2.2)*vn(s/300,3)*1.6+26*sin(s/128));return[p[0]-dz/l*o,p[1]+dx/l*o]});
 for(let r=0;r<10;r++)w=w.map((p,i)=>i&&i<NP-1?[(w[i-1][0]+p[0]*2+w[i+1][0])/4,(w[i-1][1]+p[1]*2+w[i+1][1])/4]:p);
 let [f,T2]=amostra(REAL?trilhaReal():w,NP);const e2=LJ/T2;
 for(let i=0;i<NP;i++){P.x[i]=f[i][0]*e2;P.z[i]=f[i][1]*e2}
 for(let i=0;i<NP;i++){const a=max(0,i-1),b=min(NP-1,i+1);P.a[i]=atan2(P.x[b]-P.x[a],P.z[b]-P.z[a])}
 for(let i=0;i<NP;i++){const a=max(0,i-2),b=min(NP-1,i+2);P.c[i]=ang(P.a[b]-P.a[a])/((b-a)*PS);const s=i*PS;let l=porTrecho([3.3,2.75,2.45,2.3,2.7],s)*(1+.28*sm(.03,.055,abs(P.c[i])));{let v=0;for(const[a,b]of ESTREITA)v=max(v,sm(a-20,a+60,s)*(1-sm(b-60,b+20,s)));l*=1-.2*v}for(const c of LUGARES)l=mix(l,c.tipo=='brejo'?10.5:c.tipo=='terreiro'?8.5:6.4,1-sm(c.n/2,c.n/2+40,abs(s-kmS(c.k))));P.w[i]=l}
 FIM={x:P.x[NP-1],z:P.z[NP-1],a:P.a[NP-1],y:0};
 grossa.length=0;for(let i=0;i<NP;i+=25)grossa.push([P.x[i],P.z[i],i*PS]);
 montaMacro();{const R=rng(329),longe=(s,m)=>LUGARES.every(l=>abs(s-kmS(l.k))>l.n/2+m)&&!(s>ABAST_.a-60&&s<ABAST_.b+110);
  const poe=(s,h)=>{let me=s,mc=9;for(let q=s-36;q<=s+36;q+=PS){let c=0;for(let e=-6;e<=13;e++)c=max(c,abs(P.c[clamp((q/PS|0)+e,0,NP-1)]));if(c<mc){mc=c;me=q}}const a=h*4.4,b=h*3;if(!longe(me-a,20)||!longe(me+b,20)||!longe(me,20))return 0;const i=me/PS|0;DUNAS.push({s:me,x:P.x[i],z:P.z[i],n:sin(P.a[i]),c:cos(P.a[i]),h,a,b,k:R()*50});return 1};
  const AL=[11,16,9,20,13,8,24,12,17,10,21,14,9,18];let k=0;for(let s=LIM[4]+130;s<LJ-560;){const h=AL[k%AL.length]*(.94+R()*.12);if(poe(s,h))k++;s+=h*7.4+70+R()*70}
  for(const[s,h]of[[6420,6],[7560,7],[8390,6.5],[9330,8.5],[10010,7]])poe(s,h)}
 // lombas, valetas, água e areiões
 LOMBAS=[];AGUAS=[];AREIOES=[];const R=rng(2021);
 const longeDeLugar=(s,m)=>LUGARES.every(l=>abs(s-kmS(l.k))>l.n/2+m);
 let s=420;
 // atoleiro: baixada de barro que não seca, na beira dos brejos e no riacho
 for(const a of[3990,5760,6850,7700,8890,9560,9960,10440]){let me=-1,mc=9;for(let q=a-70;q<=a+70;q+=8){let c=0;for(let e=-6;e<=6;e++)c=max(c,abs(P.c[(q/PS|0)+e]));if(c<mc&&longeDeLugar(q,45)&&DUNAS.every(D=>q<D.s-D.a-24||q>D.s+D.b+24)){mc=c;me=q}}if(me>0)AGUAS.push({s:me,h:-.62,n:21+R()*6,seco:false,lama:1})}
 while(s<LJ-420){const t=trechoDe(s),i=s/PS|0,reta=abs(P.c[i])<.012;
  if(longeDeLugar(s,70)&&DUNAS.every(D=>s<D.s-D.a-16||s>D.s+D.b+16)&&AGUAS.every(a=>!a.lama||abs(a.s-s)>58)){const r=R();
   if(t==3&&r<.26||(t==4&&r<.16)||(t==1&&r<.2)){AGUAS.push({s,h:-1.5,n:17,seco:t==1})}
   else if(r<.5&&reta)LOMBAS.push({s,h:[1.5,1.7,1.4,1.5,1.7][t],n:[15,15,14,14,15][t]});
   else if(t>=2)AREIOES.push({s,n:30+R()*26});
   else LOMBAS.push({s,h:-.75,n:7})}
  s+=trechoDe(s)>1?105+R()*120:170+R()*190}
 // atoleiro dentro da mata, onde a estrada aperta e não tem desvio. Escolhe o ponto mais reto e livre de cada trecho
 for(const[a,b]of ESTREITA){const n=24+(a*7%9);let me=-1,mc=.035;for(let q=a+n+30;q<=b-n-30;q+=8){let c=0;for(let e=-n;e<=n;e+=PS)c=max(c,abs(P.c[(q+e)/PS|0]));if(c<mc&&longeDeLugar(q,n+25)&&!(q>ABAST_.a-90&&q<ABAST_.b+90)&&DUNAS.every(D=>q<D.s-D.a-n-20||q>D.s+D.b+n+20)&&AGUAS.every(w=>abs(w.s-q)>w.n+n+70)){mc=c;me=q}}if(me>0)AGUAS.push({s:me,h:-.62,n,seco:false,lama:1,mata:1})}
 {const livre=l=>AGUAS.every(w=>!w.lama||abs(w.s-l.s)>w.n*1.5+l.n);LOMBAS=LOMBAS.filter(livre);AREIOES=AREIOES.filter(livre)}
 const y=new Float32Array(NP);for(let i=0;i<NP;i++)y[i]=relevo(P.x[i],P.z[i],i*PS);
 const y2=y.slice(),cru=y.slice();for(let r=0;r<5;r++)for(let i=0;i<NP;i++){let a=0,n=0;for(let k=-4;k<=4;k++){const j=clamp(i+k,0,NP-1);a+=y2[j];n++}y[i]=a/n;if(i==NP-1)y2.set(y)}
 for(let i=0;i<NP;i++){const s=i*PS;let h=y2[i];for(const l of LOMBAS){const d=s-l.s;if(abs(d)<l.n)h+=l.h*(l.h>0?(d<0?sm(-l.n,0,d):1-sm(0,l.n*.75,d)):.5+.5*cos(PI*d/l.n))}
  for(const l of AGUAS){const d=abs(s-l.s);if(l.lama&&d<l.n*1.7)h=mix(h,y2[l.s/PS|0],1-sm(l.n*.85,l.n*1.7,d));if(d<l.n)h+=l.h*(l.lama?1-sm(l.n*.62,l.n,d):.5+.5*cos(PI*d/l.n))}P.y[i]=h}
 // na duna a pista acompanha a areia de perto: a crista continua viva
 for(const D of DUNAS){const a=max(4,(D.s-D.a-30)/PS|0),b=min(NP-5,(D.s+D.b+30)/PS|0);for(let i=a;i<=b;i++){const s=i*PS,q=(cru[i-1]+cru[i]*2+cru[i+1])/4;P.y[i]=mix(P.y[i],q,sm(a*PS,a*PS+24,s)*(1-sm(b*PS-24,b*PS,s)))}}
 for(let r=0;r<60;r++){let m=0;for(let i=1;i<NP;i++){const g=P.y[i]-P.y[i-1],e=g>1.62?g-1.62:g<-2.15?g+2.15:0;if(e){P.y[i]-=e*.5;P.y[i-1]+=e*.5;m=1}}if(!m)break}
 FIM.y=P.y[NP-1];{const R=rng(77);for(const l of AGUAS)l.y=P.y[l.s/PS|0]+(l.lama?.17:.34+R()*.24)}
 grade=new Map();for(let i=0;i<NP;i++){const k=floor(P.x[i]/40)*65536+floor(P.z[i]/40);let g=grade.get(k);if(!g)grade.set(k,g=[]);g.push(i)}
}
const N={d:0,u:0,s:0,y:0,w:0};
function perto(x,z){ // ponto mais próximo da pista (até ~40 m)
 let b=1e9,k=-1;const a=floor(x/40),c=floor(z/40);
 for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const g=grade.get((a+i)*65536+c+j);if(g)for(const q of g){const d=(P.x[q]-x)**2+(P.z[q]-z)**2;if(d<b){b=d;k=q}}}
 if(k<0||b>1600){N.d=99;N.s=k<0?sLonge(x,z):k*PS;return N}
 const dx=x-P.x[k],dz=z-P.z[k],A=P.a[k],f=dx*sin(A)+dz*cos(A);
 N.u=-dx*cos(A)+dz*sin(A);N.d=abs(N.u);const t=clamp(k+f/PS,0,NP-1.001),i=t|0,r=t-i;
 if(abs(f)>PS*2)N.d=sqrt(b);
 N.s=t*PS;N.y=mix(P.y[i],P.y[i+1],r);N.w=P.w[k];return N}
function chao(x,z){const n=perto(x,z);let h;
 if(n.d>39)h=relevo(x,z,n.s);else{const w=n.w+1.4;h=n.d<w?n.y:mix(n.y,relevo(x,z,n.s),sm(w,w+13,n.d))}
 if(n.s>LJ-420){const q=rioFator(x,z);if(q>-110)h=mix(h,q>0?FIM.y-min(4,q*.16):FIM.y,sm(-110,-12,q))}
 return h}
function naPista(s,u=0){s=clamp(s,0,LJ-.01);const t=s/PS,i=t|0,r=t-i,j=min(i+1,NP-1),a=P.a[i]+ang(P.a[j]-P.a[i])*r;
 return{x:mix(P.x[i],P.x[j],r)-cos(a)*u,z:mix(P.z[i],P.z[j],r)+sin(a)*u,y:mix(P.y[i],P.y[j],r),a,w:P.w[i],c:P.c[i]}}
