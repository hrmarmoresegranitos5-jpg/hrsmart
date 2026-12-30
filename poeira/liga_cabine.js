// Cabine dos carros em primeira pessoa: retrovisor com reflexo, painel com acabamento, chaves com nome, saídas de ar e alavanca.
// Carregar DEPOIS de liga_r303.js e ANTES de jogo.js. Só desenho: não mexe em física nem em batida. Sem ele a cabine volta a ser a simples.
{
 // vidro do retrovisor de cada carroceria: x de dentro, x de fora, y de baixo, y de cima, z
 const VID={r303:[.968,1.102,1.294,1.376,.465],r373:[.968,1.102,1.214,1.296,.465],buggy:[.818,.952,1.292,1.398,.614],utv:[.765,.905,1.342,1.438,.430],r2770:[.690,.830,1.342,1.438,.430]};
 const lin=h=>{const c=new THREE.Color(h);return c};
 // o reflexo é calculado: céu, serra, mato, chão correndo e a lateral do próprio carro. Custa menos que filmar a cena de novo
 const matVidro=(lado,cor)=>new THREE.ShaderMaterial({uniforms:{uL:{value:lado},uC:{value:lin(cor)},uV:{value:0}},
  vertexShader:`uniform float uL;varying vec3 vD;varying vec2 vU;varying vec3 vP;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vec2 q=uv-.5;vD=mat3(modelMatrix)*vec3(uL*(.10+uv.x*.42),q.y*.34-.075,-1.);gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform vec3 uC;uniform float uV;varying vec3 vD;varying vec2 vU;varying vec3 vP;
   float h1(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p+34.5);return fract(p.x*p.y);}
   float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
   void main(){vec3 d=normalize(vD);float a=atan(d.x,d.z)*9.;
    vec3 nev=vec3(.52,.35,.21),ceu=mix(nev,vec3(.27,.43,.66),smoothstep(.0,.16,d.y));ceu=mix(ceu,vec3(.70,.66,.60),smoothstep(.45,.75,n1(vec2(a*1.3,d.y*26.)))*.7*smoothstep(.03,.09,d.y));
    float se=.018+.016*n1(vec2(a*.8,2.));ceu=mix(mix(nev,vec3(.50,.33,.27),.55),ceu,smoothstep(se-.003,se+.003,d.y));
    float t=1.35/max(-d.y,.004);vec2 g=vP.xz+d.xz*t;t=min(t,400.);float pe=clamp(1.-t/70.,0.,1.);
    vec3 ch=mix(vec3(.23,.062,.016),vec3(.34,.108,.034),n1(g*.7)*.6+n1(g*5.)*.4*pe);ch*=1.-.35*smoothstep(.72,.8,n1(g*2.3))*pe;ch=mix(nev,ch,exp(-t*(.004+uV*.010)));
    vec3 c=mix(ch,ceu,smoothstep(-.004,.004,d.y));
    float m=n1(vec2(a*5.,7.))*.6+n1(vec2(a*19.,3.))*.4,al=(m-.42)*.12;if(d.y>-.022&&d.y<al)c=mix(mix(vec3(.035,.06,.012),vec3(.16,.13,.03),n1(vec2(a*23.,d.y*300.))),nev,.07+uV*.25);
    float la=smoothstep(.15,.135,vU.x+(vU.y-.5)*.10);vec3 lt=uC*(.55+.35*vU.y);lt=mix(lt,vec3(.30,.13,.06),smoothstep(.55,.1,vU.y)*.6);c=mix(c,lt,la);
    float po=n1(vU*vec2(9.,6.)),bd=min(min(vU.x,1.-vU.x)*1.6,min(vU.y,1.-vU.y));c=mix(c,vec3(.50,.27,.15),.10+.28*smoothstep(.16,.0,bd)*(.5+po)+.10*po*po);c*=smoothstep(.0,.035,bd)*.9+.1;
    gl_FragColor=vec4(c*.80,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`});
 // painel fosco: grão do plástico, poeira do lado de cima e escurecido embaixo
 const fosco=m=>{const c0=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{c0?.call(m,s,r);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vCb,vCn;').replace('#include <begin_vertex>','#include <begin_vertex>\nvCb=position;vCn=normal;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vCb,vCn;float hc(vec3 p){p=fract(p*vec3(.1031,.1130,.1370));p+=dot(p,p.yzx+33.3);return fract((p.x+p.y)*p.z);}float nc(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hc(i),hc(i+vec3(1,0,0)),f.x),mix(hc(i+vec3(0,1,0)),hc(i+vec3(1,1,0)),f.x),f.y),mix(mix(hc(i+vec3(0,0,1)),hc(i+vec3(1,0,1)),f.x),mix(hc(i+vec3(0,1,1)),hc(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
   .replace('#include <color_fragment>',`#include <color_fragment>\n{float y_=dot(diffuseColor.rgb,vec3(.3,.59,.11)),sa_=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))-min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));if(sa_<.09)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(y_)*vec3(1.03,1.,.95),.75);
    float gr_=nc(vCb*900.),mc_=nc(vCb*26.)*.6+nc(vCb*75.)*.4;diffuseColor.rgb*=.84+.32*gr_;float up_=smoothstep(.25,.95,normalize(vCn).y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.135,.062),clamp(up_*(.06+.42*mc_*mc_)+.05*smoothstep(.55,.8,mc_),0.,.35));}`)};m.customProgramCacheKey=()=>'cabfosco';m.needsUpdate=true};
 let placa;const nomes=()=>{if(placa)return placa;const c=document.createElement('canvas');c.width=512;c.height=484;const x=c.getContext('2d');x.clearRect(0,0,512,484);x.textAlign='center';x.textBaseline='middle';
  const X=v=>(.5-v/.36)*512,Yc=v=>(.5-v/.34)*484,t=(s,a,b,f,cor)=>{x.font=`700 ${f}px sans-serif`;x.fillStyle=cor||'#dfe3e6';x.fillText(s,X(a),Yc(b))};
  x.strokeStyle='rgba(225,230,235,.35)';x.lineWidth=2;x.strokeRect(14,14,484,456);
  ['BUZINA','RÁDIO','FARÓIS','MILHA'].forEach((s,i)=>t(s,-.13+i*.085,.064,19));['EXTINTOR','LIMPADOR','BOMBA','IGNIÇÃO'].forEach((s,i)=>t(s,-.13+i*.085,-.018,i?18:19,i?'':'#ff8a7a'));
  t('PARTIDA',-.13,-.108,20);t('CORTE',.13,-.108,20,'#ff8a7a');t('SERTÃO BRUTO',0,-.062,25,'#f0b323');t('RALLY',0,-.088,21,'#f0b323');
  for(const[a,b]of[[32,32],[480,32],[32,452],[480,452]]){x.fillStyle='#8d949b';x.beginPath();x.arc(a,b,8,0,7);x.fill();x.strokeStyle='#22262a';x.lineWidth=3;x.beginPath();x.moveTo(a-5,b-3);x.lineTo(a+5,b+3);x.stroke()}
  placa=new THREE.CanvasTexture(c);placa.colorSpace=THREE.SRGBColorSpace;placa.anisotropy=4;return placa};
 const temVidro=(m,v)=>{const g=m.corpo.children[0]?.geometry?.attributes?.position;if(!g)return false;let n=0;for(let i=0;i<g.count;i++)if(Math.abs(g.getZ(i)-v[4])<.004&&Math.abs(g.getX(i)-v[1])<.006&&(Math.abs(g.getY(i)-v[2])<.006||Math.abs(g.getY(i)-v[3])<.006))n++;return n>1};
 const rolo=(a,b,r,c)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),L=d.length(),g=peca(new THREE.CylinderGeometry(r,r,L,14),c,0,0,0);g.applyMatrix4(new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()),new THREE.Vector3(1,1,1)));return g};
 // barra elástica do punho: fecha o encontro da manga com a luva
 let barra_;const punhos=m=>{for(const p of m.gente||[])for(const s of['1','-1']){const a=p.M?.['an'+s];if(!a)continue;barra_||(barra_=(()=>{const o=[];const A=(y,h,r1,r2,c)=>o.push(cil(r1,r2,h,c,0,y,0,0,0,0,18));A(.258,.064,.0455,.0585,'#33383e');for(let i=0;i<4;i++)A(.232+i*.0145,.006,.0590-i*.0029,.0600-i*.0029,'#4a5058');A(.289,.008,.0475,.0475,'#5a6169');const g=junta(o);return new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true}))})());const b=barra_.clone();a.add(b)}};
 const enfeita=m=>{m.cabX=1;if(m.piloto||!m.K_)return;punhos(m);const K=m.K_,Y=m.r303?m.kf=='r373'?1.03:1.13:K.pn[0],Z=K.pn[1]-(m.r303?.10:0),G=m.cab;
  G.children.forEach(e=>{if(e.isMesh&&e.material.isMeshLambertMaterial&&e.material.vertexColors)fosco(e.material)});
  const v=VID[m.r277==2770?'r2770':m.r303?m.kf=='r373'?'r373':'r303':m.mod];if(v&&temVidro(m,v))for(const s of[1,-1]){const q=new THREE.Mesh(new THREE.PlaneGeometry(v[1]-v[0],v[3]-v[2]),matVidro(s,J_(m)));const u=q.geometry.attributes.uv;for(let i=0;i<4;i++)if(s>0)u.setX(i,1-u.getX(i));q.rotation.y=Math.PI;q.position.set(s*(v[0]+v[1])/2,(v[2]+v[3])/2,v[4]-.004);G.add(q);(m.vidR||(m.vidR=[])).push(q)}
  const q=[];// saídas de ar, alavanca de marcha e parafusos
  for(const x of[-K.x-.02,-K.x-.2]){q.push(cx(.13,.055,.02,'#17191c',x,Y+.035,Z-.147));for(let i=0;i<4;i++)q.push(cx(.12,.004,.022,'#3b4046',x,Y+.015+i*.0135,Z-.150,-.5))}
  q.push(tubo([.10,Y-.42,Z-.16],[.125,Y-.115,Z-.235],.010,'#a9afb5'),cil(.021,.017,.055,'#101214',.127,Y-.09,Z-.241,-.25,0,0,14),cil(.022,.022,.008,'#c81f2a',.129,Y-.06,Z-.248,-.25,0,0,14),cil(.045,.06,.05,'#15171a',.10,Y-.40,Z-.165,0,0,0,14));
  // espuma de proteção na coluna das picapes: cobre a emenda da porta, que por dentro aparecia serrilhada
  if(m.r303)for(const e of[1,-1]){const A=[e*.662,1.215,.565],B=[e*.553,1.735,.105],p=k=>A.map((v,i)=>v+(B[i]-v)*k);q.push(rolo(A,B,.033,'#3a3e43'));for(const k of[.12,.38,.64,.9])q.push(rolo(p(k-.012),p(k+.012),.0350,'#5a6067'))}
  const g=new THREE.Mesh(junta(q),new THREE.MeshLambertMaterial({vertexColors:true}));fosco(g.material);g.receiveShadow=true;G.add(g);
  const e=new THREE.Group(),pl=new THREE.Mesh(new THREE.PlaneGeometry(.35,.33),new THREE.MeshLambertMaterial({map:nomes(),transparent:true,depthWrite:false}));pl.rotation.y=Math.PI;pl.position.z=-.0715;e.position.set(0,Y-.13,Z-.06);e.rotation.x=-.2;e.add(pl);G.add(e)};
 const J_=m=>{const p=window.JOGO?.J?.m===m?JOGO.J.p:null;return p?.c1||'#8a8f94'};
 addEventListener('load',()=>{const a0=animaMaq;animaMaq=function(o,e,dt){const r=a0(o,e,dt);if(o.cab&&!o.cabX)try{enfeita(o)}catch(x){console.warn('cabine',x)}if(o.vidR&&o.cab.visible){const k=Math.min(1,Math.abs(window.JOGO?.J?.v||0)/40);for(const q of o.vidR)q.material.uniforms.uV.value=k}return r}});
}
