// Faróis e manilhas em volume para todos os veículos, e a frente da caminhonete em peças de verdade: para-choque de chapa dobrada com guincho e manilhas, quebra-mato, grade em colmeia,
// farol com refletor e lente, e para-lama de plástico fosco com friso e parafusos. Tudo entra na mesma malha da carroceria: nenhuma chamada de desenho a mais.
// Carregar depois de modelos3d.js e ANTES de veiculo_forma.js.
(()=>{const no0=Glb.no,V=(x,y,z)=>new THREE.Vector3(x,y,z),PI=Math.PI;
 // cada canto da imagem é um material: [u,v] em pontos de 1024
 const PLAST=[20,604,200,130],METAL=[600,600,110,110],BORR=[8,760,110,110],LENTE=[320,816,58,58],NOME=[512,753,512,38];
 const PR=[.046,.047,.050],PF=[.016,.017,.019],ACO=[.42,.43,.45],CROMO=[.9,.91,.93],VERM=[.62,.035,.02],BR=[1,1,1];
 // ---- solda pontos iguais e separa a malha em peças soltas
 function pecas(g){const P=g.attributes.position.array,n=P.length/9,H=new Map(),W=new Int32Array(n*3);let m=0;for(let i=0;i<n*3;i++){const k=Math.round(P[i*3]*2500)+','+Math.round(P[i*3+1]*2500)+','+Math.round(P[i*3+2]*2500);let v=H.get(k);if(v===undefined)H.set(k,v=m++);W[i]=v}
  const pai=new Int32Array(m).map((_,i)=>i),ac=i=>{while(pai[i]!=i)i=pai[i]=pai[pai[i]];return i};for(let t=0;t<n;t++){const a=ac(W[t*3]);pai[ac(W[t*3+1])]=a;pai[ac(W[t*3+2])]=ac(a)}
  const C=new Map();for(let t=0;t<n;t++){const r=ac(W[t*3]);let c=C.get(r);if(!c)C.set(r,c={t:[],a:[9,9,9],b:[-9,-9,-9]});c.t.push(t);for(let e=0;e<3;e++)for(let k=0;k<3;k++){const v=P[(t*3+e)*3+k];c.a[k]=Math.min(c.a[k],v);c.b[k]=Math.max(c.b[k],v)}}return[...C.values()]}
 // ---- caixa de peças novas
 // carro dos outros leva a mesma cara com menos pecinha
 const cheio=()=>!!window.VEIC?.fina;
 function caixa(){const p=[],nn=[],c=[],u=[],F=cheio();
  const poe=(g,cor,mt,M)=>{if(g.index)g=g.toNonIndexed();if(M)g.applyMatrix4(M);const a=g.attributes.position,b=g.attributes.normal,q=g.attributes.uv;for(let i=0;i<a.count;i++){p.push(a.getX(i),a.getY(i),a.getZ(i));nn.push(b.getX(i),b.getY(i),b.getZ(i));c.push(...cor);u.push((mt[0]+(q?q.getX(i):.5)*mt[2])/1024,(mt[1]+(q?1-q.getY(i):.5)*mt[3])/1024)}};
  const gira=(x,y,z,rx=0,ry=0,rz=0)=>new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),V(1,1,1));
  return{p,nn,c,u,poe,gira,
   bloco:(w,h,d,x,y,z,cor,mt,ry=0,rx=0)=>poe(new THREE.BoxGeometry(w,h,d),cor,mt,gira(x,y,z,rx,ry)),
   cil:(r,l,x,y,z,cor,mt,rx=0,ry=0,rz=0,s=10)=>poe(new THREE.CylinderGeometry(r,r,l,s),cor,mt,gira(x,y,z,rx,ry,rz)),
   tubo:(pts,r,cor,mt,n=24,s=8,ten=.35)=>poe(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q=>V(...q)),false,'catmullrom',ten),n,r,s,false),cor,mt),
   anel:(R,r,x,y,z,cor,mt,rx=0,ry=0,arco=PI*2,rz=0,a=6,b=14)=>{if(!F){a=4;b=8}poe(new THREE.TorusGeometry(R,r,a,b,arco),cor,mt,gira(x,y,z,rx,ry,rz))},
   // parafuso sextavado com arruela, virado para fora
   paraf:(x,y,z,d,r=.011,aba=1)=>{if(!F)return;const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d),M=(k)=>new THREE.Matrix4().compose(V(x,y,z).addScaledVector(d,k),q,V(1,1,1));if(aba)poe(new THREE.CylinderGeometry(r*1.45,r*1.55,.004,8),ACO,METAL,M(.002));poe(new THREE.CylinderGeometry(r*.9,r,.008,6).toNonIndexed(),ACO,METAL,M(.007))},
   // superfície de quadros planos (chapa dobrada)
   chapa:(L,cor,mt)=>{const P=[],U=[];for(let i=0;i<L.length-1;i++)for(let k=0;k<L[i].length-1;k++){const a=L[i][k],b=L[i+1][k],d=L[i][k+1],e=L[i+1][k+1],f=(q,i,k)=>{P.push(...q);U.push(i/(L.length-1),1-k/(L[0].length-1))};f(a,i,k);f(d,i,k+1);f(b,i+1,k);f(b,i+1,k);f(d,i,k+1);f(e,i+1,k+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.computeVertexNormals();
     // alisa só ao longo da largura: a dobra continua viva
     const N=g.attributes.normal,nk=L[0].length-1;for(let i=1;i<L.length-1;i++)for(let k=0;k<nk;k++){const A=((i-1)*nk+k)*6,B=(i*nk+k)*6,m=V(N.getX(A),N.getY(A),N.getZ(A)).add(V(N.getX(B),N.getY(B),N.getZ(B))).normalize();for(const v of[A+2,A+3,A+5,B,B+1,B+4])N.setXYZ(v,m.x,m.y,m.z)}
     poe(g,cor,mt)}}}
 const curva=x=>2.232-.05*x*x-.25*x**4,incl=x=>-Math.atan(-.1*x-1*x**3);
 function monta(K){
  // ---- 1. para-choque de chapa de aço dobrada, pintura eletrostática preta
  const perf=[[.930,-.150],[.932,-.028],[.905,.002],[.800,.006],[.712,-.062],[.690,-.180]],xs=[-.86,-.80,-.70,-.60,-.48,-.36,-.24,-.12,0,.12,.24,.36,.48,.60,.70,.80,.86];
  K.chapa(xs.map(x=>{const f=Math.abs(x)>.82?1:0;return perf.map(([y,d])=>[x,f?.81+(y-.81)*.72:y,curva(Math.min(.82,Math.abs(x)))+d*(f?.9:1)-f*.045])}).reverse(),PR,PLAST);
  for(const s of[-1,1]){const zc=curva(.82)-.045;K.bloco(.012,.15,.12,s*.856,.81,zc-.075,PF,PLAST);
   // manilha: dois olhais, pino e o arco vermelho
   const xm=s*.315,zm=curva(.315);for(const k of[-1,1])K.bloco(.013,.075,.075,xm+k*.024,.790,zm+.030,PR,PLAST);K.anel(.032,.0115,xm,.772,zm+.066,VERM,PLAST,PI/2,PI/2,PI*2,0,8,16);K.cil(.010,.082,xm,.790,zm+.040,ACO,METAL,0,0,PI/2,8);K.cil(.016,.012,xm+s*.044,.790,zm+.040,VERM,PLAST,0,0,PI/2,6);
   // farol de milha embutido: caixa, aro, dois refletores
   const xl=s*.545,zl=curva(.545),ry=s*incl(.545);K.bloco(.205,.088,.05,xl,.852,zl-.016,PF,PLAST,ry);
   for(const k of[-1,1]){const cx=xl+k*.048*Math.cos(ry),cz=zl+.012-k*.048*Math.sin(ry);K.anel(.036,.005,cx,.852,cz,CROMO,METAL,0,ry,PI*2,0,6,18);K.poe(domo(.034,.012),BR,LENTE,K.gira(cx,.852,cz-.002,0,ry))}
   // rasgos de ventilação na chapa de baixo e parafusos
   for(let i=0;i<3;i++){const x=s*(.42+i*.12),z=curva(x);K.bloco(.080,.018,.010,x,.757,z-.024,[.004,.004,.005],BORR,s*incl(Math.abs(x)),.62)}
   for(const[x,y]of[[.70,.885],[.70,.822],[.775,.880],[.775,.822],[.245,.885],[.405,.885],[.405,.822]]){const a=s*incl(x);K.paraf(s*x,y,curva(x)+.005,V(Math.sin(a),0,Math.cos(a)).normalize(),.009)}}
  // guincho: janela escura, roletes de aço, moldura e o gancho no cabo
  {const z=curva(0);K.bloco(.300,.100,.012,0,.856,z+.004,[.006,.006,.007],BORR);for(const y of[.818,.894])K.cil(.0135,.225,0,y,z+.024,ACO,METAL,0,0,PI/2,12);for(const s of[-1,1]){K.cil(.0135,.070,s*.098,.856,z+.028,ACO,METAL,0,0,0,12);K.bloco(.020,.104,.040,s*.126,.856,z+.018,PR,PLAST);for(const y of[.820,.892])K.paraf(s*.142,y,z+.010,V(0,0,1),.008)}
   K.tubo([[0,.856,z-.02],[.004,.856,z+.040],[.030,.846,z+.060],[.075,.838,z+.052]],.0075,[.50,.16,.03],PLAST,12,7);K.anel(.021,.0075,.098,.832,z+.050,VERM,PLAST,0,0,PI*1.55,.5,7,14);
   for(let i=0;i<7;i++)K.anel(.0082,.0022,.012+i*.0075,.8515-i*.0014,z+.050+i*.0014,[.30,.09,.02],PLAST,0,1.35,PI*2,0,4,8)}
  // ---- 2. quebra-mato de tubo
  {const zt=2.300,R=.0205;K.tubo([[-.500,.915,curva(.5)-.03],[-.492,.965,curva(.5)+.030],[-.450,1.015,zt-.022],[-.36,1.026,zt-.004],[0,1.028,zt+.006],[.36,1.026,zt-.004],[.450,1.015,zt-.022],[.492,.965,curva(.5)+.030],[.500,.915,curva(.5)-.03]],R,PR,PLAST,44,10);
   for(const s of[-1,1]){K.tubo([[s*.215,.915,curva(.2)-.03],[s*.215,.96,curva(.2)+.030],[s*.215,1.026,zt+.002]],R*.86,PR,PLAST,10,9);for(const x of[.215,.500]){K.bloco(.075,.010,.070,s*x,.934,curva(x)-.030,PR,PLAST);K.paraf(s*(x+.026),.939,curva(x)-.022,V(0,1,0),.007)}}}
 }
 // ---- 3. grade em colmeia, funda, com barra de nome. A quarta caminhonete tem boca alta
 function grade(K,alta){{const yn=alta?1.092:1.075,y0=alta?.935:.920,y1=alta?1.225:1.060,r=.0285,dx=r*1.5,dy=r*Math.sqrt(3),P=[],D=.030;const dentro=(x,y)=>y>y0&&y<y1&&Math.abs(x)<(alta?.515-.5*Math.max(0,y-1.16)-.3*Math.max(0,.98-y):.445-.05*(1.03-y)/.11),za=(x)=>2.175-.05*x*x-.22*x**4;
   for(let i=-13;i<=13;i++)for(let k=0;k<(alta?8:5);k++){const cx=i*dx,cy=y0-.01+k*dy+(i&1?dy/2:0);if(!dentro(cx,cy)||alta&&Math.abs(cy-yn)<.034)continue;const z=za(cx);for(let e=0;e<6;e++){const a=e*PI/3,b=a+PI/3,q=(t,R,d)=>[cx+Math.cos(t)*R,cy+Math.sin(t)*R,z-d-(cx>0?1:-1)*Math.cos(t)*R*.10*Math.abs(cx)],o=r*1.0,n=r*.80;const A=q(a,o,0),B=q(b,o,0),C=q(a,n,.004),E=q(b,n,.004),F=q(a,n,D),G=q(b,n,D);P.push(A,B,C,B,E,C,C,E,F,E,G,F)}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P.flat(),3));g.computeVertexNormals();K.poe(g,PR,PLAST);
   // moldura
   if(!alta){const m=[[-.478,1.035],[-.462,1.108],[0,1.112],[.462,1.108],[.478,1.035],[.425,.915],[0,.910],[-.425,.915],[-.478,1.035]];for(let i=0;i<8;i++){const a=m[i],b=m[i+1],L=[];for(let k=0;k<=6;k++){const t=k/6,x=a[0]+(b[0]-a[0])*t;L.push([x,a[1]+(b[1]-a[1])*t,za(x)+.010])}K.tubo(L,.0125,PF,PLAST,6,7,.01)}}
   // barra do meio com o nome do jogo
   const L=[];for(let i=0;i<=10;i++){const x=-.462+i*.0924;L.push([[x,yn+.028,za(x)-.01],[x,yn+.025,za(x)+.022],[x,yn-.025,za(x)+.022],[x,yn-.028,za(x)-.01]])}K.chapa(L.reverse(),PR,PLAST);
   {const g=new THREE.PlaneGeometry(.50,.037,8,1),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i),p.getY(i)+yn,za(p.getX(i))+.0235);g.computeVertexNormals();K.poe(g,BR,NOME)}}}
 // lente abaulada, com o desenho do refletor
 function domo(R,h){const g=new THREE.CircleGeometry(R,18),a=[],u=[];const L=cheio()?3:1,S=cheio()?14:8,q=(i,k)=>{const r=R*i/L,t=k/S*PI*2;a.push(Math.cos(t)*r,Math.sin(t)*r,h*(1-(i/L)**2));u.push(.5+Math.cos(t)*i/L*.5+0,.5+Math.sin(t)*i/L*.5)};for(let i=0;i<L;i++)for(let k=0;k<S;k++){q(i,k);q(i+1,k);q(i+1,k+1);if(i){q(i,k);q(i+1,k+1);q(i,k+1)}}
  const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(a,3));o.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));const n=[];for(let i=0;i<a.length;i+=3){const v=V(a[i]*2*h/R/R,a[i+1]*2*h/R/R,1).normalize();n.push(v.x,v.y,v.z)}o.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.dispose();return o}
 // ---- lâmpadas em volume para qualquer veículo: acha no desenho onde fica cada uma e monta ali o refletor, o aro e a lente
 function luzes(g,C,K,pula){const P=g.attributes.position.array,U=g.attributes.uv.array,CO=g.attributes.color.array,F=cheio(),q=new THREE.Quaternion(),Z=V(0,0,1);
  const lamp=(p,n,R)=>{q.setFromUnitVectors(Z,n);const M=k=>new THREE.Matrix4().compose(p.clone().addScaledVector(n,k),q,V(1,1,1));K.poe(new THREE.TorusGeometry(R,R*.17,F?5:3,F?14:7),CROMO,METAL,M(R*.10));K.poe(domo(R*.96,R*.42),BR,LENTE,M(R*.04))};
  for(const c of C){if(pula.has(c))continue;let u=0,v=0;const n3=c.t.length*3;for(const t of c.t)for(let e=0;e<3;e++){u+=U[(t*3+e)*2]*1024/n3;v+=U[(t*3+e)*2+1]*1024/n3}
   const pt=i=>V(P[i*3],P[i*3+1],P[i*3+2]),nor=t=>{const a=pt(t*3),n=pt(t*3+1).sub(a).cross(pt(t*3+2).sub(a)).normalize();return n.z<0?n.negate():n};
   if(u>128&&u<256&&v>752&&v<812&&c.t.length<9){
    // placa plana: ponto do desenho -> ponto no carro
    const acha=(x,y)=>{for(const t of c.t){const i=t*3,[a,b,d]=[0,1,2].map(e=>[U[(i+e)*2]*1024,U[(i+e)*2+1]*1024]),D=(b[1]-d[1])*(a[0]-d[0])+(d[0]-b[0])*(a[1]-d[1]);if(Math.abs(D)<1e-6)continue;const l=((b[1]-d[1])*(x-d[0])+(d[0]-b[0])*(y-d[1]))/D,m=((d[1]-a[1])*(x-d[0])+(a[0]-d[0])*(y-d[1]))/D,k=1-l-m;if(l<-.02||m<-.02||k<-.02)continue;return pt(i).multiplyScalar(l).addScaledVector(pt(i+1),m).addScaledVector(pt(i+2),k)}return null};
    const n=nor(c.t[0]),L=[151,180,209,238].map(x=>acha(x,775)).filter(Boolean),r0=[138,195,248].map(x=>acha(x,799)),al=acha(180,758),ba=acha(180,790);if(!L.length)continue;
    const R=Math.min(L[1]?L[0].distanceTo(L[1])*.43:9,al&&ba?al.distanceTo(ba)*.52:9,.036);L.forEach(p=>lamp(p,n,R));
    if(r0.every(Boolean))K.tubo(r0.map(p=>p.addScaledVector(n,R*.32).toArray()),Math.max(.0028,R*.16),BR,[318,814,4,4],4,4,.1);
    for(const t of c.t)for(let e=0;e<3;e++){const i=t*3+e;U[i*2]=60/1024;U[i*2+1]=(640+i%5)/1024;CO[i*3]=CO[i*3+1]=CO[i*3+2]=.012}}
   else if(u>=256&&u<384&&v>752&&v<880){const w=c.b[0]-c.a[0],h=c.b[1]-c.a[1];if(Math.abs(w-h)>Math.max(w,h)*.3||w>.3)continue;const n=nor(c.t[0]);lamp(V((c.a[0]+c.b[0])/2,(c.a[1]+c.b[1])/2,c.b[2]-(c.b[2]-c.a[2])/2),n,w*.47)}}}
 // gancho de arame vira manilha: olhal, pino e arco
 function manilhas(g,C,K,fora){const CO=g.attributes.color.array;for(const c of C){if(c.t.length!=30||c.b[0]-c.a[0]>.03||c.a[2]<1.5)continue;let r=0,v=0;for(const t of c.t)for(let e=0;e<3;e++){r+=CO[(t*3+e)*3];v+=CO[(t*3+e)*3+1]}if(!(r>.3*90&&v<r*.5))continue;c.t.forEach(t=>fora.add(t));const x=(c.a[0]+c.b[0])/2,y=(c.a[1]+c.b[1])/2+.012,z=c.a[2]+.012;for(const k of[-1,1])K.bloco(.009,.052,.060,x+k*.018,y,z,PR,PLAST);K.anel(.026,.0088,x,y-.012,z+.040,VERM,PLAST,PI/2,PI/2,PI*2,0,6,14);K.cil(.0075,.060,x,y,z+.014,ACO,METAL,0,0,PI/2,8)}}
 // o desenho da lente fica centrado em [320,816]
 LENTE[0]=262;LENTE[1]=758;LENTE[2]=116;LENTE[3]=116;
 function prepara(g,nome){const base=nome=='base';const P=g.attributes.position.array,U=g.attributes.uv.array,C=pecas(g),fora=new Set(),K=caixa(),bt=(c,a,b,e=.016)=>a.every((v,i)=>v===null||Math.abs(c.a[i]-v)<e)&&b.every((v,i)=>v===null||Math.abs(c.b[i]-v)<e),plast=[];
  const sai=new Set(),tira=c=>{sai.add(c);c.t.forEach(t=>fora.add(t))},farol=[];
  for(const c of C){const cx=(c.a[0]+c.b[0])/2,ax=Math.abs(cx),lar=c.b[0]-c.a[0];
   if(bt(c,[-.8,.69,1.98],[.8,.93,2.22]))tira(c);                                                    // para-choque liso
   else if(base&&c.a[2]>2.04&&ax>.42&&ax<.64&&c.b[1]<.90&&c.a[1]>.70&&lar<.17)tira(c);                      // farolete
   else if(c.a[2]>2.15&&ax>.40&&ax<.44&&c.b[1]<.83&&lar<.04)tira(c);                                 // gancho de arame
   else if(c.a[2]>2.09&&c.a[1]>.90&&c.b[1]<1.24&&Math.abs(c.a[0])<.54&&Math.abs(c.b[0])<.54&&c.t.length<80&&c.b[2]>2.17&&lar<1.06)tira(c); // barras da grade
   else if(c.a[2]>2.07&&ax>.55&&ax<.72&&c.a[1]>.99&&c.b[1]<1.25)farol.push(c) // farol
   else if(c.a[0]>.77||c.b[0]<-.77){if(c.b[1]<1.34&&c.b[1]>1.1&&c.b[2]-c.a[2]>1)plast.push(c)}}
  // acha a chapa do para-lama nesse ponto, olhando de lado
  const toca=(c,y,z,s)=>{let m=null;for(const t of c.t){const o=t*9,y1=P[o+1],z1=P[o+2],y2=P[o+4],z2=P[o+5],y3=P[o+7],z3=P[o+8],d=(z2-z3)*(y1-y3)+(y3-y2)*(z1-z3);if(Math.abs(d)<1e-9)continue;const a=((z2-z3)*(y-y3)+(y3-y2)*(z-z3))/d,b=((z3-z1)*(y-y3)+(y1-y3)*(z-z3))/d,e=1-a-b;if(a<0||b<0||e<0)continue;const x=a*P[o]+b*P[o+3]+e*P[o+6];if(m&&x*s<=m[0]*s)continue;const n=V(P[o+3]-P[o],P[o+4]-y1,P[o+5]-z1).cross(V(P[o+6]-P[o],P[o+7]-y1,P[o+8]-z1)).normalize();if(n.x*s<0)n.negate();m=[x,n]}return m&&m[1].x*s>.45?m:null};
  // ---- 4. para-lama: plástico fosco no lugar do metal, ponta da frente mais alta para mostrar o pneu
  for(const c of plast){const s=c.a[0]>0?1:-1,fr=c.a[2]>0,zc=fr?1.42:-1.42,beira=new Map();
   for(const t of c.t){const u0=(U[t*6]+U[t*6+2]+U[t*6+4])/3*1024,v0=(U[t*6+1]+U[t*6+3]+U[t*6+5])/3*1024,pl=u0>463&&v0>592;for(let e=0;e<3;e++){const i=t*3+e;let x=P[i*3],y=P[i*3+1],z=P[i*3+2];
     if(fr&&z>1.72&&y<.90)P[i*3+1]=y=.90-(.90-y)*.42;
     if(pl){U[i*2]=(10+((z-c.a[2])*66)%108)/1024;U[i*2+1]=(760+(1-Math.min(1,Math.max(0,(y-.6)/.75)))*108)/1024;const cc=g.attributes.color.array;cc[i*3]=2;cc[i*3+1]=2.15;cc[i*3+2]=2.4}
     if(!base&&Math.abs(x)>1.055){const a=Math.atan2(y-.55,z-zc),k=Math.round(a*180/PI/9),r=Math.hypot(y-.55,z-zc);const b=beira.get(k);if(!b||r<b.r)beira.set(k,{r,x,y,z,a})}}}
   if(base)continue;
   const L=[...beira.values()].sort((a,b)=>a.a-b.a);if(L.length>5){K.tubo(L.map(b=>[b.x+s*.003,b.y,b.z]),.0125,PF,PLAST,cheio()?L.length*2:L.length,cheio()?6:4,.5);
    for(let i=1;i<L.length-1;i++){const b=L[i];if(b.a<.25||b.a>PI-.12)continue;const R=b.r+.036,y=.55+Math.sin(b.a)*R,z=zc+Math.cos(b.a)*R,h=toca(c,y,z,s);if(h)K.paraf(h[0],y,z,h[1],.012,0)}}}
  // ---- 5. farol: caixa preta funda, quatro projetores com aro cromado e a régua de luz do dia
  for(const c of farol){const q=[];for(const t of c.t)for(let e=0;e<3;e++){const i=t*3+e;q.push([P[i*3],P[i*3+1],P[i*3+2]]);U[i*2]=60/1024;U[i*2+1]=(640+(i%5))/1024;const cc=g.attributes.color.array;cc[i*3]=cc[i*3+1]=cc[i*3+2]=.010}
   const s=c.a[0]>0?1:-1,fr=x=>{let m=-9;for(const p of q)if(Math.abs(p[0]-x)<.05)m=Math.max(m,p[2]);return m},mn=Math.min(Math.abs(c.a[0]),Math.abs(c.b[0])),mx=Math.max(Math.abs(c.a[0]),Math.abs(c.b[0])),alt=c.b[1]-c.a[1],R=Math.min(.0215,(mx-mn)*.094),yc=(c.a[1]+c.b[1])/2+(alt>.12?.02:.010),x0=mn+(mx-mn)*.16,x1=mn+(mx-mn)*.86,z0=fr(s*x0),z1=fr(s*x1),ry=s*Math.atan2(z0-z1,x1-x0);
   for(let i=0;i<4;i++){const t=i/3,x=s*(x0+.012+(x1-x0-.024)*t),z=z0+(z1-z0)*t+.008,y=yc;K.anel(R,.0042,x,y,z,CROMO,METAL,0,ry,PI*2,0,6,16);K.poe(domo(R*.95,.011),BR,LENTE,K.gira(x,y,z-.002,0,ry))}
   {const xm=s*(x0+x1)/2,z=(z0+z1)/2+.006;K.bloco((x1-x0)*1.10,.008,.010,xm,yc-R-.013,z+.002,BR,[318,814,4,4],ry)}
   // aba de cima, como sobrancelha
   {const xm=s*(x0+x1)/2,z=(z0+z1)/2+.006;K.bloco((x1-x0)*1.24,.008,.030,xm,yc+R+.011,z,PF,PLAST,ry)}}
  luzes(g,C,K,new Set([...farol,...sai]));
  if(base)monta(K);else grade(K,nome=='corpo3');const ma=[];for(let t=0;t<P.length/9;t++)if(!fora.has(t))ma.push(t);if(window.CONTA_)console.log('>',nome,cheio(),K.p.length/9|0,fora.size);return{K,ma}}
 // para-barro com um terço a menos, para não arrastar no chão
 const ABA={utv:[.56,.69,-1.78,-1.69],buggy:[.86,.73,-2.12,-1.99]};
 function outro(g,mod){const A=ABA[mod],P_=g.attributes.position.array;if(A)for(let i=0;i<P_.length;i+=3)if(P_[i+1]<A[0]&&Math.abs(P_[i])>A[1]&&P_[i+2]>A[2]&&P_[i+2]<A[3])P_[i+1]=A[0]-(A[0]-P_[i+1])*.66;
  const C=pecas(g),fora=new Set(),K=caixa(),n=g.attributes.position.count/3;manilhas(g,C,K,fora);luzes(g,C,K,fora);const ma=[];for(let t=0;t<n;t++)if(!fora.has(t))ma.push(t);return{K,ma}}
 Glb.no=function(mod,nome,c1,c2,vidro){const g=no0.call(Glb,mod,nome,c1,c2,vidro);if(!g||vidro||!/^(pickup|utv|buggy|quad|moto)$/.test(mod)||!/^(base|corpo\d?)$/.test(nome))return g;
  try{const{K,ma}=mod=='pickup'?prepara(g,nome):outro(g,mod),n0=ma.length*3,n1=K.p.length/3,o=new THREE.BufferGeometry();for(const[k,d]of[['position',K.p],['normal',K.nn],['color',K.c],['uv',K.u],['braco',null]]){const a=g.attributes[k];if(!a)continue;const s=a.itemSize,r=new Float32Array((n0+n1)*s);ma.forEach((t,i)=>r.set(a.array.subarray(t*3*s,(t+1)*3*s),i*3*s));if(d)r.set(d,n0*s);o.setAttribute(k,new THREE.BufferAttribute(r,s))}return o}catch(e){console.warn('frente',e);return no0.call(Glb,mod,nome,c1,c2,vidro)}}})();
