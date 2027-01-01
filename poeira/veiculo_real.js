// Veículo com cara de jogo de verdade: reflexo do céu do próprio jogo, cada material com o seu brilho, vidro, pneu com escrita,
// roda que borra ao girar, antena e para-barro que balançam, motor que treme e fogo no escapamento.
// Carregar por último, depois de jogo.js. Precisa de veiculo_forma.js (que cria window.VEIC).
(()=>{const V3_=THREE.Vector3,C_=THREE.Color,ENV={value:null},U={forte:{value:1}},mats=typeof WeakRef=='undefined'?new Set():{L:new Set(),add(m){this.L.add(new WeakRef(m))},*[Symbol.iterator](){for(const r of this.L){const m=r.deref();if(m)yield m;else this.L.delete(r)}}};let alvo=null,chave='',tEnv=-99,ceuM=null,serras=[],cEnv=null,uCor=null;
// ---------- 1. Reflexo: fotografa o céu, as serras, a mata e o chão que estão na tela ----------
const arbusto=(()=>{const c=document.createElement('canvas');c.width=1024;c.height=96;const x=c.getContext('2d'),R=rng(77);for(let k=0;k<3;k++)for(let i=0;i<150;i++){const a=R()*1024,h=14+R()*R()*(52-k*12),w=16+R()*36,v=.5+k*.24;x.fillStyle=`rgb(${(58+R()*34)*v|0},${(66+R()*26)*v|0},${(34+R()*16)*v|0})`;for(const d of[-1024,0,1024]){x.beginPath();x.ellipse(a+d,96-h*.45,w*.5,h*.55,0,0,7);x.fill()}}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.repeat.x=3;return t})();
function achaCeu(){for(const o of CENA.children)if(o.isMesh){if(o.renderOrder==-5&&o.material.uniforms?.topo)ceuM=o;else if(o.renderOrder==-4&&o.material.map)serras.push(o)}
 if(!ceuM)return false;cEnv=new THREE.Scene();const s=new THREE.Mesh(ceuM.geometry,ceuM.material);s.renderOrder=-5;cEnv.add(s);for(const q of serras){const m=new THREE.Mesh(q.geometry,q.material);m.position.y=q.position.y;m.renderOrder=-4;m.userData.de=q;cEnv.add(m)}
 const ch=new THREE.Mesh(new THREE.SphereGeometry(300,32,10,0,Math.PI*2,Math.PI/2-.012,Math.PI/2+.012),new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{c:{value:new C_()},n:{value:new C_()}},vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;uniform vec3 c,n;${RUIDO}void main(){vec2 q=p.xz/max(.04,-p.y);float t=smoothstep(.0,.45,-p.y);vec3 k=mix(mix(c*1.12,n,.25),c*.72,t);k*=.82+.36*nn(q*1.7)*nn(q*.6+3.);gl_FragColor=vec4(k,1.);}`}));ch.renderOrder=-3;cEnv.add(ch);cEnv.ch=ch;
 const mt=new THREE.Mesh(new THREE.CylinderGeometry(120,120,17,48,1,true),new THREE.MeshBasicMaterial({map:arbusto,transparent:true,side:THREE.BackSide,depthWrite:false,fog:false}));mt.position.y=6;mt.renderOrder=-2;cEnv.add(mt);cEnv.mata=mt;return true}
const solV=new V3_();
function reflexo(forca){const r=JOGO.ren;if(!ceuM&&!achaCeu())return;const u=ceuM.material.uniforms,q=v=>Math.round(v*9),b=u.base.value,t=u.topo.value,k=[q(b.r),q(b.g),q(b.b),q(t.r),q(t.b),q(u.sol.value.x*.7),q(u.sol.value.y),q(u.sol.value.z*.7),u.noc.value,uCor?q(uCor.value.r*3):0].join();if(k==chave&&!forca)return;const ag=performance.now()/1000;if(!forca&&ag-tEnv<(window.NIVEL?.()===0?40:window.FRIO?.()?25:7))return;chave=k;tEnv=ag;
 for(const m of cEnv.children)if(m.userData.de){m.visible=m.userData.de.visible;m.rotation.copy(m.userData.de.rotation)}
 const luzd=u.noc.value?.10:1,c=cEnv.ch.material.uniforms;if(uCor)c.c.value.copy(uCor.value).multiplyScalar(1.55*luzd);else c.c.value.setRGB(.42,.2,.1).multiplyScalar(luzd);c.n.value.copy(b).multiplyScalar(luzd);cEnv.mata.material.color.setScalar(.8*luzd);
 const cs=u.cs.value.clone();u.cs.value.multiplyScalar(.55);const g=new THREE.PMREMGenerator(r),n=g.fromScene(cEnv,0,.5,1700);g.dispose();u.cs.value.copy(cs);const velho=alvo;alvo=n;ENV.value=n.texture;for(const m of mats)m.envMap=n.texture;for(const m of[matCarro,matRoda,matRoupa,Susp.tub.material])m.envMap=n.texture;velho?.dispose()}

// ---------- 2. Materiais: a imagem dos carros tem um canto para cada material ----------
const COM=`#include <common>
uniform float uFo;uniform vec4 uMx;float rz_=0.,mt_=0.,vn_=0.,lk_=0.,le_=0.,pt_=0.;
float hq_(vec3 q){return fract(sin(dot(q,vec3(12.9898,78.233,37.719)))*43758.5453);}`;
const MAPA=`
vec4 dx_=texture2D(map,vMapUv);{vec2 q=vMapUv*1024.;
 if(q.y<592.){pt_=1.;dx_.rgb=mix(vec3(1.),dx_.rgb,.16);}                                  // pintura: a sujeira de verdade vem do jogo, não da imagem
 else if(q.y<752.){if(q.x<463.)mt_=.12;else if(q.x<720.&&q.y<720.)mt_=1.;else if(q.x<848.)vn_=.8;else mt_=.5;}
 else if(q.x<128.)mt_=-1.;else if(q.x<384.)le_=1.;else pt_=.6;}
diffuseColor*=dx_;`;
const ASPERO=`
{float cl_=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));
 if(pt_>.5){rz_=.46;lk_=pt_;if(pt_>.9){float y_=dot(diffuseColor.rgb,vec3(.3,.59,.11)),bg_=max(0.,cl_-min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)));diffuseColor.rgb=max(mix(vec3(y_),diffuseColor.rgb,1.+.22*smoothstep(.1,.5,bg_)*(1.-clamp(sj_,0.,1.))),vec3(0.))*.80;diffuseColor.b*=1.-.5*smoothstep(.25,.7,diffuseColor.r-max(diffuseColor.g,diffuseColor.b));}}
 else if(mt_>.9){rz_=mix(.40,.27,smoothstep(.12,.5,cl_));lk_=.16;mt_=mix(.35,.94,smoothstep(.05,.30,cl_));diffuseColor.rgb*=1.45;}
 else if(mt_>.4){rz_=.42;mt_=.7;}
 else if(mt_<0.){rz_=.93;mt_=0.;}
 else if(vn_>0.){rz_=.35;lk_=.9;mt_=.25;diffuseColor.rgb*=.75;}
 else if(le_>0.){rz_=.12;lk_=.9;mt_=0.;}
 else{rz_=.44;lk_=.30;mt_=.10;}
 float sq_=clamp(sj_,0.,1.);if(mt_>.3)sq_*=.62;rz_=mix(rz_,.97,sq_);mt_*=1.-.75*sq_;lk_*=1.-smoothstep(.02,.52,sq_);}
roughnessFactor=rz_;`;
const BRILHO=`
{vec3 V=normalize(vViewPosition);vec3 no_=dot(normal,normal)>.01?normalize(normal):V;
 // casca de laranja do verniz: quase nada, só tira a cara de espelho perfeito
 float nv=clamp(dot(no_,V),0.,1.);float F=min(.065+.935*pow(1.-nv,4.2),.66);
 vec3 R=inverseTransformDirection(reflect(-V,no_),viewMatrix);
 // o próprio carro tampa o reflexo de baixo e de dentro das caixas de roda
 float oc=mix(.35,1.,smoothstep(.30,1.05,vL_.y+max(0.,R.y)*.35));
#ifdef ENVMAP_TYPE_CUBE_UV
 vec3 ev=textureCubeUV(envMap,R,.03).rgb;ev=min(ev,vec3(6.));ev=mix(vec3(dot(ev,vec3(.3,.59,.11))),ev,.62)*vec3(1.02,1.,.94);
 // reflexo substitui parte da cor de baixo, como verniz de verdade
 outgoingLight=mix(outgoingLight,ev*1.08,clamp(F*lk_*uFo*oc,0.,.75));
#endif
#if NUM_DIR_LIGHTS > 0
 {vec3 L=directionalLights[0].direction,H=normalize(V+L);float h=max(dot(no_,H),0.),so=clamp(dot(no_,L)*4.,0.,1.)*smoothstep(.22,.03,length(fwidth(no_)));vec3 sc=directionalLights[0].color*(1.-nuvS)*lk_*so*uFo;
  outgoingLight+=sc*(pow(h,1500.)*2.6+pow(h,200.)*.24);
  // floco metálico: grãozinho que só acende perto do ângulo do sol, e só de perto
  float pe=smoothstep(9.,2.5,length(vViewPosition));if(pt_>.9&&pe>.01){vec3 q=floor(vL_*620.);float a=hq_(q),b=hq_(q+9.1);float g=step(.86,a)*pow(max(dot(normalize(no_+(vec3(a,b,hq_(q+3.7))-.5)*.55),H),0.),38.);outgoingLight+=diffuseColor.rgb*sc*g*.55*pe*(1.-smoothstep(.45,.75,min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b))));}}
#endif
 {float ve_=pt_*smoothstep(.10,.40,diffuseColor.r-max(diffuseColor.g,diffuseColor.b))*smoothstep(.42,.22,diffuseColor.g/max(diffuseColor.r,.01));outgoingLight.b=mix(outgoingLight.b,min(outgoingLight.b,outgoingLight.g*.80),ve_);outgoingLight.g=mix(outgoingLight.g,min(outgoingLight.g,outgoingLight.r*.42),ve_*.75);float am_=pt_*smoothstep(.12,.45,min(diffuseColor.r,diffuseColor.g)-diffuseColor.b);outgoingLight.b=mix(outgoingLight.b,min(outgoingLight.b,outgoingLight.g*.62),am_);}
 outgoingLight+=diffuseColor.rgb*le_*step(.55,diffuseColor.r)*uMx.w;}
#include <opaque_fragment>`;
// partes moles: antena e para-barro
const MOLE={pickup:{an:[2.12,.66],la:[[.69,.752],[-2.145,-2.085]],ly:.70,lx:.73,ex:[[.16,.80,-2.40],[-.16,.80,-2.40]]},utv:{an:[1.86,.62],la:[[-1.775,-1.695]],ly:.56,lx:.69,ex:[[.105,.81,-1.84],[-.105,.81,-1.84]]},buggy:{an:[1.90,.56],la:[[-2.115,-1.995]],ly:.86,lx:.73,ex:[[.13,.82,-2.26],[-.13,.82,-2.26]]},quad:{an:[1.25,.62],la:[],ly:0,lx:9,ex:[[.14,.74,-1.08]]},moto:{an:[9,1],la:[],ly:0,lx:9,ex:[[.186,.905,-.93]]}};
function mole(M,h){const f=a=>a.toFixed(4);return`#include <begin_vertex>
{float h_=position.y-${f(M.an[0])};if(h_>0.&&abs(position.x)<.75&&position.z<-.45){float t_=h_/${f(M.an[1])};transformed.xz+=uMo.xy*t_*t_;transformed.y-=dot(uMo.xy,uMo.xy)*t_*t_*.6;}
${M.la.length?`if(abs(position.x)>${f(M.lx)}&&position.y<${f(M.ly)}&&(${M.la.map(z=>`(position.z>${f(z[0])}&&position.z<${f(z[1])})`).join('||')})){float t_=(${f(M.ly)}-position.y);transformed.z+=t_*(uMo.z+uMo.w*sin(position.x*9.+uTm*31.)*.35);transformed.y+=t_*t_*abs(uMo.z)*.45;}`:''}}`}
const SUJO=`float b_=smoothstep(1.25,.42,vL_.y)*.80+smoothstep(-.7,-2.1,vL_.z)*.42+max(0.,vN_.y)*.16;
float pe_=smoothstep(14.,3.,length(vViewPosition));vec3 qs_=vL_*vec3(3.1,3.6,1.7)+vec3(0.,vL_.z*.8,0.);
float n1_=rn_(qs_)*.52+rn_(qs_*2.7+7.)*.28+rn_(qs_*6.9+3.)*.20,gr_=mix(.5,rn_(vL_*vec3(61.,64.,43.))*.6+rn_(vL_*171.)*.4,pe_),n2_=mix(n1_,gr_,.55);
float la_=sg_.z*smoothstep(1.75,.75,vL_.y+(n1_-.5)*.5),uE_=uS_*(1.-.92*la_),wt_=sg_.w*smoothstep(1.9,.8,vL_.y)*smoothstep(.22,.55,gr_*.35+n1_*.65+sg_.w*.35-.12);
float fi_=(.04+.24*b_)*(.55+.9*n1_)*(.72+.56*gr_)*(.5+uE_);
float ba_=smoothstep(.56,.80,b_*(.52+.44*uE_)+(n1_-.5)*1.05+(gr_-.5)*.20);
float rs_=0.;for(int e_=0;e_<2;e_++){float es_=e_==0?24.:57.;vec3 qr_=vL_*vec3(es_,es_*.62,es_)+vec3(0.,n1_*1.4,0.)+float(e_)*5.3;vec3 ir_=floor(qr_);vec3 fr_=fract(qr_)-.5;float h_=rh_(ir_);vec3 ce_=(vec3(rh_(ir_+1.7),rh_(ir_+4.1),rh_(ir_+9.4))-.5)*.5;float ra_=.08+.30*h_*h_;rs_=max(rs_,smoothstep(ra_,ra_*.55,length(fr_-ce_))*step(1.-(b_*b_*.95+.02)*uE_,rh_(ir_+13.)));}
float sj_=clamp(max(fi_,max(ba_*(.80+.25*gr_),rs_*.85*pe_)),0.,1.)*(1.-.8*la_);
diffuseColor.rgb=mix(diffuseColor.rgb,uC_*mix(1.10,.62+.45*gr_,max(ba_,rs_)),sj_*mix(.45,.92,smoothstep(.02,.18,dot(diffuseColor.rgb,vec3(.333)))));
`;
function trata(m,mod,ux,geral){if(m.vr_)return;m.vr_=1;const c0=m.onBeforeCompile,k0=m.customProgramCacheKey();mats.add(m);m.envMap=ENV.value||m.envMap;m.envMapIntensity=.86;m.metalness=1;m.roughness=1;
 m.onBeforeCompile=(s,r)=>{c0?.call(m,s,r);if(s.uniforms.uC_)uCor=s.uniforms.uC_;s.uniforms.uFo=U.forte;s.uniforms.uMx=ux.mx;s.uniforms.uMo=ux.mo;s.uniforms.uTm=ux.tm;
  let f=s.fragmentShader;const i=f.indexOf('\n#ifdef ENVMAP_TYPE_CUBE_UV\n{vec3 V=normalize(vViewPosition)'),j=f.indexOf('#include <opaque_fragment>');if(i>0&&j>i)f=f.slice(0,i)+'\n'+f.slice(j);
  if(!f.includes('float sj_'))f=f.replace('#include <color_fragment>','#include <color_fragment>\nfloat sj_=0.;');if(!f.includes('vL_'))f=f.replace('#include <common>','#include <common>\nvarying vec3 vL_;');
  f=f.replace('#include <common>',COM).replace('#include <map_fragment>',MAPA).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n/*aspero*/').replace('#include <metalnessmap_fragment>',ASPERO+'\nfloat metalnessFactor=mt_;').replace('#include <opaque_fragment>',BRILHO);
  // sujeira: película de pó fino, barro que sobe das rodas e respingo solto. O grão some com a distância, para não cintilar
  {const i=f.indexOf('float n1_='),j=f.indexOf('float sj_='),k=f.indexOf(';',j);if(i>0&&j>i)f=f.slice(0,i)+SUJO+f.slice(k+1)}
  s.fragmentShader=f;let v=s.vertexShader;if(!v.includes('vL_='))v=v.replace('#include <common>','#include <common>\nvarying vec3 vL_;').replace('#include <begin_vertex>','#include <begin_vertex>\nvL_=position;');
  if(geral)v=v.replace('#include <common>','#include <common>\nuniform vec4 uMo;uniform float uTm;').replace('#include <begin_vertex>',mole(MOLE[mod]));s.vertexShader=v};
 m.customProgramCacheKey=()=>k0+'vr2'+mod+(geral?1:0);m.needsUpdate=true}

// ---------- 3. Pneu de borracha, com escrita na lateral, e aro de metal ----------
const letra=(()=>{const c=document.createElement('canvas');c.width=2048;c.height=128;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,2048,128);x.textBaseline='middle';x.textAlign='center';const t=()=>{x.fillStyle='#fff';x.font='800 92px "Barlow Condensed",sans-serif';x.fillText('SERTÃO BRUTO',420,66);x.fillText('SERTÃO BRUTO',1444,66);x.font='700 50px "Barlow Condensed",sans-serif';x.fillStyle='#777';x.fillText('37X12.5 R17  RALLY T/A',930,68);x.fillText('37X12.5 R17  RALLY T/A',1954-0,68)};t();const T=new THREE.CanvasTexture(c);T.wrapS=THREE.RepeatWrapping;T.anisotropy=8;document.fonts?.load('800 92px "Barlow Condensed"').then(()=>{x.fillStyle='#000';x.fillRect(0,0,2048,128);t();T.needsUpdate=true}).catch(()=>{});return T})();
function trataRoda(m,R,moto){if(m.vr_)return;m.vr_=1;const c0=m.onBeforeCompile,k0=m.customProgramCacheKey();mats.add(m);m.envMap=ENV.value||m.envMap;m.metalness=1;m.roughness=1;m.envMapIntensity=.7;
 m.onBeforeCompile=(s,r)=>{c0?.call(m,s,r);s.uniforms.uLe={value:letra};let f=s.fragmentShader;if(!f.includes('float sj_'))f=f.replace('#include <color_fragment>','#include <color_fragment>\nfloat sj_=0.;');if(!f.includes('vL_'))f=f.replace('#include <common>','#include <common>\nvarying vec3 vL_;');
  // pó no pneu: forte na banda, leve no costado, sem mancha
  f=f.replace('b_=.50;','b_=mix(.26,.60,smoothstep(.80,.97,length(vL_.yz)/'+R.toFixed(3)+'));').replace('(n1_-.5)*.75+(n2_-.5)*.42','(n1_-.5)*.30+(n2_-.5)*.30');
  f=f.replace('#include <common>','#include <common>\nuniform sampler2D uLe;').replace('#include <color_fragment>',`#include <color_fragment>
/*roda*/`);
  f=f.replace('#include <metalnessmap_fragment>',`float metalnessFactor=0.;{float r_=length(vL_.yz)/${R.toFixed(3)};float bo_=${moto?'smoothstep(.79,.81,r_)':'max(step(vMapUv.x,.5),smoothstep(.60,.63,r_))'};float sq_=clamp(sj_,0.,1.);
 ${moto?'':`if(bo_>.5&&r_>.60&&r_<.90){float a_=atan(vL_.z*sign(vL_.x),vL_.y)/6.28318;float t_=(r_-.665)/.155;if(t_>0.&&t_<1.){float l_=texture2D(uLe,vec2(-a_,t_)).r;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.60,.55)*mix(1.,.55,sq_),l_*.66);}float an_=smoothstep(.012,.0,abs(r_-.645))+smoothstep(.010,.0,abs(r_-.845));diffuseColor.rgb*=1.-.45*min(an_,1.);}`}
 roughnessFactor=mix(mix(.34,.96,sq_),.94,bo_);metalnessFactor=(1.-bo_)*.62*(1.-sq_*.8);diffuseColor.rgb*=mix(1.75,1.,bo_);}`);s.fragmentShader=f;if(!s.vertexShader.includes('vL_='))s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vL_;').replace('#include <begin_vertex>','#include <begin_vertex>\nvL_=position;')};
 m.customProgramCacheKey=()=>k0+'vrR'+R.toFixed(3);m.needsUpdate=true}

// ---------- 4. Roda girando: o aro nítido some e entra o aro borrado ----------
const borrao=n=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),R=rng(5);x.translate(128,128);const g=x.createRadialGradient(0,0,0,0,0,127);
 for(const[p,l,a]of n?[[0,.30,.9],[.14,.42,.8],[.2,.30,.25],[.5,.34,.22],[.9,.42,.32],[1,.4,0]]:[[0,.20,1],[.16,.26,1],[.22,.55,.92],[.42,.44,.86],[.7,.36,.84],[.88,.46,.9],[.95,.62,.95],[1,.5,0]]){const v=l*255|0;g.addColorStop(p,`rgba(${v},${v},${v+4},${a})`)}x.fillStyle=g;x.beginPath();x.arc(0,0,127,0,7);x.fill();
 for(let i=0;i<34;i++){const r=26+R()*96;x.strokeStyle=`rgba(${R()<.5?'255,255,255':'0,0,0'},${.03+R()*.08})`;x.lineWidth=.6+R()*2.4;x.beginPath();x.arc(0,0,r,0,7);x.stroke()}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
const tBo=[borrao(0),borrao(1)],gDi=new THREE.CircleGeometry(1,28);
function discos(o){const mo=o.duas,mats_=new THREE.MeshStandardMaterial({map:tBo[mo?1:0],transparent:true,opacity:0,depthWrite:false,roughness:.42,metalness:.45,envMap:ENV.value,envMapIntensity:.8,side:mo?THREE.DoubleSide:THREE.FrontSide,polygonOffset:true,polygonOffsetFactor:-1});mats.add(mats_);const cr=o.rodas[0].w.material.color;if(cr&&!mo)mats_.color.setRGB(Math.min(1.3,cr.r),Math.min(1.3,cr.g),Math.min(1.3,cr.b));
 // cor do aro de cada carro: média das pontas do aro
 {const g=o.rodas[0].w.geometry,p=g.attributes.position,c=g.attributes.color;if(c&&!mo){let R=0;for(let i=0;i<p.count;i+=7)R=Math.max(R,Math.hypot(p.getY(i),p.getZ(i)));let a=[0,0,0],n=0;for(let i=0;i<p.count;i+=5)if(Math.hypot(p.getY(i),p.getZ(i))<R*.56){a[0]+=c.getX(i);a[1]+=c.getY(i);a[2]+=c.getZ(i);n++}if(n){a=a.map(v=>v/n);const l=Math.max(...a)||1;mats_.color.setRGB(a[0]/l,a[1]/l,a[2]/l).multiplyScalar(Math.min(1.15,.45+l))}}}
 o.bor=mats_;o.dis=o.rodas.map(r=>{const d=new THREE.Mesh(gDi,mats_),s=Math.sign(r.x)||1;d.scale.setScalar(r.raio*(mo?.80:.60));d.rotation.y=s*Math.PI/2;d.position.x=mo?0:s*(r.larg||.3)*(o.mod=='quad'?.30:.37);d.visible=false;d.renderOrder=1;r.e.add(d);d.rd=r;return d})}

// ---------- 5. Vidro: escuro, reflete o céu e tem o leque do limpador na poeira ----------
function trataVidro(m){if(m.vr_)return;m.vr_=1;mats.add(m);m.envMap=ENV.value||m.envMap;m.color.set('#070c0f');m.roughness=.06;m.metalness=0;m.opacity=.42;m.envMapIntensity=0;const c0=m.onBeforeCompile,k0_=m.customProgramCacheKey.call(m);
 m.onBeforeCompile=(s,r)=>{c0?.call(m,s,r);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vG_,vH_;').replace('#include <begin_vertex>','#include <begin_vertex>\nvG_=position;vH_=normal;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vG_,vH_;${RUIDO}`).replace('#include <opaque_fragment>',`
{vec3 V=normalize(vViewPosition),n_=normalize(normal);float nv=abs(dot(n_,V)),F=min(.06+.94*pow(1.-nv,5.),.85);vec3 R=inverseTransformDirection(reflect(-V,n_*sign(dot(n_,V))),viewMatrix);
#ifdef ENVMAP_TYPE_CUBE_UV
 vec3 ev=min(textureCubeUV(envMap,R,.02).rgb,vec3(5.));outgoingLight+=ev*F*1.25;diffuseColor.a=max(diffuseColor.a,min(.94,diffuseColor.a+F*1.1));
#endif
 float fr=step(.35,vH_.z);vec2 q=vec2(abs(vG_.x+.05)-.30,vG_.y-1.22);float le=length(q),va=smoothstep(.56,.50,le)*step(0.,q.y+.02);float po=(.10+.20*nn(vG_.xy*7.)+.16*nn(vG_.zy*19.))*mix(1.,.12,va*fr);diffuseColor.a=min(.96,diffuseColor.a+po*.55);outgoingLight=mix(outgoingLight,vec3(.52,.36,.24)*.75,po*.6);
#if NUM_DIR_LIGHTS > 0
 {vec3 H=normalize(V+directionalLights[0].direction);float h=pow(max(abs(dot(n_,H)),0.),1500.);outgoingLight+=directionalLights[0].color*h*4.;diffuseColor.a=min(1.,diffuseColor.a+h);}
#endif
}
#include <opaque_fragment>`)};const kv_=m.vk_||(m.vk_=k0_);m.customProgramCacheKey=()=>kv_+'|vidroR';m.needsUpdate=true}

// ---------- 6. Fogo no escapamento quando tira o pé ----------
const tFo=(()=>{const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.globalCompositeOperation='lighter';let s_=7;const R=()=>(s_=(s_*16807)%2147483647)/2147483647,bo=(X,Y,r,a,b)=>{const g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(X-r,Y-r,r*2,r*2)};
 for(let i=0;i<46;i++){const k=i/46,Y=8+k*104,X=64+(R()-.5)*(10+34*Math.sin(k*3)),r=(20-13*k)*(.6+R()*.7);bo(X,Y,r,k<.18?'rgba(120,150,255,.20)':k<.45?'rgba(255,190,90,.20)':'rgba(255,96,20,.17)','rgba(90,16,0,0)')}
 bo(64,12,13,'rgba(255,248,230,.9)','rgba(255,170,80,0)');for(let i=0;i<11;i++){const a=R()*6.28,l=18+R()*34;for(let j=0;j<7;j++)bo(192+Math.cos(a)*l*j/7,64+Math.sin(a)*l*j/7,(9-j)*(.7+R()*.6),'rgba(255,120,34,.13)','rgba(120,24,0,0)')}bo(192,64,30,'rgba(255,150,60,.38)','rgba(160,40,0,0)');bo(192,64,11,'rgba(255,244,214,.95)','rgba(255,170,70,0)');const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})();
const mFo=new THREE.MeshBasicMaterial({map:tFo,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,color:new C_(3.2,2.4,1.9),toneMapped:false}),gFo=(()=>{const a=new THREE.PlaneGeometry(1,1);a.translate(0,-.42,0);a.rotateX(Math.PI/2);for(let i=0;i<4;i++)a.attributes.uv.setX(i,a.attributes.uv.getX(i)*.5);const b=a.clone().rotateZ(Math.PI/2),d=new THREE.PlaneGeometry(1.9,1.9);d.rotateY(Math.PI);d.translate(0,0,-.10);for(let i=0;i<4;i++)d.attributes.uv.setX(i,.5+d.attributes.uv.getX(i)*.5);const g=new THREE.BufferGeometry();for(const k of['position','uv','normal']){const p=a.attributes[k].array,q=b.attributes[k].array,u=d.attributes[k].array,o=new Float32Array(p.length*3);o.set(p);o.set(q,p.length);o.set(u,p.length*2);g.setAttribute(k,new THREE.BufferAttribute(o,a.attributes[k].itemSize))}const i=[...a.index.array];g.setIndex([...i,...i.map(v=>v+4),...i.map(v=>v+8)]);return g})();
const fogo=new THREE.Group();fogo.renderOrder=10;for(let i=0;i<2;i++){const m=new THREE.Mesh(gFo,mFo);m.frustumCulled=false;fogo.add(m)}fogo.visible=false;let tF=0,gasA=0;
let fF=1;VEIC.fogo=(f=.4)=>{tF=.09+f*.09+Math.random()*.04;fF=.7+f*.85};

// ---------- 7. Junta tudo em cada máquina ----------
const mq=maquina;maquina=function(p,minha){VEIC.fina=!!minha&&window.NIVEL?.()!==0&&!window.FRIO?.();try{const o=mq(p,minha);o.minha=!!minha;if(window.FRIO?.()&&p.mod=='pickup')for(const t of o.gente||[])t.g.traverse(q=>{q.castShadow=false});return o}finally{VEIC.fina=false}};
// só depois que a máquina entrou na cena: aí todas as outras partes do jogo já puseram as delas (barro, verniz)
function monta(o){const mod=o.mod,ux={mo:{value:new THREE.Vector4()},mx:{value:new THREE.Vector4(0,0,0,.35)},tm:{value:0}};o.ux=ux;o.mo_={x:0,z:0,vx:0,vz:0,l:0,vl:0};
 try{o.corpo.children.forEach((e,i)=>{if(!e.isMesh||!e.material.isMeshStandardMaterial)return;const m=e.material;if(m.transparent&&e.geometry.type!='PlaneGeometry')trataVidro(m);else if(m.map&&m.vertexColors&&!m.transparent)trata(m,mod,ux,i==0&&!!MOLE[mod])});
  for(const e of[o.guid?.malha,o.garfo?.children[0],o.tras?.malha])if(e?.material?.isMeshStandardMaterial&&e.material.map)trata(e.material,mod,ux,0);
  for(const r of o.rodas){const m=r.w.material;if(m.isMeshStandardMaterial&&m!==matCarro&&m!==matRoda&&m.map){const g=r.w.geometry;let R=g.userData.R;if(!R){R=0;const q=g.attributes.position;for(let i=0;i<q.count;i+=3)R=Math.max(R,Math.hypot(q.getY(i),q.getZ(i)));g.userData.R=R}trataRoda(m,R,o.duas)}}
  if(o.rodas[0].w.material.map)discos(o)}catch(e){console.warn('veiculo',mod,e)}}
const am=animaMaq;animaMaq=function(o,e,dt){const r=am(o,e,dt);if(!o.ux){if(!o.g.parent)return r;monta(o)}if(!(dt>0))return r;const d=Math.min(dt,.04),v=e.v||0,q=o.mo_,X=e.fis,f=o.sus||{};
 // roda: abaixo de 11 m/s aparece o aro de verdade
 if(o.dis){let mx=0;for(const k of o.dis){const w=k.rd,g=Math.abs(w.vr??v)/(w.raio*2),a=clamp((g-9)/16,0,1);mx=Math.max(mx,a);k.visible=a>.02&&w.w.visible&&o.g.visible&&!o.longe}o.bor.opacity=mx*(o.duas?.62:.93)}
 // antena e para-barro: molas empurradas pela aceleração, pelo tranco e pelo vento
 const aL=clamp(e.dv||0,-14,12),aT=clamp(v*(f.om||0),-13,13),tr=clamp((X?X.vy:f.vy)||0,-5,5),ve=Math.min(1.4,v*v*.0007),h=d/2;for(let i=0;i<2;i++){q.vx+=(-150*q.x-5.5*q.vx+aT*1.6+tr*Math.sin(uT_()*9)*2)*h;q.vz+=(-150*q.z-5.5*q.vz-aL*2.2-ve*16-(tr-(q.tr||0))*30)*h;q.x+=q.vx*h;q.z+=q.vz*h;q.vl+=(-90*q.l-7*q.vl-aL*1.6-ve*60-(tr-(q.tr||0))*22)*h;q.l+=q.vl*h}q.tr=tr;
 q.x=clamp(q.x,-.35,.35);q.z=clamp(q.z,-.42,.35);q.l=clamp(q.l,-1.05,.6);if(!isFinite(q.x+q.z+q.l))q.x=q.z=q.l=q.vx=q.vz=q.vl=0;o.ux.mo.value.set(q.x,q.z,q.l,Math.min(.22,Math.abs(v)*.006));o.ux.tm.value=uT_()%100;
 if(o.minha){// motor ligado treme a carroceria; acelerada parada torce o chassi
  const t=uT_(),pa=1-Math.min(1,Math.abs(v)/6),g=e.gas?1:0;q.g=(q.g||0)+(g-(q.g||0))*Math.min(1,d*7);if(!o.duas){o.corpo.rotation.z+=(q.g*.012*pa)+Math.sin(t*(58+q.g*60))*.0011*(pa+.25);o.corpo.position.y+=Math.sin(t*(47+q.g*70))*.0013*(pa+.3)}
  if(gasA&&!e.gas&&Math.abs(v)>9&&Math.random()<.7)VEIC.fogo();gasA=e.gas;
  if(tF>0){tF-=dt;const E=MOLE[o.mod].ex;if(fogo.parent!==o.corpo)o.corpo.add(fogo);fogo.visible=tF>0;fogo.children.forEach((m,i)=>{const p=E[i%E.length],k=.55+Math.random()*.75;m.visible=i<E.length&&Math.random()<.85;m.position.set(p[0],p[1],p[2]);m.scale.set(.17*k*fF,.17*k*fF,.40*k*fF*(tF>.06?1:.5));m.rotation.z=Math.random()*6.28})}else if(fogo.visible)fogo.visible=false;
  reflexo()}
 return r};
const uT_=()=>uL.uT.value;
VEIC.reflexo=reflexo;VEIC.U=U;
// o que a cortina de poeira precisa saber: cor do chão e uniformes do céu
VEIC.chao=()=>uCor&&uCor.value;VEIC.ceu=()=>ceuM&&ceuM.material.uniforms})();
