// Chão vivo: areia que afunda e guarda o trilho, piçarra com costela e água com onda de verdade
const PRESSAO={moto:1.15,quad:.75,utv:.85,pickup:1.05,buggy:.95};
const costela=s=>sm(.55,1.25,sin(s*.017)+.55*sin(s*.041+1)); // trechos com costela de vaca (mesma conta no desenho do chão)
const Terra=(()=>{const N_=384,C=.11,LADO=N_*C,MX=.32,H=new Float32Array(N_*N_),W=new Float32Array(N_*N_),D=new Uint8Array(N_*N_*2);for(let i=0;i<N_*N_;i++)D[i*2]=128;
 const t=new THREE.DataTexture(D,N_,N_,THREE.RGFormat,THREE.UnsignedByteType);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;
 const M=a=>((a%N_)+N_)%N_,m2=N_/2;let cx_=null,cz_=0,sujo=false;const zera=i=>{H[i]=W[i]=0;D[i*2]=128;D[i*2+1]=0};
 const o={t,LADO,C,sulco:null,u:{tT:{value:t},uTc:{value:new THREE.Vector4(0,0,0,1)},uPoc:{value:new THREE.Vector4(0,0,-99,0)}},
  centra(x,z){const a=floor(x/C),b=floor(z/C);if(cx_===null||abs(a-cx_)>m2||abs(b-cz_)>m2){for(let i=0;i<N_*N_;i++)zera(i);cx_=a;cz_=b;sujo=true}
   const col=k=>{k=M(k);for(let j=0;j<N_;j++)zera(j*N_+k)},lin=k=>{k=M(k)*N_;for(let j=0;j<N_;j++)zera(k+j)};
   while(cx_<a){cx_++;col(cx_+m2-1);sujo=true}while(cx_>a){cx_--;col(cx_-m2);sujo=true}while(cz_<b){cz_++;lin(cz_+m2-1);sujo=true}while(cz_>b){cz_--;lin(cz_-m2);sujo=true}},
  dentro(x,z){return cx_!==null&&abs(x/C-cx_)<m2-6&&abs(z/C-cz_)<m2-6},
  em(x,z){return o.dentro(x,z)?H[M(floor(z/C))*N_+M(floor(x/C))]:0},
  // carimba a passada de um pneu: fundo do trilho, areia empurrada para a borda e umidade
  pisa(x,z,dx,dz,lg,fundo,borda,mol){if(!o.dentro(x,z))return;const R=lg*2.5,q=Math.ceil(R/C),a=floor(x/C),b=floor(z/C);
   for(let j=b-q;j<=b+q;j++)for(let i=a-q;i<=a+q;i++){const px=(i+.5)*C-x,pz=(j+.5)*C-z,al=px*dx+pz*dz;if(al>.12||al<-.12)continue;const l=abs(px*dz-pz*dx);if(l>R)continue;const k=M(j)*N_+M(i);
    if(l<lg){const f=-fundo*(1-.4*(l/lg)**4);if(f<H[k])H[k]=f;if(mol>W[k])W[k]=mol}else{const f=borda*sin(PI*(l-lg)/(R-lg))*(.6+.8*hs(i,j));if(H[k]>-.012&&f>H[k])H[k]=f}
    D[k*2]=clamp(128+H[k]/MX*127,0,255);D[k*2+1]=W[k]*255;sujo=true}},
  sobe(fina){o.u.uTc.value.set((cx_||0)*C,(cz_||0)*C,fina?1:0,1);if(sujo){t.needsUpdate=true;sujo=false}}};return o})();
// quanto cada roda afunda; devolve a altura a descontar e guarda aderência e arrasto da roda
const Mec_solo=(c,m,i,x,z,alt,v,dx,dz)=>{const o=c.so||(c.so={af:[0,0,0,0],cav:[0,0,0,0],pa:[],mu:[1,1,1,1],ag:[0,0,0,0],ex:[0,0,0,0],mole:[0,0,0,0],fo:0,A:null}),R=m.rodas[i],s=N.s,w=N.w,are=porTrecho(ARE,s),va=abs(v);
 if(!i){o.fo=0;o.A=null;if(N.d<9)for(const a of AREIOES)if(abs(s-a.s)<a.n){o.fo=1-sm(a.n*.6,a.n,abs(s-a.s));break}if(N.d<34)for(const a of AGUAS)if(!a.seco&&abs(s-a.s)<a.n&&(!a.mata||N.d<w+2.4)){o.A=a;break}}
 const fora=sm(w*.95,w+3.5,N.d),tr=Terra.sulco&&N.d<w*1.3?min(1,Terra.sulco(-N.u,s,w)):0,prof=o.A?max(0,o.A.y-alt):0,umi=o.A?1-sm(.05,.6,alt-o.A.y):0;
 const mole=are*clamp(max(o.fo,.8*fora)+.34*(1-.6*tr)+.3*(vn(x/7,z/7)-.5),.08,1)*(1-.7*umi),cg=clamp(c.carga??1,.3,1.8),toca=!c.to||c.to[i];
 const s0=mole*.19*PRESSAO[m.mod]*(c.murcho?.6:1)*cg**.7*mix(1,.36,sm(4,22,va))+(1-are)*(.006+.008*(1-tr))+(prof>0?.03:0);
 if(toca&&(c.pt||0)>1.5&&mole>.22&&R.z<0)o.cav[i]+=(c.murcho?.0016:.0052)*mole*(.35+sm(.5,.9,mole))*min(1.4,c.pt/5);o.cav[i]=min(c.murcho||c.semCova?.05:.24,o.cav[i]*(1-min(.2,va*.0045)));
 const pre=va>1.5?max(0,-Terra.em(x+dx*.5,z+dz*.5))*.9:0,tot=max(s0,pre+s0*.2)+o.cav[i];o.ex[i]=max(s0*.2,s0-pre)+o.cav[i];o.af[i]+=(tot-o.af[i])*min(1,.12+va*.02);o.ag[i]=prof;o.mole[i]=mole;const ba=o.A?.lama&&prof>0?min(1,prof/.12):0;o.lama=i?max(o.lama,ba):ba;o.ex[i]+=ba*(m.duas?mix(.3,mix(.12,.27,sm(8,16,va)),sm(1.2,4,va)):mix(.62,m.mod=='buggy'?mix(.095,.26,sm(8,16,va)):m.mod=='quad'?mix(.15,.34,sm(8,16,va)):mix(.215,.42,sm(8,16,va)),sm(1.9,3.7,va)));
 const fu_=c.fura?.[i]||c.furoR===i?1:0;if(fu_)o.ex[i]+=.045;o.mu[i]=(fu_?.7:1)*mix(mix(.88,1.05,tr)*(1-.13*costela(s)*(1-fora)),1-.1*mole,are)*(ba?mix(1,.6,ba):prof>.03?.8:1+.07*umi*are);
 if(toca){const p=o.pa[i],d=p?Math.hypot(x-p[0],z-p[1]):9;if(d>3)o.pa[i]=[x,z];else if(d>.09){const ex=(x-p[0])/d,ez=(z-p[1])/d,lg=(R.larg||(m.duas?.1:m.mod=='quad'?.15:.18)),n=Math.ceil(d/.13),fu=o.af[i],mol=max(umi>.4?umi*.8:0,(c.molh||0)*.9,are*.25*min(1,fu*8));if(prof<=.02||are<.5)for(let k=1;k<=n;k++)Terra.pisa(mix(p[0],x,k/n),mix(p[1],z,k/n),ex,ez,lg,fu,fu*mix(.25,.62,are),mol);p[0]=x;p[1]=z}}else o.pa[i]=null;
 return o.af[i]+fu_*.055};
// Travessia: onda calculada numa malha de 32 m, com espuma e barro levantado
const Onda=(()=>{const n=128,C=.25,U=new Float32Array(n*n),V=new Float32Array(n*n),F=new Float32Array(n*n),B=new Float32Array(n*n),K=new Uint8Array(n*n),D=new Uint8Array(n*n*4),t=new THREE.DataTexture(D,n,n);t.magFilter=t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;let A=null,x0=0,z0=0;
 const pinta=()=>{for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){const k=j*n+i;D[k*4]=clamp(128-(U[k+1]-U[k-1])*420,0,255);D[k*4+1]=clamp(128-(U[k+n]-U[k-n])*420,0,255);D[k*4+2]=min(255,F[k]*255);D[k*4+3]=min(255,B[k]*255)}t.needsUpdate=true};for(let i=0;i<n*n;i++){D[i*4]=D[i*4+1]=128}t.needsUpdate=true;
 const o={u:{tO:{value:t},uOc:{value:new THREE.Vector4(0,0,n*C,0)}},get A(){return A},
  liga(a){if(A===a)return;A=a;const q=a&&naPista(a.s);U.fill(0);V.fill(0);F.fill(0);B.fill(0);if(!a){o.u.uOc.value.w=0;return}x0=q.x-n*C/2;z0=q.z-n*C/2;o.u.uOc.value.set(q.x,q.z,n*C,1);for(let j=0;j<n;j+=2)for(let i=0;i<n;i+=2){const m=chao(x0+(i+1)*C,z0+(j+1)*C)<a.y?1:0;K[j*n+i]=K[j*n+i+1]=K[(j+1)*n+i]=K[(j+1)*n+i+1]=m}pinta()},
  golpe(x,z,f,esp,bar){if(!A)return;const a=(x-x0)/C,b=(z-z0)/C;for(let j=floor(b)-1;j<=floor(b)+2;j++)for(let i=floor(a)-1;i<=floor(a)+2;i++){if(i<2||j<2||i>n-3||j>n-3)continue;const k=j*n+i,g=exp(-((i-a)**2+(j-b)**2)*.6);if(!K[k])continue;U[k]=clamp(U[k]-f*g,-.16,.2);F[k]=min(1,F[k]+esp*g);B[k]=min(1,B[k]+bar*g)}},
  anda(dt){if(!A)return;const c2=.034;for(let r=0;r<2;r++){for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){const k=j*n+i;if(K[k])V[k]=(V[k]+(U[k-1]+U[k+1]+U[k-n]+U[k+n]-4*U[k])*c2)*.994}for(let k=0;k<n*n;k++)if(K[k])U[k]+=V[k]}const f=1-min(.5,dt*.85),b=1-dt*.07;for(let k=n;k<n*n-n;k++){F[k]*=f;B[k]=(B[k]*.96+(B[k-1]+B[k+1]+B[k-n]+B[k+n])*.01)*b}pinta()}};return o})();
