// Imagens feitas fora do código. Para ligar uma imagem, ponha o arquivo na pasta arte/ e o nome aqui.
// O que não estiver na lista continua com o desenho feito por código.
const ARTE={
 picarra:'arte/picarra.webp', picarra_r:'arte/picarra_r.webp',
 areia:'arte/areia.webp', areia_r:'arte/areia_r.webp',
 // folhagem:'arte/folhagem.webp', galho:'arte/galho.webp',
 // leque:'arte/leque.webp', capim:'arte/capim.webp', casca:'arte/casca.webp', serra:'arte/serra.webp',
 // capa:'arte/capa.webp', logo:'arte/logo.webp', medalhas:'arte/medalhas.webp'
};
const lousa=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:true})]};
const abreImg=u=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=u});
// tira o fundo liso quando a imagem não veio transparente e corta as sobras
function recorta(im){const[c,x]=lousa(im.width,im.height);x.drawImage(im,0,0);const W=c.width,H=c.height,d=x.getImageData(0,0,W,H),p=d.data,q=[8*W*4+32,(9*W-9)*4];
 if(q.every(i=>p[i+3]>250)){const k=[0,1,2].map(j=>q.reduce((s,i)=>s+p[i+j],0)/q.length);for(let i=0;i<p.length;i+=4){const e=Math.hypot(p[i]-k[0],p[i+1]-k[1],p[i+2]-k[2]);if(e<115){const a=sm(50,115,e);p[i+3]*=a;for(let j=0;j<3;j++)p[i+j]=clamp((p[i+j]-k[j]*(1-a))/max(a,.15),0,255)}}x.putImageData(d,0,0)}
 let a=W,b=H,e=0,f=0;for(let y=0;y<H;y+=2)for(let z=0;z<W;z+=2)if(p[(y*W+z)*4+3]>40){a=min(a,z);e=max(e,z);b=min(b,y);f=max(f,y)}return e>a?{c,x:a,y:b,w:e-a+2,h:f-b+2}:{c,x:0,y:0,w:W,h:H}}
function noAtlas(tiles,im,modo){const r=recorta(im),x=atlas.image.getContext('2d'),Q=512;for(const t of tiles){const X=(t%4)*Q,Y=(t/4|0)*Q;x.save();x.beginPath();x.rect(X+3,Y+3,Q-6,Q-6);x.clip();x.clearRect(X,Y,Q,Q);if(modo=='cheio')x.drawImage(im,X,Y,Q,Q);else{const k=min((Q-16)/r.w,(Q-12)/r.h)*(modo=='centro'?1:1),w=modo=='largo'?Q-10:r.w*k,h=r.h*k;x.drawImage(r.c,r.x,r.y,r.w,r.h,X+(Q-w)/2,modo=='centro'?Y+(Q-h)/2:Y+Q-h-1,w,h)}x.restore()}atlas.needsUpdate=true}
// foto de chão vira textura sem emenda, com cor, brilho e relevo
function chaoDe(im,relevo){const N=512,[c,x]=lousa(N,N);const l=min(im.width,im.height);x.drawImage(im,(im.width-l)/2,(im.height-l)/2,l,l,0,0,N,N);const a=x.getImageData(0,0,N,N).data,o=new Float32Array(N*N*3),m=[0,0,0];
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=sm(0,.2,min(i,N-1-i)/N)*sm(0,.2,min(j,N-1-j)/N),p=(j*N+i)*4,q=(((j+N/2)%N)*N+(i+N/2)%N)*4;for(let e=0;e<3;e++){const v=a[p+e]*k+a[q+e]*(1-k);o[(j*N+i)*3+e]=v;m[e]+=v}}
 const s=m.map(v=>v/(N*N)),g=(s[0]+s[1]+s[2])/3,cor=new Uint8Array(N*N*4),lu=(i,j)=>{const k=(((j+N)%N)*N+(i+N)%N)*3;return(o[k]*.4+o[k+1]*.45+o[k+2]*.15)/g};for(let i=0;i<N*N;i++){for(let e=0;e<3;e++)cor[i*4+e]=clamp(o[i*3+e]/s[e]*127.5,0,255);cor[i*4+3]=255}
 const T=new THREE.DataTexture(cor,N,N);T.wrapS=T.wrapT=THREE.RepeatWrapping;T.magFilter=THREE.LinearFilter;T.minFilter=THREE.LinearMipmapLinearFilter;T.generateMipmaps=true;T.anisotropy=8;T.needsUpdate=true;
 return[T,relevoTex(N,(u,v)=>{const i=Math.round(u*N),j=Math.round(v*N);return[(lu(i,j)*.5+(lu(i+1,j)+lu(i-1,j)+lu(i,j+1)+lu(i,j-1))*.125)*relevo,.86]})]}
let serraRef;const serraTexG=t=>serraRef=t;
async function carregaArte(TP){const I={},im_=Promise.all(Object.entries(ARTE).map(async([k,u])=>{I[k]=await abreImg(u)}));if(TP)await Promise.race([Glb.carrega(TP),new Promise(r=>setTimeout(r,25000))]);await Promise.race([im_,new Promise(r=>setTimeout(r,9000))]);const tenta=(k,f)=>{if(I[k])try{f(I[k])}catch(e){console.warn('arte',k,e)}};
 // chão: cor original + mapa de relevo; a cor média é medida na própria imagem
 const media=im=>{const[c,x]=lousa(32,32);x.drawImage(im,0,0,32,32);const d=x.getImageData(0,0,32,32).data,m=[0,0,0],C=new THREE.Color();for(let k=0;k<d.length;k+=4){C.setRGB(d[k]/255,d[k+1]/255,d[k+2]/255,THREE.SRGBColorSpace);m[0]+=C.r;m[1]+=C.g;m[2]+=C.b}return m.map(v=>v/1024)},tch=(i,cor)=>{const x=new THREE.Texture(i);x.wrapS=x.wrapT=THREE.RepeatWrapping;x.flipY=false;x.generateMipmaps=true;x.minFilter=THREE.LinearMipmapLinearFilter;x.anisotropy=8;if(cor)x.colorSpace=THREE.SRGBColorSpace;x.needsUpdate=true;return x};
 if(I.picarra&&I.picarra_r){uSolo.tCP.value=tch(I.picarra,1);uSolo.tP.value=tch(I.picarra_r);uSolo.mP.value.set(...media(I.picarra));uSolo.uFoto.value=1}else uSolo.tP.value=texPedra_();
 if(I.areia&&I.areia_r){uSolo.tCS.value=tch(I.areia,1);uSolo.tS.value=tch(I.areia_r);uSolo.mS.value.set(...media(I.areia));uSolo.uFotoS.value=1}else uSolo.tS.value=texAreia_();
 tenta('folhagem',i=>noAtlas([1,11],i,'centro'));tenta('galho',i=>noAtlas([3],i,'pe'));tenta('leque',i=>noAtlas([4],i,'pe'));tenta('capim',i=>noAtlas([5],i,'largo'));tenta('casca',i=>noAtlas([0],i,'cheio'));
 tenta('serra',i=>{const r=recorta(i),t=serraRef,c=t.image,x=c.getContext('2d'),n=2,w=c.width/(n*2),h=min(c.height,w*r.h/r.w);x.clearRect(0,0,c.width,c.height);for(let k=0;k<n*2;k++){x.save();x.translate(k*w+(k%2?w:0),0);x.scale(k%2?-1:1,1);x.drawImage(r.c,r.x,r.y,r.w,r.h,0,c.height-h,w+1,h);x.restore()}t.needsUpdate=true});
 tenta('capa',i=>{document.documentElement.style.setProperty('--capa',`url("${ARTE.capa}")`);document.body.classList.add('comcapa')});
 tenta('logo',i=>{const r=recorta(i),[c,x]=lousa(r.w,r.h);x.drawImage(r.c,-r.x,-r.y);for(const h of document.querySelectorAll('#inicio h1')){h.setAttribute('aria-label','Sertão Bruto Rally');c.className='logoimg';h.replaceChildren(c)}});
 tenta('medalhas',i=>{const r=recorta(i),w=r.w/3;window.MEDALHAS={};['Ouro','Prata','Bronze'].forEach((m,k)=>{const[c,x]=lousa(160,160),e=min(160/w,160/r.h);x.drawImage(r.c,r.x+k*w,r.y,w,r.h,80-w*e/2,80-r.h*e/2,w*e,r.h*e);MEDALHAS[m]=c})})}
