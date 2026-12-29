// Peças básicas, máquinas, gente, casas e plantas (tudo desenhado por código)
const V3=THREE.Vector3,M4=new THREE.Matrix4(),COR=new THREE.Color();
const TELHA=new Set(['#a8492b','#983f24','#a5583a','#93492f']);
function telhado(w,l){const n=Math.round(w/.21),p=[],ix=[];for(let j=0;j<=6;j++)for(let i=0;i<=n*4;i++){const x=(i/(n*4)-.5)*w,y=Math.abs(Math.sin(i/4*Math.PI))*.075+(j%2)*.022;p.push(x,y,(j/6-.5)*l)}const K=n*4+1;for(let j=0;j<6;j++)for(let i=0;i<K-1;i++){const a=j*K+i;ix.push(a,a+K,a+1,a+1,a+K,a+K+1)}const b=p.length/3;for(const[x,z]of[[-w/2,-l/2],[w/2,-l/2],[w/2,l/2],[-w/2,l/2]])p.push(x,-.03,z);ix.push(b,b+1,b+2,b,b+2,b+3);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g}
function peca(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,braco=0){if(g.type=='BoxGeometry'&&TELHA.has(c)&&g.parameters.height<=.2&&g.parameters.width>1.5)g=telhado(g.parameters.width,g.parameters.depth);g=g.index?g.toNonIndexed():g;g.applyMatrix4(new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new V3(1,1,1)));
 const n=g.attributes.position.count,a=new Float32Array(n*3),b=new Float32Array(n);COR.set(c);for(let i=0;i<n;i++){a[i*3]=COR.r;a[i*3+1]=COR.g;a[i*3+2]=COR.b;b[i]=braco}
 g.setAttribute('color',new THREE.BufferAttribute(a,3));g.setAttribute('braco',new THREE.BufferAttribute(b,1));return g}
const cx=(w,h,d,c,x,y,z,rx,ry,rz,b)=>peca(new THREE.BoxGeometry(w,h,d),c,x,y,z,rx,ry,rz,b);
const cil=(r1,r2,h,c,x,y,z,rx,ry,rz,n=10)=>peca(new THREE.CylinderGeometry(r1,r2,h,n),c,x,y,z,rx,ry,rz);
const bola=(r,c,x,y,z,n=10)=>peca(new THREE.SphereGeometry(r,n,Math.max(6,n*.7|0)),c,x,y,z);
function tubo(a,b,r,c){const A=new V3(...a),B=new V3(...b),d=B.clone().sub(A),g=new THREE.CylinderGeometry(r,r,d.length(),6).toNonIndexed();
 g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),d.normalize()));A.add(B).multiplyScalar(.5);return peca(g,c,A.x,A.y,A.z)}
// perfil lateral [z,y] puxado na largura
function perfil(pts,w,c,x=0,bev=.05){let s;if(pts instanceof THREE.Shape)s=pts;else{s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]))}
 const g=new THREE.ExtrudeGeometry(s,{depth:w-bev*2,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:2,curveSegments:10});g.translate(0,0,bev);g.rotateY(-PI/2);g.translate(w/2+x,0,0);g.deleteAttribute('uv');return peca(g,c)}
function junta(ps){let n=0;ps.forEach(p=>n+=p.attributes.position.count);const o=new THREE.BufferGeometry();for(const[k,t]of[['position',3],['normal',3],['color',3],['braco',1]]){const a=new Float32Array(n*t);let i=0;for(const p of ps){a.set(p.attributes[k].array,i);i+=p.attributes[k].array.length}o.setAttribute(k,new THREE.BufferAttribute(a,t))}o.computeBoundingSphere();return o}
const PRETO='#15171b',CINZA='#4a4e55',ACO='#9aa0a8',VIDRO='#1d2a36',PELE=['#8a5a3c','#6d4129','#b07a55','#54301f'];
const matCarro=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.04,envMapIntensity:.42}),matFosco=new THREE.MeshLambertMaterial({vertexColors:true});

function roda(r,w,cor='#c9ccd1',cravo=18){const p=[cil(r,r,w,PRETO,0,0,0,0,0,PI/2,22),cil(r*.6,r*.6,w+.03,cor,0,0,0,0,0,PI/2,14),cil(r*.42,r*.42,w+.05,'#2b2e34',0,0,0,0,0,PI/2,10),cil(r*.14,r*.14,w+.08,cor,0,0,0,0,0,PI/2,8)];
 for(let i=0;i<cravo;i++){const a=i/cravo*2*PI;p.push(cx(w*.96,r*.09,r*.17,'#26282d',0,cos(a)*r,sin(a)*r,a,0,0))}
 for(let i=0;i<6;i++){const a=i/6*2*PI;p.push(cx(w+.05,r*.5,r*.11,cor,0,cos(a)*r*.3,sin(a)*r*.3,a,0,0))}return junta(p)}
function rodaMoto(r,w){const p=[];const t=new THREE.TorusGeometry(r-.06,.065,8,26);t.rotateY(PI/2);p.push(peca(t,PRETO));const f=new THREE.TorusGeometry(r-.13,.02,6,22);f.rotateY(PI/2);p.push(peca(f,'#d8a72c'));
 for(let i=0;i<9;i++){const a=i/9*PI;p.push(tubo([0,cos(a)*(r-.13),sin(a)*(r-.13)],[0,-cos(a)*(r-.13),-sin(a)*(r-.13)],.007,ACO))}
 for(let i=0;i<22;i++){const a=i/22*2*PI;p.push(cx(.1,.03,.05,'#24262b',0,cos(a)*r,sin(a)*r,a,0,0))}p.push(cil(.06,.06,.14,CINZA,0,0,0,0,0,PI/2));return junta(p)}
function capacete(p,x,y,z,c1,c2){p.push(bola(.165,c1,x,y,z,14),cx(.25,.1,.12,VIDRO,x,y+.01,z+.11),cx(.22,.09,.1,c2,x,y-.1,z+.13),cx(.24,.03,.16,c2,x,y+.12,z+.16,-.25))}
function pilotoMoto(p,c1,c2,sy,sz,gy,gz,gl,py,pz,pl){ // sentado: assento, guidão, pedaleira
 p.push(perfil([[sz-.17,sy],[sz+.12,sy-.02],[sz+.42,sy+.5],[sz+.22,sy+.62],[sz-.02,sy+.42]],.36,c1,0,.07));p.push(cx(.3,.34,.13,c2,0,sy+.36,sz-.02,.5));
 capacete(p,0,sy+.82,sz+.44,c1,c2);
 for(const l of[-1,1]){const om=[l*.2,sy+.54,sz+.3],co=[l*(gl*.95+.08),sy+.3,sz+.42],ma=[l*gl,gy,gz];p.push(tubo(om,co,.062,c1),tubo(co,ma,.052,c2),bola(.06,PRETO,...ma,8));
  const q=[l*.12,sy+.02,sz],j=[l*(pl+.03),sy-.03,sz+.42],pe=[l*pl,py+.08,pz];p.push(tubo(q,j,.088,c1),bola(.085,c2,...j,8),tubo(j,pe,.068,PRETO),cx(.1,.1,.28,'#2a2d33',l*pl,py+.03,pz+.06))}}

function mMoto(c1,c2){const p=[];
 p.push(perfil([[-.2,.42],[.32,.36],[.4,.62],[.28,.92],[-.15,.9],[-.28,.66]],.2,CINZA,0,.03),cil(.12,.12,.3,ACO,0,.5,.02,0,0,PI/2),cx(.24,.06,.6,'#33363c',0,.33,.08));
 p.push(perfil([[-.25,.86],[.52,.8],[.6,1.05],[.42,1.2],[.05,1.1],[-.3,1.02]],.32,c1,0,.06));
 p.push(perfil([[-.85,1.02],[.12,1.0],[.14,1.08],[-.3,1.1],[-.9,1.13]],.22,PRETO,0,.03));
 p.push(perfil([[-1.12,1.12],[-.45,.82],[-.3,.98],[-1.1,1.18]],.2,c2,0,.03));
 p.push(perfil([[.55,1.0],[.86,1.12],[.74,1.52],[.58,1.42]],.26,c1,0,.05),perfil([[.62,1.4],[.74,1.44],[.66,1.68],[.6,1.66]],.2,VIDRO,0,.02),cx(.17,.12,.05,'#fff7d8',0,1.24,.86,-.3));
 p.push(perfil([[.42,.92],[1.12,.84],[1.18,.88],[.6,1.02]],.15,c2,0,.02));
 for(const l of[-1,1])p.push(tubo([l*.1,1.22,.58],[l*.1,.36,.86],.032,'#d8a72c'),tubo([l*.09,.36,-.72],[l*.09,.5,-.1],.03,ACO),cx(.02,.3,.42,c2,l*.19,.88,.3,.2));
 p.push(tubo([.17,.62,-.05],[.17,.95,-.7],.05,ACO),tubo([-.4,1.27,.45],[.4,1.27,.45],.02,PRETO));
 pilotoMoto(p,c1,c2,1.1,-.26,1.29,.44,.4,.38,.02,.22);
 return{corpo:junta(p),r:roda=>rodaMoto(.35,.1),rodas:[[0,.35,.88,1],[0,.35,-.74,0]],placas:[[.17,.62,1.0,.0,.3,0],[-.17,.62,1.0,.0,.3,0]],nums:[[0,1.33,.9,0,-.32,.2],[.215,.98,-.42,PI/2,0,.2],[-.215,.98,-.42,-PI/2,0,.2]],h:1.9}}
function mQuad(c1,c2){const p=[];
 p.push(perfil([[-.65,.4],[.6,.38],[.7,.6],[.35,.8],[-.6,.78]],.36,CINZA,0,.04),perfil([[-.2,.74],[.55,.68],[.72,.86],[.3,1.02],[-.2,.92]],.34,c1,0,.06),perfil([[-.72,.86],[.02,.86],[0,.96],[-.76,.98]],.3,PRETO,0,.03));
 p.push(perfil([[.5,.7],[1.08,.6],[1.12,.72],[.72,1.0],[.5,.95]],.32,c1,0,.05),cx(.36,.07,.08,PRETO,0,.42,1.12),tubo([-.2,.42,1.12],[-.2,.72,1.02],.02,ACO),tubo([.2,.42,1.12],[.2,.72,1.02],.02,ACO));
 for(const l of[-1,1]){p.push(perfil([[.35,.74],[1.12,.7],[1.02,.92],[.62,.98]],.36,c2,l*.44,.03),perfil([[-1.12,.8],[-.3,.7],[-.42,.95],[-1.02,1.0]],.4,c1,l*.44,.03));
  p.push(tubo([l*.16,.45,.6],[l*.5,.33,.72],.025,ACO),tubo([l*.16,.6,.5],[l*.5,.36,.72],.03,'#d81f26'),tubo([l*.12,.45,-.5],[l*.48,.33,-.62],.035,ACO),cx(.1,.09,.04,'#fff7d8',l*.12,.82,1.05,-.4),tubo([l*.3,.32,-.25],[l*.3,.32,.35],.03,PRETO))}
 p.push(tubo([0,.8,.55],[0,1.15,.38],.03,PRETO),tubo([-.38,1.17,.35],[.38,1.17,.35],.02,PRETO));
 pilotoMoto(p,c1,c2,.98,-.28,1.19,.34,.38,.36,.1,.27);
 return{corpo:junta(p),r:()=>roda(.31,.24,'#8d9299',14),rodas:[[.56,.31,.72,1],[-.56,.31,.72,1],[.56,.31,-.64,0],[-.56,.31,-.64,0]],nums:[[0,.86,1.12,0,-.75,.22],[.655,.9,-.7,PI/2,0,.2],[-.655,.9,-.7,-PI/2,0,.2]],h:1.8}}
function mUtv(c1,c2){const p=[],t=(a,b,r=.032)=>{p.push(tubo(a,b,r,PRETO),tubo([-a[0],a[1],a[2]],[-b[0],b[1],b[2]],r,PRETO))};
 p.push(perfil([[-1.35,.42],[1.25,.4],[1.45,.62],[1.2,.8],[.3,.72],[-1.35,.75]],1.0,'#2a2d33',0,.05));
 p.push(perfil([[.55,.62],[1.55,.55],[1.72,.72],[1.45,.93],[.72,1.12],[.5,1.0]],1.12,c1,0,.09),perfil([[.75,1.08],[1.5,.9],[1.52,.94],[.78,1.15]],.5,c2,0,.02));
 for(const l of[-1,1]){p.push(perfil([[-.5,.5],[.62,.5],[.6,1.0],[.1,.92],[-.42,1.02]],.08,c1,l*.66,.03),perfil([[-.44,.62],[.5,.6],[.3,.72],[-.42,.76]],.09,c2,l*.67,.02));
  p.push(perfil([[-1.5,.85],[-.5,.72],[-.52,1.08],[-1.45,1.16]],.34,c1,l*.56,.05),perfil([[.62,.95],[1.42,.86],[1.38,.96],[.7,1.12]],.32,c1,l*.7,.03));
  p.push(tubo([l*.4,.5,.95],[l*.78,.38,1.05],.035,ACO),tubo([l*.45,.95,.85],[l*.76,.42,1.05],.05,'#e8c22a'),tubo([l*.4,.5,-.5],[l*.78,.4,-1.1],.05,CINZA),tubo([l*.5,1.05,-.9],[l*.74,.42,-1.1],.05,'#e8c22a'),cx(.2,.1,.05,'#fff7d8',l*.38,.86,1.52,-.4));
  p.push(cx(.4,.62,.14,'#33363d',l*.3,.98,-.42,-.15),cx(.4,.12,.45,'#33363d',l*.3,.68,-.18),cx(.34,.44,.22,l>0?c2:'#3b3f47',l*.3,1.0,-.28,-.1));capacete(p,l*.3,1.38,-.22,c1,c2);p.push(tubo([l*.18,1.1,-.2],[l*.2,1.02,.3],.05,c2))}
 t([.6,1.0,.62],[.56,1.62,.1]);t([.56,1.62,.1],[.55,1.66,-.6]);t([.55,1.66,-.6],[.6,1.0,-1.1]);t([.55,1.66,-.6],[.62,.95,-.5]);t([.6,.9,.6],[.62,1.0,-.5],.025);t([0,1.64,.1],[.56,1.62,.1]);t([0,1.66,-.6],[.55,1.66,-.6]);
 p.push(perfil([[-.68,1.66],[.12,1.63],[.16,1.67],[-.7,1.72]],1.14,c1,0,.02),cx(.8,.07,.08,'#fff7d8',0,1.74,.13),cx(.7,.35,.5,CINZA,0,.95,-1.1),tubo([.2,.85,-1.35],[.2,.95,-1.62],.07,ACO));
 {const g=roda(.34,.24,c2,12);g.applyMatrix4(new THREE.Matrix4().compose(new V3(0,1.32,-1.12),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,PI/2)),new V3(1,1,1)));p.push(g)}
 return{corpo:junta(p),r:()=>roda(.39,.27,c2,16),rodas:[[.8,.39,1.06,1],[-.8,.39,1.06,1],[.8,.39,-1.12,0],[-.8,.39,-1.12,0]],nums:[[.725,.78,.05,PI/2,0,.36],[-.725,.78,.05,-PI/2,0,.36],[0,1.735,-.32,PI,-PI/2,.42],[0,.98,-1.38,PI,0,.26]],h:1.85}}
function corpoCarro(z1,z2,yb,r,alto){const s=new THREE.Shape();s.moveTo(alto[0][0],yb);s.lineTo(z2-r,yb);s.absarc(z2,yb-.1,r,PI,0,true);s.lineTo(z1-r,yb);s.absarc(z1,yb-.1,r,PI,0,true);s.lineTo(alto[alto.length-1][0],yb);for(let i=alto.length-1;i>=0;i--)s.lineTo(...alto[i]);return s}
function mPickup(c1,c2){const p=[];
 p.push(perfil(corpoCarro(1.42,-1.42,.62,.56,[[-2.25,.85],[-2.28,1.32],[-.95,1.34],[.95,1.32],[1.95,1.2],[2.2,1.02],[2.22,.72]]),1.8,c1,0,.07));
 p.push(perfil([[1.02,1.28],[.42,1.78],[-.72,1.8],[-1.02,1.3]],1.5,VIDRO,0,.05),perfil([[.44,1.77],[.4,1.85],[-.72,1.88],[-.78,1.79]],1.54,c1,0,.03));
 for(const l of[-1,1]){p.push(tubo([l*.77,1.32,1.02],[l*.74,1.8,.42],.045,c1),tubo([l*.77,1.32,-1.02],[l*.74,1.8,-.74],.06,c1),cx(.05,.5,.09,c1,l*.76,1.55,-.12),
  cx(.04,.16,2.9,c2,l*.895,1.08,-.1,.03),cx(.04,.07,2.2,c2,l*.897,.86,0),cx(.14,.1,.18,PRETO,l*.93,1.42,.75),
  cx(.32,.15,.06,'#fff9e2',l*.62,1.04,2.2,-.15),cx(.12,.2,.05,'#d3222b',l*.8,1.15,-2.31),cx(.3,.34,.03,PRETO,l*.8,.5,-2.02));
  for(const z of[1.42,-1.42]){const t=new THREE.TorusGeometry(.6,.075,6,14,PI);t.rotateY(PI/2);t.scale(1.9,1,1);p.push(peca(t,'#23262c',l*.9,.52,z))}}
 p.push(cx(1.3,.26,.08,PRETO,0,.95,2.2),cx(1.5,.16,.2,'#30343b',0,.66,2.2),perfil([[2.0,.5],[2.26,.62],[2.2,.72],[1.9,.6]],1.5,ACO,0,.01));
 p.push(perfil([[1.75,1.24],[1.05,1.33],[1.0,1.36],[1.7,1.29]],.8,c2,0,.01),perfil([[.25,1.86],[-.35,1.88],[-.35,2.06],[.15,2.0]],.42,PRETO,0,.03),cx(1.2,.1,.08,'#30343b',0,1.92,.42));
 for(let i=-2;i<3;i++)p.push(cx(.17,.1,.05,'#fff9e2',i*.22,1.94,.48));
 p.push(cx(1.5,.06,1.15,'#24272c',0,1.33,-1.66));for(const l of[-1,1]){const g=roda(.4,.26,'#6d7178',12);g.applyMatrix4(new THREE.Matrix4().compose(new V3(l*.4,1.44,-1.68),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,PI/2)),new V3(.92,.92,.92)));p.push(g)}
 p.push(tubo([.5,1.75,-.8],[.5,2.35,-.95],.012,PRETO),cx(1.66,.4,.05,c2,0,1.06,-2.33),cx(1.5,.05,.06,PRETO,0,.83,-2.33),cx(1.7,.17,.16,'#30343b',0,.62,-2.28),cx(1.2,.3,.05,PRETO,0,1.56,-.93,.5),tubo([-.45,.52,-2.1],[-.45,.5,-2.4],.06,ACO),tubo([.75,1.35,-1.05],[.75,1.62,-2.0],.035,PRETO),tubo([-.75,1.35,-1.05],[-.75,1.62,-2.0],.035,PRETO),tubo([-.75,1.62,-2.0],[.75,1.62,-2.0],.035,PRETO));
 for(const l of[-1,1])p.push(cx(.16,.34,.06,'#ff3b30',l*.78,1.12,-2.35),cx(.16,.09,.065,'#ffb52e',l*.78,.9,-2.35));
 return{corpo:junta(p),r:()=>roda(.47,.31,c2=='#ffffff'?'#d9dbdf':c2,20),rodas:[[.83,.47,1.42,1],[-.83,.47,1.42,1],[.83,.47,-1.42,0],[-.83,.47,-1.42,0]],nums:[[.93,1.0,.2,PI/2,0,.46],[-.93,1.0,.2,-PI/2,0,.46],[0,1.915,-.55,PI,-PI/2,.4],[0,1.06,-2.37,PI,0,.36]],h:2}}
function mBuggy(c1,c2){const p=[];
 p.push(perfil(corpoCarro(1.5,-1.38,.6,.58,[[-1.95,.9],[-2.02,1.2],[-.9,1.32],[.7,1.2],[1.6,1.02],[2.05,.82],[2.1,.66]]),1.5,c1,0,.1));
 p.push(perfil([[1.08,1.12],[.4,1.68],[-.45,1.7],[-.75,1.25]],1.26,VIDRO,0,.07),perfil([[.42,1.68],[.36,1.76],[-.48,1.79],[-.9,1.5],[-.8,1.42],[-.5,1.7]],1.3,c1,0,.03));
 for(const l of[-1,1]){p.push(perfil([[.85,.98],[2.05,.86],[1.95,1.0],[1.5,1.16],[.95,1.16]],.42,c1,l*.72,.05),perfil([[-1.95,1.05],[-.8,1.02],[-.95,1.3],[-1.8,1.3]],.44,c1,l*.72,.05),cx(.04,.16,1.7,c2,l*.76,.95,-.05,.04),
  tubo([l*.6,1.72,-.5],[l*.55,1.28,-1.7],.045,PRETO),cx(.3,.12,.06,'#fff9e2',l*.45,.92,2.06,-.3),tubo([l*.45,.55,1.4],[l*.85,.5,1.5],.05,ACO),tubo([l*.5,1.1,1.25],[l*.82,.55,1.5],.055,'#e8c22a'),tubo([l*.5,1.2,-1.2],[l*.82,.55,-1.38],.055,'#e8c22a'),cx(.1,.2,.05,'#d3222b',l*.7,1.12,-2.06),cx(.22,.3,.5,PRETO,l*.62,1.42,-.6))}
 p.push(cx(.9,.4,.8,'#3a3e45',0,1.25,-1.4),cx(1.0,.06,.3,c2,0,1.62,-1.75),perfil([[1.75,1.02],[1.0,1.16],[1.0,1.2],[1.7,1.08]],.5,c2,0,.01));
 p.push(cx(1.3,.36,.06,c2,0,1.02,-2.13),cx(1.4,.14,.14,'#30343b',0,.66,-2.08),tubo([-.35,.6,-2],[-.35,.58,-2.3],.06,ACO),tubo([.35,.6,-2],[.35,.58,-2.3],.06,ACO));for(let i=0;i<4;i++)p.push(cx(1.2,.03,.05,'#2b2e34',0,1.24+i*.05,-2.1));for(let i=-1;i<2;i++)p.push(cx(.2,.1,.06,'#fff9e2',i*.26,1.82,.36));{const g=roda(.42,.26,'#6d7178',12);g.rotateZ(PI/2);g.translate(0,1.55,-1.35);p.push(g)}
 return{corpo:junta(p),r:()=>roda(.5,.33,c2,20),rodas:[[.88,.5,1.5,1],[-.88,.5,1.5,1],[.88,.5,-1.38,0],[-.88,.5,-1.38,0]],nums:[[.785,1.0,-.1,PI/2,0,.4],[-.785,1.0,-.1,-PI/2,0,.4],[0,1.825,-.12,PI,-PI/2,.38],[0,1.02,-2.19,PI,0,.27]],h:1.85}}
const MODELO={moto:mMoto,quad:mQuad,utv:mUtv,pickup:mPickup,buggy:mBuggy};
function tela(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
var maquina=function(p){const m=MODELO[p.mod](p.c1,p.c2),g=new THREE.Group(),corpo=new THREE.Group();g.add(corpo);const b=new THREE.Mesh(m.corpo,matCarro);b.castShadow=true;corpo.add(b);
 const tx=tela(128,96,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);c.fillStyle='#e5402a';c.fillRect(0,h-12,w,12);c.fillStyle='#111';c.font='800 66px "Barlow Condensed",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(p.num,w/2,h/2-4)}),mt=new THREE.MeshLambertMaterial({map:tx});
 for(const n of m.nums){const q=new THREE.Mesh(new THREE.PlaneGeometry(n[5]*1.33,n[5]),mt);q.position.set(n[0],n[1],n[2]);q.rotation.order='YXZ';q.rotation.set(n[4],n[3],0);corpo.add(q)}
 const rg=m.r(),rodas=m.rodas.map(r=>{const e=new THREE.Group(),w=new THREE.Mesh(rg,matFosco);w.castShadow=true;e.position.set(r[0],r[1],r[2]);e.add(w);g.add(e);return{e,w,y:r[1],dir:r[3],raio:r[1],z:r[2],x:r[0]}});
 return{g,corpo,rodas,h:m.h,duas:p.mod=='moto'}}

// ---------- Gente ----------
function pessoa(i){const pele=PELE[i%4],cam=['#e23b2e','#f2c230','#2f7fd0','#f4f2ec','#2aa35a','#ef7fae','#ff8a2b','#6b4fc0'][i],cal=['#2c3a55','#3b3b3f','#6b5136','#33507a'][i%4],p=[],k=i==5||i==3?.82:1,s=i==1||i==5;
 if(s)p.push(cil(.13,.3,.62,cam,0,.62,0),cil(.055,.05,.4,pele,.09,.2,0),cil(.055,.05,.4,pele,-.09,.2,0));else p.push(cx(.15,.8,.17,cal,.1,.42,0),cx(.15,.8,.17,cal,-.1,.42,0));
 p.push(cx(.4,.56,.24,cam,0,1.09,0),cil(.06,.06,.1,pele,0,1.41,0),bola(.14,pele,0,1.56,0,9));
 if(i%3==0)p.push(cil(.15,.15,.09,cam=='#f4f2ec'?'#2f7fd0':'#f4f2ec',0,1.66,0),cx(.2,.03,.16,'#f4f2ec',0,1.63,.17));else if(i==4||i==7)p.push(cil(.29,.3,.03,'#c99b55',0,1.64,0,0,0,0,12),cil(.13,.16,.13,'#c99b55',0,1.71,0));else p.push(bola(.148,'#1b1310',0,1.6,-.025,9));
 // braço erguido acenando + outro com celular ou na cintura
 p.push(cx(.11,.5,.12,cam,.27,1.12,0,0,0,.14),peca(new THREE.BoxGeometry(.1,.56,.1),pele,-.33,1.6,0,0,0,.35,1),peca(new THREE.SphereGeometry(.07,6,5),pele,-.44,1.9,0,0,0,0,1));
 if(i%2)p.push(tubo([.26,1.3,.05],[.16,1.45,.36],.05,pele),cx(.1,.16,.02,'#101114',.14,1.54,.4));
 const g=junta(p);if(k!=1)g.scale(k,k,k);return g}
const matGente=new THREE.MeshLambertMaterial({vertexColors:true});const uT={value:0};
matGente.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader='uniform float uT;attribute float braco;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 float fa=instanceMatrix[3].x*3.1+instanceMatrix[3].z*1.7;float pu=max(0.,sin(uT*7.+fa));transformed.y+=pu*pu*.16*step(.35,fract(fa*.37));
 if(braco>.5){vec2 q=transformed.xy-vec2(-.24,1.34);float a=sin(uT*9.+fa)*.38;transformed.xy=vec2(-.24,1.34)+vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a));}`)};

// ---------- Construções ----------
function casa(i){const c=['#e9c15a','#5fa8c4','#e58a6b','#f0ead9','#86b277','#d68fa8'][i],b='#f5efe0',te='#a8492b',por=['#2f6b8a','#8a3b24','#2f6b4a','#2b5fa0','#7a4a25','#33566e'][i],p=[],w=[7,8,6.4,9,7.4,6.6][i];
 p.push(cx(w,3,7,c,0,1.5,-3.5),cx(w+.04,.45,7.04,'#8d6a50',0,.22,-3.5));
 if(i%2==0)p.push(cx(w+.1,1.1,.3,c,0,3.4,-.1),cx(w+.3,.16,.42,b,0,4,-.1),cx(w+.3,.14,.4,b,0,2.95,-.08),peca(new THREE.BoxGeometry(w+.2,.16,7.4),te,0,3.35,-3.6,.12),cx(w*.34,.6,.32,c,0,4.25,-.1));
 else p.push(peca(new THREE.BoxGeometry(w+.7,.16,4.6),te,0,3.55,-1.45,.32),peca(new THREE.BoxGeometry(w+.7,.16,4.4),'#983f24',0,3.55,-5.6,-.32),cx(w,1.2,.2,c,0,3.4,-3.5));
 p.push(cx(1.05,2.15,.1,por,-w*.08,1.1,.03),cx(1.25,2.3,.06,b,-w*.08,1.15,.01));for(const x of[-w*.33,w*.26])p.push(cx(1.25,1.15,.06,b,x,1.7,.01),cx(1.02,.92,.1,por,x,1.7,.03),cx(.05,.92,.12,b,x,1.7,.04));
 p.push(cx(w+.2,.14,1.3,'#b9ad9a',0,.07,.6));if(i==3||i==1){for(const x of[-w/2+.2,0,w/2-.2])p.push(cil(.08,.08,2.7,b,x,1.4,2));p.push(peca(new THREE.BoxGeometry(w+.6,.12,2.6),te,0,2.95,1.05,.16))}
 if(i%3==0)p.push(cil(.5,.5,.12,ACO,w*.3,4.2,-4.6,1,0,0,14));p.push(cil(.55,.5,.9,'#3d7fc0',-w*.3,4.2,-5,0,0,0,12));return junta(p)}
function igreja(){const b='#f7f3ea',a='#3f7fb5',p=[cx(9,7,16,b,0,3.5,-8),perfil([[0,0],[0,.01],[.4,.01],[.4,0]],.1,b)];
 const s=new THREE.Shape();s.moveTo(-4.7,0);s.lineTo(4.7,0);s.lineTo(4.7,1);s.quadraticCurveTo(2.6,1.2,2.2,2.6);s.quadraticCurveTo(0,4.4,-2.2,2.6);s.quadraticCurveTo(-2.6,1.2,-4.7,1);const f=new THREE.ExtrudeGeometry(s,{depth:.5,bevelEnabled:false,curveSegments:10});f.deleteAttribute('uv');p.push(peca(f,b,0,7,-.3));
 p.push(cx(9.8,.35,.7,a,0,7,0),peca(new THREE.BoxGeometry(5.6,.2,16.4),'#a8492b',-2.4,8,-8.4,0,0,.42),peca(new THREE.BoxGeometry(5.6,.2,16.4),'#a8492b',2.4,8,-8.4,0,0,-.42));
 for(const x of[-5.7,5.7])p.push(cx(3,10.5,3,b,x,5.25,-1.4),cx(3.3,.3,3.3,a,x,7,-1.4),cx(3.3,.3,3.3,a,x,10.6,-1.4),cx(1.1,1.7,3.1,'#3b4a5a',x,8.9,-1.4),cil(.05,2.1,2.6,a,x,12,-1.4,0,PI/4,0,4),cx(.12,1.1,.12,b,x,13.7,-1.4),cx(.6,.12,.12,b,x,13.8,-1.4),cx(.9,1.5,.1,a,x,4.6,.12));
 p.push(cx(2,3.4,.15,'#6a3d1e',0,1.7,.28),cx(2.4,3.8,.1,a,0,1.9,.24),cil(.8,.8,.12,a,0,7.95+.5,.24,PI/2,0,0,16),cx(.16,1.6,.16,a,0,11.7,-.05),cx(.95,.16,.16,a,0,11.9,-.05));
 for(const x of[-2.8,2.8])p.push(cx(1.1,1.9,.1,a,x,4.4,.24));for(let i=0;i<3;i++)p.push(cx(12-i*1.4,.2,3-i*.8,'#cbbfa9',0,.1+i*.2,1.4-i*.4));return junta(p)}
function cisterna(){return junta([cil(1.7,1.7,1.3,'#f3efe6',0,.65,0,0,0,0,18),peca(new THREE.SphereGeometry(1.75,18,6,0,2*PI,0,PI/2.6),'#f8f5ee',0,.35,0),cx(.5,.1,.5,'#c94b2e',0,2.05,0)])}
function caixaDagua(){const p=[];for(const a of[-1.6,1.6])for(const b of[-1.6,1.6])p.push(cx(.4,9,.4,'#c9c4b8',a,4.5,b));p.push(cx(3.8,.3,3.8,'#c9c4b8',0,5,0),cil(2.7,2.7,3.2,'#3f7fb5',0,10.6,0,0,0,0,20),cil(2.8,2.8,.3,'#f3efe6',0,12.3,0,0,0,0,20),cil(2.8,2.8,.3,'#f3efe6',0,9,0,0,0,0,20));return junta(p)}
function poste(){const p=[cil(.1,.15,8,'#b5afa4',0,4,0,0,0,0,7),cx(1.8,.12,.12,'#7d6a55',0,7.5,0)];for(const x of[-.8,.8])p.push(cx(.03,.03,44,'#26262a',x,7.55,22));return junta(p)}
function tenda(i){const c=['#f4f4f2','#e5402a','#1f8a8a'][i],p=[];for(const x of[-2.4,2.4])for(const z of[-2.4,2.4])p.push(cil(.05,.05,2.6,ACO,x,1.3,z));p.push(cil(.06,3.75,1.5,c,0,3.35,0,0,PI/4,0,4),cx(1.8,.8,.7,'#d8d4ca',-.8,.4,-1.4),cx(.7,.75,.7,'#c23a2a',1.2,.38,-1.2),cil(.32,.32,.24,PRETO,1.3,.12,1),cil(.32,.32,.24,PRETO,1.3,.36,1));return junta(p)}
function utvSimples(p,x,y,z,c){p.push(cx(1.2,.35,2.6,c,x,y+.55,z),cx(1.0,.3,.9,c,x,y+.8,z+.7,.2),cx(1.1,.07,.9,c,x,y+1.6,z-.2));for(const l of[-1,1]){p.push(tubo([x+l*.5,y+.7,z+.4],[x+l*.5,y+1.58,z+.1],.04,PRETO),tubo([x+l*.5,y+.7,z-1],[x+l*.5,y+1.58,z-.6],.04,PRETO));for(const k of[-.85,.85])p.push(cil(.37,.37,.26,PRETO,x+l*.68,y+.37,z+k,0,0,PI/2,12))}}
function carreta(i){const c=['#e5402a','#1c57b8','#f4f4f2'][i],p=[];
 p.push(perfil([[5.3,.7],[7.6,.7],[7.7,1.4],[7.5,3.1],[5.3,3.3]],2.4,c,0,.1),perfil([[7.45,1.9],[7.72,1.8],[7.55,2.85],[7.3,2.9]],2.1,VIDRO,0,.02),cx(2.42,.5,.9,VIDRO,0,2.3,6.7),cx(2.3,.3,.3,CINZA,0,.65,7.7),cx(1.6,.5,.05,PRETO,0,1.2,7.72),cx(1.1,.3,8,'#33363c',0,.85,2));
 p.push(cx(2.5,.2,12,'#4a4e55',0,1.15,-1.6));for(const x of[-1.22,1.22]){for(const z of[-7.5,-4.5,-1.5,1.5,4.3])p.push(cx(.08,2.1,.08,'#8d9299',x,2.25,z));p.push(cx(.08,.1,12,'#8d9299',x,2.5,-1.6))}
 p.push(cx(2.5,.1,12,'#8d9299',0,3.3,-1.6));['#f0a818','#1f9d55','#2b56c6'].forEach((k,j)=>utvSimples(p,0,1.25,2.4-j*3.8,k));utvSimples(p,0,3.35,.8,'#e23b1f');utvSimples(p,0,3.35,-3.6,'#e8e8ea');
 for(const x of[-1.05,1.05])for(const z of[6.6,3.6,2.5,-4.6,-5.7,-6.8])p.push(cil(.5,.5,.34,PRETO,x,.5,z,0,0,PI/2,14),cil(.24,.24,.37,ACO,x,.5,z,0,0,PI/2,8));return junta(p)}
function posto(){const p=[cx(13,.5,8,'#f4f4f2',0,5,0),cx(13.1,.25,8.1,'#e5402a',0,4.85,0)];for(const x of[-4,4])p.push(cil(.18,.18,4.8,'#d8d4ca',x,2.4,0),cx(1.6,.2,3.4,'#cbbfa9',x,.1,0),cx(.8,1.7,.6,'#e5402a',x,1,-.9),cx(.8,1.7,.6,'#e5402a',x,1,.9),cx(.6,.4,.64,VIDRO,x,1.45,-.9),cx(.6,.4,.64,VIDRO,x,1.45,.9));p.push(cx(10,3.2,5,'#f0ead9',0,1.6,-9),cx(3,1.6,.1,VIDRO,-2,1.5,-6.47),cx(1.1,2.2,.1,'#2f6b8a',2,1.1,-6.47));return junta(p)}
function vaca(c='#f1ece2',c2='#5a3b28'){const p=[cx(.62,.72,1.5,c,0,1.15,0),cx(.64,.4,.5,c2,0,1.28,-.2),cx(.3,.42,.55,c,0,1.55,.95,.4),cx(.26,.2,.22,c2,0,1.42,1.24),bola(.2,c,0,1.6,.5,7)];for(const x of[-.22,.22])for(const z of[-.6,.6])p.push(cx(.14,.8,.16,c,x,.4,z));for(const l of[-1,1])p.push(tubo([l*.1,1.75,.85],[l*.34,1.98,.85],.035,'#d8cfb8'),cx(.24,.06,.1,c2,l*.24,1.66,.78));p.push(tubo([0,1.4,-.75],[0,.7,-.85],.03,c2));return junta(p)}
function cabra(){const c='#8a5b38',p=[cx(.32,.36,.8,c,0,.68,0),cx(.33,.2,.4,'#efe7d8',0,.72,-.1),cx(.17,.22,.32,c,0,1.0,.5,.3),cx(.05,.14,.04,'#efe7d8',0,.85,.6)];for(const x of[-.11,.11])for(const z of[-.3,.3])p.push(cx(.08,.52,.08,'#3b2a1e',x,.26,z));for(const l of[-1,1])p.push(tubo([l*.05,1.1,.42],[l*.1,1.3,.3],.02,'#2a2018'));return junta(p)}
function mandacaru(){const v='#4f7a45',p=[cil(.17,.2,4,v,0,2,0,0,0,0,7)];[[.9,1.5,0],[-.8,2,.3],[.2,2.5,-.8],[-.2,1.2,.9]].forEach(([x,y,z],i)=>{p.push(tubo([0,y,0],[x*.8,y+.25,z*.8],.13,v),tubo([x*.8,y+.15,z*.8],[x,y+1.7+i*.2,z],.14,v))});p.push(bola(.1,'#d9385c',.9,3.3,0,6));return junta(p)}
function xique(){const v='#6a8a58',p=[];for(let i=0;i<8;i++){const a=i*.8;p.push(tubo([cos(a)*.15,0,sin(a)*.15],[cos(a)*(.5+i%3*.12),.7+i%4*.18,sin(a)*.6],.075,v))}return junta(p)}
function seixo(c,k){const g=new THREE.IcosahedronGeometry(1,0),a=g.attributes.position;for(let i=0;i<a.count;i++){const q=.7+.5*hs((a.getX(i)*50|0)+k,(a.getY(i)*50|0)+(a.getZ(i)*90|0));a.setXYZ(i,a.getX(i)*q,a.getY(i)*q*.62,a.getZ(i)*q)}g.computeVertexNormals();g.deleteAttribute('uv');return junta([peca(g,c)])}
function pedra(){const g=new THREE.IcosahedronGeometry(1,1),a=g.attributes.position;for(let i=0;i<a.count;i++){const k=.75+.45*hs(a.getX(i)*50|0,(a.getY(i)*50|0)+(a.getZ(i)*90|0));a.setXYZ(i,a.getX(i)*k,a.getY(i)*k*.7,a.getZ(i)*k)}g.computeVertexNormals();g.deleteAttribute('uv');return junta([peca(g,'#a08a78')])}
function cerca(){const p=[];for(const z of[0,2])p.push(cx(.12,1.35,.12,'#7d6650',0,.65,z,.03));for(const y of[.45,.8,1.15])p.push(cx(.025,.025,4,'#6b6660',0,y,2));return junta(p)}
function bandeiras(){const p=[],c=['#e5402a','#f2c230','#1f8a8a','#f4f4f2','#2b6fd0','#ef7fae'],n=26;for(let i=0;i<n;i++){const t=i/(n-1),x=(t-.5)*17,y=6.4-1.5*(1-(2*t-1)**2);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([x-.24,y,0,x+.24,y,0,x+.24,y-.6,0,x-.24,y,0,x+.24,y-.6,0,x,y-.4,0,x-.24,y,0,x,y-.4,0,x-.24,y-.6,0],3));g.computeVertexNormals();p.push(peca(g,c[i%6]))}
 for(const x of[-8.5,8.5])p.push(cil(.06,.07,6.4,'#8a6a45',x,3.2,0));return junta(p)}
function balsa(){const p=[cx(11,.62,26,'#27455a',0,.24,0),cx(10.9,.5,25.9,'#5b2a1c',0,-.2,0),cx(11.2,.14,26.2,'#d8d2c2',0,.5,0),cx(10.6,.1,25.6,'#63686d',0,.6,0)];
 for(let z=-12;z<=12;z+=2)p.push(cx(10.5,.012,.05,'#33373b',0,.655,z));for(const x of[-2.6,2.6])p.push(cx(.035,.012,25.4,'#33373b',x,.655,0));for(const x of[-4.1,4.1])for(let z=-12;z<12;z+=1.6)p.push(cx(.13,.014,1,'#c9a22a',x,.657,z+.4));
 for(const x of[-5.3,5.3]){for(let z=-12;z<=12;z+=2)p.push(cil(.035,.04,1.06,'#d9b02c',x,1.15,z));for(const[y,r]of[[1.68,.04],[1.33,.022],[1,.022]])p.push(peca(new THREE.CylinderGeometry(r,r,24.1,8),'#d9b02c',x,y,0,PI/2))}
 for(const s of[-1,1])for(let z=-11;z<=11;z+=2.75){if(s>0&&z>-7&&z<4||s<0&&abs(z)<4||s>0&&z>4.2)continue;p.push(peca(new THREE.TorusGeometry(.33,.13,8,18),'#17181a',s*5.66,.2,z,0,PI/2),cil(.012,.012,.5,'#8b8268',s*5.62,.62,z))}
 for(const s of[-1,1]){const z=s*14.75,r=s*-.16;p.push(peca(new THREE.BoxGeometry(6.4,.14,3.8),'#45494d',0,.36,z,-r*1));for(let i=0;i<8;i++)p.push(peca(new THREE.BoxGeometry(6,.05,.07),'#2e3135',0,.46-s*0+(1.6-i*.46)*.16,z+s*(-1.6+i*.46),-r));for(const x of[-3.4,3.4])p.push(cil(.07,.09,2.6,'#c23a22',x,1.9,s*12.8),tubo([x,3.1,s*12.8],[x*.94,.36,s*16.1],.02,'#6f747a'));p.push(peca(new THREE.CylinderGeometry(.06,.06,6.9,10),'#c23a22',0,3.12,s*12.8,0,0,PI/2))}
 // rebocador amarrado do lado
 const X=7.55;p.push(cx(2.7,.9,8.6,'#1f3f57',X,.1,-1),cx(2.72,.3,8.62,'#7a2a1b',X,-.35,-1),peca(new THREE.CylinderGeometry(1.35,1.35,.9,3),'#1f3f57',X,.1,3.9,0,0,0),cx(2.8,.1,8.7,'#e4dfd2',X,.55,-1),cx(2.1,1.15,4.2,'#eeebe2',X,1.2,-2),cx(1.9,1.15,2.5,'#eeebe2',X,2.35,-1.5),cx(2.4,.09,3.1,'#b3321f',X,2.98,-1.45),cx(2.3,.08,4.5,'#b3321f',X,1.8,-2.05));
 for(const s of[-1,1]){for(let i=0;i<3;i++)p.push(cx(.03,.55,.62,'#1b2b36',X+s*.96,2.45,-2.3+i*.8),cx(.03,.42,.5,'#1b2b36',X+s*1.06,1.32,-3.4+i*1.1));p.push(peca(new THREE.TorusGeometry(.24,.065,8,20),'#e2571d',X+s*1.1,1.3,-.35,0,PI/2))}for(let i=0;i<2;i++)p.push(cx(.8,.6,.03,'#1b2b36',X-.44+i*.88,2.45,-.24));
 p.push(cil(.13,.16,1.3,'#2b2e32',X-.5,2.4,-3.5),cil(.035,.04,2.2,'#d8d9da',X,4.1,-1.6),cx(.9,.04,.04,'#d8d9da',X,4.5,-1.6),cil(.09,.09,.13,'#f4f1e0',X,5.2,-1.6));for(let z=1;z<=3;z+=1)for(const s of[-1,1])p.push(cil(.022,.022,.7,'#d8d9da',X+s*1.25,.95,z));for(const s of[-1,1])p.push(cx(.03,.03,2.2,'#d8d9da',X+s*1.25,1.3,2));
 for(const z of[-4,2])p.push(tubo([5.3,.9,z],[X-1.2,.75,z+.4],.03,'#b9ad8a'));for(let i=0;i<3;i++)p.push(cil(.29,.29,.85,['#2b5f8c','#8c2b20','#2b5f8c'][i],4.3-i*.05,1.08,-10.8+i*.7));p.push(cx(1.1,.5,.6,'#7b6547',-4.2,.9,-11.4));return junta(p)}

// ---------- Plantas em recorte ----------
function galhos(c,x,y,a,l,w,n,R,folha){if(n<0||l<3)return;const x2=x+cos(a)*l,y2=y+sin(a)*l;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+x2)/2+(R()-.5)*l*.4,(y+y2)/2,x2,y2);c.stroke();if(folha&&n<2)folha(x2,y2);const k=2+(R()<.45);for(let i=0;i<k;i++)galhos(c,x2,y2,a+(R()-.5)*1.7,l*(.62+R()*.24),w*.64,n-1,R,folha)}
const plantas={
 moita:tela(256,256,(c,w,h)=>{const R=rng(5);for(let i=0;i<9;i++){c.strokeStyle=['#8f8274','#a39788','#7b6c5e'][i%3];galhos(c,w/2+(R()-.5)*30,h,-PI/2+(R()-.5)*1.7,44+R()*22,5,5,R,(x,y)=>{if(R()<.3){c.fillStyle=['#8d9455','#a88f4a','#6f7d44'][R()*3|0];c.beginPath();c.arc(x,y,2.6,0,7);c.fill()}})}}),
 moita2:tela(256,256,(c,w,h)=>{const R=rng(17);c.strokeStyle='#6e5a44';for(let i=0;i<7;i++)galhos(c,w/2+(R()-.5)*30,h,-PI/2+(R()-.5)*1.6,42+R()*18,5,4,R,(x,y)=>{for(let j=0;j<5;j++){c.fillStyle=['#7c8a45','#5f7a3c','#94994f'][R()*3|0];c.beginPath();c.ellipse(x+(R()-.5)*26,y+(R()-.5)*22,6,4,R()*3,0,7);c.fill()}})}),
 seca:tela(256,256,(c,w,h)=>{const R=rng(31);c.strokeStyle='#8c8074';c.lineCap='round';galhos(c,w/2,h,-PI/2,62,14,7,R);galhos(c,w/2,h-46,-PI/2-.7,46,8,6,R);galhos(c,w/2,h-50,-PI/2+.7,48,8,6,R)}),
 juazeiro:tela(256,256,(c,w,h)=>{const R=rng(8);c.strokeStyle='#5b4632';galhos(c,w/2,h,-PI/2,52,15,3,R);for(let i=0;i<900;i++){const a=R()*7,r=sqrt(R()),x=w/2+cos(a)*r*112,y=96+sin(a)*r*74,l=(y<90?1:0)+(R()*2|0);c.fillStyle=['#2f5426','#3f6b30','#578a3c'][clamp(l,0,2)];c.beginPath();c.ellipse(x,y,9,6,R()*3,0,7);c.fill()}}),
 buriti:tela(256,512,(c,w,h)=>{const R=rng(3);const g=c.createLinearGradient(w/2-9,0,w/2+9,0);g.addColorStop(0,'#5b4c3b');g.addColorStop(.5,'#a08a6c');g.addColorStop(1,'#57483a');c.fillStyle=g;c.fillRect(w/2-9,118,18,h-118);c.fillStyle='rgba(50,38,26,.45)';for(let y=130;y<h;y+=13)c.fillRect(w/2-9,y,18,3);
  const leque=(x,y,a,r,k)=>{for(let i=0;i<19;i++){const b=a+(i/18-.5)*3.6;c.strokeStyle=k[i%k.length];c.lineWidth=5;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+cos(b)*r*.6,y+sin(b)*r*.6,x+cos(b)*r,y+sin(b)*r+r*.16);c.stroke()}};
  for(const[a,k]of[[PI-.5+PI,0],[.5,1],[PI-.45,1],[.05,0],[PI,0]]){const x=w/2+cos(a)*52,y=112+sin(a)*42;leque(x,y,a,52,k?['#8b8a4a','#6e7a3d']:['#2f5f2c','#447a35','#5b9242'])}
  for(let i=0;i<9;i++){const a=-PI/2+(i-4)*.42,x=w/2+cos(a)*50,y=108+sin(a)*48;c.strokeStyle='#4e6a34';c.lineWidth=4;c.beginPath();c.moveTo(w/2,116);c.lineTo(x,y);c.stroke();leque(x,y,a,50,['#2f5f2c','#4a8238','#69a04a'])}
  c.fillStyle='#7a2f1c';for(let i=0;i<50;i++){c.beginPath();c.arc(w/2+(R()-.5)*46,128+R()*46,4,0,7);c.fill()}}),
 tufo:tela(128,128,(c,w,h)=>{const R=rng(12);for(let i=0;i<60;i++){c.strokeStyle=['#c7a861','#a98d4c','#d9c283','#8f8a48'][i%4];c.lineWidth=2.4;const x=w/2+(R()-.5)*50;c.beginPath();c.moveTo(x,h);c.quadraticCurveTo(x+(R()-.5)*20,h-40,x+(R()-.5)*90,h-40-R()*70);c.stroke()}})
};
function cruz(w,h,n=2){const a=[],u=[];for(let i=0;i<n;i++){const b=i/n*PI,X=cos(b)*w/2,Z=sin(b)*w/2;a.push(-X,-.08,-Z,X,-.08,Z,X,h,Z,-X,-.08,-Z,X,h,Z,-X,h,-Z);u.push(0,0,1,0,1,1,0,0,1,1,0,1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));return g}

// ---------- Cenário tirado dos vídeos de 2021 ----------
const varas=['#8b7a68','#74655a','#9a8a78'];
// casa de varanda da Lagoa do Padre: telhado comprido de telha, parapeito de madeira
function casaVaranda(){const p=[],te=['#a5583a','#b56a48','#93492f'];p.push(cx(13,2.7,4.6,'#6d4c36',0,1.35,-4.4),cx(1.3,2,.1,'#2a1c14',-.6,1,-2.06),cx(1.1,.9,.1,'#2a1c14',3.6,1.6,-2.06),cx(1.1,.9,.1,'#2a1c14',-4.4,1.6,-2.06),cx(13.6,.18,3.2,'#c08a5c',0,.09,-.6));
 for(let i=0;i<24;i++){const x=-6.9+i*.6;p.push(cx(.54,.1,4.6,te[i%3],x,3.35,-.75,.27),cx(.54,.1,4,te[(i+1)%3],x,3.3,-4.9,-.32))}p.push(cil(.16,.16,14.4,'#8f4a30',0,3.98,-2.95,0,0,PI/2,8));
 for(const x of[-6.5,-3.9,-1.5,.5,3.2,6.5])p.push(cil(.09,.1,2.5,'#5d4636',x,1.3,.85));for(const[a,b]of[[-6.5,-1.5],[.5,6.5]]){p.push(cx(b-a,.09,.09,'#8a6a4c',(a+b)/2,1,.85),cx(b-a,.09,.09,'#8a6a4c',(a+b)/2,.35,.85));for(let x=a+.2;x<b;x+=.28)p.push(cx(.07,.62,.05,'#9a7a5a',x,.67,.85))}
 p.push(cx(3,2.3,3,'#8a5a3c',8.6,1.15,-3),cx(3.4,.12,3.6,'#93492f',8.6,2.5,-3,.1));return junta(p)}
function cercaVaras(){const p=[];for(let i=0;i<16;i++){const h=1.25+hs(i,3)*.55;p.push(cil(.045,.06,h,varas[i%3],hs(i,5)*.1,h/2,i*.25+.1,hs(i,1)*.1-.05,0,hs(i,2)*.12-.06,5))}p.push(cil(.03,.03,4,'#5e5148',0,.85,2,PI/2,0,0,5));return junta(p)}
function cercaTorta(){const p=[];for(const z of[0,2]){const a=(hs(z,4)-.5)*.3;p.push(cil(.07,.1,1.75,varas[z],0,.8,z,a,0,a*.8,6))}for(const y of[.5,.85,1.2])p.push(cx(.02,.02,4,'#6b6660',0,y,2));return junta(p)}
function casaBranca(){const te='#a5583a',p=[cx(9,2.7,6,'#f1ece0',0,1.35,-3),cx(9.04,.35,6.04,'#b9a78c',0,.17,-3),cx(1,2,.1,'#3b6f8c',-.8,1,.03)];for(const x of[-3.1,2.4])p.push(cx(1.05,.95,.1,'#3b6f8c',x,1.6,.03));p.push(cx(9.8,.14,3.9,te,0,3.25,-1.3,.33),cx(9.8,.14,3.7,'#93492f',0,3.25,-4.75,-.33),cx(8.9,1.1,.1,'#f1ece0',0,3,-3));return junta(p)}
function caminhonete(i){const c=['#e9e9ea','#1d2230','#8f1f22'][i],p=[];p.push(perfil(corpoCarro(1.6,-1.55,.62,.46,[[-2.6,.8],[-2.62,1.12],[-.5,1.14],[1.35,1.1],[2.4,1.0],[2.5,.62]]),1.7,c,0,.06),perfil([[1.3,1.08],[.7,1.62],[-.42,1.64],[-.62,1.1]],1.48,VIDRO,0,.05),cx(1.5,.06,1.15,c,0,1.68,.14),cx(1.4,.05,1.7,PRETO,0,1.13,-1.6));
 for(const x of[-.78,.78]){for(const z of[1.6,-1.55])p.push(cil(.38,.38,.24,PRETO,x,.38,z,0,0,PI/2,14),cil(.2,.2,.27,ACO,x,.38,z,0,0,PI/2,8));p.push(cx(.36,.15,.05,'#fff9e2',x*.8,.9,2.47),cx(.12,.26,.05,'#d3222b',x,.98,-2.65))}return junta(p)}
function motoParada(){const p=[];for(const z of[.62,-.62])p.push(cil(.3,.3,.1,PRETO,0,.3,z,0,0,PI/2,14),cil(.16,.16,.12,ACO,0,.3,z,0,0,PI/2,8));p.push(perfil([[-.7,.62],[.3,.55],[.45,.86],[.1,.98],[-.8,.82]],.24,'#c8202b',0,.05),cx(.2,.1,.7,PRETO,0,.88,-.35),tubo([-.32,1.02,.42],[.32,1.02,.42],.02,PRETO),tubo([.08,.95,.42],[.08,.35,.64],.03,ACO),cx(.18,.35,.3,CINZA,0,.4,0));return junta(p)}
function tronco(){const p=[cil(.35,.5,.7,'#7d6b5a',0,.32,0,.2,0,.15,7)];for(let i=0;i<5;i++)p.push(tubo([0,.3,0],[cos(i*1.3)*.9,.12+hs(i,2)*.5,sin(i*1.3)*.9],.1,varas[i%3]));return junta(p)}
// árvore de sombra: copa larga e escura, tronco torto
plantas.sombra=tela(512,384,(c,w,h)=>{const R=rng(77);c.strokeStyle='#4a3a2c';c.lineCap='round';for(const a of[-.45,-.1,.35]){c.save();galhos(c,w/2+a*40,h,-PI/2+a,96,15,4,R);c.restore()}for(let i=0;i<2300;i++){const a=R()*7,r=sqrt(R()),x=w/2+cos(a)*r*238,y=138+sin(a)*r*104+cos(a*3+1)*14,l=(y<112?1:0)+(R()*2|0);c.fillStyle=['#26401f','#365728','#547a36'][l>2?2:l];c.beginPath();c.ellipse(x,y,10,6.5,R()*3,0,7);c.fill()}c.globalCompositeOperation='destination-out';for(let i=0;i<60;i++){c.beginPath();c.arc(w/2+(R()-.5)*430,140+(R()-.5)*190,3+R()*6,0,7);c.fill()}});
plantas.capim=tela(256,128,(c,w,h)=>{const R=rng(41);for(let i=0;i<230;i++){c.strokeStyle=['#d8b26a','#c39a52','#e6c98a','#a98748'][i%4];c.lineWidth=1.8;const x=R()*w;c.beginPath();c.moveTo(x,h);c.quadraticCurveTo(x+(R()-.5)*12,h-36,x+(R()-.5)*46,h-40-R()*78);c.stroke()}});
// gente com corpo arredondado
pessoa=function(i){const pele=PELE[i%4],cam=['#e23b2e','#f2c230','#2f5f9c','#f0ede4','#2f8a57','#d9789c','#e0782c','#23262e'][i],cal=['#33466b','#2e2f34','#7a6146','#3a5a88'][i%4],p=[],k=i==5||i==3?.78:1,saia=i==5,bermuda=i%2==1;
 const T=(a,b,r,r2,c,br=0)=>{const A=new V3(...a),B=new V3(...b),d=B.clone().sub(A),g=new THREE.CylinderGeometry(r2,r,d.length(),8).toNonIndexed();g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),d.normalize()));A.add(B).multiplyScalar(.5);p.push(peca(g,c,A.x,A.y,A.z,0,0,0,br))};
 for(const l of[-1,1]){T([l*.1,.06,0],[l*.1,.47,0],.055,.07,bermuda||saia?pele:cal);T([l*.1,.45,0],[l*.09,.86,0],.085,.105,cal);p.push(cx(.1,.07,.24,'#2b2622',l*.1,.035,.04))}
 if(saia)p.push(cil(.15,.28,.5,cam,0,.68,0,0,0,0,10));const g=new THREE.SphereGeometry(.25,10,8).toNonIndexed();g.scale(.86,1.28,.55);p.push(peca(g,cam,0,1.12,0));p.push(cil(.17,.16,.24,cam,0,.9,0,0,0,0,9),cil(.055,.06,.12,pele,0,1.45,0,0,0,0,7),bola(.125,pele,0,1.58,.01,10));
 if(i%3==0)p.push(cil(.13,.135,.09,cam=='#f0ede4'?'#2f5f9c':'#e8e4da',0,1.66,0,0,0,0,10),cx(.19,.02,.14,'#e8e4da',0,1.63,.15));else if(i==4||i==7)p.push(cil(.27,.28,.025,'#c99b55',0,1.65,0,0,0,0,14),cil(.11,.14,.12,'#c99b55',0,1.71,0,0,0,0,10));else{const h=new THREE.SphereGeometry(.133,10,6,0,7,0,1.9).toNonIndexed();p.push(peca(h,'#1b1310',0,1.595,-.012))}
 T([.2,1.32,0],[.27,1.05,.05],.06,.05,cam);if(i%2){T([.27,1.05,.05],[.12,1.4,.32],.042,.036,pele);p.push(cx(.09,.16,.02,'#101114',.1,1.5,.35))}else T([.27,1.05,.05],[.25,.8,.1],.042,.036,pele);
 T([-.2,1.32,0],[-.34,1.5,.02],.06,.05,cam,1);T([-.34,1.5,.02],[-.4,1.86,.05],.042,.034,pele,1);p.push(peca(new THREE.SphereGeometry(.05,7,5).toNonIndexed(),pele,-.41,1.92,.05,0,0,0,1));
 const o=junta(p);if(k!=1)o.scale(k,k,k);return o}
