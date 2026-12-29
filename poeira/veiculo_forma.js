// Lataria arredondada: divide as chapas pintadas em quatro e curva pela normal (Phong tessellation), só no carro do jogador.
// Carregar depois de modelos3d.js e ANTES de liga_veiculo.js. Quem liga e desliga é veiculo_real.js, por window.VEIC.fina.
window.VEIC={fina:false,QUINA:.80};
(()=>{const no0=Glb.no,MOD={pickup:1,utv:1,buggy:1,moto:1,quad:1},memo={};
 // chapa pintada mora na parte de cima da imagem (cor1 e cor2)
 const PINT=592/1024;
 function plano(g){const P=g.attributes.position.array,U=g.attributes.uv.array,n=P.length/9,H=new Map(),W=new Int32Array(n*3),pos=[];
  for(let i=0;i<n*3;i++){const k=Math.round(P[i*3]*2500)+','+Math.round(P[i*3+1]*2500)+','+Math.round(P[i*3+2]*2500);let v=H.get(k);if(v===undefined){v=pos.length/3;H.set(k,v);pos.push(P[i*3],P[i*3+1],P[i*3+2])}W[i]=v}
  const nv=pos.length/3,pai=new Int32Array(nv).map((_,i)=>i),ac=i=>{while(pai[i]!=i)i=pai[i]=pai[pai[i]];return i};
  for(let t=0;t<n;t++){const a=ac(W[t*3]);pai[ac(W[t*3+1])]=a;pai[ac(W[t*3+2])]=ac(a)}
  // casca que tem pintura, com mais de 30 chapinhas: parafuso e adesivo ficam como estão
  const tem=new Map(),qt=new Map();for(let t=0;t<n;t++){const r=ac(W[t*3]);qt.set(r,(qt.get(r)||0)+1);const v=(U[t*6+1]+U[t*6+3]+U[t*6+5])/3;if(v<PINT)tem.set(r,(tem.get(r)||0)+1)}
  // chapa preta grande (para-lama, saia, para-choque) também entra; cano, grade, parafuso e estepe não
  const cx_=new Map();for(let i=0;i<n*3;i++){const r=ac(W[i]),q=W[i]*3;let c=cx_.get(r);if(!c)cx_.set(r,c=[9,9,9,-9,-9,-9,0]);for(let k=0;k<3;k++){c[k]=Math.min(c[k],pos[q+k]);c[k+3]=Math.max(c[k+3],pos[q+k])}if(U[i*2]<463/1024&&U[i*2+1]>=PINT&&U[i*2+1]<752/1024)c[6]++}
  const grande=r=>{const c=cx_.get(r),d=[c[3]-c[0],c[4]-c[1],c[5]-c[2]].sort((a,b)=>b-a);return c[6]>qt.get(r)*3*.6&&qt.get(r)>40&&d[0]>.45&&d[1]>.28&&d[2]>.12&&d[1]<d[0]*.70};
  const memoG=new Map(),usa=new Uint8Array(n);let m=0;for(let t=0;t<n;t++){const r=ac(W[t*3]);let u=memoG.get(r);if(u===undefined)memoG.set(r,u=(tem.get(r)||0)>30&&tem.get(r)>qt.get(r)*.35||grande(r));if(u){usa[t]=1;m++}}
  // normal de cada chapa e quinas
  const F=new Float32Array(n*3);for(let t=0;t<n;t++){const a=W[t*3]*3,b=W[t*3+1]*3,c=W[t*3+2]*3,x1=pos[b]-pos[a],y1=pos[b+1]-pos[a+1],z1=pos[b+2]-pos[a+2],x2=pos[c]-pos[a],y2=pos[c+1]-pos[a+1],z2=pos[c+2]-pos[a+2];F[t*3]=y1*z2-z1*y2;F[t*3+1]=z1*x2-x1*z2;F[t*3+2]=x1*y2-y1*x2}
  const dir=t=>{const l=Math.hypot(F[t*3],F[t*3+1],F[t*3+2])||1;return[F[t*3]/l,F[t*3+1]/l,F[t*3+2]/l]};
  const A=new Map(),ch=(a,b)=>a<b?a*nv+b:b*nv+a;for(let t=0;t<n;t++)if(usa[t])for(let e=0;e<3;e++){const k=ch(W[t*3+e],W[t*3+(e+1)%3]);const l=A.get(k);l?l.push(t):A.set(k,[t])}
  const lisa=new Map();for(const[k,l]of A){let s=0;if(l.length==2){const a=dir(l[0]),b=dir(l[1]);s=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]>VEIC.QUINA?1:0}lisa.set(k,s)}
  // normal suave por canto: soma as chapas em volta do ponto ligadas por aresta lisa
  const vt=Array.from({length:nv},()=>null);for(let t=0;t<n;t++)if(usa[t])for(let e=0;e<3;e++)(vt[W[t*3+e]]||(vt[W[t*3+e]]=[])).push(t);
  const N=new Float32Array(n*9);
  for(let v=0;v<nv;v++){const L=vt[v];if(!L)continue;const vis=new Map();for(const t0 of L){if(vis.has(t0))continue;const g_=[t0],f=[t0];vis.set(t0,1);while(f.length){const t=f.pop();for(let e=0;e<3;e++){const a=W[t*3+e],b=W[t*3+(e+1)%3];if(a!=v&&b!=v)continue;const k=ch(a,b);if(!lisa.get(k))continue;for(const q of A.get(k))if(!vis.has(q)){vis.set(q,1);g_.push(q);f.push(q)}}}
    let x=0,y=0,z=0;for(const t of g_){x+=F[t*3];y+=F[t*3+1];z+=F[t*3+2]}const l=Math.hypot(x,y,z)||1;for(const t of g_)for(let e=0;e<3;e++)if(W[t*3+e]==v){N[t*9+e*3]=x/l;N[t*9+e*3+1]=y/l;N[t*9+e*3+2]=z/l}}}
  // quina que segue em curva (beira do para-lama): também arredonda, pela conta dos quatro pontos
  const viz=new Map();for(const[k,s]of lisa)if(!s){const a=Math.floor(k/nv),b=k%nv;(viz.get(a)||viz.set(a,[]).get(a)).push(b);(viz.get(b)||viz.set(b,[]).get(b)).push(a)}
  const segue=(a,b)=>{let me=-1,mc=.82;for(const c of viz.get(a)||[]){if(c==b)continue;const v=liga_(a,b,c);if(v>mc){mc=v;me=c}}return me},liga_=(a,b,c)=>{const u=[0,1,2].map(i=>pos[a*3+i]-pos[c*3+i]),w=[0,1,2].map(i=>pos[b*3+i]-pos[a*3+i]),lu=Math.hypot(...u),lw=Math.hypot(...w);if(lu>lw*3||lw>lu*3)return-1;return(u[0]*w[0]+u[1]*w[1]+u[2]*w[2])/(lu*lw)};
  const beira=new Map();for(const[k,s]of lisa)if(!s){const a=Math.floor(k/nv),b=k%nv,c=segue(a,b),d=segue(b,a),m_=[0,1,2].map(i=>(pos[a*3+i]+pos[b*3+i])/2);if(c>=0&&d>=0)for(let i=0;i<3;i++)m_[i]=(9*(pos[a*3+i]+pos[b*3+i])-pos[c*3+i]-pos[d*3+i])/16;beira.set(k,m_)}
  return{n,m,usa,W,N,lisa,beira,ch,pos}}
 function divide(g,D){const K=Object.keys(g.attributes),n2=D.n+D.m*3,S={},O={};for(const k of K){S[k]=g.attributes[k];O[k]=new Float32Array(n2*3*S[k].itemSize)}
  let o=0;const{W,N,pos}=D,poe=(k,i,v)=>{const s=S[k].itemSize;for(let c=0;c<s;c++)O[k][i*s+c]=v[c]};
  for(let t=0;t<D.n;t++){if(!D.usa[t]){for(const k of K){const s=S[k].itemSize;O[k].set(S[k].array.subarray(t*3*s,(t+1)*3*s),o*3*s)}o++;continue}
   const v=[],mid=[];for(let e=0;e<3;e++){const q={};for(const k of K){const s=S[k].itemSize;q[k]=Array.from(S[k].array.subarray((t*3+e)*s,(t*3+e+1)*s))}const a=N[t*9+e*3],b=N[t*9+e*3+1],c=N[t*9+e*3+2];if(a*a+b*b+c*c>.5)q.normal=[a,b,c];v.push(q)}
   for(let e=0;e<3;e++){const a=v[e],b=v[(e+1)%3],q={};for(const k of K)q[k]=a[k].map((x,c)=>(x+b[k][c])/2);const key=D.ch(W[t*3+e],W[t*3+(e+1)%3]);
    if(D.lisa.get(key)){const M=q.position,pr=(p,nn)=>{const d=(M[0]-p[0])*nn[0]+(M[1]-p[1])*nn[1]+(M[2]-p[2])*nn[2];return[M[0]-d*nn[0],M[1]-d*nn[1],M[2]-d*nn[2]]};const A_=pr(a.position,a.normal),B_=pr(b.position,b.normal);q.position=M.map((x,c)=>x*.35+(A_[c]+B_[c])/2*.65)}
    else q.position=D.beira.get(key).slice();
    const l=Math.hypot(...q.normal)||1;q.normal=q.normal.map(x=>x/l);mid.push(q)}
   for(const T of[[v[0],mid[0],mid[2]],[mid[0],v[1],mid[1]],[mid[2],mid[1],v[2]],[mid[0],mid[1],mid[2]]]){for(let e=0;e<3;e++)for(const k of K)poe(k,o*3+e,T[e][k]);o++}}
  const r=new THREE.BufferGeometry();for(const k of K)r.setAttribute(k,new THREE.BufferAttribute(O[k],S[k].itemSize));return r}
 // carro dos outros: só a normal suave, sem peça a mais
 function alisa(g,D){const q=g.attributes.normal.array;for(let t=0;t<D.n;t++)if(D.usa[t])for(let e=0;e<3;e++){const k=t*9+e*3,a=D.N[k],b=D.N[k+1],c=D.N[k+2];if(a*a+b*b+c*c>.5){q[k]=a;q[k+1]=b;q[k+2]=c}}return g}
 Glb.no=function(mod,nome,c1,c2,vidro){const g=no0.call(Glb,mod,nome,c1,c2,vidro);if(!g||vidro||!MOD[mod]||!/^(corpo|base|guidao|garfo)/.test(nome))return g;try{const k=mod+nome+(VEIC.fina?'f':''),D=memo[k]||(memo[k]=plano(g));if(!D.m)return g;return VEIC.fina?divide(g,D):alisa(g,D)}catch(e){console.warn('forma',mod,nome,e);return g}}})();
